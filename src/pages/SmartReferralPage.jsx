import React, { useEffect, useState, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  PhoneCall,
  MapPin,
  Navigation,
  Search,
  Loader2,
  HeartHandshake,
  ExternalLink,
  RefreshCw,
  Info,
  Clock
} from 'lucide-react';
import FlowerDecorations from '../components/FlowerDecorations';
import SakhiLogo from '../components/SakhiLogo';
import { useUser } from '../context/UserContext';
import {
  fetchNearbyFacilities,
  geocodeCityArea,
  buildMapsSearchUrl,
  EMERGENCY_HELPLINES
} from '../utils/referralService';

const RADIUS_OPTIONS = [
  { meters: 5000, label: '5 km' },
  { meters: 10000, label: '10 km' },
  { meters: 20000, label: '20 km' }
];

export default function SmartReferralPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useUser();

  const routeState = location.state || {};
  const activeMode =
    routeState.mode === 'woman'
      ? 'woman'
      : routeState.mode === 'girl'
        ? 'girl'
        : user.mode === 'Woman Mode'
          ? 'woman'
          : 'girl';

  const fromChat = Boolean(routeState.fromChat);
  const dashboardPath = activeMode === 'woman' ? '/woman-dashboard' : '/girl-dashboard';
  const helplines = EMERGENCY_HELPLINES[activeMode];

  const hasGeolocation = typeof navigator !== 'undefined' && Boolean(navigator.geolocation);

  const [radiusMeters, setRadiusMeters] = useState(10000);
  const [coords, setCoords] = useState(null);
  const [locationLabel, setLocationLabel] = useState('');
  const [locationStatus, setLocationStatus] = useState(() =>
    hasGeolocation ? 'locating' : 'unavailable'
  ); // locating | ready | denied | unavailable | error
  const [locationMessage, setLocationMessage] = useState(() =>
    hasGeolocation
      ? ''
      : 'Location services aren’t available on this device/browser. Enter your city or area below to find nearby care, or use the emergency numbers above.'
  );

  const [manualQuery, setManualQuery] = useState('');
  const [isSearchingArea, setIsSearchingArea] = useState(false);

  const [facilities, setFacilities] = useState([]);
  const [isLoadingFacilities, setIsLoadingFacilities] = useState(false);
  const [directoryError, setDirectoryError] = useState('');
  const [isOfflineFallback, setIsOfflineFallback] = useState(false);

  const loadFacilities = useCallback(async (lat, lon, radius) => {
    setIsLoadingFacilities(true);
    setDirectoryError('');
    setIsOfflineFallback(false);

    const result = await fetchNearbyFacilities({
      lat,
      lon,
      mode: activeMode,
      radiusMeters: radius
    });

    setFacilities(result.facilities);
    setIsOfflineFallback(Boolean(result.isOfflineFallback));
    if (result.error) {
      setDirectoryError(
        'We couldn’t reach the free OpenStreetMap directory right now. You can still call emergency helplines above or open Google Maps directly.'
      );
    }
    setIsLoadingFacilities(false);
  }, [activeMode]);

  const handleGeolocationSuccess = useCallback((position) => {
    const nextCoords = {
      lat: position.coords.latitude,
      lon: position.coords.longitude
    };
    setCoords(nextCoords);
    setLocationLabel('Your current location');
    setLocationStatus('ready');
    loadFacilities(nextCoords.lat, nextCoords.lon, radiusMeters);
  }, [loadFacilities, radiusMeters]);

  const handleGeolocationError = useCallback((err) => {
    if (err.code === err.PERMISSION_DENIED) {
      setLocationStatus('denied');
      setLocationMessage(
        'Location permission helps Sakhi find nearby hospitals and clinics closest to you. You can enable permission in browser settings, search your city/area below, or call 108 / 112 right away.'
      );
    } else {
      setLocationStatus('error');
      setLocationMessage(
        'We couldn’t detect your location right now. Please enter your city or area below to search nearby facilities, or call 108 / 112.'
      );
    }
  }, []);

  const requestGpsLocation = useCallback(() => {
    if (!hasGeolocation) {
      setLocationStatus('unavailable');
      setLocationMessage(
        'Location services aren’t available on this device/browser. Enter your city or area below to find nearby care, or use the emergency numbers above.'
      );
      return;
    }

    setLocationStatus('locating');
    setLocationMessage('');

    navigator.geolocation.getCurrentPosition(
      handleGeolocationSuccess,
      handleGeolocationError,
      { enableHighAccuracy: true, maximumAge: 0, timeout: 12000 }
    );
  }, [hasGeolocation, handleGeolocationSuccess, handleGeolocationError]);

  // Ask for GPS location once when the Smart Referral page opens
  useEffect(() => {
    if (!hasGeolocation) return;
    let active = true;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!active) return;
        const nextCoords = {
          lat: position.coords.latitude,
          lon: position.coords.longitude
        };
        setCoords(nextCoords);
        setLocationLabel('Your current location');
        setLocationStatus('ready');
        loadFacilities(nextCoords.lat, nextCoords.lon, 10000);
      },
      (err) => {
        if (!active) return;
        handleGeolocationError(err);
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 12000 }
    );

    return () => {
      active = false;
    };
  }, [hasGeolocation, handleGeolocationError, loadFacilities]);

  const handleRadiusChange = (nextRadius) => {
    setRadiusMeters(nextRadius);
    if (coords) {
      loadFacilities(coords.lat, coords.lon, nextRadius);
    }
  };

  const handleManualSearch = async (e) => {
    e.preventDefault();
    if (!manualQuery.trim()) return;

    setIsSearchingArea(true);
    setLocationMessage('');

    try {
      const place = await geocodeCityArea(manualQuery.trim());
      setCoords({ lat: place.lat, lon: place.lon });
      setLocationLabel(place.label);
      setLocationStatus('ready');
      await loadFacilities(place.lat, place.lon, radiusMeters);
    } catch (err) {
      setLocationMessage(
        err?.message || 'Couldn’t find that area. Try entering a city name like "Jaipur" or "Mumbai".'
      );
    } finally {
      setIsSearchingArea(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#E0ACE4] text-[#4A2C5A] flex flex-col items-center px-4 md:px-8 py-6 relative overflow-x-hidden selection:bg-[#4A2C5A] selection:text-white">
      <FlowerDecorations />

      <div className="w-full max-w-4xl relative z-10 space-y-5">
        {/* Header */}
        <header className="bg-white/90 backdrop-blur-md rounded-[28px] p-4 md:p-5 shadow-lg border border-white/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => navigate(dashboardPath)}
              className="p-2.5 bg-[#F7EAF8] hover:bg-[#ebd5eb] text-[#4A2C5A] rounded-[16px] transition-all"
              aria-label="Back to dashboard"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <SakhiLogo size="small" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl md:text-2xl font-brand text-[#4A2C5A] leading-tight">
                  Smart Referral
                </h1>
                <span className="bg-[#4A2C5A] text-white text-[10px] font-sans font-bold px-2.5 py-0.5 rounded-full">
                  {activeMode === 'woman' ? '🌺 Woman Mode' : '🌸 Girl Mode'}
                </span>
              </div>
              <p className="text-xs text-[#4A2C5A]/75">
                {activeMode === 'woman'
                  ? 'Nearby maternity hospitals, OB/GYN clinics & 24×7 emergency care'
                  : 'Nearby gynaecologists, women’s clinics & hospitals'}
              </p>
            </div>
          </div>
        </header>

        {/* Quick Emergency Action Bar (Always prominent at top) */}
        <section className="bg-white rounded-[28px] p-5 shadow-lg border border-rose-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start space-x-3">
              <div className="p-2.5 bg-rose-100 rounded-[16px] shrink-0">
                <HeartHandshake className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h2 className="text-sm md:text-base font-bold text-[#4A2C5A]">
                  {fromChat
                    ? 'Take a calm breath — prompt care helps keep you safe'
                    : 'Need urgent medical support right now?'}
                </h2>
                <p className="text-xs text-[#4A2C5A]/75 mt-0.5">
                  Sakhi doesn’t diagnose conditions. If symptoms feel serious or worsening, please reach a qualified doctor or call an emergency helpline below.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href="tel:108"
                className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs rounded-[16px] shadow-sm inline-flex items-center space-x-1.5 transition-all"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Call Emergency (108)</span>
              </a>
              <a
                href="tel:112"
                className="px-4 py-2.5 bg-[#4A2C5A] hover:bg-[#382144] text-white font-semibold text-xs rounded-[16px] shadow-sm inline-flex items-center space-x-1.5 transition-all"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Call 112</span>
              </a>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1 border-t border-[#F7EAF8]">
            {helplines
              .filter((h) => h.number !== '108' && h.number !== '112')
              .map((h) => (
                <a
                  key={h.number}
                  href={`tel:${h.number}`}
                  className="text-[11px] bg-[#F7EAF8] hover:bg-[#ebd5eb] text-[#4A2C5A] px-3 py-1.5 rounded-full font-medium inline-flex items-center space-x-1.5 transition-all"
                >
                  <PhoneCall className="w-3 h-3 text-[#4A2C5A]/70" />
                  <span>
                    <strong className="font-bold">{h.number}</strong> · {h.label}
                  </span>
                </a>
              ))}
          </div>
        </section>

        {/* Location & Manual City/Area Search Card */}
        <section className="bg-white rounded-[28px] p-5 shadow-lg border border-white/70 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center space-x-2 text-xs font-semibold text-[#4A2C5A] min-w-0">
              <MapPin className="w-4 h-4 text-rose-600 shrink-0" />
              {locationStatus === 'locating' ? (
                <span>Requesting your location to find nearby care...</span>
              ) : locationStatus === 'ready' ? (
                <span className="truncate" title={locationLabel}>
                  Showing care near: <span className="font-bold">{locationLabel}</span>
                </span>
              ) : (
                <span>Location needed to sort nearby facilities</span>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="inline-flex bg-[#F7EAF8] p-0.5 rounded-[12px]">
                {RADIUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.meters}
                    type="button"
                    onClick={() => handleRadiusChange(opt.meters)}
                    className={`px-2.5 py-1 rounded-[10px] text-[11px] font-semibold transition-all ${
                      radiusMeters === opt.meters
                        ? 'bg-[#4A2C5A] text-white'
                        : 'text-[#4A2C5A]/75 hover:text-[#4A2C5A]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={requestGpsLocation}
                disabled={locationStatus === 'locating'}
                title="Use current GPS location"
                className="p-2 bg-[#F7EAF8] hover:bg-[#ebd5eb] text-[#4A2C5A] rounded-[12px] disabled:opacity-50 transition-all"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${locationStatus === 'locating' ? 'animate-spin' : ''}`}
                />
              </button>
            </div>
          </div>

          {locationMessage && (
            <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-[16px] px-3.5 py-2.5 text-xs leading-relaxed">
              {locationMessage}
            </div>
          )}

          {/* Manual City / Area Fallback Search */}
          <form onSubmit={handleManualSearch} className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#4A2C5A]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={manualQuery}
                onChange={(e) => setManualQuery(e.target.value)}
                placeholder="Or enter city / area manually (e.g., Jaipur, Sector 14 Gurugram)"
                className="w-full pl-10 pr-4 py-2.5 bg-[#F7EAF8] text-xs rounded-[14px] outline-none text-[#4A2C5A] placeholder-[#4A2C5A]/50 border border-transparent focus:border-[#4A2C5A]/30"
              />
            </div>
            <button
              type="submit"
              disabled={isSearchingArea || !manualQuery.trim()}
              className="px-4 py-2.5 bg-[#4A2C5A] hover:bg-[#382144] text-white text-xs font-semibold rounded-[14px] disabled:opacity-50 shrink-0 transition-all inline-flex items-center justify-center space-x-1.5"
            >
              {isSearchingArea && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Find Nearby</span>
            </button>
          </form>
        </section>

        {/* Results Section */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div>
              <h3 className="text-lg font-brand font-semibold text-[#4A2C5A]">
                {activeMode === 'woman'
                  ? 'Prioritized Maternity & Emergency Care'
                  : 'Prioritized Gynaecology & Women’s Care'}
              </h3>
              <p className="text-[11px] text-[#4A2C5A]/70 flex items-center space-x-1">
                <Info className="w-3 h-3 shrink-0" />
                <span>
                  Data from OpenStreetMap (free, no paid API). Bed & doctor availability is never guessed — please call to confirm.
                </span>
              </p>
            </div>

            <a
              href={buildMapsSearchUrl(activeMode, manualQuery || (locationStatus === 'ready' && locationLabel !== 'Your current location' ? locationLabel : ''))}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-[#4A2C5A] bg-white/85 hover:bg-white px-3 py-1.5 rounded-full inline-flex items-center space-x-1 shadow-sm transition-all"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {locationStatus === 'locating' || isLoadingFacilities ? (
            <div className="bg-white rounded-[24px] p-8 shadow-md text-center space-y-2">
              <Loader2 className="w-6 h-6 text-[#4A2C5A] animate-spin mx-auto" />
              <p className="text-sm font-semibold text-[#4A2C5A]">
                {locationStatus === 'locating'
                  ? 'Detecting your location safely...'
                  : 'Searching nearby hospitals & clinics...'}
              </p>
              <p className="text-xs text-[#4A2C5A]/70">
                Please wait a moment while we check OpenStreetMap around your area.
              </p>
            </div>
          ) : directoryError || isOfflineFallback ? (
            <div className="bg-white rounded-[24px] p-6 shadow-md space-y-3 text-center">
              <p className="text-sm font-bold text-[#4A2C5A]">
                Live facility list isn’t reachable right now
              </p>
              <p className="text-xs text-[#4A2C5A]/75 max-w-md mx-auto">
                {directoryError}
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                {coords && (
                  <button
                    type="button"
                    onClick={() => loadFacilities(coords.lat, coords.lon, radiusMeters)}
                    className="px-4 py-2 bg-[#F7EAF8] hover:bg-[#ebd5eb] text-[#4A2C5A] text-xs font-semibold rounded-[14px] inline-flex items-center space-x-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Retry Search</span>
                  </button>
                )}
                <a
                  href={buildMapsSearchUrl(activeMode, manualQuery)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-[#4A2C5A] hover:bg-[#382144] text-white text-xs font-semibold rounded-[14px] inline-flex items-center space-x-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Search on Google Maps</span>
                </a>
              </div>
            </div>
          ) : coords && facilities.length === 0 ? (
            <div className="bg-white rounded-[24px] p-6 shadow-md text-center space-y-3">
              <p className="text-sm font-bold text-[#4A2C5A]">
                No mapped facilities found within {radiusMeters / 1000} km
              </p>
              <p className="text-xs text-[#4A2C5A]/75 max-w-md mx-auto">
                Try increasing the radius to 20 km, searching a nearby city, or opening Google Maps directly. For urgent help, call <strong>108</strong> or <strong>112</strong>.
              </p>
              {radiusMeters < 20000 && (
                <button
                  type="button"
                  onClick={() => handleRadiusChange(20000)}
                  className="px-4 py-2 bg-[#4A2C5A] text-white text-xs font-semibold rounded-[14px]"
                >
                  Expand Search to 20 km
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {facilities.map((facility) => (
                <div
                  key={facility.id}
                  className="bg-white rounded-[24px] p-5 shadow-md border border-white/70 flex flex-col justify-between space-y-3 hover:shadow-lg transition-all"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm md:text-base font-bold text-[#4A2C5A] leading-snug">
                        {facility.name}
                      </h4>
                      <span className="text-[11px] font-bold bg-[#F7EAF8] text-[#4A2C5A] px-2.5 py-0.5 rounded-full shrink-0">
                        {facility.distanceKm} km
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <span className="text-[10px] font-semibold bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full">
                        {facility.typeLabel}
                      </span>
                      {facility.priorityLabel && (
                        <span className="text-[10px] font-semibold bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full">
                          {facility.priorityLabel}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-[#4A2C5A]/80 flex items-start space-x-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#4A2C5A]/60 shrink-0 mt-0.5" />
                      <span>
                        {facility.address || 'Address not listed on OpenStreetMap — tap Navigate for route.'}
                      </span>
                    </p>

                    <div className="bg-[#F7EAF8] px-3 py-2 rounded-[12px] text-[11px] text-[#4A2C5A]/85 flex items-start space-x-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#4A2C5A]/65 shrink-0 mt-0.5" />
                      <span>{facility.availabilityLabel}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    {facility.phone && (
                      <a
                        href={`tel:${facility.phone}`}
                        className="px-3.5 py-2.5 bg-[#F7EAF8] hover:bg-[#ebd5eb] text-[#4A2C5A] text-xs font-semibold rounded-[14px] inline-flex items-center space-x-1.5 transition-all"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>Call</span>
                      </a>
                    )}
                    <a
                      href={facility.directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2.5 px-4 bg-[#4A2C5A] hover:bg-[#382144] text-white text-xs font-semibold rounded-[14px] inline-flex items-center justify-center space-x-1.5 shadow-sm transition-all"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Navigate</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
