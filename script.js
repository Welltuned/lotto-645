const results = document.querySelector('#results');
const button = document.querySelector('#generate');
const luckyInput = document.querySelector('#lucky-number');
const luckyRandomBtn = document.querySelector('#lucky-random');
const luckyClearBtn = document.querySelector('#lucky-clear');

const colorFor = n => n <= 10 ? 'c1' : n <= 20 ? 'c2' : n <= 30 ? 'c3' : n <= 40 ? 'c4' : 'c5';

function getLuckyNumber() {
  if (!luckyInput) return null;
  const val = parseInt(luckyInput.value, 10);
  if (!isNaN(val) && val >= 1 && val <= 45) {
    return val;
  }
  return null;
}

function makeGame(forcedLuckyNum = null, excludedNumber = null) {
  const nums = new Set();
  if (forcedLuckyNum !== null) {
    nums.add(forcedLuckyNum);
  }
  while (nums.size < 6) {
    const number = Math.floor(Math.random() * 45) + 1;
    if (number !== excludedNumber) nums.add(number);
  }
  return [...nums].sort((a, b) => a - b);
}

function shuffle(arr, rng = Math.random) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickLuckyGames() {
  const count = Math.floor(Math.random() * 3) + 3;
  return new Set(shuffle([1, 2, 3, 4, 5]).slice(0, count));
}

function generate() {
  results.replaceChildren();
  const luckyNum = getLuckyNumber();

  // 행운의 숫자가 있으면 5게임 중 3~5게임(최소 3게임 보장)을 무작위로 선택하여 포함
  const luckyGameIndices = luckyNum === null ? new Set() : pickLuckyGames();

  for (let i = 1; i <= 5; i++) {
    const shouldIncludeLucky = luckyGameIndices.has(i);
    const gameNumbers = shouldIncludeLucky ? makeGame(luckyNum) : makeGame(null, luckyNum);
    const hasLuckyBall = luckyNum !== null && gameNumbers.includes(luckyNum);

    const row = document.createElement('div');
    row.className = `game ${hasLuckyBall ? 'has-lucky' : ''}`;
    row.style.animationDelay = `${(i - 1) * 55}ms`;

    const label = document.createElement('div');
    label.className = 'game-label';
    label.innerHTML = `LUCKY<strong>GAME 0${i}</strong>${hasLuckyBall ? '<span class="lucky-badge">★ 행운수</span>' : ''}`;

    const balls = document.createElement('div');
    balls.className = 'balls';

    gameNumbers.forEach((number, index) => {
      const isLuckyBall = luckyNum !== null && number === luckyNum;
      const ball = document.createElement('span');
      ball.className = `ball ${colorFor(number)} ${isLuckyBall ? 'is-lucky' : ''}`;
      ball.textContent = String(number).padStart(2, '0');
      ball.style.animationDelay = `${(i - 1) * 55 + index * 45}ms`;
      if (isLuckyBall) {
        ball.title = `행운의 숫자: ${number}`;
      }
      balls.append(ball);
    });

    row.append(label, balls);
    results.append(row);
  }

  button.innerHTML = '↻ &nbsp; 다시 생성하기';
}

if (luckyRandomBtn) {
  luckyRandomBtn.addEventListener('click', () => {
    luckyInput.value = Math.floor(Math.random() * 45) + 1;
    generate();
  });
}

if (luckyClearBtn) {
  luckyClearBtn.addEventListener('click', () => {
    luckyInput.value = '';
    generate();
  });
}

if (luckyInput) {
  luckyInput.addEventListener('input', () => {
    const val = parseInt(luckyInput.value, 10);
    if (val > 45) luckyInput.value = 45;
    if (val < 1 && luckyInput.value !== '') luckyInput.value = 1;
  });

  luckyInput.addEventListener('change', generate);
  luckyInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      generate();
    }
  });
}

button.addEventListener('click', generate);
generate();

// 다크 모드 / 화이트 모드 테마 관리
const themeToggleBtn = document.querySelector('#theme-toggle');
const themeModeName = document.querySelector('.theme-mode-name');
const themeMetaTag = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const isDark = theme === 'dark';

  if (themeToggleBtn) {
    const nextActionLabel = isDark ? '화이트 모드로 전환' : '다크 모드로 전환';
    themeToggleBtn.setAttribute('aria-label', nextActionLabel);
    themeToggleBtn.setAttribute('title', nextActionLabel);
  }
  if (themeModeName) {
    themeModeName.textContent = isDark ? '다크' : '화이트';
  }
  if (themeMetaTag) {
    themeMetaTag.setAttribute('content', isDark ? '#10141f' : '#edf1fa');
  }
}

function initTheme() {
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem('lotto_theme');
  } catch (e) {}

  const systemPrefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
  const initialTheme = savedTheme || document.documentElement.getAttribute('data-theme') || (systemPrefersLight ? 'light' : 'dark');
  applyTheme(initialTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('lotto_theme', nextTheme);
      } catch (e) {}
      applyTheme(nextTheme);
    });
  }

  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      let hasManualPref = false;
      try {
        hasManualPref = !!localStorage.getItem('lotto_theme');
      } catch (err) {}
      if (!hasManualPref) {
        applyTheme(e.matches ? 'dark' : 'light');
      }
    });
  }
}

initTheme();
