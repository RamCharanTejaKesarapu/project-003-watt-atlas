export function calculateMetrics(config) {
    const { solarCapacity, batteryCapacity, peakLoad, electricityRate, feedInTariff, installationCost } = config;
    
    const annualSolarGen = solarCapacity * 1400; // kWh per kW peak
    const directConsumption = Math.min(annualSolarGen, peakLoad * 365 * 0.4);
    const excessSolar = Math.max(0, annualSolarGen - directConsumption);
    
    const annualSavingsFromSolar = (directConsumption * electricityRate) + (excessSolar * feedInTariff);
    const batteryArbitrageValue = batteryCapacity * 0.25 * 365 * (electricityRate * 0.6);
    
    const annualSavings = annualSavingsFromSolar + batteryArbitrageValue;
    const paybackPeriod = annualSavings > 0 ? installationCost / annualSavings : 99;
    
    let netReturn25 = -installationCost;
    for (let yr = 1; yr <= 25; yr++) {
        const degradation = Math.pow(0.995, yr - 1);
        const inflation = Math.pow(1.025, yr - 1);
        netReturn25 += (annualSavings * degradation * inflation);
    }
    
    const co2Offset = (annualSolarGen * 0.0004); // metric tons per kWh

    return {
        annualSavings,
        paybackPeriod,
        netReturn25,
        co2Offset
    };
}

export function generateEnergyProfile(config) {
    const { solarCapacity, peakLoad } = config;
    const profile = [];
    for (let hour = 0; hour < 24; hour++) {
        let solar = 0;
        if (hour >= 6 && hour <= 18) {
            solar = solarCapacity * Math.sin(((hour - 6) / 12) * Math.PI);
        }
        let load = peakLoad * (0.4 + 0.6 * Math.sin(((hour - 4) / 16) * Math.PI));
        if (load < 0) load = peakLoad * 0.3;
        profile.push({ hour, solar: Math.max(0, solar), load: Math.max(0, load) });
    }
    return profile;
}

export function generateCashFlow(config) {
    const { installationCost } = config;
    const metrics = calculateMetrics(config);
    const cashFlow = [-installationCost];
    let current = -installationCost;
    
    for (let yr = 1; yr <= 25; yr++) {
        const degradation = Math.pow(0.995, yr - 1);
        const inflation = Math.pow(1.025, yr - 1);
        current += (metrics.annualSavings * degradation * inflation);
        cashFlow.push(current);
    }
    return cashFlow;
}