'use strict';

// CT (current transformer) metering: the meter reports secondary-side values that must be
// multiplied by the transformer ratio (e.g. 200/5 A → x40). Only power (_w), energy (_kwh)
// and current (_a) scale; voltage (_v), frequency (_hz), gas/water and counters stay raw.
const SCALED_FIELD = /_(w|kwh|a)$/;

/**
 * Returns the effective multiplier: a finite number >= 1, else 1.
 * @param {*} value - raw setting value
 * @returns {number}
 */
function ctMultiplier(value) {
  const k = Number(value);
  return Number.isFinite(k) && k >= 1 ? k : 1;
}

/**
 * Returns a shallow copy of a P1 measurement with power/energy/current fields multiplied.
 * Works for both API v1 (`active_power_w`, `total_power_import_kwh`, …) and v2
 * (`power_w`, `energy_import_kwh`, …). Nested objects (`external`) are left as-is.
 * @param {Object} data - measurement as received from the P1 meter
 * @param {*} multiplier - setting value; invalid or 1 returns `data` unchanged
 * @returns {Object}
 */
function applyCtMultiplier(data, multiplier) {
  const k = ctMultiplier(multiplier);
  if (k === 1 || !data || typeof data !== 'object') return data;

  const out = { ...data };
  for (const key of Object.keys(out)) {
    if (SCALED_FIELD.test(key) && typeof out[key] === 'number') out[key] *= k;
  }
  return out;
}

module.exports = { ctMultiplier, applyCtMultiplier };
