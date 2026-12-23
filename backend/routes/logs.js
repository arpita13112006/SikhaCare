import { Router } from 'express';
import { supabase, requireAuth } from '../supabaseClient.js';

const router = Router();

// Strict allow-list of tables and accepted fields (prevents mass assignment)
const LOG_RESOURCES = {
  periods: {
    table: 'periods',
    fields: ['start_date', 'end_date', 'flow_level', 'symptoms', 'notes'],
    orderBy: 'start_date'
  },
  cycles: {
    table: 'cycles',
    fields: ['cycle_start_date', 'cycle_length', 'phase', 'next_expected_date', 'notes'],
    orderBy: 'cycle_start_date'
  },
  weight: {
    table: 'weight_logs',
    fields: ['weight_kg', 'water_glasses', 'recorded_date', 'notes'],
    orderBy: 'recorded_date'
  },
  wellness: {
    table: 'wellness_logs',
    fields: ['mood', 'energy_level', 'stress_level', 'notes', 'recorded_date'],
    orderBy: 'recorded_date'
  },
  pregnancy: {
    table: 'pregnancy_logs',
    fields: ['gestational_week', 'fetal_kicks', 'blood_pressure', 'prenatal_vitamins_taken', 'notes', 'recorded_date'],
    orderBy: 'recorded_date'
  }
};

router.use(requireAuth);

for (const [routeKey, config] of Object.entries(LOG_RESOURCES)) {
  // Fetch authenticated user's records
  router.get(`/${routeKey}`, async (req, res, next) => {
    try {
      const { data, error } = await supabase
        .from(config.table)
        .select('*')
        .eq('user_id', req.user.id)
        .order(config.orderBy, { ascending: false });

      if (error) {
        return res.status(500).json({ error: 'Failed to fetch records' });
      }

      return res.json({ data: data || [] });
    } catch (err) {
      return next(err);
    }
  });

  // Save a new record scoped strictly to authenticated user
  router.post(`/${routeKey}`, async (req, res, next) => {
    try {
      const body = req.body || {};
      const record = { user_id: req.user.id };

      for (const field of config.fields) {
        if (Object.prototype.hasOwnProperty.call(body, field) && body[field] !== undefined) {
          record[field] = body[field];
        }
      }

      if (Object.keys(record).length === 1) {
        return res.status(400).json({ error: 'No valid fields provided' });
      }

      const { data, error } = await supabase
        .from(config.table)
        .insert(record)
        .select('*')
        .single();

      if (error) {
        return res.status(400).json({ error: 'Failed to save record' });
      }

      return res.status(201).json({ data });
    } catch (err) {
      return next(err);
    }
  });
}

export default router;
