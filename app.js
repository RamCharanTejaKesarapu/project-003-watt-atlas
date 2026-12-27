import { calculateMetrics, generateEnergyProfile, generateCashFlow } from './engine.js';

const DEFAULTS = {
    solarCapacity: 50,
    batteryCapacity: 100,
    peakLoad: 80,
    electricityRate: 0.18,
    feedInTariff: 0.06,
    installationCost: 95000
};

const PRESETS = {
    commercial: { solarCapacity: 120, batteryCapacity: 250, peakLoad: 200, electricityRate: 0.20, feedInTariff: 0.05, installationCost: 210000 },
    residential: { solarCapacity: 8, batteryCapacity: 13, peakLoad: 12, electricityRate: 0.24, feedInTariff: 0.08, installationCost: 18500 },
    warehouse: { solarCapacity: 300, batteryCapacity: 600, peakLoad: 450, electricityRate: 0.15, feedInTariff: 0.04, installationCost: 520000 }
};

let state = { ...DEFAULTS };

function loadState() {
    const params = new URLSearchParams(window.location.search);
    if (params.has('s')) {
        try {
            const decoded = JSON.parse(atob(params.get('s')));
            state = { ...DEFAULTS, ...decoded };
        } catch (e) {
            console.error('Failed to parse URL state', e);
        }
    } else {
        const saved = localStorage.getItem('wattatlas_state');
        if (saved) {
            try {
                state = { ...DEFAULTS, ...JSON.parse(saved) };
            } catch (e) {
                console.error('Failed to parse localStorage state', e);
            }
        }
    }
}

function saveState() {
    localStorage.setItem('wattatlas_state', JSON.stringify(state));
    const encoded = btoa(JSON.stringify(state));
    const newUrl = `${window.location.pathname}?s=${encoded}`;
    window.history.replaceState({}, '', newUrl);
}

function updateUIFromState() {
    for (const [key, val] of Object.entries(state)) {
        const input = document.getElementById(kebabCase(key));
        const span = document.getElementById(`val-${kebabCase(key)}`);
        if (input) input.value = val;
        if (span) span.textContent = val;
    }
    runSimulation();
}

function kebabCase(str) {
    return str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

function runSimulation() {
    const metrics = calculateMetrics(state);
    document.getElementById('metric-annual-savings').textContent = formatCurrency(metrics.annualSavings);
    document.getElementById('metric-payback').textContent = metrics.paybackPeriod > 0 ? `${metrics.paybackPeriod.toFixed(1)} yrs` : 'N/A';
    document.getElementById('metric-roi').textContent = formatCurrency(metrics.netReturn25);
    document.getElementById('metric-co2').textContent = `${metrics.co2Offset.toFixed(1)} tons`;

    renderEnergyChart(generateEnergyProfile(state));
    renderCashFlowChart(generateCashFlow(state));
}

function formatCurrency(val) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
}

function renderEnergyProfile(data) {
    const svg = document.getElementById('energy-chart');
    svg.innerHTML = '';
    const width = 600;
    const height = 250;
    const padding = 30;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    const maxVal = Math.max(...data.map(d => Math.max(d.load, d.solar)), 100);

    // Grid lines
    for (let i = 0; i <= 4; i++) {
        const y = padding + (chartHeight / 4) * i;
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', padding);
        line.setAttribute('y1', y);
        line.setAttribute('x2', width - padding);
        line.setAttribute('y2', y);
        line.setAttribute('stroke', '#1f293d');
        line.setAttribute('stroke-dasharray', '4');
        svg.appendChild(line);
    }

    const createPolyline = (points, color) => {
        const polyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
        const pts = points.map((d, i) => {
            const x = padding + (i / (points.length - 1)) * chartWidth;
            const y = height - padding - (d / maxVal) * chartHeight;
            return `${x},${y}`;
        }).join(' ');
        polyline.setAttribute('points', pts);
        polyline.setAttribute('fill', 'none');
        polyline.setAttribute('stroke', color);
        polyline.setAttribute('stroke-width', '2.5');
        svg.appendChild(polyline);
    };

    createPolyline(data.map(d => d.load), '#ef4444');
    createPolyline(data.map(d => d.solar), '#10b981');
}

function renderCashFlowChart(data) {
    const svg = document.getElementById('cashflow-chart');
    svg.innerHTML = '';
    const width = 600;
    const height = 250;
    const padding = 30;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    const minVal = Math.min(...data, 0);
    const maxVal = Math.max(...data, 100000);
    const range = maxVal - minVal;

    const zeroY = height - padding - ((0 - minVal) / range) * chartHeight;

    const zeroLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    zeroLine.setAttribute('x1', padding);
    zeroLine.setAttribute('y1', zeroY);
    zeroLine.setAttribute('x2', width - padding);
    zeroLine.setAttribute('y2', zeroY);
    zeroLine.setAttribute('stroke', '#9ca3af');
    svg.appendChild(zeroLine);

    const polyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    const pts = data.map((d, i) => {
        const x = padding + (i / (data.length - 1)) * chartWidth;
        const y = height - padding - ((d - minVal) / range) * chartHeight;
        return `${x},${y}`;
    }).join(' ');
    polyline.setAttribute('points', pts);
    polyline.setAttribute('fill', 'none');
    polyline.setAttribute('stroke', '#3b82f6');
    polyline.setAttribute('stroke-width', '2.5');
    svg.appendChild(polyline);
}

function init() {
    loadState();
    updateUIFromState();

    const form = document.getElementById('config-form');
    form.addEventListener('input', (e) => {
        if (e.target.type === 'range') {
            const key = camelCase(e.target.id);
            state[key] = parseFloat(e.target.value);
            document.getElementById(`val-${e.target.id}`).textContent = e.target.value;
            runSimulation();
            saveState();
        }
    });

    document.querySelectorAll('.btn-preset').forEach(btn => {
        btn.addEventListener('click', () => {
            const presetKey = btn.getAttribute('data-preset');
            if (PRESETS[presetKey]) {
                state = { ...PRESETS[presetKey] };
                updateUIFromState();
                saveState();
            }
        });
    });

    document.getElementById('btn-reset').addEventListener('click', () => {
        state = { ...DEFAULTS };
        updateUIFromState();
        saveState();
    });

    document.getElementById('btn-export-json').addEventListener('click', () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", "wattatlas_simulation.json");
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
    });

    document.getElementById('btn-export-csv').addEventListener('click', () => {
        const metrics = calculateMetrics(state);
        let csvContent = "data:text/csv;charset=utf-8,Parameter,Value\n";
        for (const [k, v] of Object.entries(state)) {
            csvContent += `${k},${v}\n`;
        }
        for (const [k, v] of Object.entries(metrics)) {
            csvContent += `${k},${v}\n`;
        }
        const encodedUri = encodeURI(csvContent);
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", encodedUri);
        downloadAnchor.setAttribute("download", "wattatlas_simulation.csv");
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
    });
}

function camelCase(str) {
    return str.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
}

// Aliases for chart renders to match function names
function renderEnergyChart(data) { renderEnergyProfile(data); }
function renderCashFlowChart(data) { renderCashFlow(data); }

document.addEventListener('DOMContentLoaded', init);