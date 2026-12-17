'use strict';

// applyCtMultiplier: CT-metered installations scale power/energy/current by the transformer
// ratio; voltage, frequency, gas and counters must never be scaled.

const assert = require('assert');
const { ctMultiplier, applyCtMultiplier } = require('../lib/ct-multiplier');

// v1 payload
const v1 = {
  active_power_w: 100, active_power_l1_w: -50, total_power_import_kwh: 12.5,
  total_power_export_t1_kwh: 2, active_current_l1_a: 1.5, montly_power_peak_w: 300,
  active_voltage_l1_v: 230, total_gas_m3: 10, any_power_fail_count: 3,
  voltage_sag_l1_count: 1, wifi_strength: 80, active_tariff: 2, external: [{ value: 1 }],
};
const s1 = applyCtMultiplier(v1, 40);
assert.strictEqual(s1.active_power_w, 4000);
assert.strictEqual(s1.active_power_l1_w, -2000, 'sign (export) preserved');
assert.strictEqual(s1.total_power_import_kwh, 500);
assert.strictEqual(s1.total_power_export_t1_kwh, 80);
assert.strictEqual(s1.active_current_l1_a, 60);
assert.strictEqual(s1.montly_power_peak_w, 12000);
assert.strictEqual(s1.active_voltage_l1_v, 230, 'voltage not scaled');
assert.strictEqual(s1.total_gas_m3, 10, 'gas not scaled');
assert.strictEqual(s1.any_power_fail_count, 3, 'counter not scaled');
assert.strictEqual(s1.voltage_sag_l1_count, 1);
assert.strictEqual(s1.wifi_strength, 80);
assert.strictEqual(s1.active_tariff, 2);
assert.strictEqual(s1.external, v1.external, 'nested external untouched');
assert.strictEqual(v1.active_power_w, 100, 'input not mutated');

// v2 payload
const s2 = applyCtMultiplier({ power_w: 10, energy_import_kwh: 1, current_a: 2, voltage_v: 231, frequency_hz: 50, power_l2_w: null }, 40);
assert.deepStrictEqual(s2, { power_w: 400, energy_import_kwh: 40, current_a: 80, voltage_v: 231, frequency_hz: 50, power_l2_w: null });

// fallback to 1
for (const bad of [undefined, null, '', 'abc', 0, -5, 0.5, NaN, Infinity]) {
  assert.strictEqual(ctMultiplier(bad), 1, `invalid ${String(bad)} -> 1`);
  assert.strictEqual(applyCtMultiplier(v1, bad), v1, `invalid ${String(bad)} -> unchanged`);
}
assert.strictEqual(ctMultiplier('40'), 40);
assert.strictEqual(applyCtMultiplier(null, 40), null);

console.log('ct-multiplier: all assertions passed');
