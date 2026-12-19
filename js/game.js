// Hidden Manor — Core Game Logic (Adult Difficulty, 10 Levels, European Themes + PHP/MySQL)

(() => {
  'use strict';

  const LEVELS = {
    1: { objects: 35, targets: 5, time: 75, theme: 'paris', lantern: false },
    2: { objects: 50, targets: 7, time: 70, theme: 'paris', lantern: false },
    3: { objects: 65, targets: 9, time: 65, theme: 'venice', lantern: false },
    4: { objects: 72, targets: 10, time: 62, theme: 'venice', lantern: false },
    5: { objects: 80, targets: 11, time: 60, theme: 'venice', lantern: false },
    6: { objects: 85, targets: 12, time: 55, theme: 'alpine', lantern: false },
    7: { objects: 90, targets: 12, time: 52, theme: 'alpine', lantern: false },
    8: { objects: 95, targets: 13, time: 50, theme: 'midnight', lantern: true },
    9: { objects: 100, targets: 14, time: 48, theme: 'midnight', lantern: true },
    10: { objects: 105, targets: 15, time: 45, theme: 'midnight', lantern: true }
  };

  const MAX_LEVEL = 10;
  const WRONG_PENALTY_SEC = 5;
  const MAX_HINTS = 3;
  const COMBO_WINDOW_MS = 4500;
  const LOCAL_NAME_KEY = 'hm_player_name';
  const LOCAL_LB_KEY = 'hm_local_leaderboard';

  // Use PHP backend only on local/XAMPP servers (avoids 404 console errors on static portals like CrazyGames/Vercel)
  const USE_PHP_BACKEND =
    window.location.protocol !== 'file:' &&
    /^(localhost|127\.0\.0\.1|0\.0\.0\.0|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(window.location.hostname);

  function notifyCrazyGames(eventName) {
    try {
      const sdk = window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.game;
      if (sdk && typeof sdk[eventName] === 'function') {
        sdk[eventName]();
      }
    } catch (e) {}
  }

  function loadLocalName() {
    try {
      return (localStorage.getItem(LOCAL_NAME_KEY) || '').slice(0, 20);
    } catch (e) {
      return '';
    }
  }

  function saveLocalName(name) {
    try {
      localStorage.setItem(LOCAL_NAME_KEY, name);
    } catch (e) {}
  }

  function saveLocalScore(entry) {
    try {
      const existing = JSON.parse(localStorage.getItem(LOCAL_LB_KEY) || '[]');
      const list = Array.isArray(existing) ? existing : [];
      list.push(entry);
      list.sort((a, b) => (b.score - a.score) || (b.level - a.level) || (b.timeRemaining - a.timeRemaining));
      localStorage.setItem(LOCAL_LB_KEY, JSON.stringify(list.slice(0, 10)));
    } catch (e) {}
  }

  function getLocalLeaderboard() {
    try {
      const existing = JSON.parse(localStorage.getItem(LOCAL_LB_KEY) || '[]');
      return Array.isArray(existing) ? existing.slice(0, 10) : [];
    } catch (e) {
      return [];
    }
  }

  const SCENE_IMAGES = {
    paris: 'images/scenes/paris_cafe.jpg',
    venice: 'images/scenes/venice_study.jpg',
    alpine: 'images/scenes/alpine_manor.jpg',
    midnight: 'images/scenes/midnight_gallery.jpg'
  };

  const state = {
    playerName: '',
    level: 1,
    timeRemaining: 75,
    hintsRemaining: MAX_HINTS,
    wrongClicks: 0,
    hintsUsed: 0,
    combo: 0,
    comboBonus: 0,
    lastFindAt: 0,
    score: 0,
    paused: false,
    running: false,
    timerId: null,
    targets: [],
    foundIds: new Set(),
    placedItems: [],
    hintTimeoutId: null,
    previousScreen: 'home',
    runId: 0,
    startRequestPromise: null
  };

  // DOM References
  const screens = {
    home: document.getElementById('screen-home'),
    name: document.getElementById('screen-name'),
    game: document.getElementById('screen-game'),
    result: document.getElementById('screen-result'),
    leaderboard: document.getElementById('screen-leaderboard')
  };

  const els = {
    btnPlay: document.getElementById('btn-play'),
    btnHowTo: document.getElementById('btn-how-to'),
    btnHomeLeaderboard: document.getElementById('btn-home-leaderboard'),
    modalHowTo: document.getElementById('modal-how-to'),
    btnCloseHowTo: document.getElementById('btn-close-how-to'),

    nameForm: document.getElementById('name-form'),
    playerNameInput: document.getElementById('player-name-input'),
    nameError: document.getElementById('name-error'),
    btnNameBack: document.getElementById('btn-name-back'),
    btnQuickPlay: document.getElementById('btn-quick-play'),
    btnStartGame: document.getElementById('btn-start-game'),

    hudPlayer: document.getElementById('hud-player'),
    hudLevel: document.getElementById('hud-level'),
    hudFound: document.getElementById('hud-found'),
    hudScore: document.getElementById('hud-score'),
    hudCombo: document.getElementById('hud-combo'),
    hudTimer: document.getElementById('hud-timer'),
    hudHints: document.getElementById('hud-hints'),

    btnHint: document.getElementById('btn-hint'),
    btnPause: document.getElementById('btn-pause'),
    btnRestart: document.getElementById('btn-restart'),
    btnMute: document.getElementById('btn-mute'),
    btnGameHome: document.getElementById('btn-game-home'),

    gameScene: document.getElementById('game-scene'),
    sceneBgImg: document.getElementById('scene-bg-img'),
    sceneObjectsLayer: document.getElementById('scene-objects-layer'),
    lanternOverlay: document.getElementById('lantern-overlay'),
    onboardingTip: document.getElementById('onboarding-tip'),
    sceneFxLayer: document.getElementById('scene-fx-layer'),
    targetBar: document.getElementById('target-bar'),
    flyLayer: document.getElementById('fly-layer'),

    pauseOverlay: document.getElementById('pause-overlay'),
    btnResume: document.getElementById('btn-resume'),
    btnPauseRestart: document.getElementById('btn-pause-restart'),
    btnPauseHome: document.getElementById('btn-pause-home'),

    resultHeading: document.getElementById('result-heading'),
    resultStars: document.getElementById('result-stars'),
    resultScore: document.getElementById('result-score'),
    resultTime: document.getElementById('result-time'),
    resultFound: document.getElementById('result-found'),
    resultMessage: document.getElementById('result-message'),
    resultDbNotice: document.getElementById('result-db-notice'),
    btnNextLevel: document.getElementById('btn-next-level'),
    btnPlayAgain: document.getElementById('btn-play-again'),
    btnResultLeaderboard: document.getElementById('btn-result-leaderboard'),
    btnResultHome: document.getElementById('btn-result-home'),

    leaderboardNotice: document.getElementById('leaderboard-notice'),
    leaderboardBody: document.getElementById('leaderboard-body'),
    btnLeaderboardRefresh: document.getElementById('btn-leaderboard-refresh'),
    btnLeaderboardBack: document.getElementById('btn-leaderboard-back')
  };

  async function apiGet(action, timeoutMs = 3000) {
    if (!USE_PHP_BACKEND) {
      return { ok: false, networkError: true, data: null };
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(`api.php?action=${encodeURIComponent(action)}`, {
        method: 'GET',
        credentials: 'same-origin',
        signal: controller.signal
      });
      const data = await res.json();
      return { ok: res.ok && data.ok !== false, status: res.status, data };
    } catch (err) {
      return { ok: false, networkError: true, data: null };
    } finally {
      clearTimeout(timer);
    }
  }

  async function apiPost(action, body, timeoutMs = 3500) {
    if (!USE_PHP_BACKEND) {
      return { ok: false, networkError: true, data: null };
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(`api.php?action=${encodeURIComponent(action)}`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal
      });
      const data = await res.json();
      return { ok: res.ok && data.ok !== false, status: res.status, data };
    } catch (err) {
      return { ok: false, networkError: true, data: null };
    } finally {
      clearTimeout(timer);
    }
  }

  function showScreen(name) {
    Object.keys(screens).forEach((key) => {
      screens[key].classList.toggle('active', key === name);
    });
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }

  function updateMuteButton() {
    const muted = SoundFX.isMuted();
    els.btnMute.textContent = muted ? '🔇' : '🔊';
    els.btnMute.title = muted ? 'Unmute Sound' : 'Mute Sound';
  }

  function calculateClientScore(level, targetsFound, requiredTargets, timeRemaining, wrongClicks, hintsUsed, comboBonus) {
    const safeCombo = Math.min(Math.max(0, comboBonus), Math.max(0, targetsFound - 1) * 75);
    if (targetsFound < requiredTargets) {
      return Math.max(0, targetsFound * 50 + safeCombo - wrongClicks * 25 - hintsUsed * 25);
    }
    const baseScore = targetsFound * 100;
    const timeBonus = timeRemaining * 15;
    const levelBonus = level * 150;
    const penalty = wrongClicks * 25 + hintsUsed * 50;
    return Math.max(100, baseScore + timeBonus + levelBonus + safeCombo - penalty);
  }

  function calculateStars(level, won, timeRemaining, wrongClicks, hintsUsed) {
    if (!won) return 0;
    const maxTime = LEVELS[level].time;
    const ratio = timeRemaining / maxTime;
    if (ratio >= 0.5 && wrongClicks <= 1 && hintsUsed === 0) return 3;
    if (ratio >= 0.25) return 2;
    return 1;
  }

  function updateHud() {
    const cfg = LEVELS[state.level];
    els.hudPlayer.textContent = state.playerName || 'Player';
    els.hudLevel.textContent = `Level ${state.level}`;
    els.hudFound.textContent = `Found: ${state.foundIds.size} / ${cfg.targets}`;
    els.hudScore.textContent = `Score: ${state.score}`;
    els.hudTimer.textContent = `${state.timeRemaining}s`;
    els.hudTimer.classList.toggle('low', state.timeRemaining <= 15 && state.running);
    els.hudHints.textContent = String(state.hintsRemaining);
    els.btnHint.disabled = !state.running || state.paused || state.hintsRemaining <= 0;

    if (state.combo >= 2 && state.running) {
      els.hudCombo.textContent = `x${state.combo}`;
      els.hudCombo.classList.remove('hidden');
    } else {
      els.hudCombo.classList.add('hidden');
    }
  }

  function stopTimer() {
    if (state.timerId !== null) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function startTimer() {
    stopTimer();
    state.timerId = setInterval(() => {
      if (!state.running || state.paused) return;
      state.timeRemaining = Math.max(0, state.timeRemaining - 1);
      updateHud();
      if (state.timeRemaining <= 0) {
        finishLevel(false);
      }
    }, 1000);
  }

  // Pick targets, then prioritize look-alike distractors from the same groups for an adult challenge
  function selectLevelItems(totalObjects, targetCount) {
    const shuffled = shuffleArray(GAME_OBJECTS);
    const targets = shuffled.slice(0, targetCount);
    const targetIdSet = new Set(targets.map((t) => t.id));
    const targetGroups = new Set(targets.map((t) => t.group));

    const remaining = shuffled.slice(targetCount).filter((item) => !targetIdSet.has(item.id));
    const lookalikes = remaining.filter((item) => targetGroups.has(item.group));
    const others = remaining.filter((item) => !targetGroups.has(item.group));

    const neededDistractors = totalObjects - targetCount;
    const distractors = lookalikes.concat(others).slice(0, neededDistractors);
    return { targets, distractors };
  }

  function buildTargetBar() {
    els.targetBar.innerHTML = '';
    els.targetBar.classList.toggle('compact', state.targets.length >= 9);
    state.targets.forEach((item) => {
      const slot = document.createElement('div');
      slot.className = 'target-slot';
      slot.dataset.id = item.id;

      const visual = createObjectVisual(item, 'target-slot-icon');
      const label = document.createElement('span');
      label.className = 'target-slot-name';
      label.textContent = item.name;

      const tick = document.createElement('span');
      tick.className = 'target-tick';
      tick.textContent = '✓';

      slot.appendChild(visual);
      slot.appendChild(label);
      slot.appendChild(tick);
      els.targetBar.appendChild(slot);
    });
  }

  const SKY_OR_HIGH_IDS = new Set([
    'sun', 'moon', 'star', 'rainbow', 'kite', 'balloon', 'owl', 'butterfly', 'candle', 'bell', 'bulb'
  ]);

  const FLAT_OR_TILT_IDS = new Set([
    'key', 'scissors', 'paperclip', 'quill', 'paintbrush', 'leaf', 'clover', 'coin',
    'spoon', 'letter', 'map', 'baguette', 'banana', 'carrot', 'glasses', 'sunglasses', 'trumpet', 'violin', 'guitar'
  ]);

  function generatePositions(totalCount, targetItems, distractorItems, theme) {
    const rect = els.gameScene.getBoundingClientRect();
    const width = Math.max(280, rect.width || 800);
    const height = Math.max(240, rect.height || 480);

    const baseSize = Math.max(28, Math.min(54, Math.round(Math.sqrt((width * height) / (totalCount * 3.4)))));
    const padX = Math.max(baseSize * 0.65, 22);
    const padY = Math.max(baseSize * 0.65, 22);

    const anchors = shuffleArray(SCENE_ANCHORS[theme] || SCENE_ANCHORS.paris);
    const skyAnchors = anchors.filter((a) => a.type === 'sky' || a.type === 'wall');
    const surfaceAnchors = anchors.filter((a) => a.type === 'ground' || a.type === 'ledge');
    const usedIndices = new Set();
    const placed = [];

    function isAnchorFree(px, py, isTarget) {
      const minDistTargets = isTarget ? baseSize * 0.9 : baseSize * 0.72;
      const minDistOthers = isTarget ? baseSize * 0.78 : baseSize * 0.52;
      for (let i = 0; i < placed.length; i++) {
        const p = placed[i];
        const req = p.isTarget ? minDistTargets : minDistOthers;
        const dx = p.px - px;
        const dy = p.py - py;
        if (dx * dx + dy * dy < req * req) return false;
      }
      return true;
    }

    function pickAnchor(item, isTarget) {
      const canUseSky = SKY_OR_HIGH_IDS.has(item.id);
      const primaryPool = canUseSky ? skyAnchors.concat(surfaceAnchors) : surfaceAnchors.concat(anchors);

      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < primaryPool.length; i++) {
          const a = primaryPool[i];
          const key = `${a.x}_${a.y}`;
          if (usedIndices.has(key)) continue;
          const jx = randomBetween(-1.1, 1.1);
          const jy = randomBetween(-1.1, 1.1);
          const xPct = Math.max(4, Math.min(96, a.x + jx));
          const yPct = Math.max(8, Math.min(93, a.y + jy));
          const px = Math.max(padX, Math.min(width - padX, (xPct / 100) * width));
          const py = Math.max(padY, Math.min(height - padY, (yPct / 100) * height));
          if (pass === 1 || isAnchorFree(px, py, isTarget)) {
            usedIndices.add(key);
            return {
              px,
              py,
              xPct: (px / width) * 100,
              yPct: (py / height) * 100,
              depth: a.depth,
              isSky: a.type === 'sky'
            };
          }
        }
      }

      const fx = randomBetween(padX, width - padX);
      const fy = randomBetween(height * 0.3, height - padY);
      return {
        px: fx,
        py: fy,
        xPct: (fx / width) * 100,
        yPct: (fy / height) * 100,
        depth: 0.95,
        isSky: false
      };
    }

    targetItems.forEach((item) => {
      const pt = pickAnchor(item, true);
      const rotRange = FLAT_OR_TILT_IDS.has(item.id) ? 28 : 8;
      placed.push({
        item,
        isTarget: true,
        isSky: pt.isSky,
        px: pt.px,
        py: pt.py,
        xPct: pt.xPct,
        yPct: pt.yPct,
        size: Math.max(28, Math.round(baseSize * pt.depth * randomBetween(0.92, 1.04))),
        scale: randomBetween(0.94, 1.04).toFixed(2),
        rot: Math.round(randomBetween(-rotRange, rotRange)),
        flip: Math.random() < 0.25 ? -1 : 1
      });
    });

    distractorItems.forEach((item) => {
      const pt = pickAnchor(item, false);
      const rotRange = FLAT_OR_TILT_IDS.has(item.id) ? 38 : 10;
      placed.push({
        item,
        isTarget: false,
        isSky: pt.isSky,
        px: pt.px,
        py: pt.py,
        xPct: pt.xPct,
        yPct: pt.yPct,
        size: Math.max(25, Math.round(baseSize * pt.depth * randomBetween(0.86, 1.06))),
        scale: randomBetween(0.88, 1.06).toFixed(2),
        rot: Math.round(randomBetween(-rotRange, rotRange)),
        flip: Math.random() < 0.38 ? -1 : 1
      });
    });

    return placed;
  }

  function renderSceneObjects() {
    els.sceneObjectsLayer.innerHTML = '';
    els.sceneFxLayer.innerHTML = '';

    state.placedItems.forEach((entry) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `scene-object ${entry.isTarget ? 'is-target' : 'is-distractor'}${entry.isSky ? ' is-sky' : ''}`;
      btn.dataset.id = entry.item.id;
      btn.dataset.target = entry.isTarget ? '1' : '0';
      btn.setAttribute('aria-label', entry.item.name);

      btn.style.left = `${entry.xPct.toFixed(2)}%`;
      btn.style.top = `${entry.yPct.toFixed(2)}%`;
      btn.style.width = `${entry.size}px`;
      btn.style.height = `${entry.size}px`;
      btn.style.fontSize = `${Math.round(entry.size * 0.8)}px`;
      btn.style.setProperty('--obj-rot', `${entry.rot}deg`);
      btn.style.setProperty('--obj-scale', entry.scale);
      btn.style.setProperty('--obj-flip', String(entry.flip));

      const visual = createObjectVisual(entry.item);
      btn.appendChild(visual);

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        handleObjectClick(btn, entry, e);
      });

      els.sceneObjectsLayer.appendChild(btn);
    });
  }

  function flyObjectToBar(sourceBtn, item) {
    const targetSlot = els.targetBar.querySelector(`.target-slot[data-id="${item.id}"]`);
    if (!targetSlot) return;

    const startRect = sourceBtn.getBoundingClientRect();
    const endRect = targetSlot.getBoundingClientRect();

    const clone = document.createElement('div');
    clone.className = 'flying-clone';
    clone.style.left = `${startRect.left}px`;
    clone.style.top = `${startRect.top}px`;
    clone.style.width = `${startRect.width}px`;
    clone.style.height = `${startRect.height}px`;
    clone.style.fontSize = `${Math.round(startRect.width * 0.8)}px`;
    clone.appendChild(createObjectVisual(item));

    els.flyLayer.appendChild(clone);

    const deltaX = endRect.left + endRect.width / 2 - (startRect.left + startRect.width / 2);
    const deltaY = endRect.top + endRect.height / 2 - (startRect.top + startRect.height / 2);

    const anim = clone.animate(
      [
        { transform: 'translate(0, 0) scale(1)', opacity: 1 },
        { transform: `translate(${deltaX * 0.5}px, ${deltaY * 0.5 - 35}px) scale(1.25)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${deltaX}px, ${deltaY}px) scale(0.65)`, opacity: 0.9 }
      ],
      { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
    );

    anim.onfinish = () => {
      clone.remove();
      targetSlot.classList.add('found');
    };
  }

  function spawnFloatBadge(className, text, clientX, clientY) {
    const rect = els.gameScene.getBoundingClientRect();
    let x = clientX ? clientX - rect.left : rect.width / 2;
    let y = clientY ? clientY - rect.top : rect.height / 2;
    x = Math.max(40, Math.min(rect.width - 40, x));
    y = Math.max(30, Math.min(rect.height - 20, y));

    const badge = document.createElement('span');
    badge.className = className;
    badge.textContent = text;
    badge.style.left = `${x}px`;
    badge.style.top = `${y}px`;
    els.sceneFxLayer.appendChild(badge);
    setTimeout(() => badge.remove(), 840);
  }

  function updateLanternPosition(clientX, clientY) {
    if (!LEVELS[state.level].lantern) return;
    const rect = els.gameScene.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const xPct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    els.lanternOverlay.style.setProperty('--spot-x', `${xPct.toFixed(1)}%`);
    els.lanternOverlay.style.setProperty('--spot-y', `${yPct.toFixed(1)}%`);
  }

  function applySceneTheme(cfg) {
    els.gameScene.classList.remove('theme-paris', 'theme-venice', 'theme-alpine', 'theme-midnight');
    els.gameScene.classList.add(`theme-${cfg.theme}`);

    const imgSrc = SCENE_IMAGES[cfg.theme];
    if (els.sceneBgImg && imgSrc) {
      els.sceneBgImg.style.display = 'block';
      if (els.sceneBgImg.getAttribute('src') !== imgSrc) {
        els.sceneBgImg.src = imgSrc;
      }
    }

    els.lanternOverlay.classList.toggle('hidden', !cfg.lantern);
    if (cfg.lantern) {
      const rect = els.gameScene.getBoundingClientRect();
      const radius = Math.max(120, Math.min(200, Math.round((rect.width || 600) * 0.22)));
      els.lanternOverlay.style.setProperty('--spot-r', `${radius}px`);
      els.lanternOverlay.style.setProperty('--spot-x', '50%');
      els.lanternOverlay.style.setProperty('--spot-y', '50%');
    }
  }

  function handleWrongClick(event) {
    if (!state.running || state.paused) return;

    state.wrongClicks += 1;
    state.combo = 0;
    state.lastFindAt = 0;
    state.timeRemaining = Math.max(0, state.timeRemaining - WRONG_PENALTY_SEC);
    SoundFX.playWrong();

    els.gameScene.classList.remove('shake');
    void els.gameScene.offsetWidth;
    els.gameScene.classList.add('shake');

    spawnFloatBadge('penalty-float', `-${WRONG_PENALTY_SEC}s`, event ? event.clientX : 0, event ? event.clientY : 0);
    updateHud();

    if (state.timeRemaining <= 0) {
      finishLevel(false);
    }
  }

  function handleObjectClick(btn, entry, event) {
    if (!state.running || state.paused) return;

    if (event) {
      updateLanternPosition(event.clientX, event.clientY);
    }

    if (!entry.isTarget) {
      handleWrongClick(event);
      return;
    }

    if (state.foundIds.has(entry.item.id)) return;

    const now = Date.now();
    if (state.lastFindAt > 0 && now - state.lastFindAt <= COMBO_WINDOW_MS) {
      state.combo = Math.min(4, state.combo + 1);
    } else {
      state.combo = 1;
    }
    state.lastFindAt = now;

    const findBonus = (state.combo - 1) * 25;
    state.comboBonus += findBonus;

    state.foundIds.add(entry.item.id);
    if (els.onboardingTip) {
      els.onboardingTip.classList.add('hidden');
    }
    const introSlot = els.targetBar.querySelector('.target-slot.pulse-intro');
    if (introSlot) introSlot.classList.remove('pulse-intro');
    btn.classList.remove('hint-glow');
    btn.classList.add('found-hidden');
    btn.disabled = true;

    const cfg = LEVELS[state.level];
    state.score = calculateClientScore(
      state.level,
      state.foundIds.size,
      cfg.targets,
      state.timeRemaining,
      state.wrongClicks,
      state.hintsUsed,
      state.comboBonus
    );

    SoundFX.playCorrect();
    flyObjectToBar(btn, entry.item);
    if (state.combo >= 2 && event) {
      spawnFloatBadge('score-float', `+${100 + findBonus} (x${state.combo})`, event.clientX, event.clientY);
    }
    updateHud();

    if (state.foundIds.size >= cfg.targets) {
      setTimeout(() => finishLevel(true), 460);
    }
  }

  function useHint() {
    if (!state.running || state.paused || state.hintsRemaining <= 0) return;

    const remainingTargets = state.targets.filter((t) => !state.foundIds.has(t.id));
    if (remainingTargets.length === 0) return;

    const chosen = remainingTargets[Math.floor(Math.random() * remainingTargets.length)];
    const btn = els.sceneObjectsLayer.querySelector(`.scene-object[data-id="${chosen.id}"]`);
    if (!btn) return;

    state.hintsRemaining -= 1;
    state.hintsUsed += 1;
    SoundFX.playHint();
    updateHud();

    els.sceneObjectsLayer.querySelectorAll('.hint-glow').forEach((el) => el.classList.remove('hint-glow'));
    btn.classList.add('hint-glow');

    if (state.hintTimeoutId) {
      clearTimeout(state.hintTimeoutId);
    }
    state.hintTimeoutId = setTimeout(() => {
      btn.classList.remove('hint-glow');
    }, 2400);
  }

  function setPaused(paused) {
    if (!state.running) return;
    state.paused = paused;
    els.pauseOverlay.classList.toggle('hidden', !paused);
    els.sceneObjectsLayer.style.visibility = paused ? 'hidden' : 'visible';
    notifyCrazyGames(paused ? 'gameplayStop' : 'gameplayStart');
    updateHud();
  }

  function startLevel(levelNumber) {
    const level = LEVELS[levelNumber] ? levelNumber : 1;
    const cfg = LEVELS[level];

    stopTimer();
    if (state.hintTimeoutId) {
      clearTimeout(state.hintTimeoutId);
      state.hintTimeoutId = null;
    }

    state.runId += 1;
    state.level = level;
    state.timeRemaining = cfg.time;
    state.hintsRemaining = MAX_HINTS;
    state.wrongClicks = 0;
    state.hintsUsed = 0;
    state.combo = 0;
    state.comboBonus = 0;
    state.lastFindAt = 0;
    state.score = 0;
    state.paused = false;
    state.running = true;
    state.foundIds.clear();
    els.pauseOverlay.classList.add('hidden');
    els.sceneObjectsLayer.style.visibility = 'visible';

    state.startRequestPromise = apiPost('set_name', { playerName: state.playerName }, 2000)
      .then(() => apiPost('start_level', { level }, 2000));

    const selection = selectLevelItems(cfg.objects, cfg.targets);
    state.targets = selection.targets;

    showScreen('game');
    applySceneTheme(cfg);
    buildTargetBar();
    updateHud();
    notifyCrazyGames('gameplayStart');

    if (els.onboardingTip) {
      if (level === 1) {
        els.onboardingTip.classList.remove('hidden');
        const firstSlot = els.targetBar.querySelector('.target-slot');
        if (firstSlot) firstSlot.classList.add('pulse-intro');
        setTimeout(() => {
          if (els.onboardingTip) els.onboardingTip.classList.add('hidden');
        }, 5000);
      } else {
        els.onboardingTip.classList.add('hidden');
      }
    }

    requestAnimationFrame(() => {
      applySceneTheme(cfg);
      state.placedItems = generatePositions(cfg.objects, state.targets, selection.distractors, cfg.theme);
      renderSceneObjects();
      startTimer();

      // Preload next level's scene quietly in the background
      const nextCfg = LEVELS[level + 1];
      if (nextCfg && SCENE_IMAGES[nextCfg.theme] && nextCfg.theme !== cfg.theme) {
        const nextPreload = new Image();
        nextPreload.src = SCENE_IMAGES[nextCfg.theme];
      }
    });
  }

  async function finishLevel(won) {
    if (!state.running) return;
    state.running = false;
    state.paused = false;
    stopTimer();
    els.pauseOverlay.classList.add('hidden');
    if (els.onboardingTip) els.onboardingTip.classList.add('hidden');
    notifyCrazyGames('gameplayStop');
    if (won) notifyCrazyGames('happytime');

    const currentRunId = state.runId;
    const cfg = LEVELS[state.level];
    const foundCount = state.foundIds.size;
    const timeLeft = state.timeRemaining;
    const wrongClicks = state.wrongClicks;
    const hintsUsed = state.hintsUsed;
    const comboBonus = state.comboBonus;
    const level = state.level;

    const localScore = calculateClientScore(level, foundCount, cfg.targets, timeLeft, wrongClicks, hintsUsed, comboBonus);
    const localStars = calculateStars(level, won, timeLeft, wrongClicks, hintsUsed);
    state.score = localScore;

    if (won) {
      SoundFX.playWin();
    } else {
      SoundFX.playLose();
    }

    renderResultScreen(won, localScore, localStars, timeLeft, foundCount, cfg.targets, '');
    showScreen('result');

    if (state.startRequestPromise) {
      await state.startRequestPromise;
    }

    const res = await apiPost('submit_score', {
      playerName: state.playerName,
      level,
      targetsFound: foundCount,
      timeRemaining: timeLeft,
      wrongClicks,
      hintsUsed,
      comboBonus
    });

    if (state.runId !== currentRunId) return;

    if (res.networkError || !res.data) {
      const nowStr = new Date().toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
      saveLocalScore({
        playerName: state.playerName,
        level,
        score: localScore,
        timeRemaining: timeLeft,
        timeTaken: cfg.time - timeLeft,
        stars: localStars,
        date: nowStr
      });
      renderResultScreen(
        won,
        localScore,
        localStars,
        timeLeft,
        foundCount,
        cfg.targets,
        'Score saved to your browser leaderboard!'
      );
      return;
    }

    if (!res.ok) {
      renderResultScreen(
        won,
        localScore,
        localStars,
        timeLeft,
        foundCount,
        cfg.targets,
        res.data.error || 'Could not verify score with server.'
      );
      return;
    }

    const serverScore = typeof res.data.score === 'number' ? res.data.score : localScore;
    const serverStars = typeof res.data.stars === 'number' ? res.data.stars : localStars;
    const notice = res.data.dbConnected ? '' : (res.data.message || 'Database is not connected.');
    state.score = serverScore;

    renderResultScreen(won, serverScore, serverStars, timeLeft, foundCount, cfg.targets, notice);
  }

  function renderResultScreen(won, score, stars, timeLeft, foundCount, totalTargets, dbNotice) {
    els.resultHeading.textContent = won
      ? (state.level >= MAX_LEVEL ? 'Grand Master! All 10 Cleared!' : `Level ${state.level} Complete!`)
      : "Time's Up!";

    const safeStars = Math.max(0, Math.min(3, stars));
    const filled = '⭐'.repeat(safeStars);
    const empty = '☆'.repeat(3 - safeStars);
    els.resultStars.textContent = `${filled}${empty}`;
    els.resultScore.textContent = String(score);
    els.resultTime.textContent = `${timeLeft}s`;
    els.resultFound.textContent = `${foundCount} / ${totalTargets}`;

    if (won) {
      els.resultMessage.textContent = state.level < MAX_LEVEL
        ? `Sharp eyes, ${state.playerName}! Ready for Level ${state.level + 1}?`
        : `Unstoppable, ${state.playerName}! You conquered all ${MAX_LEVEL} European rooms!`;
    } else {
      els.resultMessage.textContent = `Tough room, ${state.playerName}! Try again to find all ${totalTargets} objects.`;
    }

    if (dbNotice) {
      els.resultDbNotice.textContent = dbNotice;
      els.resultDbNotice.classList.remove('hidden');
    } else {
      els.resultDbNotice.classList.add('hidden');
    }

    const canAdvance = won && state.level < MAX_LEVEL;
    els.btnNextLevel.classList.toggle('hidden', !canAdvance);
  }

  function renderLeaderboardRows(rows) {
    els.leaderboardBody.innerHTML = '';
    if (!rows || rows.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 6;
      td.className = 'empty-row';
      td.textContent = 'No scores saved yet. Play a game to be #1!';
      tr.appendChild(td);
      els.leaderboardBody.appendChild(tr);
      return;
    }

    rows.forEach((row, index) => {
      const tr = document.createElement('tr');

      const rankTd = document.createElement('td');
      rankTd.textContent = String(index + 1);

      const nameTd = document.createElement('td');
      nameTd.textContent = row.playerName;

      const levelTd = document.createElement('td');
      levelTd.textContent = `L${row.level}`;

      const scoreTd = document.createElement('td');
      scoreTd.textContent = String(row.score);

      const timeTd = document.createElement('td');
      timeTd.textContent = `${row.timeRemaining}s left`;

      const dateTd = document.createElement('td');
      dateTd.textContent = row.date;

      tr.appendChild(rankTd);
      tr.appendChild(nameTd);
      tr.appendChild(levelTd);
      tr.appendChild(scoreTd);
      tr.appendChild(timeTd);
      tr.appendChild(dateTd);
      els.leaderboardBody.appendChild(tr);
    });
  }

  async function openLeaderboard(fromScreen) {
    if (fromScreen) {
      state.previousScreen = fromScreen;
    }
    els.leaderboardNotice.classList.add('hidden');
    els.leaderboardBody.innerHTML = '<tr><td colspan="6" class="empty-row">Loading scores...</td></tr>';
    showScreen('leaderboard');

    const res = await apiGet('leaderboard');
    if (res.networkError || !res.data) {
      const localScores = getLocalLeaderboard();
      els.leaderboardNotice.textContent = 'Showing Top 10 scores saved in this browser (XAMPP MySQL is not connected).';
      els.leaderboardNotice.classList.remove('hidden');
      renderLeaderboardRows(localScores);
      return;
    }

    if (!res.data.dbConnected) {
      els.leaderboardNotice.textContent = res.data.message || 'Database is not connected right now. You can still play!';
      els.leaderboardNotice.classList.remove('hidden');
      renderLeaderboardRows([]);
      return;
    }

    renderLeaderboardRows(res.data.scores || []);
  }

  // Event Bindings
  els.btnPlay.addEventListener('click', () => {
    SoundFX.playClick();
    els.nameError.textContent = '';
    if (state.playerName && !els.playerNameInput.value) {
      els.playerNameInput.value = state.playerName;
    }
    showScreen('name');
    els.playerNameInput.focus();
  });

  els.btnHowTo.addEventListener('click', () => {
    SoundFX.playClick();
    els.modalHowTo.classList.remove('hidden');
  });

  els.btnCloseHowTo.addEventListener('click', () => {
    SoundFX.playClick();
    els.modalHowTo.classList.add('hidden');
  });

  els.modalHowTo.addEventListener('click', (e) => {
    if (e.target === els.modalHowTo) {
      els.modalHowTo.classList.add('hidden');
    }
  });

  els.btnHomeLeaderboard.addEventListener('click', () => {
    SoundFX.playClick();
    openLeaderboard('home');
  });

  els.btnNameBack.addEventListener('click', () => {
    SoundFX.playClick();
    showScreen('home');
  });

  if (els.btnQuickPlay) {
    els.btnQuickPlay.addEventListener('click', () => {
      const typed = els.playerNameInput.value.trim().slice(0, 20);
      const guestName = typed || 'Guest';
      state.playerName = guestName;
      saveLocalName(guestName);
      els.nameError.textContent = '';
      SoundFX.playClick();
      startLevel(1);
    });
  }

  els.nameForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const raw = els.playerNameInput.value.trim();
    if (!raw) {
      els.nameError.textContent = 'Please type your name first.';
      els.playerNameInput.focus();
      return;
    }
    const cleanName = raw.slice(0, 20);
    state.playerName = cleanName;
    saveLocalName(cleanName);
    els.nameError.textContent = '';
    SoundFX.playClick();

    startLevel(1);
  });

  els.gameScene.addEventListener('pointermove', (e) => {
    updateLanternPosition(e.clientX, e.clientY);
  });

  els.gameScene.addEventListener('pointerdown', (e) => {
    updateLanternPosition(e.clientX, e.clientY);
  });

  els.gameScene.addEventListener('click', (e) => {
    if (e.target.closest('.scene-object')) return;
    handleWrongClick(e);
  });

  els.btnHint.addEventListener('click', () => useHint());
  els.btnPause.addEventListener('click', () => {
    SoundFX.playClick();
    setPaused(true);
  });
  els.btnResume.addEventListener('click', () => {
    SoundFX.playClick();
    setPaused(false);
  });
  els.btnRestart.addEventListener('click', () => {
    SoundFX.playClick();
    startLevel(state.level);
  });
  els.btnPauseRestart.addEventListener('click', () => {
    SoundFX.playClick();
    startLevel(state.level);
  });
  els.btnMute.addEventListener('click', () => {
    SoundFX.toggleMute();
    updateMuteButton();
  });

  function goHome() {
    SoundFX.playClick();
    stopTimer();
    if (state.running) {
      notifyCrazyGames('gameplayStop');
    }
    state.running = false;
    state.paused = false;
    if (els.onboardingTip) els.onboardingTip.classList.add('hidden');
    els.pauseOverlay.classList.add('hidden');
    showScreen('home');
  }

  els.btnGameHome.addEventListener('click', goHome);
  els.btnPauseHome.addEventListener('click', goHome);
  els.btnResultHome.addEventListener('click', goHome);

  els.btnNextLevel.addEventListener('click', () => {
    SoundFX.playClick();
    if (state.level < MAX_LEVEL) {
      startLevel(state.level + 1);
    }
  });

  els.btnPlayAgain.addEventListener('click', () => {
    SoundFX.playClick();
    startLevel(state.level);
  });

  els.btnResultLeaderboard.addEventListener('click', () => {
    SoundFX.playClick();
    openLeaderboard('result');
  });

  els.btnLeaderboardRefresh.addEventListener('click', () => {
    SoundFX.playClick();
    openLeaderboard();
  });

  els.btnLeaderboardBack.addEventListener('click', () => {
    SoundFX.playClick();
    showScreen(state.previousScreen || 'home');
  });

  async function init() {
    updateMuteButton();
    showScreen('home');

    if (els.sceneBgImg) {
      els.sceneBgImg.addEventListener('error', () => {
        els.sceneBgImg.style.display = 'none';
      });
    }

    // Preload only the alpine home backdrop + Level 1 scene on startup for fast <3s load
    const preloadL1 = new Image();
    preloadL1.src = SCENE_IMAGES.paris;

    const sessionRes = await apiGet('get_session', 1500);
    if (sessionRes.ok && sessionRes.data && sessionRes.data.playerName) {
      state.playerName = sessionRes.data.playerName;
      els.playerNameInput.value = sessionRes.data.playerName;
    } else {
      const localName = loadLocalName();
      if (localName) {
        state.playerName = localName;
        els.playerNameInput.value = localName;
      }
    }
  }

  init();
})();
