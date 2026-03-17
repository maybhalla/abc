// Story Point Calculator Logic

(function () {
    'use strict';

    // Fibonacci sequence for story points
    const FIBONACCI = [1, 2, 3, 5, 8, 13, 21, 34];

    // T-shirt size mapping
    function getTshirtSize(points) {
        if (points <= 2) return 'XS';
        if (points <= 3) return 'S';
        if (points <= 5) return 'M';
        if (points <= 8) return 'L';
        if (points <= 13) return 'XL';
        if (points <= 21) return 'XXL';
        return 'XXXL';
    }

    // Find nearest Fibonacci number
    function nearestFibonacci(value) {
        if (value <= 0) return 1;
        let closest = FIBONACCI[0];
        for (const fib of FIBONACCI) {
            if (Math.abs(fib - value) < Math.abs(closest - value)) {
                closest = fib;
            }
        }
        return closest;
    }

    // Outcome-based category dimensions
    const CATEGORIES = ['outcome', 'impact', 'reach', 'scope', 'clarity', 'confidence'];
    const MAX_PER_CATEGORY = 8;

    // Presets: outcome-based scenarios
    const PRESETS = {
        'quick-fix':        { outcome: 1, impact: 0, reach: 1, scope: 1, clarity: 0, confidence: 0 },
        'ux-improvement':   { outcome: 2, impact: 1, reach: 3, scope: 2, clarity: 1, confidence: 0 },
        'new-capability':   { outcome: 4, impact: 3, reach: 3, scope: 4, clarity: 1, confidence: 1 },
        'revenue-feature':  { outcome: 6, impact: 5, reach: 5, scope: 4, clarity: 1, confidence: 1 },
        'compliance':       { outcome: 2, impact: 8, reach: 5, scope: 4, clarity: 3, confidence: 3 },
        'platform-shift':   { outcome: 8, impact: 5, reach: 5, scope: 8, clarity: 3, confidence: 5 },
        'experiment':       { outcome: 4, impact: 3, reach: 1, scope: 1, clarity: 5, confidence: 3 },
        'tech-debt':        { outcome: 2, impact: 1, reach: 0, scope: 4, clarity: 1, confidence: 1 }
    };

    // --- Rate Card (USD/hr) - defaults and labels ---
    const RATE_CARD = {
        'tech-lead':  { label: 'Tech Lead',              defaultRate: 185 },
        'frontend':   { label: 'Frontend Developer',     defaultRate: 135 },
        'backend':    { label: 'Backend Developer',      defaultRate: 140 },
        'fullstack':  { label: 'Full-Stack Developer',   defaultRate: 150 },
        'qa':         { label: 'QA Engineer',             defaultRate: 110 },
        'designer':   { label: 'UI/UX Designer',          defaultRate: 120 },
        'devops':     { label: 'DevOps Engineer',          defaultRate: 155 },
        'pm':         { label: 'Product / Scrum Master',   defaultRate: 160 }
    };

    // Read live rate from squad input for a given role
    function getRateForRole(role) {
        const input = document.querySelector(`.squad-rate-input[data-role="${role}"]`);
        return input ? (parseFloat(input.value) || 0) : (RATE_CARD[role].defaultRate || 0);
    }

    // Default squad headcounts
    const DEFAULT_SQUAD = {
        'tech-lead': 0, 'frontend': 1, 'backend': 1, 'fullstack': 0,
        'qa': 1, 'designer': 0, 'devops': 0, 'pm': 0
    };

    // Role allocation weights based on outcome-based category scores
    // Maps: outcome dimension -> how much each role contributes
    // outcome = what's delivered, impact = business value, reach = user breadth,
    // scope = system breadth, clarity = definition quality, confidence = delivery risk
    const ROLE_ALLOCATION = {
        'tech-lead':  { outcome: 0.20, impact: 0.10, reach: 0.05, scope: 0.25, clarity: 0.15, confidence: 0.25 },
        'frontend':   { outcome: 0.20, impact: 0.10, reach: 0.30, scope: 0.20, clarity: 0.10, confidence: 0.10 },
        'backend':    { outcome: 0.25, impact: 0.15, reach: 0.10, scope: 0.30, clarity: 0.10, confidence: 0.10 },
        'fullstack':  { outcome: 0.25, impact: 0.10, reach: 0.20, scope: 0.25, clarity: 0.10, confidence: 0.10 },
        'qa':         { outcome: 0.15, impact: 0.20, reach: 0.20, scope: 0.15, clarity: 0.15, confidence: 0.15 },
        'designer':   { outcome: 0.10, impact: 0.15, reach: 0.40, scope: 0.10, clarity: 0.20, confidence: 0.05 },
        'devops':     { outcome: 0.10, impact: 0.05, reach: 0.05, scope: 0.35, clarity: 0.10, confidence: 0.35 },
        'pm':         { outcome: 0.10, impact: 0.30, reach: 0.15, scope: 0.05, clarity: 0.25, confidence: 0.15 }
    };

    const ROLES = Object.keys(RATE_CARD);

    // --- Customer Outcomes: TCO, Throughput, Quality ---
    const SPRINT_HOURS = 80; // 2-week sprint, 8 hrs/day * 10 days
    const MAINTENANCE_RATE = 0.20; // 20% of dev cost annually
    const INFRA_RATE = 0.10; // 10% of dev cost annually

    // DOM references
    const resultTotal = document.getElementById('result-total');
    const fibValue = document.getElementById('fib-value');
    const tshirtValue = document.getElementById('tshirt-value');
    const resetBtn = document.getElementById('reset-btn');
    const saveBtn = document.getElementById('save-btn');
    const storyNameInput = document.getElementById('story-name');
    const historyList = document.getElementById('history-list');
    const clearHistoryBtn = document.getElementById('clear-history');
    const costTotalEl = document.getElementById('cost-total');
    const costHoursEl = document.getElementById('cost-hours');
    const costSquadSizeEl = document.getElementById('cost-squad-size');
    const costBlendedRateEl = document.getElementById('cost-blended-rate');
    const costBreakdownEl = document.getElementById('cost-breakdown');
    const costOptimisticEl = document.getElementById('cost-optimistic');
    const costLikelyEl = document.getElementById('cost-likely');
    const costPessimisticEl = document.getElementById('cost-pessimistic');
    const hoursPerSpSlider = document.getElementById('hours-per-sp');
    const hoursPerSpValEl = document.getElementById('hours-per-sp-val');

    // --- Squad helpers ---
    function getSquad() {
        const squad = {};
        ROLES.forEach(role => {
            const el = document.querySelector(`.stepper-val[data-role="${role}"]`);
            squad[role] = el ? parseInt(el.textContent, 10) : 0;
        });
        return squad;
    }

    function getHoursPerSp() {
        return parseInt(hoursPerSpSlider.value, 10) || 6;
    }

    function formatUsd(amount) {
        return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
    }

    // Calculate per-role hours based on category scores and squad composition
    function calculateRoleHours(categoryValues, squad, totalHours) {
        const roleHours = {};
        const totalCatScore = CATEGORIES.reduce((s, c) => s + (categoryValues[c] || 0), 0) || 1;

        ROLES.forEach(role => {
            if (squad[role] <= 0) {
                roleHours[role] = 0;
                return;
            }
            // Weighted relevance of this role based on category scores
            let roleWeight = 0;
            CATEGORIES.forEach(cat => {
                const catProportion = (categoryValues[cat] || 0) / totalCatScore;
                roleWeight += catProportion * (ROLE_ALLOCATION[role][cat] || 0);
            });
            roleHours[role] = totalHours * roleWeight * squad[role];
        });

        // Normalize so total role hours = totalHours (distribute proportionally)
        const rawSum = ROLES.reduce((s, r) => s + roleHours[r], 0);
        if (rawSum > 0) {
            ROLES.forEach(role => {
                roleHours[role] = (roleHours[role] / rawSum) * totalHours;
            });
        }

        return roleHours;
    }

    function updateCostEstimate() {
        const values = getValues();
        const total = calculateTotal(values);
        const fib = nearestFibonacci(total);
        const hrsPerSp = getHoursPerSp();
        const totalHours = fib * hrsPerSp;
        const squad = getSquad();

        const squadSize = ROLES.reduce((s, r) => s + squad[r], 0);
        const roleHours = calculateRoleHours(values, squad, totalHours);

        // Calculate cost using live rates
        let totalCost = 0;
        const roleCosts = {};
        ROLES.forEach(role => {
            const hrs = roleHours[role];
            const cost = hrs * getRateForRole(role);
            roleCosts[role] = { hours: hrs, cost: cost };
            totalCost += cost;
        });

        // Blended rate
        const blendedRate = totalHours > 0 ? totalCost / totalHours : 0;

        // Update DOM
        costTotalEl.textContent = formatUsd(Math.round(totalCost));
        costTotalEl.style.transform = 'scale(1.05)';
        setTimeout(() => { costTotalEl.style.transform = 'scale(1)'; }, 200);

        costHoursEl.textContent = totalHours + ' hrs';
        costSquadSizeEl.textContent = squadSize;
        costBlendedRateEl.textContent = formatUsd(Math.round(blendedRate)) + '/hr';

        // Per-role breakdown
        let breakdownHtml = '<h4>Per-Role Breakdown</h4>';
        ROLES.forEach(role => {
            if (squad[role] <= 0) return;
            const rc = roleCosts[role];
            breakdownHtml += `
                <div class="cost-role-row">
                    <span class="cost-role-name">${RATE_CARD[role].label}</span>
                    <span class="cost-role-detail">
                        <span class="cost-role-hrs">${rc.hours.toFixed(1)} hrs</span>
                        <span class="cost-role-amt">${formatUsd(Math.round(rc.cost))}</span>
                    </span>
                </div>`;
        });
        costBreakdownEl.innerHTML = breakdownHtml;

        // Cost range
        costOptimisticEl.textContent = formatUsd(Math.round(totalCost * 0.8));
        costLikelyEl.textContent = formatUsd(Math.round(totalCost));
        costPessimisticEl.textContent = formatUsd(Math.round(totalCost * 1.4));

        // Update customer outcomes
        updateCustomerOutcomes(totalCost, totalHours, fib, squadSize, values, roleHours);
    }

    function updateCustomerOutcomes(devCost, totalHours, storyPoints, squadSize, categoryValues, roleHours) {
        // --- TCO ---
        const annualMaintenance = devCost * MAINTENANCE_RATE;
        const annualInfra = devCost * INFRA_RATE;
        const tco1yr = devCost + annualMaintenance + annualInfra;
        const tco3yr = devCost + (annualMaintenance + annualInfra) * 3;

        const tcoDevEl = document.getElementById('tco-dev-cost');
        const tcoMaintEl = document.getElementById('tco-maintenance');
        const tcoInfraEl = document.getElementById('tco-infra');
        const tco1yrEl = document.getElementById('tco-1yr');
        const tco3yrEl = document.getElementById('tco-3yr');

        if (tcoDevEl) tcoDevEl.textContent = formatUsd(Math.round(devCost));
        if (tcoMaintEl) tcoMaintEl.textContent = formatUsd(Math.round(annualMaintenance)) + '/yr';
        if (tcoInfraEl) tcoInfraEl.textContent = formatUsd(Math.round(annualInfra)) + '/yr';
        if (tco1yrEl) tco1yrEl.textContent = formatUsd(Math.round(tco1yr));
        if (tco3yrEl) tco3yrEl.textContent = formatUsd(Math.round(tco3yr));

        // --- Throughput ---
        const sprintCapacity = squadSize * SPRINT_HOURS;
        const hrsPerSp = getHoursPerSp();
        const velocity = sprintCapacity > 0 && hrsPerSp > 0 ? Math.floor(sprintCapacity / hrsPerSp) : 0;
        const sprintsNeeded = velocity > 0 ? Math.ceil(storyPoints / velocity) : (storyPoints > 0 ? 1 : 0);
        const weeksToDeliver = sprintsNeeded * 2;
        const utilization = sprintCapacity > 0 ? Math.min(100, Math.round((totalHours / sprintCapacity) * 100)) : 0;

        const tpCapEl = document.getElementById('tp-sprint-capacity');
        const tpVelEl = document.getElementById('tp-velocity');
        const tpSprintsEl = document.getElementById('tp-sprints-needed');
        const tpTimelineEl = document.getElementById('tp-timeline');
        const tpUtilEl = document.getElementById('tp-utilization');

        if (tpCapEl) tpCapEl.textContent = sprintCapacity + ' hrs';
        if (tpVelEl) tpVelEl.textContent = velocity + ' SP';
        if (tpSprintsEl) tpSprintsEl.textContent = sprintsNeeded;
        if (tpTimelineEl) tpTimelineEl.textContent = weeksToDeliver + (weeksToDeliver === 1 ? ' week' : ' weeks');
        if (tpUtilEl) tpUtilEl.textContent = utilization + '%';

        // --- Quality ---
        // Quality score is composed of:
        //   1. QA coverage ratio (QA hours / total hours) — 30% weight
        //   2. Clarity score (inverse of clarity value, lower = clearer) — 30% weight
        //   3. Confidence score (inverse of confidence value, lower = more confident) — 25% weight
        //   4. Squad balance (having diverse roles) — 15% weight

        const qaHours = roleHours['qa'] || 0;
        const qaRatio = totalHours > 0 ? qaHours / totalHours : 0;
        const qaCoverageScore = Math.min(1, qaRatio / 0.25); // 25% QA allocation = perfect score

        const clarityVal = categoryValues.clarity || 0;
        const clarityScore = 1 - (clarityVal / MAX_PER_CATEGORY);

        const confidenceVal = categoryValues.confidence || 0;
        const confidenceScore = 1 - (confidenceVal / MAX_PER_CATEGORY);

        const squad = getSquad();
        const activeRoles = ROLES.filter(r => squad[r] > 0).length;
        const balanceScore = Math.min(1, activeRoles / 4); // 4+ roles = balanced

        const qualityPct = Math.round(
            (qaCoverageScore * 0.30 + clarityScore * 0.30 + confidenceScore * 0.25 + balanceScore * 0.15) * 100
        );

        let grade, gradeClass;
        if (qualityPct >= 90) { grade = 'A'; gradeClass = 'grade-a'; }
        else if (qualityPct >= 75) { grade = 'B'; gradeClass = 'grade-b'; }
        else if (qualityPct >= 60) { grade = 'C'; gradeClass = 'grade-c'; }
        else if (qualityPct >= 40) { grade = 'D'; gradeClass = 'grade-d'; }
        else { grade = 'F'; gradeClass = 'grade-f'; }

        const gradeEl = document.getElementById('quality-grade');
        const pctEl = document.getElementById('quality-pct');
        const qRatioEl = document.getElementById('q-qa-ratio');
        const qClarityEl = document.getElementById('q-clarity');
        const qConfEl = document.getElementById('q-confidence');
        const qRiskEl = document.getElementById('q-risk');
        const qDefectEl = document.getElementById('q-defect-prob');

        if (gradeEl) {
            gradeEl.textContent = grade;
            gradeEl.className = 'quality-grade ' + gradeClass;
        }
        if (pctEl) pctEl.textContent = qualityPct + '%';
        if (qRatioEl) qRatioEl.textContent = Math.round(qaRatio * 100) + '%';

        // Clarity label
        if (qClarityEl) {
            if (clarityVal <= 0) qClarityEl.textContent = 'Crystal Clear';
            else if (clarityVal <= 1) qClarityEl.textContent = 'High';
            else if (clarityVal <= 3) qClarityEl.textContent = 'Moderate';
            else if (clarityVal <= 5) qClarityEl.textContent = 'Low';
            else qClarityEl.textContent = 'Very Low';
        }

        // Confidence label
        if (qConfEl) {
            if (confidenceVal <= 0) qConfEl.textContent = 'Very High';
            else if (confidenceVal <= 1) qConfEl.textContent = 'High';
            else if (confidenceVal <= 3) qConfEl.textContent = 'Moderate';
            else if (confidenceVal <= 5) qConfEl.textContent = 'Low';
            else qConfEl.textContent = 'Very Low';
        }

        // Risk level
        let riskLabel, riskClass;
        if (qualityPct >= 75) { riskLabel = 'Low'; riskClass = 'risk-low'; }
        else if (qualityPct >= 55) { riskLabel = 'Medium'; riskClass = 'risk-medium'; }
        else if (qualityPct >= 35) { riskLabel = 'High'; riskClass = 'risk-high'; }
        else { riskLabel = 'Critical'; riskClass = 'risk-critical'; }

        if (qRiskEl) {
            qRiskEl.textContent = riskLabel;
            qRiskEl.className = 'outcome-metric-val ' + riskClass;
        }

        // Defect probability (inverse of quality)
        let defectLabel, defectClass;
        if (qualityPct >= 80) { defectLabel = 'Low'; defectClass = 'risk-low'; }
        else if (qualityPct >= 60) { defectLabel = 'Moderate'; defectClass = 'risk-medium'; }
        else if (qualityPct >= 40) { defectLabel = 'High'; defectClass = 'risk-high'; }
        else { defectLabel = 'Very High'; defectClass = 'risk-critical'; }

        if (qDefectEl) {
            qDefectEl.textContent = defectLabel;
            qDefectEl.className = 'outcome-metric-val ' + defectClass;
        }

    // Get current values from radio buttons
    function getValues() {
        const values = {};
        CATEGORIES.forEach(cat => {
            const checked = document.querySelector(`input[name="${cat}"]:checked`);
            values[cat] = checked ? parseInt(checked.value, 10) : 0;
        });
        return values;
    }

    // Calculate total raw score
    function calculateTotal(values) {
        return CATEGORIES.reduce((sum, cat) => sum + (values[cat] || 0), 0);
    }

    // Update the results panel
    function updateResults() {
        const values = getValues();
        const total = calculateTotal(values);
        const fib = nearestFibonacci(total);
        const tshirt = getTshirtSize(fib);

        // Animate the total number
        resultTotal.textContent = total;
        resultTotal.style.transform = 'scale(1.1)';
        setTimeout(() => { resultTotal.style.transform = 'scale(1)'; }, 200);

        fibValue.textContent = fib;
        tshirtValue.textContent = tshirt;

        // Update breakdown bars
        CATEGORIES.forEach(cat => {
            const bar = document.querySelector(`.breakdown-bar[data-cat="${cat}"]`);
            const val = document.querySelector(`.breakdown-val[data-cat="${cat}"]`);
            if (bar && val) {
                const pct = MAX_PER_CATEGORY > 0 ? (values[cat] / MAX_PER_CATEGORY) * 100 : 0;
                bar.style.width = pct + '%';
                val.textContent = values[cat];
            }
        });

        // Update cost estimate
        updateCostEstimate();
    }

    // Set radio values programmatically
    function setValues(values) {
        CATEGORIES.forEach(cat => {
            const targetValue = values[cat] !== undefined ? values[cat] : 0;
            const radios = document.querySelectorAll(`input[name="${cat}"]`);
            let matched = false;
            radios.forEach(radio => {
                if (parseInt(radio.value, 10) === targetValue) {
                    radio.checked = true;
                    matched = true;
                }
            });
            // If no exact match, pick the closest available option
            if (!matched && radios.length > 0) {
                let closestRadio = radios[0];
                let closestDiff = Math.abs(parseInt(radios[0].value, 10) - targetValue);
                radios.forEach(radio => {
                    const diff = Math.abs(parseInt(radio.value, 10) - targetValue);
                    if (diff < closestDiff) {
                        closestDiff = diff;
                        closestRadio = radio;
                    }
                });
                closestRadio.checked = true;
            }
        });
        updateResults();
    }

    // Reset to defaults
    function resetAll() {
        setValues({ outcome: 2, impact: 1, reach: 1, scope: 1, clarity: 0, confidence: 0 });
        // Clear active preset
        document.querySelectorAll('.preset-btn').forEach(btn => btn.classList.remove('active'));
        // Reset squad
        ROLES.forEach(role => {
            const valEl = document.querySelector(`.stepper-val[data-role="${role}"]`);
            if (valEl) valEl.textContent = DEFAULT_SQUAD[role];
        });
        // Reset rates to defaults
        ROLES.forEach(role => {
            const defaultRate = RATE_CARD[role].defaultRate;
            const sqInput = document.querySelector(`.squad-rate-input[data-role="${role}"]`);
            const rcInput = document.querySelector(`.rc-rate-input[data-role="${role}"]`);
            if (sqInput) sqInput.value = defaultRate;
            if (rcInput) rcInput.value = defaultRate;
            updateDailyWeekly(role, defaultRate);
        });
        // Reset hours per SP
        hoursPerSpSlider.value = 6;
        hoursPerSpValEl.textContent = '6 hrs';
        updateCostEstimate();
    }

    // Listen for any radio change
    CATEGORIES.forEach(cat => {
        document.querySelectorAll(`input[name="${cat}"]`).forEach(radio => {
            radio.addEventListener('change', () => {
                // Clear active preset highlight
                document.querySelectorAll('.preset-btn').forEach(btn => btn.classList.remove('active'));
                updateResults();
            });
        });
    });

    // Preset buttons
    document.querySelectorAll('.preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const presetKey = btn.getAttribute('data-preset');
            const preset = PRESETS[presetKey];
            if (preset) {
                document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                setValues(preset);
            }
        });
    });

    // --- Squad stepper buttons ---
    document.querySelectorAll('.stepper-plus').forEach(btn => {
        btn.addEventListener('click', () => {
            const role = btn.getAttribute('data-role');
            const valEl = document.querySelector(`.stepper-val[data-role="${role}"]`);
            const current = parseInt(valEl.textContent, 10);
            if (current < 10) {
                valEl.textContent = current + 1;
                updateCostEstimate();
            }
        });
    });

    document.querySelectorAll('.stepper-minus').forEach(btn => {
        btn.addEventListener('click', () => {
            const role = btn.getAttribute('data-role');
            const valEl = document.querySelector(`.stepper-val[data-role="${role}"]`);
            const current = parseInt(valEl.textContent, 10);
            if (current > 0) {
                valEl.textContent = current - 1;
                updateCostEstimate();
            }
        });
    });

    // Hours per story point slider
    hoursPerSpSlider.addEventListener('input', () => {
        hoursPerSpValEl.textContent = hoursPerSpSlider.value + ' hrs';
        updateCostEstimate();
    });

    // --- Configurable Rate Card ---
    // Sync: squad rate input -> rate card table input, update daily/weekly
    function syncRateFromSquad(role, rate) {
        const rcInput = document.querySelector(`.rc-rate-input[data-role="${role}"]`);
        if (rcInput && parseFloat(rcInput.value) !== rate) {
            rcInput.value = rate;
        }
        updateDailyWeekly(role, rate);
    }

    // Sync: rate card table input -> squad rate input, update daily/weekly
    function syncRateFromTable(role, rate) {
        const sqInput = document.querySelector(`.squad-rate-input[data-role="${role}"]`);
        if (sqInput && parseFloat(sqInput.value) !== rate) {
            sqInput.value = rate;
        }
        updateDailyWeekly(role, rate);
    }

    // Update daily & weekly columns in rate card table
    function updateDailyWeekly(role, rate) {
        const daily = document.querySelector(`.rc-daily[data-role="${role}"]`);
        const weekly = document.querySelector(`.rc-weekly[data-role="${role}"]`);
        if (daily) daily.textContent = formatUsd(Math.round(rate * 8));
        if (weekly) weekly.textContent = formatUsd(Math.round(rate * 40));
    }

    // Squad rate input change listeners
    document.querySelectorAll('.squad-rate-input').forEach(input => {
        input.addEventListener('input', () => {
            const role = input.getAttribute('data-role');
            const rate = parseFloat(input.value) || 0;
            syncRateFromSquad(role, rate);
            updateCostEstimate();
        });
    });

    // Rate card table input change listeners
    document.querySelectorAll('.rc-rate-input').forEach(input => {
        input.addEventListener('input', () => {
            const role = input.getAttribute('data-role');
            const rate = parseFloat(input.value) || 0;
            syncRateFromTable(role, rate);
            updateCostEstimate();
        });
    });

    // Reset rates to defaults
    const resetRatesBtn = document.getElementById('reset-rates-btn');
    if (resetRatesBtn) {
        resetRatesBtn.addEventListener('click', () => {
            ROLES.forEach(role => {
                const defaultRate = RATE_CARD[role].defaultRate;
                const sqInput = document.querySelector(`.squad-rate-input[data-role="${role}"]`);
                const rcInput = document.querySelector(`.rc-rate-input[data-role="${role}"]`);
                if (sqInput) sqInput.value = defaultRate;
                if (rcInput) rcInput.value = defaultRate;
                updateDailyWeekly(role, defaultRate);
            });
            updateCostEstimate();
        });
    }

    // Reset button
    resetBtn.addEventListener('click', resetAll);

    // --- History ---
    function loadHistory() {
        try {
            return JSON.parse(localStorage.getItem('sp_history') || '[]');
        } catch {
            return [];
        }
    }

    function saveHistory(history) {
        localStorage.setItem('sp_history', JSON.stringify(history));
    }

    function renderHistory() {
        const history = loadHistory();
        if (history.length === 0) {
            historyList.innerHTML = '<p class="history-empty">No estimates saved yet. Click "Save Estimate" to log one.</p>';
            return;
        }

        historyList.innerHTML = history.map((item, index) => {
            const name = item.name || 'Untitled Story';
            return `
                <div class="history-item">
                    <span class="history-item-name" title="${name}">${name}</span>
                    <span>
                        <span class="history-item-pts">${item.fibonacci}</span>
                        <span class="history-item-fib">(raw ${item.raw})</span>
                    </span>
                    <button class="history-item-delete" data-index="${index}" title="Remove">&times;</button>
                </div>
            `;
        }).join('');

        // Delete buttons
        historyList.querySelectorAll('.history-item-delete').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.getAttribute('data-index'), 10);
                const h = loadHistory();
                h.splice(idx, 1);
                saveHistory(h);
                renderHistory();
            });
        });
    }

    // Save estimate
    saveBtn.addEventListener('click', () => {
        const values = getValues();
        const total = calculateTotal(values);
        const fib = nearestFibonacci(total);
        const name = storyNameInput.value.trim() || 'Untitled Story';

        const history = loadHistory();
        history.unshift({
            name: name,
            raw: total,
            fibonacci: fib,
            tshirt: getTshirtSize(fib),
            values: values,
            timestamp: Date.now()
        });

        // Keep max 20 entries
        if (history.length > 20) history.pop();

        saveHistory(history);
        renderHistory();
        storyNameInput.value = '';
    });

    // Clear history
    clearHistoryBtn.addEventListener('click', () => {
        localStorage.removeItem('sp_history');
        renderHistory();
    });

    // --- Navbar (shared logic for calculator page) ---
    const navbar = document.getElementById('navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    const navToggle = document.getElementById('nav-toggle');
    const navLinks = document.getElementById('nav-links');
    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            navLinks.classList.toggle('open');
        });
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('open');
            });
        });
    }

    // Initial render
    updateResults();
    renderHistory();

})();
