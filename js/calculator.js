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

    // Category names for display
    const CATEGORIES = ['complexity', 'ui', 'data', 'testing', 'risk', 'dependencies'];
    const MAX_PER_CATEGORY = 8;

    // Presets: values for each category
    const PRESETS = {
        'bugfix': { complexity: 3, ui: 0, data: 1, testing: 2, risk: 1, dependencies: 0 },
        'ui-tweak': { complexity: 1, ui: 2, data: 0, testing: 0, risk: 0, dependencies: 0 },
        'new-feature': { complexity: 5, ui: 4, data: 3, testing: 2, risk: 1, dependencies: 1 },
        'api-integration': { complexity: 3, ui: 1, data: 5, testing: 2, risk: 1, dependencies: 1 },
        'refactor': { complexity: 5, ui: 0, data: 1, testing: 2, risk: 3, dependencies: 1 },
        'migration': { complexity: 5, ui: 1, data: 8, testing: 4, risk: 5, dependencies: 2 },
        'auth-flow': { complexity: 5, ui: 4, data: 3, testing: 4, risk: 3, dependencies: 1 },
        'spike': { complexity: 2, ui: 0, data: 1, testing: 0, risk: 5, dependencies: 0 }
    };

    // DOM references
    const resultTotal = document.getElementById('result-total');
    const fibValue = document.getElementById('fib-value');
    const tshirtValue = document.getElementById('tshirt-value');
    const resetBtn = document.getElementById('reset-btn');
    const saveBtn = document.getElementById('save-btn');
    const storyNameInput = document.getElementById('story-name');
    const historyList = document.getElementById('history-list');
    const clearHistoryBtn = document.getElementById('clear-history');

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
        setValues({ complexity: 3, ui: 2, data: 1, testing: 1, risk: 0, dependencies: 0 });
        // Clear active preset
        document.querySelectorAll('.preset-btn').forEach(btn => btn.classList.remove('active'));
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
