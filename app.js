import Chart from "chartjs";

const target = document.getElementById('target');
const attemptNumEl = document.getElementById('attemptNum');
const lastResultEl = document.getElementById('lastResult');
const resultsSection = document.getElementById('results');
const resultsList = document.getElementById('resultsList');
const resetBtn = document.getElementById('resetBtn');
const ctx = document.getElementById('resultsChart').getContext('2d');

let state = 'idle'; // idle | waiting | click
let timerId = null;
let startTime = 0;
let attempts = [];
let attemptIndex = 0;
const TOTAL = 5;
let chart = null;

function randDelay() {
  return 1000 + Math.floor(Math.random() * 4000); // 1-5s
}

function setTargetText(txt, cls = '') {
  target.textContent = txt;
  target.className = 'target' + (cls ? ` ${cls}` : '');
}

function startRound() {
  setTargetText('Wait');
  state = 'waiting';
  const delay = randDelay();
  timerId = setTimeout(() => {
    state = 'click';
    startTime = performance.now();
    setTargetText('Click', 'click');
  }, delay);
}

function abortWaitingTooSoon() {
  clearTimeout(timerId);
  setTargetText('Too Soon', '');
  state = 'idle';
  setTimeout(() => {
    setTargetText('Wait');
    // restart the same attempt (do not increment attemptIndex)
    startRound();
  }, 800);
}

function recordResult(ms) {
  attempts.push(ms);
  attemptIndex++;
  attemptNumEl.textContent = attemptIndex;
  lastResultEl.textContent = `${ms} ms`;

  setTargetText(`${ms} ms`);
  state = 'idle';
  if (attemptIndex >= TOTAL) {
    showResults();
  } else {
    setTimeout(startRound, 900);
  }
}

function showResults() {
  // populate list
  resultsList.innerHTML = '';
  attempts.forEach((v, i) => {
    const li = document.createElement('li');
    li.textContent = `#${i + 1}: ${v} ms`;
    resultsList.appendChild(li);
  });

  // build chart
  const labels = attempts.map((_, i) => `Try ${i + 1}`);
  const data = attempts.slice(); // ms values

  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Reaction (ms)',
        data,
        borderColor: '#0a84ff',
        backgroundColor: 'rgba(10,132,255,0.12)',
        tension: 0.25,
        pointRadius: 6
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: { beginAtZero: true, suggestedMax: Math.max(...data) + 100 }
      },
      plugins: { legend: { display: false } }
    }
  });

  resultsSection.classList.remove('hidden');
}

target.addEventListener('click', () => {
  if (state === 'waiting') {
    // clicked too early
    abortWaitingTooSoon();
    return;
  }
  if (state === 'click') {
    const ms = Math.round(performance.now() - startTime);
    recordResult(ms);
    return;
  }
  // idle: start the first round (or after reset)
  if (attemptIndex < TOTAL) {
    startRound();
  }
});

resetBtn.addEventListener('click', () => {
  // reset everything
  clearTimeout(timerId);
  state = 'idle';
  attempts = [];
  attemptIndex = 0;
  attemptNumEl.textContent = '0';
  lastResultEl.textContent = '—';
  resultsSection.classList.add('hidden');
  setTargetText('Wait');
  if (chart) {
    chart.destroy();
    chart = null;
  }
});

// initialize
setTargetText('Wait');
attemptNumEl.textContent = '0';
lastResultEl.textContent = '—';