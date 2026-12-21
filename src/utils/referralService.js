// Free, zero-API-key facility discovery using OpenStreetMap (Overpass + Nominatim)
// Never fabricates bed or doctor availability statuses.

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter'
];

const NOMINATIM_ENDPOINT = 'https://nominatim.openstreetmap.org/search';

export function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function buildDirectionsUrl(lat, lon) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(lat)},${encodeURIComponent(lon)}`;
}

export function buildMapsSearchUrl(mode, areaText = '') {
  const baseQuery =
    mode === 'woman'
      ? 'maternity hospital obstetric gynaecologist'
      : 'gynaecologist women clinic hospital';
  const query = areaText.trim() ? `${baseQuery} near ${areaText.trim()}` : `${baseQuery} near me`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export async function geocodeCityArea(query) {
  const clean = (query || '').trim();
  if (!clean) {
    throw new Error('Please enter a city or area name.');
  }

  const url = `${NOMINATIM_ENDPOINT}?format=json&limit=1&q=${encodeURIComponent(clean)}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json'
      }
    });
    if (!res.ok) {
      throw new Error('Could not look up that location right now.');
    }
    const results = await res.json();
    if (!Array.isArray(results) || results.length === 0) {
      throw new Error(`No matching location found for "${clean}". Try a nearby city or locality.`);
    }
    return {
      lat: Number(results[0].lat),
      lon: Number(results[0].lon),
      label: results[0].display_name || clean
    };
  } finally {
    clearTimeout(timeout);
  }
}

function formatOsmAddress(tags = {}) {
  const parts = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:neighbourhood'] || tags['addr:suburb'],
    tags['addr:city'] || tags['addr:town'] || tags['addr:district'],
    tags['addr:state'],
    tags['addr:postcode']
  ].filter(Boolean);

  if (parts.length > 0) {
    return parts.join(', ');
  }
  return tags['addr:full'] || '';
}

function classifyFacility(tags = {}, mode = 'girl') {
  const name = (tags.name || '').toLowerCase();
  const speciality = (tags['healthcare:speciality'] || '').toLowerCase();
  const amenity = (tags.amenity || '').toLowerCase();
  const healthcare = (tags.healthcare || '').toLowerCase();
  const openingHours = (tags.opening_hours || '').trim();
  const emergencyTag = (tags.emergency || '').toLowerCase();

  const isMaternity =
    speciality.includes('obstetric') ||
    speciality.includes('matern') ||
    /matern|prasuti|delivery|labour|labor|obstetric|mother/.test(name);

  const isGynae =
    speciality.includes('gynaecolog') ||
    speciality.includes('gynecolog') ||
    /gynaec|gynec|women|woman|female|mahila|stree|ladies/.test(name);

  const isHospital = amenity === 'hospital' || healthcare === 'hospital';
  const isClinic = amenity === 'clinic' || healthcare === 'clinic';
  const is24x7 =
    openingHours === '24/7' ||
    openingHours.toLowerCase().includes('24/7') ||
    emergencyTag === 'yes';

  let typeLabel = 'Healthcare Facility';
  if (isMaternity) typeLabel = 'Maternity / OB-GYN';
  else if (isGynae) typeLabel = "Women's / Gynaecology";
  else if (isHospital) typeLabel = 'Hospital';
  else if (isClinic) typeLabel = 'Clinic';

  let priorityScore = 1;
  let priorityLabel = '';

  if (mode === 'woman') {
    if (isMaternity) {
      priorityScore = 4;
      priorityLabel = 'Maternity Priority';
    } else if (isGynae) {
      priorityScore = 3;
      priorityLabel = 'OB/GYN Care';
    } else if (isHospital && is24x7) {
      priorityScore = 3;
      priorityLabel = 'Emergency / 24×7';
    } else if (isHospital) {
      priorityScore = 2;
    }
  } else {
    // Girl Mode: gynaecologists, women's clinics, then multi-specialty hospitals
    if (isGynae) {
      priorityScore = 4;
      priorityLabel = 'Women / Gynae Care';
    } else if (isMaternity) {
      priorityScore = 3;
      priorityLabel = "Women's Specialty";
    } else if (isHospital) {
      priorityScore = 2;
      priorityLabel = is24x7 ? 'Multi-Specialty / 24×7' : '';
    }
  }

  // Honest availability rule: NEVER invent beds/doctor availability
  let availabilityLabel = 'Call to confirm availability';
  let availabilityVerified = false;

  if (openingHours) {
    availabilityLabel = `Hours: ${openingHours} (per OpenStreetMap) — call to confirm`;
    availabilityVerified = true;
  } else if (emergencyTag === 'yes') {
    availabilityLabel = 'Emergency services listed — call to confirm availability';
    availabilityVerified = true;
  }

  return {
    typeLabel,
    priorityScore,
    priorityLabel,
    is24x7,
    availabilityLabel,
    availabilityVerified
  };
}

