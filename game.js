/* Midnight Train, Season 1: The Secret Journey — Upgraded Game Engine */
(function () {
  "use strict";

  var SAVE_KEY = "midnight_train_s1_save_v1";
  var META_KEY = "midnight_train_s1_meta_v1";
  var DAWN_MINUTES = 330; // 5:30 AM
  var DATA = window.GAME_DATA;
  var AUDIO = window.MidnightAudio;

  function defaultState() {
    return {
      phase: "title", // title | scene1 | scene2 | scene3 | investigate | confrontation | board | ending | scene8 | scene9
      clockMinutes: -60, // 11:00 PM
      solvedClockMinutes: null,
      currentRoom: "victor_cabin",
      scene1EnvelopeRead: false,
      scene9EnvelopeRead: false,
      dinnerAsked: {},
      evidence: [], // ["ev_1", ...]
      deductions: [], // ["ded_note", ...]
      examined: {},
      askedTopics: {},
      defensive: {},
      lieBroken: { arthur: false, lena: false, mira: false },
      thomasStage: 0,
      hasLuggageKey: false,
      foundVictor: false,
      foundBookshelfNote: false,
      secretRoomOpen: false,
      foundPen: false,
      suitcaseOpened: false,
      board: { who: null, motive: null, how: null, proofs: [] },
      endingType: null,
      forcedDawn: false,
      wrongEvidenceCount: 0,
      hintsUsed: 0,
      muted: false,
      introShown: false
    };
  }

  var state = defaultState();
  var dlgQueue = [];
  var dlgIndex = 0;
  var dlgOnDone = null;
  var typingTimer = null;
  var typingFullText = "";
  var isTyping = false;
  var toastTimer = null;
  var activeModal = null;
  var activeSuspectId = null;
  var activeSuspectReply = "";
  var activeSuspectReplyTag = "";
  var presentMode = false;
  var keypadDigits = "";

  var el = {};
  function cacheDom() {
    el.titleScreen = document.getElementById("title-screen");
    el.titleArtWrap = document.getElementById("title-art-wrap");
    el.btnContinue = document.getElementById("btn-continue");
    el.continueMeta = document.getElementById("continue-meta");
    el.btnNewGame = document.getElementById("btn-new-game");
    el.titleEndingsMeta = document.getElementById("title-endings-meta");

    el.gameShell = document.getElementById("game-shell");
    el.clockChip = document.getElementById("clock-chip");
    el.clockDisplay = document.getElementById("clock-display");
    el.locationDisplay = document.getElementById("location-display");
    el.btnMute = document.getElementById("btn-mute");
    el.muteIconOn = document.getElementById("mute-icon-on");
    el.muteIconOff = document.getElementById("mute-icon-off");

    el.sceneVisual = document.getElementById("scene-visual");
    el.sceneArtWrap = document.getElementById("scene-art-wrap");
    el.lampLayer = document.getElementById("lamp-layer");
    el.dustLayer = document.getElementById("dust-layer");
    el.rainLayer = document.getElementById("rain-layer");
    el.fogLayer = document.getElementById("fog-layer");
    el.blackoutLayer = document.getElementById("blackout-layer");
    el.hotspotsLayer = document.getElementById("hotspots-layer");

    el.dlgPortrait = document.getElementById("dlg-portrait");
    el.dlgSpeaker = document.getElementById("dlg-speaker");
    el.dlgSubtag = document.getElementById("dlg-subtag");
    el.dlgTapHint = document.getElementById("dlg-tap-hint");
    el.dlgTextBox = document.getElementById("dlg-text-box");
    el.dlgText = document.getElementById("dlg-text");
    el.dlgActions = document.getElementById("dlg-actions");

    el.bottomBar = document.getElementById("bottom-bar");
    el.navMap = document.getElementById("nav-map");
    el.navEvidence = document.getElementById("nav-evidence");
    el.evidenceBadge = document.getElementById("evidence-badge");
    el.navPeople = document.getElementById("nav-people");
    el.navBoard = document.getElementById("nav-board");
    el.navHint = document.getElementById("nav-hint");

    el.modalOverlay = document.getElementById("modal-overlay");
    el.modalTitle = document.getElementById("modal-title");
    el.modalClose = document.getElementById("modal-close");
    el.modalBody = document.getElementById("modal-body");

    el.toast = document.getElementById("toast-banner");
  }

  /* ==================== PERSISTENCE ==================== */
  function saveGame() {
    try {
      if (state.phase === "title") return;
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function loadSave() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return (parsed && typeof parsed === "object" && parsed.phase) ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function clearSave() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch (e) {}
  }

  function loadMeta() {
    try {
      var raw = localStorage.getItem(META_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      if (parsed && Array.isArray(parsed.endings)) return parsed;
    } catch (e) {}
    return { endings: [] };
  }

  function recordEndingMeta(endingType) {
    var key = endingType === "true" ? "true" : (endingType === "partial" ? "partial" : "bad");
    var meta = loadMeta();
    if (meta.endings.indexOf(key) === -1) {
      meta.endings.push(key);
      try {
        localStorage.setItem(META_KEY, JSON.stringify(meta));
      } catch (e) {}
    }
    return meta;
  }

  function mergeSave(saved) {
    var base = defaultState();
    Object.keys(base).forEach(function (k) {
      if (saved[k] !== undefined) base[k] = saved[k];
    });
    if (!base.board) base.board = { who: null, motive: null, how: null, proofs: [] };
    if (!Array.isArray(base.board.proofs)) base.board.proofs = [];
    if (!Array.isArray(base.evidence)) base.evidence = [];
    if (!Array.isArray(base.deductions)) base.deductions = [];
    if (!base.lieBroken) base.lieBroken = { arthur: false, lena: false, mira: false };
    return base;
  }

  /* ==================== HELPERS ==================== */
  function formatClock(mins) {
    var total = ((mins % 1440) + 1440) % 1440;
    var h = Math.floor(total / 60);
    var m = total % 60;
    var ampm = h >= 12 ? "PM" : "AM";
    var hh = h % 12;
    if (hh === 0) hh = 12;
    return hh + ":" + (m < 10 ? "0" + m : m) + " " + ampm;
  }

  function hasEvidence(id) {
    return state.evidence.indexOf(id) !== -1;
  }

  function getSortedEvidenceIds() {
    return DATA.EVIDENCE_ORDER.filter(function (id) {
      return hasEvidence(id);
    });
  }

  function collectedNumberedCount() {
    var count = 0;
    for (var i = 1; i <= 13; i++) {
      if (hasEvidence("ev_" + i)) count++;
    }
    return count;
  }

  function getSuspectDisplayName(id) {
    var s = DATA.SUSPECTS[id];
    if (!s) return id;
    if (id === "lena" && state.lieBroken.lena) return s.realName;
    return s.name;
  }

  function showToast(msg, kind) {
    if (toastTimer) clearTimeout(toastTimer);
    el.toast.textContent = msg;
    el.toast.className = "toast-banner" + (kind ? " " + kind : "");
    toastTimer = setTimeout(function () {
      el.toast.classList.add("hidden");
    }, 2700);
  }

  function updateMuteUI() {
    var m = AUDIO.isMuted();
    el.btnMute.setAttribute("aria-pressed", m ? "true" : "false");
    el.muteIconOn.classList.toggle("hidden", m);
    el.muteIconOff.classList.toggle("hidden", !m);
  }

  function updateTopBar(locationText) {
    el.clockDisplay.textContent = formatClock(state.clockMinutes);
    var isUrgent = state.phase === "investigate" && state.clockMinutes >= 285;
    el.clockChip.classList.toggle("urgent", isUrgent);
    if (locationText) {
      el.locationDisplay.textContent = locationText;
    }
    var count = state.evidence.length;
    el.evidenceBadge.textContent = String(count);
    el.evidenceBadge.classList.toggle("hidden", count === 0);

    var investigating = state.phase === "investigate";
    el.navMap.disabled = !investigating;
    el.navPeople.disabled = !investigating;
    el.navBoard.disabled = !(investigating || state.phase === "board");
    el.navHint.disabled = !investigating;
    el.navEvidence.disabled = (state.phase === "title" || state.phase === "scene1");
    el.navBoard.classList.toggle(
      "highlight",
      investigating && (state.foundVictor || state.suitcaseOpened || state.evidence.length >= 6)
    );
  }

  function unlockDeduction(id, silent) {
    if (state.deductions.indexOf(id) !== -1) return false;
    var ded = DATA.DEDUCTIONS.filter(function (d) { return d.id === id; })[0];
    if (!ded) return false;
    state.deductions.push(id);
    if (!silent) {
      AUDIO.playClue();
      showToast("Deduction: " + ded.title, "ok");
    }
    saveGame();
    return true;
  }

  function checkAutoDeductions() {
    if (hasEvidence("ev_4") && hasEvidence("ev_5")) {
      unlockDeduction("ded_note");
    }
    if (hasEvidence("ev_1") && state.askedTopics["arthur:t1"]) {
      unlockDeduction("ded_timeline");
    }
    if (hasEvidence("ev_2") && hasEvidence("ev_7")) {
      unlockDeduction("ded_blood");
    }
    if (state.thomasStage >= 2) {
      unlockDeduction("ded_thomas");
    }
    if (state.suitcaseOpened || hasEvidence("ev_14")) {
      unlockDeduction("ded_truth");
    }
  }

  function advanceClock(mins) {
    if (state.phase !== "investigate" || mins <= 0) return false;
    state.clockMinutes += mins;
    if (state.clockMinutes >= DAWN_MINUTES) {
      state.clockMinutes = DAWN_MINUTES;
      updateTopBar();
      saveGame();
      closeModal();
      AUDIO.playTension();
      showToast("5:30 AM — Dawn has broken! Time to accuse.", "warn");
      startBoard(true);
      return true;
    }
    updateTopBar();
    saveGame();
    return false;
  }

  function addEvidence(id, silent) {
    if (hasEvidence(id)) return false;
    state.evidence.push(id);
    if (!silent) {
      AUDIO.playClue();
      var ev = DATA.EVIDENCE[id];
      showToast("Clue Added: " + (ev ? ev.short : id), "ok");
    }
    checkAutoDeductions();
    updateTopBar();
    saveGame();
    return true;
  }

  function setSceneVisual(artKey, opts) {
    opts = opts || {};
    var src = DATA.ASSETS[artKey] || "";
    var currentImg = el.sceneArtWrap.querySelector("img");
    var same = currentImg && currentImg.getAttribute("data-key") === artKey;

    if (!same) {
      el.sceneVisual.classList.add("fading");
      setTimeout(function () {
        el.sceneArtWrap.innerHTML =
          '<img src="' + src + '" data-key="' + artKey + '" alt="' + artKey.replace(/_/g, " ") + '" draggable="false">';
        el.sceneVisual.classList.remove("fading");
      }, 80);
    }

    el.sceneVisual.classList.toggle("train-sway", !!opts.sway);
    el.sceneVisual.classList.toggle("heavy-rain", !!opts.heavyRain);
    el.rainLayer.classList.toggle("hidden", opts.rain === false);
    el.lampLayer.classList.toggle("hidden", opts.lamp === false);
    el.dustLayer.classList.toggle("hidden", opts.dust === false);
    el.fogLayer.classList.toggle("hidden", !opts.fog);
    el.blackoutLayer.classList.toggle("hidden", !opts.blackout);

    AUDIO.setTrainMoving(!!opts.sway);
    AUDIO.setRainIntensity(opts.rain === false ? 0.04 : (opts.heavyRain ? 0.2 : 0.11));
  }

  /* ==================== TYPEWRITER & DIALOGUE ==================== */
  function stopTyping() {
    if (typingTimer) {
      clearInterval(typingTimer);
      typingTimer = null;
    }
    isTyping = false;
    el.dlgTapHint.classList.add("hidden");
  }

  function finishTypingInstant() {
    if (!isTyping) return false;
    stopTyping();
    el.dlgText.textContent = typingFullText;
    return true;
  }

  function setDialogueLine(speaker, text, portraitKey, subtag, instant) {
    stopTyping();
    el.dlgSpeaker.textContent = speaker || "Narrator";
    if (subtag) {
      el.dlgSubtag.textContent = subtag;
      el.dlgSubtag.classList.remove("hidden");
    } else {
      el.dlgSubtag.classList.add("hidden");
    }
    if (portraitKey && DATA.PORTRAITS[portraitKey]) {
      el.dlgPortrait.innerHTML = DATA.PORTRAITS[portraitKey];
      el.dlgPortrait.classList.remove("hidden");
    } else {
      el.dlgPortrait.classList.add("hidden");
    }

    typingFullText = text || "";
    if (instant || !typingFullText) {
      el.dlgText.textContent = typingFullText;
      return;
    }

    el.dlgText.textContent = "";
    isTyping = true;
    el.dlgTapHint.classList.remove("hidden");
    var i = 0;
    typingTimer = setInterval(function () {
      i += 2;
      if (i >= typingFullText.length) {
        el.dlgText.textContent = typingFullText;
        stopTyping();
      } else {
        el.dlgText.textContent = typingFullText.slice(0, i);
      }
    }, 16);
  }

  function setActions(buttons) {
    el.dlgActions.innerHTML = "";
    (buttons || []).forEach(function (cfg) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.id = cfg.id || "";
      btn.className = "btn " + (cfg.cls || "btn-gold");
      btn.textContent = cfg.label;
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        AUDIO.playClick();
        cfg.onClick();
      });
      el.dlgActions.appendChild(btn);
    });
  }

  function playDialogueSequence(lines, onDone, finalLabel) {
    dlgQueue = lines || [];
    dlgIndex = 0;
    dlgOnDone = onDone || null;
    renderCurrentDlgLine(finalLabel || "Continue");
  }

  function renderCurrentDlgLine(finalLabel) {
    var line = dlgQueue[dlgIndex];
    if (!line) {
      if (dlgOnDone) {
        var cb = dlgOnDone;
        dlgOnDone = null;
        cb();
      }
      return;
    }
    setDialogueLine(line.speaker, line.text, line.portrait, line.subtag);
    var isLast = dlgIndex >= dlgQueue.length - 1;
    setActions([
      {
        id: "btn-dlg-next",
        label: isLast ? (finalLabel || "Continue") : "Next",
        cls: isLast ? "btn-gold" : "btn-ghost",
        onClick: function () {
          if (finishTypingInstant()) return;
          dlgIndex++;
          renderCurrentDlgLine(finalLabel);
        }
      }
    ]);
  }

  /* ==================== TITLE SCREEN ==================== */
  function showTitleScreen() {
    stopTyping();
    closeModal();
    state.phase = "title";
    el.gameShell.classList.add("hidden");
    el.titleScreen.classList.remove("hidden");
    el.titleArtWrap.innerHTML =
      '<img src="' + DATA.ASSETS.title + '" alt="Midnight Train locomotive" draggable="false">';
    AUDIO.setTrainMoving(false);
    AUDIO.setRainIntensity(0.14);

    var saved = loadSave();
    if (saved) {
      el.btnContinue.classList.remove("hidden");
      var loc = saved.phase === "investigate" && DATA.ROOMS[saved.currentRoom]
        ? DATA.ROOMS[saved.currentRoom].shortName
        : (saved.phase === "scene9" ? "Season 1 Complete" : "Saved Story");
      el.continueMeta.textContent = formatClock(saved.clockMinutes || -60) + " — " + loc;
    } else {
      el.btnContinue.classList.add("hidden");
    }

    var meta = loadMeta();
    if (meta.endings.length > 0) {
      el.titleEndingsMeta.textContent = "Endings Unlocked: " + meta.endings.length + "/3";
      el.titleEndingsMeta.classList.remove("hidden");
    } else {
      el.titleEndingsMeta.classList.add("hidden");
    }
  }

  function enterGameShell() {
    el.titleScreen.classList.add("hidden");
    el.gameShell.classList.remove("hidden");
  }

  /* ==================== SCENE 1: RAINY STATION ==================== */
  function startScene1() {
    enterGameShell();
    closeModal();
    state.phase = "scene1";
    state.clockMinutes = -60;
    saveGame();
    updateTopBar("Platform 4");
    el.hotspotsLayer.innerHTML = "";
    setSceneVisual("station", { sway: false, rain: true, heavyRain: true, fog: true, lamp: true, dust: false });

    if (!state.scene1EnvelopeRead) {
      setDialogueLine(
        "Platform 4",
        "Cold rain lashes the wet cobblestones. On the wooden bench rests a black envelope sealed in crimson wax. Tap it to open.",
        null,
        "11:00 PM — Rainy Station"
      );
      setActions([
        {
          id: "btn-scene1-open",
          label: "Inspect Envelope",
          cls: "btn-gold",
          onClick: openFirstEnvelope
        }
      ]);
      var hs = document.createElement("button");
      hs.type = "button";
      hs.id = "hs_first_envelope";
      hs.className = "hotspot envelope";
      hs.style.left = "23%";
      hs.style.top = "74%";
      hs.setAttribute("aria-label", "Black Envelope");
      hs.innerHTML =
        '<span class="hotspot-ring"><span class="hotspot-core"></span></span>' +
        '<span class="hotspot-label">Black Envelope</span>';
      hs.addEventListener("click", function (e) {
        e.stopPropagation();
        openFirstEnvelope();
      });
      el.hotspotsLayer.appendChild(hs);
    } else {
      playScene1IntroDialogue();
    }
  }

  function openFirstEnvelope() {
    AUDIO.playPaper();
    state.scene1EnvelopeRead = true;
    saveGame();
    el.hotspotsLayer.innerHTML = "";
    openModal("Black Envelope", function (body) {
      body.innerHTML =
        '<div class="ticket-stub">MIDNIGHT EXPRESS &middot; CAR 4 &middot; 11:30 PM &middot; NO RETURN</div>' +
        '<div class="letter-card">"Someone on this train is not who they claim to be."<br><br><em>— No signature. Only your name on the wax seal.</em></div>';
      var go = document.createElement("button");
      go.type = "button";
      go.id = "btn-close-first-letter";
      go.className = "btn btn-gold btn-block";
      go.textContent = "Step Toward the Train";
      go.addEventListener("click", function () {
        AUDIO.playClick();
        closeModal();
        playScene1IntroDialogue();
      });
      body.appendChild(go);
    }, "first-envelope");
  }

  function playScene1IntroDialogue() {
    el.hotspotsLayer.innerHTML = "";
    playDialogueSequence([
      {
        speaker: "Detective",
        portrait: "detective",
        subtag: "11:00 PM — Platform 4",
        text: "A brass train ticket and one chilling sentence: \"Someone on this train is not who they claim to be.\""
      },
      {
        speaker: "Detective",
        portrait: "detective",
        text: "Twelve years ago I closed the Harrow Bridge case and walked away. Tonight, someone is dragging me back onto the rails."
      }
    ], startScene2, "Board the Train");
  }

  /* ==================== SCENE 2: BOARDING & DINNER ==================== */
  function startScene2() {
    enterGameShell();
    closeModal();
    state.phase = "scene2";
    state.clockMinutes = -30;
    saveGame();
    updateTopBar("Dining Room");
    el.hotspotsLayer.innerHTML = "";
    setSceneVisual("dining_room", { sway: true, rain: true, fog: false, lamp: true, dust: true });

    var order = ["victor", "mira", "arthur", "thomas", "lena"];
    var remaining = order.filter(function (id) { return !state.dinnerAsked[id]; });

    if (!state.introShown) {
      state.introShown = true;
      saveGame();
      playDialogueSequence([
        {
          speaker: "Narrator",
          subtag: "11:30 PM — Boarding & Tutorial",
          text: "The iron wheels begin their slow rhythm. Tap glowing hotspots to search rooms, tap text anytime to skip typing, and use the bottom bar for your Map, Evidence, People, Board, and Hint."
        },
        {
          speaker: "Narrator",
          text: "Before midnight, all five people aboard gather in the dining room. Tap each passenger card to ask one question before retiring."
        }
      ], renderDinnerChoices, "Meet Passengers");
    } else if (remaining.length > 0) {
      renderDinnerChoices();
    } else {
      finishDinnerPrompt();
    }
  }

  function renderDinnerChoices() {
    el.hotspotsLayer.innerHTML = "";
    var order = ["victor", "mira", "arthur", "thomas", "lena"];
    var remaining = order.filter(function (id) { return !state.dinnerAsked[id]; });
    updateTopBar("Dining Room");

    if (remaining.length === 0) {
      finishDinnerPrompt();
      return;
    }

    setDialogueLine(
      "Narrator",
      "Five passengers share the swaying dining car. Tap someone below to ask one question (" + remaining.length + " left).",
      null,
      "11:30 PM — Dinner",
      true
    );

    el.dlgActions.innerHTML = "";
    var grid = document.createElement("div");
    grid.className = "dinner-grid";
    order.forEach(function (id) {
      var s = DATA.SUSPECTS[id];
      var asked = !!state.dinnerAsked[id];
      var lbl = id === "mira" ? "Dr. Sen" : (id === "lena" ? "Clara Moss" : s.name.split(" ")[0]);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.id = "dinner-ask-" + id;
      btn.className = "dinner-card" + (asked ? " asked" : "");
      btn.disabled = asked;
      btn.innerHTML =
        '<span class="dinner-card-pic">' + DATA.PORTRAITS[s.portrait] + '</span>' +
        '<span>' + lbl + '<span class="dinner-card-meta">' + (asked ? "Asked ✓" : s.role) + '</span></span>';
      btn.addEventListener("click", function () {
        if (asked) return;
        AUDIO.playClick();
        askDinnerSuspect(id);
      });
      grid.appendChild(btn);
    });

    var endBtn = document.createElement("button");
    endBtn.type = "button";
    endBtn.id = "dinner-skip";
    endBtn.className = "btn btn-crimson";
    endBtn.style.minHeight = "52px";
    endBtn.textContent = "End Dinner";
    endBtn.addEventListener("click", function () {
      AUDIO.playClick();
      startScene3Blackout();
    });
    grid.appendChild(endBtn);
    el.dlgActions.appendChild(grid);
  }

  function askDinnerSuspect(id) {
    var s = DATA.SUSPECTS[id];
    state.dinnerAsked[id] = true;
    saveGame();
    playDialogueSequence([
      { speaker: "Narrator", portrait: s.portrait, text: s.dinnerIntro },
      { speaker: "Detective", portrait: "detective", text: s.dinnerQ },
      { speaker: s.name, portrait: s.portrait, subtag: s.role, text: s.dinnerA }
    ], renderDinnerChoices, "Back to Table");
  }

  function finishDinnerPrompt() {
    setDialogueLine(
      "Detective",
      "You've spoken to all five passengers. Something cold hums behind every polite smile. Then the train clock ticks toward midnight...",
      "detective",
      "11:58 PM"
    );
    setActions([
      {
        id: "btn-to-blackout",
        label: "Wait for Midnight",
        cls: "btn-crimson",
        onClick: startScene3Blackout
      }
    ]);
  }

  /* ==================== SCENE 3: 12:00 BLACKOUT ==================== */
  function startScene3Blackout() {
    enterGameShell();
    closeModal();
    state.phase = "scene3";
    state.clockMinutes = 0;
    saveGame();
    updateTopBar("Corridor — Midnight");
    el.hotspotsLayer.innerHTML = "";
    AUDIO.playBlackout();
    setSceneVisual("victor_cabin", { sway: true, rain: true, blackout: true, lamp: false, dust: false });

    playDialogueSequence([
      {
        speaker: "Narrator",
        subtag: "12:00 AM — Blackout!",
        text: "A sharp electrical snap tears through the car. Every brass lamp dies at once. The train plunges into screaming darkness!"
      },
      {
        speaker: "Narrator",
        text: "Seconds later, dim emergency bulbs flicker back on. Someone shouts down the corridor: Victor Hale's cabin door stands wide open."
      },
      {
        speaker: "Detective",
        portrait: "detective",
        text: "Victor is gone. A smashed watch glints on the rug beside three quiet drops of blood. You have until 5:30 AM before dawn breaks."
      }
    ], function () {
      state.phase = "investigate";
      state.clockMinutes = 5;
      state.currentRoom = "victor_cabin";
      saveGame();
      enterRoom("victor_cabin", true);
    }, "Begin Investigation");
  }

  /* ==================== SCENE 4 & 5: INVESTIGATION ==================== */
  function enterRoom(roomId, isStart) {
    var room = DATA.ROOMS[roomId];
    if (!room) return;
    if (roomId === "luggage_car" && !state.hasLuggageKey) {
      AUDIO.playError();
      showToast("Locked! Conductor Thomas holds Key T.", "warn");
      return;
    }
    if (roomId === "secret_room" && !state.secretRoomOpen) {
      AUDIO.playError();
      showToast("You haven't found the secret entrance yet.", "warn");
      return;
    }

    if (!isStart && state.currentRoom !== roomId) {
      AUDIO.playMove();
    }
    state.phase = "investigate";
    state.currentRoom = roomId;
    saveGame();
    updateTopBar(room.name);
    setSceneVisual(room.art, {
      sway: true,
      rain: roomId !== "secret_room",
      fog: false,
      lamp: true,
      dust: true
    });
    renderRoomHotspots(room);

    setDialogueLine(
      room.name,
      room.desc,
      null,
      isStart ? "12:05 AM — Investigation Begins" : "Tap glowing spots (-5 min new search)",
      true
    );
    setActions([
      { id: "btn-quick-map", label: "Open Map", cls: "btn-ghost", onClick: openMapModal },
      { id: "btn-quick-hint", label: "Hint", cls: "btn-gold", onClick: openHintModal }
    ]);
  }

  function renderRoomHotspots(room) {
    el.hotspotsLayer.innerHTML = "";
    room.hotspots.forEach(function (hs) {
      if (hs.type === "secret_enter" && !state.secretRoomOpen) return;

      var btn = document.createElement("button");
      btn.type = "button";
      btn.id = hs.id;
      var cls = "hotspot";
      if (hs.type === "person" || hs.type === "victor_spot") cls += " person";
      if (hs.type === "secret_enter" || hs.type === "suitcase" || hs.type === "bookshelf") cls += " special";

      var isDone = false;
      if (hs.evidence && hasEvidence(hs.evidence)) isDone = true;
      else if (hs.flag && state[hs.flag]) isDone = true;
      else if (hs.type === "suitcase" && state.suitcaseOpened) isDone = true;
      else if (hs.type === "bookshelf" && state.secretRoomOpen) isDone = true;
      else if (hs.type === "victor_spot" && state.foundVictor) isDone = true;
      else if (!hs.type && state.examined[hs.id]) isDone = true;
      if (isDone) cls += " examined";

      btn.className = cls;
      btn.style.left = hs.x + "%";
      btn.style.top = hs.y + "%";
      var labelText = hs.label;
      if (hs.suspect === "lena" && state.lieBroken.lena) labelText = "Lena Reed";
      if (hs.type === "victor_spot" && state.foundVictor) labelText = "Victor Hale";
      btn.setAttribute("aria-label", labelText);
      btn.innerHTML =
        '<span class="hotspot-ring"><span class="hotspot-core"></span></span>' +
        '<span class="hotspot-label">' + labelText + '</span>';

      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        handleHotspot(room, hs);
      });
      el.hotspotsLayer.appendChild(btn);
    });
  }

  function handleHotspot(room, hs) {
    AUDIO.playClick();

    if (hs.type === "person") {
      openInterrogationModal(hs.suspect);
      return;
    }

    if (hs.type === "bookshelf") {
      openBookshelfModal();
      return;
    }

    if (hs.type === "secret_enter") {
      enterRoom("secret_room", false);
      return;
    }

    if (hs.type === "suitcase") {
      openSuitcaseModal();
      return;
    }

    if (hs.type === "victor_spot") {
      if (!state.foundVictor) {
        state.foundVictor = true;
        AUDIO.playReveal();
        saveGame();
        showToast("Victor Hale Found Alive!", "ok");
        if (advanceClock(5)) return;
        renderRoomHotspots(room);
        playDialogueSequence([
          {
            speaker: "Narrator",
            text: "You yank back the crimson velvet curtain. Behind the silver food tray crouches Victor Hale — alive, sweating, with a freshly bandaged left palm."
          },
          {
            speaker: "Victor Hale",
            portrait: "victor",
            text: "\"Turn off that lamp! Fine — you found me. Don't look at me like a killer. I didn't touch the girl.\""
          },
          {
            speaker: "Detective",
            portrait: "detective",
            text: "Victor is alive! Question him right here or through People anytime, then open the Board when ready."
          }
        ], function () {
          setDialogueLine("Luggage Car", "Victor Hale sits trapped beside the trunks. Tap him to question him, or begin the confrontation.", "victor", null, true);
          setActions([
            { id: "btn-talk-victor", label: "Question Victor", cls: "btn-gold", onClick: function () { openInterrogationModal("victor"); } },
            { id: "btn-goto-board", label: "Confrontation", cls: "btn-crimson", onClick: startConfrontation }
          ]);
        }, "Continue");
      } else {
        openInterrogationModal("victor");
      }
      return;
    }

    var firstTime = !state.examined[hs.id];
    state.examined[hs.id] = true;

    var gotNewEv = false;
    if (hs.evidence && !hasEvidence(hs.evidence)) {
      gotNewEv = addEvidence(hs.evidence);
      if (hs.evidence === "ev_4" || hs.evidence === "ev_5" || hs.evidence === "ev_12" || hs.evidence === "ev_13") {
        AUDIO.playPaper();
      }
    }

    if (hs.flag && !state[hs.flag]) {
      state[hs.flag] = true;
      AUDIO.playClue();
      if (hs.flag === "foundBookshelfNote") {
        showToast("Note Found: Third Red Book in Library!", "ok");
      } else if (hs.flag === "foundPen") {
        AUDIO.playTension();
        showToast("Found your own lost brass pen (J.W.)", "ok");
      }
    }

    var speaker = hs.evidence && DATA.EVIDENCE[hs.evidence]
      ? DATA.EVIDENCE[hs.evidence].title
      : hs.label;
    var subtag = firstTime ? "New clue (-5 min)" : "Re-reading (free)";

    if (firstTime) {
      if (advanceClock(5)) return;
    } else {
      saveGame();
    }

    renderRoomHotspots(room);
    setDialogueLine(speaker, hs.text, hs.flag === "foundPen" ? "detective" : null, subtag);

    var actions = [];
    if (hs.flag === "foundBookshelfNote" && !state.secretRoomOpen) {
      actions.push({ id: "btn-go-lib", label: "Go to Library", cls: "btn-gold", onClick: function () { enterRoom("library", false); } });
    }
    if (gotNewEv) {
      actions.push({ id: "btn-open-ev", label: "View Evidence", cls: "btn-ghost", onClick: openEvidenceModal });
    }
    if (actions.length === 0) {
      actions.push({ id: "btn-open-map2", label: "Map", cls: "btn-ghost", onClick: openMapModal });
    }
    setActions(actions);
  }

  /* ==================== MODALS ==================== */
  function openModal(title, bodyHtmlOrFn, modalName) {
    activeModal = modalName || "generic";
    el.modalTitle.textContent = title;
    el.modalBody.innerHTML = "";
    if (typeof bodyHtmlOrFn === "function") {
      bodyHtmlOrFn(el.modalBody);
    } else {
      el.modalBody.innerHTML = bodyHtmlOrFn || "";
    }
    el.modalOverlay.classList.remove("hidden");
  }

  function closeModal() {
    activeModal = null;
    presentMode = false;
    el.modalOverlay.classList.add("hidden");
    el.modalBody.innerHTML = "";
  }

  /* ---------- TRAIN DIAGRAM MAP MODAL ---------- */
  function roomRemainingCount(roomId) {
    var r = DATA.ROOMS[roomId];
    if (!r) return 0;
    var left = 0;
    r.hotspots.forEach(function (hs) {
      if (hs.type === "person" || hs.type === "secret_enter") return;
      if (hs.evidence && !hasEvidence(hs.evidence)) left++;
      else if (hs.flag && !state[hs.flag]) left++;
      else if (hs.type === "bookshelf" && !state.secretRoomOpen) left++;
      else if (hs.type === "suitcase" && !state.suitcaseOpened) left++;
      else if (hs.type === "victor_spot" && !state.foundVictor) left++;
    });
    return left;
  }

  function openMapModal() {
    if (state.phase !== "investigate") return;
    openModal("Midnight Express Map", function (body) {
      var intro = document.createElement("p");
      intro.className = "modal-intro";
      intro.textContent = "Front to rear cars. Clues found: " + collectedNumberedCount() + "/13" + (state.suitcaseOpened ? " + Crack Report." : ".");
      body.appendChild(intro);

      var track = document.createElement("div");
      track.className = "train-track";

      DATA.ROOM_ORDER.forEach(function (roomId) {
        var r = DATA.ROOMS[roomId];
        if (r.hiddenUntil && !state[r.hiddenUntil]) return;
        var isLocked = (roomId === "luggage_car" && !state.hasLuggageKey);
        var isCurrent = state.currentRoom === roomId;
        var rem = roomRemainingCount(roomId);

        var card = document.createElement("button");
        card.type = "button";
        card.id = "map-room-" + roomId;
        card.className = "map-car" +
          (isCurrent ? " current" : "") +
          (isLocked ? " locked" : "") +
          (roomId === "secret_room" ? " secret-branch" : "");

        var statusText = isLocked
          ? "LOCKED — Needs Key T"
          : (rem > 0 ? rem + " key spot" + (rem > 1 ? "s" : "") + " left" : "Checked");

        card.innerHTML =
          '<span class="map-thumb"><img src="' + DATA.ASSETS[r.art] + '" alt="' + r.name + '" loading="lazy"></span>' +
          '<div class="item-card-body">' +
          '<p class="item-card-title">' + r.name + (isCurrent ? " (Here)" : "") + '</p>' +
          '<p class="item-card-meta">' + statusText + '</p>' +
          '</div>' +
          '<span class="status-pill ' + (isLocked ? "warn" : (rem === 0 ? "ok" : "")) + '">' +
          (isLocked ? "Locked" : (rem === 0 ? "Clear" : "Go")) +
          '</span>';

        card.addEventListener("click", function () {
          AUDIO.playClick();
          if (isLocked) {
            AUDIO.playError();
            showToast("Thomas Grey holds Key T for the Luggage Car.", "warn");
            return;
          }
          closeModal();
          enterRoom(roomId, false);
        });
        track.appendChild(card);
      });

      body.appendChild(track);

      var footer = document.createElement("div");
      footer.style.marginTop = "16px";
      var btnTitle = document.createElement("button");
      btnTitle.type = "button";
      btnTitle.id = "btn-return-title";
      btnTitle.className = "btn btn-ghost btn-block";
      btnTitle.textContent = "Save & Return to Title";
      btnTitle.addEventListener("click", function () {
        AUDIO.playClick();
        saveGame();
        showTitleScreen();
      });
      footer.appendChild(btnTitle);
      body.appendChild(footer);
    }, "map");
  }

  /* ---------- EVIDENCE & DEDUCTIONS MODAL ---------- */
  function openEvidenceModal() {
    openModal("Evidence (" + state.evidence.length + ")", function (body) {
      if (state.evidence.length === 0) {
        body.innerHTML = '<p class="modal-intro">No evidence collected yet. Tap glowing hotspots inside the train cars to gather clues.</p>';
        return;
      }

      if (state.deductions.length > 0) {
        var dlbl = document.createElement("div");
        dlbl.className = "section-label";
        dlbl.style.marginTop = "0";
        dlbl.textContent = "Key Deductions (" + state.deductions.length + ")";
        body.appendChild(dlbl);

        var dList = document.createElement("div");
        dList.className = "card-list";
        state.deductions.forEach(function (dId) {
          var ded = DATA.DEDUCTIONS.filter(function (x) { return x.id === dId; })[0];
          if (!ded) return;
          var dc = document.createElement("div");
          dc.className = "deduction-card";
          dc.innerHTML =
            '<p class="item-card-title">' + ded.title + '</p>' +
            '<p class="item-card-desc">' + ded.text + '</p>';
          dList.appendChild(dc);
        });
        body.appendChild(dList);
      }

      var clbl = document.createElement("div");
      clbl.className = "section-label";
      clbl.textContent = "Collected Clues (Re-reading is free)";
      body.appendChild(clbl);

      var list = document.createElement("div");
      list.className = "card-list";
      getSortedEvidenceIds().forEach(function (evId) {
        var ev = DATA.EVIDENCE[evId];
        if (!ev) return;
        var card = document.createElement("div");
        card.className = "item-card";
        card.innerHTML =
          '<div class="item-card-icon">' + (DATA.EV_ICONS[ev.icon] || "") + '</div>' +
          '<div class="item-card-body">' +
          '<p class="item-card-title">' + ev.title + '</p>' +
          '<p class="item-card-desc">' + ev.desc + '</p>' +
          '<p class="item-card-meta">Found: ' + ev.location + '</p>' +
          '</div>';
        list.appendChild(card);
      });
      body.appendChild(list);

      if (state.foundPen || state.hasLuggageKey || state.foundBookshelfNote) {
        var lbl = document.createElement("div");
        lbl.className = "section-label";
        lbl.textContent = "Key Notes & Items";
        body.appendChild(lbl);

        var notes = document.createElement("div");
        notes.className = "card-list";
        if (state.foundBookshelfNote) {
          notes.innerHTML += '<div class="item-card"><div class="item-card-body"><p class="item-card-title">Blueprint Note</p><p class="item-card-desc">Behind the Library shelf. Pull the THIRD RED BOOK.</p></div></div>';
        }
        if (state.hasLuggageKey) {
          notes.innerHTML += '<div class="item-card"><div class="item-card-body"><p class="item-card-title">Luggage Car Key (Key T)</p><p class="item-card-desc">Brass key given up by Conductor Thomas Grey. Opens the rear Luggage Car.</p></div></div>';
        }
        if (state.foundPen) {
          notes.innerHTML += '<div class="item-card"><div class="item-card-body"><p class="item-card-title">Lost Brass Pen (J.W.)</p><p class="item-card-desc">Your own fountain pen lost twelve years ago, resting inside the secret room.</p></div></div>';
        }
        body.appendChild(notes);
      }
    }, "evidence");
  }

  /* ---------- PEOPLE MODAL ---------- */
  function openPeopleModal() {
    if (state.phase !== "investigate") return;
    openModal("Passengers & Crew", function (body) {
      var list = document.createElement("div");
      list.className = "card-list";

      ["arthur", "lena", "mira", "thomas", "victor"].forEach(function (id) {
        var s = DATA.SUSPECTS[id];
        var isHiddenVictor = (id === "victor" && !state.foundVictor);
        var btn = document.createElement("button");
        btn.type = "button";
        btn.id = "people-btn-" + id;
        btn.className = "item-card" + (isHiddenVictor ? " locked" : "");

        var badge = "Talk";
        var badgeCls = "";
        if (isHiddenVictor) {
          badge = "Missing";
          badgeCls = "warn";
        } else if (id === "thomas") {
          badge = state.thomasStage >= 2 ? "Broken" : (state.thomasStage === 1 ? "Cracking" : "Guarded");
          badgeCls = state.thomasStage >= 2 ? "ok" : "";
        } else if (id !== "victor") {
          badge = state.lieBroken[id] ? "Broken" : (state.defensive[id] ? "Defensive" : "Talk");
          badgeCls = state.lieBroken[id] ? "ok" : (state.defensive[id] ? "warn" : "");
        }

        var roomName = isHiddenVictor ? "Whereabouts unknown" : DATA.ROOMS[s.room].shortName;
        btn.innerHTML =
          '<div class="item-card-icon">' + (DATA.PORTRAITS[s.portrait] || "") + '</div>' +
          '<div class="item-card-body">' +
          '<p class="item-card-title">' + getSuspectDisplayName(id) + '</p>' +
          '<p class="item-card-meta">' + s.role + " &middot; " + roomName + '</p>' +
          '</div>' +
          '<span class="status-pill ' + badgeCls + '">' + badge + '</span>';

        btn.addEventListener("click", function () {
          AUDIO.playClick();
          if (isHiddenVictor) {
            showToast("Victor is still missing. Check the Luggage Car!", "warn");
            return;
          }
          openInterrogationModal(id);
        });
        list.appendChild(btn);
      });

      body.appendChild(list);
    }, "people");
  }

  /* ---------- INTERROGATION MODAL ---------- */
  function openInterrogationModal(suspectId) {
    activeSuspectId = suspectId;
    presentMode = false;
    activeSuspectReply = "";
    activeSuspectReplyTag = "";
    renderInterrogationModal();
  }

  function renderInterrogationModal() {
    var s = DATA.SUSPECTS[activeSuspectId];
    if (!s) return;

    openModal(getSuspectDisplayName(activeSuspectId), function (body) {
      var banner = document.createElement("div");
      banner.className = "suspect-banner";
      var statusText = "";
      if (activeSuspectId === "thomas") {
        statusText = state.thomasStage >= 2
          ? "Lie broken — Key T surrendered"
          : (state.thomasStage === 1 ? "Glove exposed — still hiding the log" : "Calm & polite");
      } else if (activeSuspectId === "victor") {
        statusText = "Found hiding in Luggage Car";
      } else {
        statusText = state.lieBroken[activeSuspectId]
          ? "Truth revealed"
          : (state.defensive[activeSuspectId] ? "Defensive (wrong clue shown)" : "Watching you closely");
      }
      banner.innerHTML =
        '<div class="suspect-banner-portrait">' + (DATA.PORTRAITS[s.portrait] || "") + '</div>' +
        '<div class="item-card-body">' +
        '<p class="item-card-title">' + getSuspectDisplayName(activeSuspectId) + '</p>' +
        '<p class="item-card-meta">' + s.role + " &middot; " + statusText + '</p>' +
        '</div>';
      body.appendChild(banner);

      if (activeSuspectReply) {
        var reply = document.createElement("div");
        reply.className = "suspect-reply";
        reply.id = "interrogation-reply";
        reply.textContent = activeSuspectReply;
        body.appendChild(reply);
        if (activeSuspectReplyTag) {
          var rt = document.createElement("p");
          rt.className = "item-card-meta";
          rt.style.marginTop = "-8px";
          rt.style.marginBottom = "12px";
          rt.textContent = activeSuspectReplyTag;
          body.appendChild(rt);
        }
      }

      if (presentMode) {
        var backBtn = document.createElement("button");
        backBtn.type = "button";
        backBtn.className = "btn btn-ghost btn-block btn-sm";
        backBtn.style.marginBottom = "12px";
        backBtn.textContent = "Back to Questions";
        backBtn.addEventListener("click", function () {
          AUDIO.playClick();
          presentMode = false;
          renderInterrogationModal();
        });
        body.appendChild(backBtn);

        var pIntro = document.createElement("p");
        pIntro.className = "modal-intro";
        pIntro.textContent = "Choose a piece of evidence to confront " + getSuspectDisplayName(activeSuspectId) + ". Wrong proof costs 15 minutes.";
        body.appendChild(pIntro);

        if (state.evidence.length === 0) {
          var empty = document.createElement("p");
          empty.className = "modal-intro";
          empty.textContent = "You have no evidence yet. Search the train cars first.";
          body.appendChild(empty);
          return;
        }

        var evList = document.createElement("div");
        evList.className = "card-list";
        getSortedEvidenceIds().forEach(function (evId) {
          var ev = DATA.EVIDENCE[evId];
          var b = document.createElement("button");
          b.type = "button";
          b.id = "present-ev-" + evId;
          b.className = "item-card";
          b.innerHTML =
            '<div class="item-card-icon">' + (DATA.EV_ICONS[ev.icon] || "") + '</div>' +
            '<div class="item-card-body">' +
            '<p class="item-card-title">' + ev.title + '</p>' +
            '<p class="item-card-meta">Tap to present</p>' +
            '</div>';
          b.addEventListener("click", function () {
            handlePresentEvidence(activeSuspectId, evId);
          });
          evList.appendChild(b);
        });
        body.appendChild(evList);
        return;
      }

      var canBreak = false;
      if (activeSuspectId === "thomas") canBreak = state.thomasStage < 2;
      else if (activeSuspectId !== "victor") canBreak = !state.lieBroken[activeSuspectId];

      if (canBreak) {
        var presentBtn = document.createElement("button");
        presentBtn.type = "button";
        presentBtn.id = "btn-present-evidence";
        presentBtn.className = "btn btn-crimson btn-block";
        presentBtn.textContent = "Present Evidence (Break Lie)";
        presentBtn.addEventListener("click", function () {
          AUDIO.playClick();
          presentMode = true;
          renderInterrogationModal();
        });
        body.appendChild(presentBtn);
      }

      var lbl = document.createElement("div");
      lbl.className = "section-label";
      lbl.textContent = "Questions (New -5 min, Repeat free)";
      body.appendChild(lbl);

      var tList = document.createElement("div");
      tList.className = "card-list";
      s.topics.forEach(function (t) {
        var key = activeSuspectId + ":" + t.id;
        var asked = !!state.askedTopics[key];
        var tb = document.createElement("button");
        tb.type = "button";
        tb.id = "topic-" + activeSuspectId + "-" + t.id;
        tb.className = "topic-btn" + (asked ? " asked" : "");

        var pillText = asked ? "Read" : "-5m";
        var pillCls = "";
        if (asked && t.isLie) {
          pillText = state.lieBroken[activeSuspectId] ? "Truth ✓" : "Suspicious";
          pillCls = state.lieBroken[activeSuspectId] ? "ok" : "warn";
        } else if (asked && t.isTwoStageLie) {
          pillText = state.thomasStage >= 2 ? "Truth ✓" : "Suspicious";
          pillCls = state.thomasStage >= 2 ? "ok" : "warn";
        }

        tb.innerHTML = '<span>' + t.label + '</span><span class="status-pill ' + pillCls + '">' + pillText + '</span>';
        tb.addEventListener("click", function () {
          AUDIO.playClick();
          var firstAsk = !state.askedTopics[key];
          state.askedTopics[key] = true;

          var text = "";
          if (t.isTwoStageLie) {
            if (state.thomasStage === 0) text = t.lieText;
            else if (state.thomasStage === 1) text = t.stage1LieText;
            else text = t.afterBreak;
          } else if (t.isLie) {
            text = state.lieBroken[activeSuspectId] ? t.afterBreak : t.lieText;
          } else {
            text = t.text;
            if (t.noteWithEv1 && hasEvidence("ev_1")) {
              text += " " + t.noteWithEv1;
            }
          }

          checkAutoDeductions();
          activeSuspectReply = text;
          activeSuspectReplyTag = firstAsk ? "New question (-5 min)" : "Re-reading (free)";
          if (firstAsk && advanceClock(5)) return;
          saveGame();
          renderInterrogationModal();
        });
        tList.appendChild(tb);
      });
      body.appendChild(tList);
    }, "interrogation");
  }

  function handlePresentEvidence(suspectId, evId) {
    var s = DATA.SUSPECTS[suspectId];
    presentMode = false;

    if (suspectId === "thomas") {
      if (state.thomasStage === 0 && evId === "ev_8") {
        state.thomasStage = 1;
        AUDIO.playClue();
        showToast("Thomas caught in a lie! Keep pressing.", "ok");
        activeSuspectReply = s.lieStage1Reply;
        activeSuspectReplyTag = "Stage 1 broken! Prove where he went next.";
        saveGame();
        renderInterrogationModal();
        return;
      }
      if (state.thomasStage === 1 && evId === "ev_9") {
        state.thomasStage = 2;
        state.hasLuggageKey = true;
        AUDIO.playUnlock();
        checkAutoDeductions();
        showToast("Luggage Car Key (Key T) Obtained!", "ok");
        activeSuspectReply = s.lieStage2Reply;
        activeSuspectReplyTag = "Key T added! Head to the Luggage Car.";
        saveGame();
        renderInterrogationModal();
        return;
      }
      if (state.thomasStage === 0 && evId === "ev_9") {
        AUDIO.playError();
        state.defensive[suspectId] = true;
        state.wrongEvidenceCount++;
        activeSuspectReply = "\"The log shows Key T, yes — anyone could copy a number. Prove I was even in the staff room first!\" (-15 min)";
        activeSuspectReplyTag = "Wrong order — break his fuse box lie first!";
        showToast("Prove he left the dining room first! (-15 min)", "warn");
        if (advanceClock(15)) return;
        renderInterrogationModal();
        return;
      }
    } else if (s.lieEvidence && evId === s.lieEvidence && !state.lieBroken[suspectId]) {
      state.lieBroken[suspectId] = true;
      AUDIO.playClue();
      showToast(s.lieBrokenTitle + "!", "ok");
      activeSuspectReply = s.lieBrokenReply;
      activeSuspectReplyTag = s.lieBrokenTitle;
      saveGame();
      renderRoomHotspots(DATA.ROOMS[state.currentRoom]);
      renderInterrogationModal();
      return;
    }

    AUDIO.playError();
    state.defensive[suspectId] = true;
    state.wrongEvidenceCount++;
    activeSuspectReply = s.defensiveLine;
    activeSuspectReplyTag = "Wrong evidence! (-15 min — suspect is defensive)";
    showToast("Wrong evidence! -15 min", "warn");
    if (advanceClock(15)) return;
    renderInterrogationModal();
  }

  /* ---------- BOOKSHELF MINI-PUZZLE ---------- */
  function openBookshelfModal() {
    if (state.secretRoomOpen) {
      enterRoom("secret_room", false);
      return;
    }
    openModal("Library — Five Red Books", function (body) {
      var intro = document.createElement("p");
      intro.className = "modal-intro";
      intro.textContent = state.foundBookshelfNote
        ? "Remember the blueprint note: pull the THIRD red book."
        : "Five crimson leather books sit tightly locked on the eye-level shelf. Which one feels loose?";
      body.appendChild(intro);

      var row = document.createElement("div");
      row.className = "books-row";
      [1, 2, 3, 4, 5].forEach(function (num) {
        var b = document.createElement("button");
        b.type = "button";
        b.id = "book-spine-" + num;
        b.className = "book-btn";
        b.innerHTML = '<span class="book-band"></span><span>' + num + '</span><span class="book-band"></span>';
        b.addEventListener("click", function () {
          if (num === 3) {
            state.secretRoomOpen = true;
            AUDIO.playUnlock();
            showToast("Secret Room Unlocked!", "ok");
            saveGame();
            closeModal();
            enterRoom("secret_room", false);
          } else {
            AUDIO.playError();
            showToast("Book " + num + " doesn't budge.", "warn");
          }
        });
        row.appendChild(b);
      });
      body.appendChild(row);
    }, "bookshelf");
  }

  /* ---------- SUITCASE 4-DIGIT KEYPAD ---------- */
  function openSuitcaseModal() {
    if (state.suitcaseOpened) {
      openModal("Unlocked Suitcase", function (body) {
        body.innerHTML =
          '<p class="modal-intro">The iron suitcase lies open. You already recovered the Original Harrow Bridge Crack Report (code 0317).</p>' +
          '<div class="letter-card"><strong>Harrow Bridge Inspection — 3 March</strong><br>Severe cracks discovered in Center Pier 2. Immediate shutdown required.<br><br><em>Stamped: RECEIVED — VICTOR HALE.</em></div>';
      }, "suitcase");
      return;
    }

    keypadDigits = "";
    openModal("Locked Iron Suitcase", function (body) {
      var intro = document.createElement("p");
      intro.className = "modal-intro";
      intro.textContent = "A brass combination lock asks for 4 digits. Think of the accident date (Month then Day — check the old photo and newspaper).";
      body.appendChild(intro);

      var disp = document.createElement("div");
      disp.id = "keypad-display";
      disp.className = "keypad-display";
      disp.textContent = "----";
      body.appendChild(disp);

      var statusMsg = document.createElement("p");
      statusMsg.id = "keypad-msg";
      statusMsg.className = "modal-intro";
      statusMsg.style.textAlign = "center";
      statusMsg.style.minHeight = "24px";
      body.appendChild(statusMsg);

      function syncDisplay() {
        disp.textContent = keypadDigits + "----".slice(keypadDigits.length);
      }

      var grid = document.createElement("div");
      grid.className = "keypad-grid";
      ["1", "2", "3", "4", "5", "6", "7", "8", "9", "CLR", "0", "OK"].forEach(function (k) {
        var kb = document.createElement("button");
        kb.type = "button";
        kb.id = "key-" + k;
        kb.className = "keypad-key" + (k === "OK" ? " confirm" : "");
        kb.textContent = k;
        kb.addEventListener("click", function () {
          AUDIO.playClick();
          if (k === "CLR") {
            keypadDigits = "";
            statusMsg.textContent = "";
            syncDisplay();
          } else if (k === "OK") {
            if (keypadDigits === "0317") {
              state.suitcaseOpened = true;
              AUDIO.playUnlock();
              addEvidence("ev_14", true);
              checkAutoDeductions();
              showToast("Suitcase Unlocked! Crack Report Recovered!", "ok");
              saveGame();
              closeModal();
              renderRoomHotspots(DATA.ROOMS.secret_room);
              setDialogueLine(
                "Original Crack Report Recovered!",
                "Inside the iron suitcase sits the stamped engineering warning dated two weeks BEFORE the crash. Victor Hale signed 'RECEIVED' right across the cover. Daniel Reed was innocent!",
                "detective",
                "Code 0317 — True Ending Proof Secured"
              );
              setActions([
                { id: "btn-ev-after-case", label: "Read Report", cls: "btn-gold", onClick: openEvidenceModal },
                { id: "btn-board-after-case", label: "Go to Board", cls: "btn-crimson", onClick: startConfrontation }
              ]);
            } else if (keypadDigits === "1703") {
              AUDIO.playError();
              statusMsg.textContent = "Almost! Try Month first, then Day (MM DD).";
              keypadDigits = "";
              syncDisplay();
            } else {
              AUDIO.playError();
              statusMsg.textContent = "Wrong code. Check the Harrow Bridge date.";
              keypadDigits = "";
              syncDisplay();
            }
          } else if (keypadDigits.length < 4) {
            keypadDigits += k;
            statusMsg.textContent = "";
            syncDisplay();
          }
        });
        grid.appendChild(kb);
      });
      body.appendChild(grid);
    }, "suitcase");
  }

  /* ---------- HINT ENGINE ---------- */
  function getSmartHint() {
    if (!hasEvidence("ev_1") || !hasEvidence("ev_2") || !hasEvidence("ev_3") || !hasEvidence("ev_4")) {
      return "Start right here in Victor's Cabin. Search the watch, blood drops, old photo, and torn note on the desk.";
    }
    if (!hasEvidence("ev_5") || !hasEvidence("ev_6")) {
      return "The torn note in Victor's cabin is missing its second half. Check the Kitchen stove grate and the cook's list.";
    }
    if (!hasEvidence("ev_8") || !hasEvidence("ev_9")) {
      return "How did the lights die at midnight? Check the Staff Room's fuse box, first-aid kit, and key log.";
    }
    if (state.thomasStage === 0) {
      return "Thomas Grey claims he never left the dining room. Confront him with the evidence caught on the fuse box hinge.";
    }
    if (state.thomasStage === 1) {
      return "Thomas admitted checking the fuse box — now prove he unlocked the Luggage Car at 12:03 AM using the Key Log.";
    }
    if (state.hasLuggageKey && !state.foundVictor) {
      return "You hold Key T! Open the Map, enter the Luggage Car, and check behind the crimson curtain.";
    }
    if (!hasEvidence("ev_11") || !hasEvidence("ev_12")) {
      return "Visit the Passenger Cabins (Cabin 2 and Cabin 3) to uncover who Clara Moss really is and what Dr. Sen is hiding.";
    }
    if (!state.lieBroken.lena) {
      return "Confront Clara Moss in the Observation Lounge using the ID card from Cabin 2.";
    }
    if (!state.lieBroken.mira) {
      return "Confront Dr. Mira Sen in the Dining Room with her unsent confession letter.";
    }
    if (!state.foundBookshelfNote && !state.secretRoomOpen) {
      return "Look carefully at the framed train blueprint in the Observation Lounge — there's a pencil note hidden on it.";
    }
    if (!state.secretRoomOpen) {
      return "Go to the Library and pull the third red book on the shelf.";
    }
    if (!hasEvidence("ev_10") || !hasEvidence("ev_13")) {
      return "Search every spot inside the Secret Room — the newspapers, the old files, and the brass pen in the inkwell.";
    }
    if (!state.lieBroken.arthur) {
      return "Confront Arthur Cole in the Observation Lounge using the 17 March newspaper from the Secret Room.";
    }
    if (!state.suitcaseOpened) {
      return "Open the locked iron suitcase in the Secret Room. Use the Harrow Bridge crash date as Month-Day (4 digits).";
    }
    return "You have everything needed for the full truth! Tap Board and begin the Dining Room Confrontation.";
  }

  function openHintModal() {
    state.hintsUsed++;
    saveGame();
    openModal("Detective's Hint", function (body) {
      body.innerHTML =
        '<div class="letter-card">' + getSmartHint() + '</div>' +
        '<p class="modal-intro">Hint #' + state.hintsUsed + ' &middot; Hints cost 0 minutes.</p>';
    }, "hint");
  }

  /* ---------- BOARD PREVIEW & SCENE 6 CONFRONTATION ---------- */
  function openBoardEntryModal() {
    if (state.phase === "board") {
      renderBoardUI();
      return;
    }
    openModal("Case Board", function (body) {
      var intro = document.createElement("p");
      intro.className = "modal-intro";
      intro.textContent = "Clues found: " + collectedNumberedCount() + "/13" +
        (state.suitcaseOpened ? " + Original Crack Report." : " (Crack Report still locked).") +
        (state.foundVictor ? " Victor Hale found alive!" : " Victor Hale not yet found.");
      body.appendChild(intro);

      var note = document.createElement("p");
      note.className = "modal-intro";
      note.textContent = "When you gather everyone in the Dining Room, you cannot return to search rooms. Ready to make your accusation?";
      body.appendChild(note);

      var go = document.createElement("button");
      go.type = "button";
      go.id = "btn-start-confrontation";
      go.className = "btn btn-crimson btn-block";
      go.textContent = "Begin Dining Room Confrontation";
      go.addEventListener("click", function () {
        AUDIO.playReveal();
        closeModal();
        startConfrontation();
      });
      body.appendChild(go);
    }, "board-entry");
  }

  function startConfrontation() {
    closeModal();
    state.phase = "confrontation";
    state.solvedClockMinutes = state.clockMinutes;
    saveGame();
    updateTopBar("Dining Room Confrontation");
    el.hotspotsLayer.innerHTML = "";
    setSceneVisual("dining_room", { sway: true, rain: true, fog: false, lamp: true, dust: true });

    var lines = [
      {
        speaker: "Narrator",
        subtag: "Scene 6 — All Suspects Gathered",
        text: "You summon everyone into the dining room. Outside, thunder rolls down the wet tracks. Inside, every face watches your hands."
      },
      {
        speaker: "Detective",
        portrait: "detective",
        text: "Nobody leaves this car until we name what really happened at midnight — and why we were all called back to Harrow Bridge."
      }
    ];
    if (state.foundVictor) {
      lines.push({
        speaker: "Victor Hale",
        portrait: "victor",
        text: "Victor stands near the doorway with his bandaged palm clenched. \"Say whatever you want. Prove it.\""
      });
    } else {
      lines.push({
        speaker: "Thomas Grey",
        portrait: "thomas",
        text: "Thomas stands silently near the back door, jaw tight as wire."
      });
    }
    if (state.lieBroken.lena) {
      lines.push({
        speaker: "Lena Reed",
        portrait: "lena",
        text: "Lena looks straight at you. \"Please, Detective. Tell the truth this time.\""
      });
    }

    playDialogueSequence(lines, function () {
      startBoard(false);
    }, "Open Investigation Board");
  }

  /* ---------- SCENE 7: INVESTIGATION BOARD ---------- */
  function startBoard(fromDawn) {
    closeModal();
    state.phase = "board";
    state.forcedDawn = !!fromDawn;
    if (state.solvedClockMinutes === null) {
      state.solvedClockMinutes = state.clockMinutes;
    }
    saveGame();
    updateTopBar("Investigation Board");
    el.hotspotsLayer.innerHTML = "";
    setSceneVisual("secret_room", { sway: true, rain: false, fog: false, lamp: true, dust: true });
    setDialogueLine(
      "Investigation Board",
      fromDawn
        ? "5:30 AM — Dawn breaks over the tracks. You must make your final accusation now."
        : "Connect the truth: pick WHO staged it, their MOTIVE, HOW they did it, and up to 3 proofs.",
      "detective",
      "Final Accusation",
      true
    );
    setActions([
      { id: "btn-reopen-board", label: "Open Case Board", cls: "btn-gold", onClick: renderBoardUI }
    ]);
    renderBoardUI();
  }

  function renderBoardUI() {
    openModal("Investigation Board", function (body) {
      var reqProofs = Math.min(3, state.evidence.length);

      var strip = document.createElement("div");
      strip.className = "board-strip";
      strip.innerHTML =
        '<div class="board-chip ' + (state.board.who ? "done" : "") + '">Who ' + (state.board.who ? "✓" : "·") + '</div>' +
        '<div class="board-chip ' + (state.board.motive ? "done" : "") + '">Motive ' + (state.board.motive ? "✓" : "·") + '</div>' +
        '<div class="board-chip ' + (state.board.how ? "done" : "") + '">How ' + (state.board.how ? "✓" : "·") + '</div>' +
        '<div class="board-chip ' + (state.board.proofs.length === reqProofs ? "done" : "") + '">Proofs ' + state.board.proofs.length + '/' + reqProofs + '</div>';
      body.appendChild(strip);

      function buildSingleSection(title, options, field) {
        var sec = document.createElement("div");
        sec.className = "board-section";
        var q = document.createElement("p");
        q.className = "board-q";
        q.textContent = title;
        sec.appendChild(q);
        var grid = document.createElement("div");
        grid.className = "board-grid";
        options.forEach(function (opt) {
          var sel = state.board[field] === opt.id;
          var btn = document.createElement("button");
          btn.type = "button";
          btn.id = "board-" + field + "-" + opt.id;
          btn.className = "board-choice" + (sel ? " selected" : "");
          btn.innerHTML = '<span>' + opt.label + '</span><span class="board-check">' + (sel ? "&#10003;" : "") + '</span>';
          btn.addEventListener("click", function () {
            AUDIO.playClick();
            state.board[field] = opt.id;
            saveGame();
            renderBoardUI();
          });
          grid.appendChild(btn);
        });
        sec.appendChild(grid);
        body.appendChild(sec);
      }

      buildSingleSection("1. Who staged the disappearance?", DATA.BOARD.whoOptions, "who");
      buildSingleSection("2. What was the real motive?", DATA.BOARD.motiveOptions, "motive");
      buildSingleSection("3. How did it happen?", DATA.BOARD.howOptions, "how");

      var pSec = document.createElement("div");
      pSec.className = "board-section";
      var pq = document.createElement("p");
      pq.className = "board-q";
      pq.textContent = reqProofs > 0
        ? "4. Select " + reqProofs + " proof" + (reqProofs > 1 ? "s" : "") + " (" + state.board.proofs.length + "/" + reqProofs + ")"
        : "4. Proofs (No evidence collected)";
      pSec.appendChild(pq);

      var pGrid = document.createElement("div");
      pGrid.className = "board-grid";
      if (state.evidence.length === 0) {
        pGrid.innerHTML = '<p class="modal-intro">You reached dawn without collecting physical clues — you must accuse based on judgment alone.</p>';
      } else {
        getSortedEvidenceIds().forEach(function (evId) {
          var ev = DATA.EVIDENCE[evId];
          if (!ev) return;
          var sel = state.board.proofs.indexOf(evId) !== -1;
          var btn = document.createElement("button");
          btn.type = "button";
          btn.id = "board-proof-" + evId;
          btn.className = "board-choice" + (sel ? " selected" : "");
          btn.innerHTML = '<span>' + ev.title + '</span><span class="board-check">' + (sel ? "&#10003;" : "") + '</span>';
          btn.addEventListener("click", function () {
            AUDIO.playClick();
            var idx = state.board.proofs.indexOf(evId);
            if (idx !== -1) {
              state.board.proofs.splice(idx, 1);
            } else if (state.board.proofs.length < 3) {
              state.board.proofs.push(evId);
            } else {
              showToast("You can select up to 3 proofs.", "warn");
            }
            saveGame();
            renderBoardUI();
          });
          pGrid.appendChild(btn);
        });
      }
      pSec.appendChild(pGrid);
      body.appendChild(pSec);

      var ready = !!(state.board.who && state.board.motive && state.board.how && state.board.proofs.length === reqProofs);
      var submit = document.createElement("button");
      submit.type = "button";
      submit.id = "btn-submit-accusation";
      submit.className = "btn " + (ready ? "btn-gold" : "btn-ghost") + " btn-block";
      submit.textContent = ready ? "Deliver Final Accusation" : "Select All Answers Above";
      submit.addEventListener("click", function () {
        if (!ready) {
          AUDIO.playError();
          showToast("Pick Who, Motive, How, and " + reqProofs + " proof(s).", "warn");
          return;
        }
        evaluateAccusation();
      });
      body.appendChild(submit);
    }, "board");
  }

  function evaluateAccusation() {
    var b = state.board;
    var whoOk = b.who === DATA.BOARD.validWho;
    var motiveOk = b.motive === DATA.BOARD.validMotive;
    var howOk = b.how === DATA.BOARD.validHow;
    var validProofCount = 0;
    b.proofs.forEach(function (id) {
      if (DATA.BOARD.validProofs.indexOf(id) !== -1) validProofCount++;
    });
    var proofsOk = (b.proofs.length === 3 && validProofCount === 3);
    var reportOk = state.suitcaseOpened || hasEvidence("ev_14");

    var endingType = "bad_other";
    if (!whoOk) {
      endingType = b.who === "lena" ? "bad_lena" : "bad_other";
    } else if (motiveOk && howOk && proofsOk && reportOk) {
      endingType = "true";
    } else {
      endingType = "partial";
    }

    state.endingType = endingType;
    recordEndingMeta(endingType);
    state.phase = "ending";
    saveGame();
    closeModal();
    AUDIO.playReveal();
    playEndingScene(endingType);
  }

  function playEndingScene(type) {
    var endData = DATA.ENDINGS[type] || DATA.ENDINGS.bad_other;
    updateTopBar(endData.title);
    setSceneVisual("dining_room", { sway: true, rain: true, fog: false, lamp: true, dust: true });
    playDialogueSequence(endData.lines, startScene8Abandoned, "Approach the Station");
  }

  /* ==================== SCENE 8: ABANDONED STATION ==================== */
  function startScene8Abandoned() {
    closeModal();
    state.phase = "scene8";
    state.clockMinutes = 335; // 5:35 AM
    saveGame();
    updateTopBar("Unknown Station");
    el.hotspotsLayer.innerHTML = "";
    setSceneVisual("abandoned", { sway: false, rain: false, fog: true, lamp: false, dust: false });

    playDialogueSequence([
      {
        speaker: "Narrator",
        subtag: "Scene 8 — 5:35 AM Dawn Mist",
        text: "With a long metal shriek, the Midnight Express slows to a stop. Outside waits a pale stone station half swallowed by fog."
      },
      {
        speaker: "Detective",
        portrait: "detective",
        text: "The station sign is cracked clean down the middle — no name at all. This stop was never printed on your ticket."
      },
      {
        speaker: "Narrator",
        text: "No one steps onto the empty platform. A single brass lantern swings gently in the cold wind... then the doors slide shut again."
      }
    ], startScene9Epilogue, "Return to Your Cabin");
  }

  /* ==================== SCENE 9: EPILOGUE & TWIST ==================== */
  function startScene9Epilogue() {
    closeModal();
    state.phase = "scene9";
    state.clockMinutes = 345; // 5:45 AM
    saveGame();
    updateTopBar("Season 1 Complete");
    el.hotspotsLayer.innerHTML = "";
    setSceneVisual("epilogue", { sway: true, rain: false, fog: true, lamp: true, dust: true });

    if (!state.scene9EnvelopeRead) {
      setDialogueLine(
        "Cabin — Dawn Fog",
        "The train rolls back into thick white fog. On your cabin pillow waits a second black envelope, sealed in fresh crimson wax. Tap it.",
        null,
        "Scene 9 — 5:45 AM"
      );
      setActions([
        {
          id: "btn-scene9-open",
          label: "Open Second Letter",
          cls: "btn-crimson",
          onClick: openSecondEnvelope
        }
      ]);
      var hs = document.createElement("button");
      hs.type = "button";
      hs.id = "hs_second_envelope";
      hs.className = "hotspot envelope";
      hs.style.left = "34%";
      hs.style.top = "72%";
      hs.setAttribute("aria-label", "Second Black Envelope");
      hs.innerHTML =
        '<span class="hotspot-ring"><span class="hotspot-core"></span></span>' +
        '<span class="hotspot-label">Open Letter</span>';
      hs.addEventListener("click", function (e) {
        e.stopPropagation();
        openSecondEnvelope();
      });
      el.hotspotsLayer.appendChild(hs);
    } else {
      playScene9Outro();
    }
  }

  function openSecondEnvelope() {
    AUDIO.playPaper();
    AUDIO.playTension();
    state.scene9EnvelopeRead = true;
    saveGame();
    el.hotspotsLayer.innerHTML = "";
    playScene9Outro();
  }

  function playScene9Outro() {
    playDialogueSequence([
      {
        speaker: "Second Black Letter",
        subtag: "Unknown Sender",
        text: "\"You solved the wrong mystery. The real game begins now.\""
      },
      {
        speaker: "Detective",
        portrait: "detective",
        text: "Your own lost pen. Your own initials on a torn report. And Lena's quiet question: 'You really don't remember me?' The fog closes over the glass."
      }
    ], showFinalStatsModal, "View Case Summary");
  }

  function showFinalStatsModal() {
    var endData = DATA.ENDINGS[state.endingType] || DATA.ENDINGS.partial;
    var brokenLies = (state.lieBroken.arthur ? 1 : 0) +
      (state.lieBroken.lena ? 1 : 0) +
      (state.lieBroken.mira ? 1 : 0) +
      (state.thomasStage >= 2 ? 1 : 0);
    var solvedTime = state.solvedClockMinutes !== null ? state.solvedClockMinutes : state.clockMinutes;
    var meta = loadMeta();

    openModal("SEASON 1 COMPLETE", function (body) {
      body.innerHTML =
        '<div style="text-align:center;">' +
        '<span class="ending-badge" id="ending-badge">' + endData.badge + '</span>' +
        '<h3 style="margin:4px 0 8px;font-family:var(--font-serif);color:var(--gold-bright);">' + endData.title + '</h3>' +
        '</div>' +
        '<div class="letter-card">"You solved the wrong mystery. The real game begins now."</div>' +
        '<div class="stats-grid">' +
        '<div class="stat-box"><span class="stat-val">' + collectedNumberedCount() + '/13</span><span class="stat-label">Clues Found</span></div>' +
        '<div class="stat-box"><span class="stat-val">' + (state.suitcaseOpened ? "YES" : "NO") + '</span><span class="stat-label">Crack Report</span></div>' +
        '<div class="stat-box"><span class="stat-val">' + brokenLies + '/4</span><span class="stat-label">Lies Broken</span></div>' +
        '<div class="stat-box"><span class="stat-val">' + formatClock(solvedTime) + '</span><span class="stat-label">Solved At</span></div>' +
        '<div class="stat-box"><span class="stat-val">' + state.deductions.length + '/5</span><span class="stat-label">Deductions</span></div>' +
        '<div class="stat-box"><span class="stat-val">' + meta.endings.length + '/3</span><span class="stat-label">Endings Found</span></div>' +
        '</div>';

      var btnAgain = document.createElement("button");
      btnAgain.type = "button";
      btnAgain.id = "btn-play-again";
      btnAgain.className = "btn btn-gold btn-block";
      btnAgain.textContent = "Play Again";
      btnAgain.addEventListener("click", function () {
        AUDIO.playClick();
        clearSave();
        state = defaultState();
        closeModal();
        startScene1();
      });
      body.appendChild(btnAgain);

      var btnTitle = document.createElement("button");
      btnTitle.type = "button";
      btnTitle.id = "btn-epilogue-title";
      btnTitle.className = "btn btn-ghost btn-block";
      btnTitle.style.marginTop = "8px";
      btnTitle.textContent = "Back to Title";
      btnTitle.addEventListener("click", function () {
        AUDIO.playClick();
        closeModal();
        showTitleScreen();
      });
      body.appendChild(btnTitle);
    }, "stats");

    setActions([
      { id: "btn-reopen-stats", label: "Case Summary", cls: "btn-gold", onClick: showFinalStatsModal }
    ]);
  }

  /* ==================== RESUME FROM SAVE ==================== */
  function resumeSavedGame() {
    var saved = loadSave();
    if (!saved) {
      startScene1();
      return;
    }
    state = mergeSave(saved);
    AUDIO.setMuted(!!state.muted);
    updateMuteUI();
    enterGameShell();

    switch (state.phase) {
      case "scene1": startScene1(); break;
      case "scene2": startScene2(); break;
      case "scene3": startScene3Blackout(); break;
      case "confrontation": startConfrontation(); break;
      case "board": startBoard(state.forcedDawn); break;
      case "ending": playEndingScene(state.endingType || "partial"); break;
      case "scene8": startScene8Abandoned(); break;
      case "scene9": startScene9Epilogue(); break;
      default:
        enterRoom(state.currentRoom || "victor_cabin", false);
        break;
    }
  }

  /* ==================== EVENTS & INIT ==================== */
  function bindEvents() {
    var unlockOnce = function () {
      AUDIO.unlock();
      document.removeEventListener("pointerdown", unlockOnce);
      document.removeEventListener("click", unlockOnce);
    };
    document.addEventListener("pointerdown", unlockOnce, { passive: true });
    document.addEventListener("click", unlockOnce, { passive: true });

    el.btnContinue.addEventListener("click", function () {
      AUDIO.unlock();
      AUDIO.playClick();
      resumeSavedGame();
    });

    el.btnNewGame.addEventListener("click", function () {
      AUDIO.unlock();
      AUDIO.playClick();
      clearSave();
      state = defaultState();
      startScene1();
    });

    el.btnMute.addEventListener("click", function () {
      AUDIO.unlock();
      var m = AUDIO.toggleMute();
      state.muted = m;
      updateMuteUI();
      saveGame();
    });

    el.dlgTextBox.addEventListener("click", function () {
      finishTypingInstant();
    });

    el.navMap.addEventListener("click", function () {
      AUDIO.playClick();
      openMapModal();
    });
    el.navEvidence.addEventListener("click", function () {
      AUDIO.playClick();
      openEvidenceModal();
    });
    el.navPeople.addEventListener("click", function () {
      AUDIO.playClick();
      openPeopleModal();
    });
    el.navBoard.addEventListener("click", function () {
      AUDIO.playClick();
      openBoardEntryModal();
    });
    el.navHint.addEventListener("click", function () {
      AUDIO.playClick();
      openHintModal();
    });

    el.modalClose.addEventListener("click", function () {
      AUDIO.playClick();
      closeModal();
    });
    el.modalOverlay.addEventListener("click", function (e) {
      if (e.target === el.modalOverlay) {
        AUDIO.playClick();
        closeModal();
      }
    });

    // Optional desktop keyboard shortcuts (tap-only mobile remains 100% primary)
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && activeModal) {
        AUDIO.playClick();
        closeModal();
        return;
      }
      if (!activeModal && (e.key === " " || e.key === "Enter")) {
        if (document.activeElement && document.activeElement.tagName === "BUTTON") return;
        if (finishTypingInstant()) {
          e.preventDefault();
          return;
        }
        var nextBtn = document.getElementById("btn-dlg-next");
        if (nextBtn) {
          e.preventDefault();
          nextBtn.click();
        }
      }
    });
  }

  function init() {
    cacheDom();
    bindEvents();
    updateMuteUI();
    showTitleScreen();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
