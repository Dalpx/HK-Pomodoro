const DEFAULT_SETTINGS = {
    workMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    totalCycles: 4
};

const STORAGE_KEY = 'hk-pomodoro-settings';

const PHASE_LABELS = {
    idle: 'Listo',
    work: 'Trabajo',
    shortBreak: 'Descanso corto',
    longBreak: 'Descanso largo'
};

const state = {
    phase: 'idle',
    remainingSeconds: DEFAULT_SETTINGS.workMinutes * 60,
    currentCycle: 1,
    completedCycles: 0,
    isRunning: false,
    settings: { ...DEFAULT_SETTINGS }
};

let intervalId = null;

const timeDisplay = document.getElementById('timeDisplay');
const phaseDisplay = document.getElementById('phaseDisplay');
const cyclesContainer = document.getElementById('cyclesContainer');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const settingsButton = document.getElementById('settingsButton');
const settingsModal = document.getElementById('settingsModal');
const settingsForm = document.getElementById('settingsForm');
const settingsCloseBtn = document.getElementById('settingsCloseBtn');
const settingsCancelBtn = document.getElementById('settingsCancelBtn');

function loadSettings() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) return;

        const parsed = JSON.parse(stored);
        state.settings = {
            ...DEFAULT_SETTINGS,
            ...parsed
        };
    } catch {
        state.settings = { ...DEFAULT_SETTINGS };
    }
}

function saveSettings() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.settings));
}

function getPhaseDurationSeconds(phase) {
    const { workMinutes, shortBreakMinutes, longBreakMinutes } = state.settings;

    switch (phase) {
        case 'work':
            return workMinutes * 60;
        case 'shortBreak':
            return shortBreakMinutes * 60;
        case 'longBreak':
            return longBreakMinutes * 60;
        default:
            return workMinutes * 60;
    }
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function renderCycleDots() {
    const total = state.settings.totalCycles;
    cyclesContainer.innerHTML = '';

    for (let i = 0; i < total; i++) {
        const dot = document.createElement('div');
        dot.classList.add('cycle-dot');

        if (i < state.completedCycles) {
            dot.classList.add('active');
        } else if (state.phase === 'work' && i === state.currentCycle - 1) {
            dot.classList.add('current');
        }

        cyclesContainer.appendChild(dot);
    }
}

function updateUI() {
    timeDisplay.textContent = formatTime(state.remainingSeconds);
    phaseDisplay.textContent = PHASE_LABELS[state.phase];

    startBtn.disabled = state.isRunning;
    pauseBtn.disabled = !state.isRunning;
    resetBtn.disabled = state.phase === 'idle' && !state.isRunning;

    renderCycleDots();

    const phaseLabel = PHASE_LABELS[state.phase];
    document.title = state.phase === 'idle'
        ? 'Hollow Knight Pomodoro'
        : `${formatTime(state.remainingSeconds)} · ${phaseLabel} · HK Pomodoro`;
}

function clearIntervalTimer() {
    if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
    }
}

function tick() {
    if (state.remainingSeconds <= 0) return;

    state.remainingSeconds -= 1;
    updateUI();

    if (state.remainingSeconds <= 0) {
        onPhaseComplete();
    }
}

function startInterval() {
    clearIntervalTimer();
    intervalId = setInterval(tick, 1000);
}

function startTimer() {
    if (state.phase === 'idle') {
        state.phase = 'work';
        state.remainingSeconds = getPhaseDurationSeconds('work');
    }

    state.isRunning = true;
    startInterval();
    updateUI();
}

function pauseTimer() {
    state.isRunning = false;
    clearIntervalTimer();
    updateUI();
}

function resetTimer() {
    state.isRunning = false;
    clearIntervalTimer();
    state.phase = 'idle';
    state.currentCycle = 1;
    state.completedCycles = 0;
    state.remainingSeconds = getPhaseDurationSeconds('work');
    updateUI();
}