function buildOverpassQuery(lat, lon, radiusMeters) {
  return `[out:json][timeout:18];
(
  node["amenity"~"^(hospital|clinic)$"](around:${radiusMeters},${lat},${lon});
  way["amenity"~"^(hospital|clinic)$"](around:${radiusMeters},${lat},${lon});
  relation["amenity"~"^(hospital|clinic)$"](around:${radiusMeters},${lat},${lon});
  node["healthcare:speciality"~"gynaecolog|gynecolog|obstetric|matern",i](around:${radiusMeters},${lat},${lon});
  way["healthcare:speciality"~"gynaecolog|gynecolog|obstetric|matern",i](around:${radiusMeters},${lat},${lon});
);
out center tags 80;`;
}

export async function fetchNearbyFacilities({ lat, lon, mode = 'girl', radiusMeters = 8000 }) {
  const query = buildOverpassQuery(lat, lon, radiusMeters);
  let lastError = null;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 16000);

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'
        },
        body: `data=${encodeURIComponent(query)}`,
        signal: controller.signal
      });

      if (!res.ok) {
        lastError = new Error(`Directory service unavailable (${res.status})`);
        continue;
      }

      const data = await res.json();
      const elements = Array.isArray(data?.elements) ? data.elements : [];

      const seen = new Set();
      const facilities = [];

      for (const el of elements) {
        const tags = el.tags || {};
        const name = (tags.name || '').trim();
        if (!name) continue;

        const elLat = el.lat ?? el.center?.lat;
        const elLon = el.lon ?? el.center?.lon;
        if (typeof elLat !== 'number' || typeof elLon !== 'number') continue;

        // Deduplicate nodes/ways with same name near same coordinate
        const dedupeKey = `${name.toLowerCase()}_${elLat.toFixed(3)}_${elLon.toFixed(3)}`;
        if (seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);

        const distanceKm = calculateDistanceKm(lat, lon, elLat, elLon);
        const info = classifyFacility(tags, mode);
        const phone = (tags.phone || tags['contact:phone'] || '').trim();

        facilities.push({
          id: `${el.type}_${el.id}`,
          name,
          lat: elLat,
          lon: elLon,
          distanceKm,
          address: formatOsmAddress(tags),
          phone,
          ...info,
          directionsUrl: buildDirectionsUrl(elLat, elLon)
        });
      }

      // Sort by mode-aware priority first (within reasonable proximity buckets), then nearest distance
      facilities.sort((a, b) => {
        const aNearbyBoost = a.distanceKm <= 5 ? 1 : 0;
        const bNearbyBoost = b.distanceKm <= 5 ? 1 : 0;
        const aScore = a.priorityScore * 2 + aNearbyBoost;
        const bScore = b.priorityScore * 2 + bNearbyBoost;
        if (bScore !== aScore) return bScore - aScore;
        return a.distanceKm - b.distanceKm;
      });

      return {
        facilities: facilities.slice(0, 20),
        source: 'OpenStreetMap (Overpass API)',
        isOfflineFallback: false
      };
    } catch (err) {
      lastError = err;
    } finally {
      clearTimeout(timeout);
    }
  }

  return {
    facilities: [],
    source: null,
    isOfflineFallback: true,
    error: lastError?.message || 'Could not reach OpenStreetMap right now.'
  };
}

export const EMERGENCY_HELPLINES = {
  girl: [
    { number: '108', label: 'Emergency Ambulance', badge: '24×7 Free' },
    { number: '112', label: 'National Emergency', badge: 'All Emergencies' },
    { number: '181', label: 'Women Helpline', badge: '24×7 Support' },
    { number: '14416', label: 'Tele-MANAS Mental Health', badge: 'Free & Private' },
    { number: '1098', label: 'Childline (under 18)', badge: '24×7 Free' }
  ],
  woman: [
    { number: '108', label: 'Emergency Ambulance', badge: '24×7 Free' },
    { number: '112', label: 'National Emergency', badge: 'All Emergencies' },
    { number: '102', label: 'Maternal Ambulance', badge: 'Free Pregnancy Transport' },
    { number: '181', label: 'Women Helpline', badge: '24×7 Support' },
    { number: '14416', label: 'Tele-MANAS Mental Health', badge: 'Free & Private' }
  ]
};
