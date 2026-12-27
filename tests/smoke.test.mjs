import assert from 'node:assert';
import { calculateMetrics, generateEnergyProfile, generateCashFlow } from '../engine.js';

console.log('Running WattAtlas smoke tests...');

const testConfig = {
    solarCapacity: 50,
    batteryCapacity: 100,
    peakLoad: 80,
    electricityRate: 0.18,
    feedInTariff: 0.06,
    installationCost: 95000
};

const metrics = calculateMetrics(testConfig);
assert(typeof metrics.annualSavings === 'number', 'Annual savings must be a number');
assert(metrics.annualSavings > 0, 'Annual savings must be greater than zero');
assert(typeof metrics.paybackPeriod === 'number', 'Payback period must be a number');
assert(typeof metrics.netReturn25 === 'number', '25-year net return must be a number');
assert(typeof metrics.co2Offset === 'number', 'CO2 offset must be a number');

const energyProfile = generateEnergyProfile(testConfig);
assert(Array.isArray(energyProfile), 'Energy profile must be an array');
assert(energyProfile.length === 24, 'Energy profile must have 24 hours');

const cashFlow = generateCashFlow(testConfig);
assert(Array.isArray(cashFlow), 'Cash flow must be an array');
assert(cashFlow.length === 26, 'Cash flow must contain initial cost plus 25 years');
assert(cashFlow[0] === -testConfig.installationCost, 'Initial cash flow must equal negative installation cost');

console.log('All WattAtlas smoke tests passed successfully!');