function onPhaseComplete() {
    const { totalCycles } = state.settings;

    if (state.phase === 'work') {
        state.completedCycles = state.currentCycle;

        if (state.currentCycle >= totalCycles) {
            state.phase = 'longBreak';
            state.remainingSeconds = getPhaseDurationSeconds('longBreak');
        } else {
            state.phase = 'shortBreak';
            state.remainingSeconds = getPhaseDurationSeconds('shortBreak');
        }
    } else if (state.phase === 'shortBreak') {
        state.currentCycle += 1;
        state.phase = 'work';
        state.remainingSeconds = getPhaseDurationSeconds('work');
    } else if (state.phase === 'longBreak') {
        state.phase = 'idle';
        state.currentCycle = 1;
        state.completedCycles = 0;
        state.remainingSeconds = getPhaseDurationSeconds('work');
        state.isRunning = false;
        clearIntervalTimer();
        updateUI();
        return;
    }

    updateUI();
}

function populateSettingsForm() {
    document.getElementById('workMinutes').value = state.settings.workMinutes;
    document.getElementById('shortBreakMinutes').value = state.settings.shortBreakMinutes;
    document.getElementById('longBreakMinutes').value = state.settings.longBreakMinutes;
    document.getElementById('totalCycles').value = state.settings.totalCycles;
}

function openSettings() {
    populateSettingsForm();
    settingsModal.classList.add('is-open');
    settingsModal.setAttribute('aria-hidden', 'false');
    document.getElementById('workMinutes').focus();
}

function closeSettings() {
    settingsModal.classList.remove('is-open');
    settingsModal.setAttribute('aria-hidden', 'true');
    settingsButton.focus();
}

function validateSettings(values) {
    const workMinutes = Number(values.workMinutes);
    const shortBreakMinutes = Number(values.shortBreakMinutes);
    const longBreakMinutes = Number(values.longBreakMinutes);
    const totalCycles = Number(values.totalCycles);

    if (
        !Number.isFinite(workMinutes) || workMinutes < 1 ||
        !Number.isFinite(shortBreakMinutes) || shortBreakMinutes < 1 ||
        !Number.isFinite(longBreakMinutes) || longBreakMinutes < 1 ||
        !Number.isInteger(totalCycles) || totalCycles < 1 || totalCycles > 8
    ) {
        return null;
    }

    return { workMinutes, shortBreakMinutes, longBreakMinutes, totalCycles };
}

function applySettingsFromForm(event) {
    event.preventDefault();

    const validated = validateSettings({
        workMinutes: document.getElementById('workMinutes').value,
        shortBreakMinutes: document.getElementById('shortBreakMinutes').value,
        longBreakMinutes: document.getElementById('longBreakMinutes').value,
        totalCycles: document.getElementById('totalCycles').value
    });

    if (!validated) return;

    state.settings = validated;
    saveSettings();

    if (state.phase === 'idle' && !state.isRunning) {
        state.remainingSeconds = getPhaseDurationSeconds('work');
    }

    if (state.currentCycle > state.settings.totalCycles) {
        state.currentCycle = state.settings.totalCycles;
    }

    if (state.completedCycles > state.settings.totalCycles) {
        state.completedCycles = state.settings.totalCycles;
    }

    updateUI();
    closeSettings();
}

function initPomodoro() {
    loadSettings();
    state.remainingSeconds = getPhaseDurationSeconds('work');

    startBtn.addEventListener('click', startTimer);
    pauseBtn.addEventListener('click', pauseTimer);
    resetBtn.addEventListener('click', resetTimer);

    settingsButton.addEventListener('click', openSettings);
    settingsCloseBtn.addEventListener('click', closeSettings);
    settingsCancelBtn.addEventListener('click', closeSettings);
    settingsForm.addEventListener('submit', applySettingsFromForm);

    settingsModal.addEventListener('click', (event) => {
        if (event.target === settingsModal) {
            closeSettings();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && settingsModal.classList.contains('is-open')) {
            closeSettings();
        }
    });

    updateUI();
}

initPomodoro();
