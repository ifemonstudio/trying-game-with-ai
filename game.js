/* Midnight Train, Season 1: The Secret Journey — Interactive 3D & Live-Cast Game Engine */
(function () {
  "use strict";

  var SAVE_KEY = "midnight_train_s1_save_v1";
  var META_KEY = "midnight_train_s1_meta_v1";
  var DAWN_MINUTES = 330; // 5:30 AM
  var DATA = window.GAME_DATA;
  var AUDIO = window.MidnightAudio;
  var S3D = window.Stage3D;

  function defaultState() {
    return {
      phase: "title", // title | scene1 | scene2 | scene3 | investigate | confrontation | board | ending | scene8 | scene9
      clockMinutes: -60,
      solvedClockMinutes: null,
      currentRoom: "victor_cabin",
      scene1EnvelopeRead: false,
      scene9EnvelopeRead: false,
      dinnerAsked: {},
      evidence: [],
      deductions: [],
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
      note3DJoined: false,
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
  var stageCastIds = [];

  var el = {};
  function cacheDom() {
    el.titleScreen = document.getElementById("title-screen");
    el.titleArtWrap = document.getElementById("title-art-wrap");
    el.titleCastStrip = document.getElementById("title-cast-strip");
    el.btnContinue = document.getElementById("btn-continue");
    el.continueMeta = document.getElementById("continue-meta");
    el.btnNewGame = document.getElementById("btn-new-game");
    el.titleEndingsMeta = document.getElementById("title-endings-meta");

    el.gameShell = document.getElementById("game-shell");
    el.clockChip = document.getElementById("clock-chip");
    el.clockDisplay = document.getElementById("clock-display");
    el.locationDisplay = document.getElementById("location-display");
    el.btnCamReset = document.getElementById("btn-cam-reset");
    el.btnMute = document.getElementById("btn-mute");
    el.muteIconOn = document.getElementById("mute-icon-on");
    el.muteIconOff = document.getElementById("mute-icon-off");

    el.sceneVisual = document.getElementById("scene-visual");
    el.sceneArtWrap = document.getElementById("scene-art-wrap");
    el.lampLayer = document.getElementById("lamp-layer");
    el.rainLayer = document.getElementById("rain-layer");
    el.fogLayer = document.getElementById("fog-layer");
    el.blackoutLayer = document.getElementById("blackout-layer");
    el.props3dLayer = document.getElementById("props-3d-layer");
    el.actors3dLayer = document.getElementById("actors-3d-layer");
    el.hotspotsLayer = document.getElementById("hotspots-layer");
    el.carNavOverlay = document.getElementById("car-nav-overlay");
    el.btnWalkPrev = document.getElementById("btn-walk-prev");
    el.btnWalkNext = document.getElementById("btn-walk-next");
    el.liveSpeakerBust = document.getElementById("live-speaker-bust");

    el.dlgPortrait = document.getElementById("dlg-portrait");
    el.dlgSpeaker = document.getElementById("dlg-speaker");
    el.dlgSubtag = document.getElementById("dlg-subtag");
    el.dlgTapHint = document.getElementById("dlg-tap-hint");
    el.dlgTextBox = document.getElementById("dlg-text-box");
    el.dlgText = document.getElementById("dlg-text");
    el.dlgActions = document.getElementById("dlg-actions");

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
    }, 2600);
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

  function clear3DStageLayers() {
    el.props3dLayer.innerHTML = "";
    el.actors3dLayer.innerHTML = "";
    el.hotspotsLayer.innerHTML = "";
    el.carNavOverlay.classList.add("hidden");
    el.liveSpeakerBust.classList.add("hidden");
    stageCastIds = [];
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
      }, 70);
    }

    el.sceneVisual.classList.toggle("heavy-rain", !!opts.heavyRain);
    el.rainLayer.classList.toggle("hidden", opts.rain === false);
    el.lampLayer.classList.toggle("hidden", opts.lamp === false);
    el.fogLayer.classList.toggle("hidden", !opts.fog);
    el.blackoutLayer.classList.toggle("hidden", !opts.blackout);

    S3D.setMode("game");
    S3D.setSway(!!opts.sway);
    if (!opts.keepCamera) {
      S3D.resetCamera();
    }
    AUDIO.setTrainMoving(!!opts.sway);
    AUDIO.setRainIntensity(opts.rain === false ? 0.04 : (opts.heavyRain ? 0.2 : 0.11));
  }

  /* ==================== LIVE SPEAKER SPOTLIGHTING ==================== */
  function syncSpeakerStage(portraitKey) {
    // Highlight matching actor in 3D room if present; otherwise show floating live bust
    var actorBtns = el.actors3dLayer.querySelectorAll(".actor-3d");
    var inRoom = stageCastIds.indexOf(portraitKey) !== -1;

    if (actorBtns.length > 0 && portraitKey && inRoom) {
      el.liveSpeakerBust.classList.add("hidden");
      actorBtns.forEach(function (btn) {
        var cid = btn.getAttribute("data-char");
        btn.classList.toggle("speaking", cid === portraitKey);
        btn.classList.toggle("dimmed", cid !== portraitKey);
        if (cid === portraitKey) {
          var ax = parseFloat(btn.getAttribute("data-x")) || 50;
          S3D.focusAt(ax, 50, 38);
        }
      });
      return;
    }

    // Reset room actor dimming when narrator or detective speaks
    actorBtns.forEach(function (btn) {
      btn.classList.remove("speaking");
      btn.classList.toggle("dimmed", !!portraitKey && stageCastIds.length >= 4);
    });

    var hasActiveHotspots = el.hotspotsLayer.children.length > 0;
    if (portraitKey && DATA.CHARACTERS[portraitKey] && state.phase !== "investigate" && !hasActiveHotspots) {
      el.liveSpeakerBust.innerHTML =
        '<img src="' + DATA.CHARACTERS[portraitKey] + '" alt="' + portraitKey + '" draggable="false">';
      el.liveSpeakerBust.classList.toggle("left", portraitKey === "detective");
      el.liveSpeakerBust.classList.remove("hidden");
    } else {
      el.liveSpeakerBust.classList.add("hidden");
    }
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
    if (portraitKey && DATA.CHARACTERS[portraitKey]) {
      el.dlgPortrait.innerHTML = DATA.renderAvatar(portraitKey, speaker);
      el.dlgPortrait.classList.remove("hidden");
    } else {
      el.dlgPortrait.classList.add("hidden");
    }

    syncSpeakerStage(portraitKey);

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

  /* ==================== 3D ENSEMBLE CAST RENDERER ==================== */
  function renderEnsembleCast(entries, onActorClick) {
    el.actors3dLayer.innerHTML = "";
    stageCastIds = [];
    var isEnsemble = entries.length >= 4;
    entries.forEach(function (cfg) {
      stageCastIds.push(cfg.charId);
      var btn = document.createElement("button");
      btn.type = "button";
      if (cfg.domId) btn.id = cfg.domId;
      btn.className = "actor-3d" + (isEnsemble ? " ensemble" : "") + (cfg.asked ? " asked" : "");
      btn.setAttribute("data-char", cfg.charId);
      btn.setAttribute("data-x", String(cfg.x));
      btn.setAttribute("aria-label", cfg.label);
      btn.style.left = cfg.x + "%";
      btn.style.height = (cfg.height || 70) + "%";
      btn.style.transform = "translate3d(-50%, 0, " + (cfg.z || 20) + "px)";
      btn.innerHTML =
        '<img class="actor-3d-img" src="' + DATA.CHARACTERS[cfg.charId] + '" alt="' + cfg.label + '" draggable="false">' +
        (cfg.showTag !== false
          ? '<span class="actor-3d-tag"><span class="actor-3d-dot"></span>' + cfg.label + '</span>'
          : '');
      if (onActorClick) {
        btn.addEventListener("click", function (e) {
          e.stopPropagation();
          onActorClick(cfg);
        });
      }
      el.actors3dLayer.appendChild(btn);
    });
  }

  /* ==================== TITLE SCREEN ==================== */
  function showTitleScreen() {
    stopTyping();
    closeModal();
    state.phase = "title";
    S3D.setMode("title");
    S3D.setSway(false);
    el.gameShell.classList.add("hidden");
    el.titleScreen.classList.remove("hidden");
    el.titleArtWrap.innerHTML =
      '<img src="' + DATA.ASSETS.title + '" alt="Midnight Train locomotive" draggable="false">';

    // Real human cast silhouettes standing before the locomotive storm
    el.titleCastStrip.innerHTML =
      '<img class="title-cast-actor" src="' + DATA.CHARACTERS.mira + '" alt="" draggable="false">' +
      '<img class="title-cast-actor" src="' + DATA.CHARACTERS.victor + '" alt="" draggable="false">' +
      '<img class="title-cast-actor center" src="' + DATA.CHARACTERS.detective + '" alt="" draggable="false">' +
      '<img class="title-cast-actor" src="' + DATA.CHARACTERS.lena + '" alt="" draggable="false">' +
      '<img class="title-cast-actor" src="' + DATA.CHARACTERS.thomas + '" alt="" draggable="false">';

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

  /* ==================== SCENE 1: RAINY STATION & 3D ENVELOPE ==================== */
  function startScene1() {
    enterGameShell();
    closeModal();
    clear3DStageLayers();
    state.phase = "scene1";
    state.clockMinutes = -60;
    saveGame();
    updateTopBar("Platform 4");
    setSceneVisual("station", { sway: false, rain: true, heavyRain: true, fog: true, lamp: true });

    if (!state.scene1EnvelopeRead) {
      setDialogueLine(
        "Platform 4",
        "Cold rain lashes the wet stones. Drag to look around the 3D platform, then tap the wax-sealed Black Envelope on the bench.",
        null,
        "11:00 PM — Rainy Station"
      );
      setActions([
        {
          id: "btn-scene1-open",
          label: "Pick Up 3D Envelope",
          cls: "btn-gold",
          onClick: openFirstEnvelope
        }
      ]);
      var hs = document.createElement("button");
      hs.type = "button";
      hs.id = "hs_first_envelope";
      hs.className = "hotspot envelope";
      hs.style.left = "25%";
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
    openModal("3D Black Envelope", function (body) {
      S3D.build3DEnvelopeWidget(body, {
        ticketText: "MIDNIGHT EXPRESS · CAR 4 · 11:30 PM",
        letterQuote: "\"Someone on this train is not who they claim to be.\"",
        subNote: "— Sealed with your initials, J.W.",
        buttonId: "btn-close-first-letter",
        buttonLabel: "Pocket Ticket & Board Train",
        audio: AUDIO,
        onContinue: function () {
          closeModal();
          playScene1IntroDialogue();
        }
      });
    }, "first-envelope");
  }

  function playScene1IntroDialogue() {
    el.hotspotsLayer.innerHTML = "";
    playDialogueSequence([
      {
        speaker: "Detective",
        portrait: "detective",
        subtag: "11:00 PM — Platform 4",
        text: "A brass ticket and one warning: \"Someone on this train is not who they claim to be.\""
      },
      {
        speaker: "Detective",
        portrait: "detective",
        text: "Twelve years ago I closed the Harrow Bridge crash case and walked away. Tonight, someone is calling me back."
      }
    ], startScene2, "Step Aboard");
  }

  /* ==================== SCENE 2: LIVE 3D CAST DINNER ==================== */
  function startScene2() {
    enterGameShell();
    closeModal();
    clear3DStageLayers();
    state.phase = "scene2";
    state.clockMinutes = -30;
    saveGame();
    updateTopBar("Dining Car — 11:30 PM");
    setSceneVisual("dining_room", { sway: true, rain: true, fog: false, lamp: true });

    renderDinner3DCast();

    var order = ["victor", "mira", "arthur", "thomas", "lena"];
    var remaining = order.filter(function (id) { return !state.dinnerAsked[id]; });

    if (!state.introShown) {
      state.introShown = true;
      saveGame();
      playDialogueSequence([
        {
          speaker: "Narrator",
          subtag: "11:30 PM — Boarding & 3D Controls",
          text: "The train rolls into the storm. Drag anywhere on a 3D scene to look around, walk car-to-car via door buttons or Map, and tap people or clues directly in 3D."
        },
        {
          speaker: "Detective",
          portrait: "detective",
          text: "All five passengers are gathered right here in the dining car. Tap each person in the room to ask one question before midnight."
        }
      ], renderDinnerChoices, "Speak to Passengers");
    } else if (remaining.length > 0) {
      renderDinnerChoices();
    } else {
      finishDinnerPrompt();
    }
  }

  function renderDinner3DCast() {
    var layout = [
      { id: "mira", x: 14, h: 66, z: 22 },
      { id: "victor", x: 32, h: 72, z: 32 },
      { id: "thomas", x: 50, h: 74, z: 14 },
      { id: "arthur", x: 68, h: 70, z: 28 },
      { id: "lena", x: 86, h: 66, z: 22 }
    ];
    var cast = layout.map(function (c) {
      var s = DATA.SUSPECTS[c.id];
      var shortLbl = c.id === "mira" ? "Dr. Sen" : (c.id === "lena" ? "Clara" : s.name.split(" ")[0]);
      var asked = !!state.dinnerAsked[c.id];
      return {
        domId: "actor-dinner-" + c.id,
        charId: c.id,
        x: c.x,
        height: c.h,
        z: c.z,
        asked: asked,
        label: shortLbl + (asked ? " ✓" : "")
      };
    });
    renderEnsembleCast(cast, function (cfg) {
      if (state.phase !== "scene2") return;
      AUDIO.playClick();
      if (state.dinnerAsked[cfg.charId]) {
        showToast("Already spoke with " + DATA.SUSPECTS[cfg.charId].name + ".", "");
        return;
      }
      askDinnerSuspect(cfg.charId);
    });
  }

  function renderDinnerChoices() {
    renderDinner3DCast();
    S3D.resetCamera();
    var order = ["victor", "mira", "arthur", "thomas", "lena"];
    var remaining = order.filter(function (id) { return !state.dinnerAsked[id]; });
    updateTopBar("Dining Car — Dinner");

    if (remaining.length === 0) {
      finishDinnerPrompt();
      return;
    }

    setDialogueLine(
      "Dining Room",
      "Tap any passenger directly in the 3D car above (or tap their badge below) to question them (" + remaining.length + " left).",
      null,
      "11:30 PM — Live Cast",
      true
    );

    el.dlgActions.innerHTML = "";
    var strip = document.createElement("div");
    strip.className = "dinner-strip";
    order.forEach(function (id) {
      var s = DATA.SUSPECTS[id];
      var asked = !!state.dinnerAsked[id];
      var lbl = id === "mira" ? "Dr. Sen" : (id === "lena" ? "Clara Moss" : s.name.split(" ")[0]);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.id = "dinner-ask-" + id;
      btn.className = "dinner-pill" + (asked ? " asked" : "");
      btn.disabled = asked;
      btn.innerHTML =
        '<span class="dinner-pill-pic">' + DATA.renderAvatar(s.portrait, s.name) + '</span>' +
        '<span>' + lbl + (asked ? " &#10003;" : "") + '</span>';
      btn.addEventListener("click", function () {
        if (asked) return;
        AUDIO.playClick();
        askDinnerSuspect(id);
      });
      strip.appendChild(btn);
    });

    var endBtn = document.createElement("button");
    endBtn.type = "button";
    endBtn.id = "dinner-skip";
    endBtn.className = "btn btn-crimson";
    endBtn.style.flex = "1 1 120px";
    endBtn.style.minHeight = "48px";
    endBtn.textContent = "End Dinner";
    endBtn.addEventListener("click", function () {
      AUDIO.playClick();
      startScene3Blackout();
    });
    strip.appendChild(endBtn);
    el.dlgActions.appendChild(strip);
  }

  function askDinnerSuspect(id) {
    var s = DATA.SUSPECTS[id];
    state.dinnerAsked[id] = true;
    saveGame();
    playDialogueSequence([
      { speaker: s.name, portrait: s.portrait, subtag: s.role, text: s.dinnerIntro },
      { speaker: "Detective", portrait: "detective", text: s.dinnerQ },
      { speaker: s.name, portrait: s.portrait, subtag: s.role, text: s.dinnerA }
    ], renderDinnerChoices, "Back to Table");
  }

  function finishDinnerPrompt() {
    S3D.resetCamera();
    setDialogueLine(
      "Detective",
      "You've spoken to all five passengers. Behind every polite glance sits an old fear. Then the carriage clock ticks to 12:00...",
      "detective",
      "11:58 PM"
    );
    setActions([
      {
        id: "btn-to-blackout",
        label: "12:00 AM — Lights Out",
        cls: "btn-crimson",
        onClick: startScene3Blackout
      }
    ]);
  }

  /* ==================== SCENE 3: 12:00 BLACKOUT ==================== */
  function startScene3Blackout() {
    enterGameShell();
    closeModal();
    clear3DStageLayers();
    state.phase = "scene3";
    state.clockMinutes = 0;
    saveGame();
    updateTopBar("Corridor — Midnight");
    AUDIO.playBlackout();
    S3D.triggerSparks();
    setSceneVisual("victor_cabin", { sway: true, rain: true, blackout: true, lamp: false });

    playDialogueSequence([
      {
        speaker: "Narrator",
        subtag: "12:00 AM — Electrical Blackout!",
        text: "SNAP! Blue sparks burst from the ceiling conduit. Every brass lamp dies at once, plunging the swaying train into total darkness!"
      },
      {
        speaker: "Narrator",
        text: "Emergency bulbs flicker weakly to life. Down the corridor, Victor Hale's cabin door swings wide open."
      },
      {
        speaker: "Detective",
        portrait: "detective",
        text: "Victor is gone. A smashed pocket watch glints on the carpet beside three drops of blood. You have until 5:30 AM to uncover the truth."
      }
    ], function () {
      state.phase = "investigate";
      state.clockMinutes = 5;
      state.currentRoom = "victor_cabin";
      saveGame();
      enterRoom("victor_cabin", true);
    }, "Enter Victor's Cabin");
  }

  /* ==================== SCENE 4 & 5: 3D ROOM EXPLORATION ==================== */
  function walkToAdjacentCar(targetRoomId, dir) {
    if (!targetRoomId) return;
    if (targetRoomId === "luggage_car" && !state.hasLuggageKey) {
      AUDIO.playError();
      S3D.shakeCamera(6);
      showToast("Luggage Car Locked! Conductor Thomas holds Key T.", "warn");
      return;
    }
    AUDIO.playMove();
    S3D.dollyTransition(dir, function () {
      enterRoom(targetRoomId, false, true);
    });
  }

  function renderCarWalkButtons(room) {
    var prevId = room.prevCar;
    var nextId = room.nextCar;
    if (room.id === "library" && state.secretRoomOpen) {
      // Secret Door hotspot is already inside Library, keep prev=Dining, next=Victor's Cabin
    }
    var hasAny = !!(prevId || nextId);
    el.carNavOverlay.classList.toggle("hidden", !hasAny);

    if (prevId && DATA.ROOMS[prevId]) {
      el.btnWalkPrev.classList.remove("hidden");
      el.btnWalkPrev.textContent = "◀ " + DATA.ROOMS[prevId].shortName;
      el.btnWalkPrev.onclick = function (e) {
        e.stopPropagation();
        walkToAdjacentCar(prevId, -1);
      };
    } else {
      el.btnWalkPrev.classList.add("hidden");
    }

    if (nextId && DATA.ROOMS[nextId]) {
      var locked = (nextId === "luggage_car" && !state.hasLuggageKey);
      el.btnWalkNext.classList.remove("hidden");
      el.btnWalkNext.textContent = DATA.ROOMS[nextId].shortName + (locked ? " (Locked)" : "") + " ▶";
      el.btnWalkNext.onclick = function (e) {
        e.stopPropagation();
        walkToAdjacentCar(nextId, 1);
      };
    } else {
      el.btnWalkNext.classList.add("hidden");
    }
  }

  function enterRoom(roomId, isStart, fromDolly) {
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

    if (!isStart && !fromDolly && state.currentRoom !== roomId) {
      AUDIO.playMove();
    }
    state.phase = "investigate";
    state.currentRoom = roomId;
    saveGame();
    updateTopBar(room.name);
    clear3DStageLayers();
    setSceneVisual(room.art, {
      sway: true,
      rain: roomId !== "secret_room",
      fog: false,
      lamp: true,
      keepCamera: !!fromDolly
    });
    renderRoomScene3D(room);
    renderCarWalkButtons(room);

    setDialogueLine(
      room.name,
      room.desc,
      null,
      isStart ? "12:05 AM — Drag to pan 3D · Tap people or clues" : "3D Room (-5 min new clue · Repeat free)",
      true
    );
    setActions([
      { id: "btn-quick-map", label: "Train Map", cls: "btn-ghost", onClick: openMapModal },
      { id: "btn-quick-hint", label: "Hint", cls: "btn-gold", onClick: openHintModal }
    ]);
  }

  function renderRoomScene3D(room) {
    el.props3dLayer.innerHTML = "";
    el.actors3dLayer.innerHTML = "";
    el.hotspotsLayer.innerHTML = "";
    stageCastIds = [];

    // 1. Luggage Car 3D Interactive Velvet Curtain
    if (room.has3DCurtain) {
      var curtain = document.createElement("button");
      curtain.type = "button";
      if (!state.foundVictor) {
        curtain.id = "hs_alcove";
      }
      curtain.className = "curtain-3d" + (state.foundVictor ? " parted" : "");
      curtain.setAttribute("aria-label", "Crimson Velvet Curtain");
      if (!state.foundVictor) {
        curtain.innerHTML = '<span class="actor-3d-tag"><span class="actor-3d-dot"></span>Pull 3D Curtain</span>';
        curtain.addEventListener("click", function (e) {
          e.stopPropagation();
          curtain.classList.add("parted");
          discoverVictorInLuggage(room);
        });
      }
      el.props3dLayer.appendChild(curtain);
    }

    // 2. Real Human 3D Actors standing/sitting in room
    (room.actors || []).forEach(function (ac) {
      if (ac.requiresFlag && !state[ac.requiresFlag]) return;
      stageCastIds.push(ac.suspect);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.id = ac.id;
      btn.className = "actor-3d";
      btn.setAttribute("data-char", ac.suspect);
      btn.setAttribute("data-x", String(ac.x));
      var dispName = getSuspectDisplayName(ac.suspect);
      var shortTag = ac.suspect === "lena" && state.lieBroken.lena
        ? "Lena Reed"
        : (ac.suspect === "mira" ? "Dr. Mira Sen" : DATA.SUSPECTS[ac.suspect].name);
      btn.setAttribute("aria-label", dispName);
      btn.style.left = ac.x + "%";
      btn.style.height = (ac.height || 72) + "%";
      btn.style.transform = "translate3d(-50%, 0, " + (ac.z || 22) + "px)";
      btn.innerHTML =
        '<img class="actor-3d-img" src="' + DATA.CHARACTERS[ac.suspect] + '" alt="' + dispName + '" draggable="false">' +
        '<span class="actor-3d-tag"><span class="actor-3d-dot"></span>' + shortTag + '</span>';

      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        AUDIO.playClick();
        S3D.focusAt(ac.x, 48, 56);
        openInterrogationModal(ac.suspect);
      });
      el.actors3dLayer.appendChild(btn);
    });

    // 3. Spatial 3D Hotspots
    room.hotspots.forEach(function (hs) {
      if (hs.type === "secret_enter" && !state.secretRoomOpen) return;

      var btn = document.createElement("button");
      btn.type = "button";
      btn.id = hs.id;
      var cls = "hotspot";
      if (hs.type === "secret_enter" || hs.type === "suitcase" || hs.type === "bookshelf") cls += " special";

      var isDone = false;
      if (hs.evidence && hasEvidence(hs.evidence)) isDone = true;
      else if (hs.flag && state[hs.flag]) isDone = true;
      else if (hs.type === "suitcase" && state.suitcaseOpened) isDone = true;
      else if (hs.type === "bookshelf" && state.secretRoomOpen) isDone = true;
      else if (!hs.type && state.examined[hs.id]) isDone = true;
      if (isDone) cls += " examined";

      btn.className = cls;
      btn.style.left = hs.x + "%";
      btn.style.top = hs.y + "%";
      btn.setAttribute("aria-label", hs.label);
      btn.innerHTML =
        '<span class="hotspot-ring"><span class="hotspot-core"></span></span>' +
        '<span class="hotspot-label">' + hs.label + '</span>';

      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        handleHotspot(room, hs);
      });
      el.hotspotsLayer.appendChild(btn);
    });
  }

  function discoverVictorInLuggage(room) {
    if (state.foundVictor) {
      openInterrogationModal("victor");
      return;
    }
    state.foundVictor = true;
    AUDIO.playReveal();
    saveGame();
    showToast("Victor Hale Found Alive!", "ok");
    if (advanceClock(5)) return;
    renderRoomScene3D(room);
    S3D.focusAt(63, 50, 48);

    playDialogueSequence([
      {
        speaker: "Narrator",
        text: "You sweep back the heavy 3D velvet curtain. Behind the silver food tray stands Victor Hale — alive, sweating, with a freshly bandaged left palm!"
      },
      {
        speaker: "Victor Hale",
        portrait: "victor",
        text: "\"Lower your voice! Fine — you found me. Don't look at me like a killer. I never laid a hand on the girl.\""
      },
      {
        speaker: "Detective",
        portrait: "detective",
        text: "Victor is alive right here in the Luggage Car! Tap him directly to question him, or summon everyone to the Dining Room."
      }
    ], function () {
      S3D.resetCamera();
      setDialogueLine("Luggage Car", "Victor Hale stands exposed beside his trunks. Tap him to interrogate him, or start the confrontation.", "victor", null, true);
      setActions([
        { id: "btn-talk-victor", label: "Question Victor", cls: "btn-gold", onClick: function () { openInterrogationModal("victor"); } },
        { id: "btn-goto-board", label: "Confrontation", cls: "btn-crimson", onClick: startConfrontation }
      ]);
    }, "Continue");
  }

  function handleHotspot(room, hs) {
    AUDIO.playClick();
    S3D.focusAt(hs.x, hs.y, 44);

    if (hs.type === "bookshelf") {
      openBookshelfModal();
      return;
    }

    if (hs.type === "secret_enter") {
      walkToAdjacentCar("secret_room", 1);
      return;
    }

    if (hs.type === "suitcase") {
      openSuitcaseModal();
      return;
    }

    var firstTime = !state.examined[hs.id];
    state.examined[hs.id] = true;

    if (hs.evidence && !hasEvidence(hs.evidence)) {
      addEvidence(hs.evidence);
      if (hs.evidence === "ev_4" || hs.evidence === "ev_5" || hs.evidence === "ev_12" || hs.evidence === "ev_13") {
        AUDIO.playPaper();
      }
    }

    if (hs.flag && !state[hs.flag]) {
      state[hs.flag] = true;
      AUDIO.playClue();
      if (hs.flag === "foundBookshelfNote") {
        showToast("Clue Found: Pull 3rd Red Book in Library!", "ok");
      } else if (hs.flag === "foundPen") {
        AUDIO.playTension();
        showToast("Found your own lost brass pen (J.W.)", "ok");
      }
    }

    var speaker = hs.evidence && DATA.EVIDENCE[hs.evidence]
      ? DATA.EVIDENCE[hs.evidence].title
      : hs.label;
    var subtag = firstTime ? "New search (-5 min)" : "Re-reading (free)";

    if (firstTime) {
      if (advanceClock(5)) return;
    } else {
      saveGame();
    }

    renderRoomScene3D(room);
    setDialogueLine(speaker, hs.text, hs.flag === "foundPen" ? "detective" : null, subtag);

    var actions = [];
    if (hs.evidence) {
      actions.push({
        id: "btn-inspect-3d",
        label: hs.evidence === "ev_3" ? "Flip Photo in 3D" : "Inspect in 3D",
        cls: "btn-gold",
        onClick: function () { open3DClueModal(hs.evidence); }
      });
    }
    if ((hs.evidence === "ev_4" || hs.evidence === "ev_5") && hasEvidence("ev_4") && hasEvidence("ev_5")) {
      actions.push({
        id: "btn-join-3d-note",
        label: "Join Torn Halves (3D)",
        cls: "btn-crimson",
        onClick: openTornNote3DModal
      });
    }
    if (hs.flag === "foundBookshelfNote" && !state.secretRoomOpen) {
      actions.push({
        id: "btn-go-lib",
        label: "Go to Library",
        cls: "btn-gold",
        onClick: function () { enterRoom("library", false); }
      });
    }
    actions.push({
      id: "btn-open-map2",
      label: "Train Map",
      cls: "btn-ghost",
      onClick: openMapModal
    });
    setActions(actions);
  }

  /* ==================== MODALS & 3D PROP INSPECTORS ==================== */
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
    if (state.phase === "investigate") {
      S3D.resetCamera();
    }
  }

  function open3DClueModal(evId) {
    var ev = DATA.EVIDENCE[evId];
    if (!ev) return;
    openModal("3D Clue Inspector", function (body) {
      S3D.build3DClueViewer(body, ev, {
        iconSvg: DATA.EV_ICONS[ev.icon] || "",
        audio: AUDIO
      });
      if ((evId === "ev_4" || evId === "ev_5") && hasEvidence("ev_4") && hasEvidence("ev_5")) {
        var jb = document.createElement("button");
        jb.type = "button";
        jb.className = "btn btn-crimson btn-block";
        jb.textContent = "Assemble Both Torn Halves in 3D";
        jb.addEventListener("click", function () {
          AUDIO.playClick();
          openTornNote3DModal();
        });
        body.appendChild(jb);
      }
    }, "clue-3d");
  }

  function openTornNote3DModal() {
    openModal("3D Torn Note Assembly", function (body) {
      S3D.build3DTornNoteWidget(body, {
        alreadyJoined: !!state.note3DJoined,
        audio: AUDIO,
        onJoin: function () {
          state.note3DJoined = true;
          unlockDeduction("ded_note");
          saveGame();
        },
        onDone: closeModal
      });
    }, "torn-note-3d");
  }

  /* ---------- TRAIN DIAGRAM MAP MODAL ---------- */
  function roomRemainingCount(roomId) {
    var r = DATA.ROOMS[roomId];
    if (!r) return 0;
    var left = 0;
    if (roomId === "luggage_car" && !state.foundVictor) left++;
    r.hotspots.forEach(function (hs) {
      if (hs.type === "secret_enter") return;
      if (hs.evidence && !hasEvidence(hs.evidence)) left++;
      else if (hs.flag && !state[hs.flag]) left++;
      else if (hs.type === "bookshelf" && !state.secretRoomOpen) left++;
      else if (hs.type === "suitcase" && !state.suitcaseOpened) left++;
    });
    return left;
  }

  function openMapModal() {
    if (state.phase !== "investigate") return;
    openModal("Midnight Express Map", function (body) {
      var intro = document.createElement("p");
      intro.className = "modal-intro";
      intro.textContent = "Tap any car to walk there. Clues found: " + collectedNumberedCount() + "/13" + (state.suitcaseOpened ? " + Crack Report." : ".");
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
          (isLocked ? "Locked" : (rem === 0 ? "Clear" : "Walk")) +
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
        body.innerHTML = '<p class="modal-intro">No evidence collected yet. Tap glowing clues inside the 3D train cars.</p>';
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
      clbl.textContent = "Collected Clues (Tap any clue to inspect in 3D)";
      body.appendChild(clbl);

      var list = document.createElement("div");
      list.className = "card-list";
      getSortedEvidenceIds().forEach(function (evId) {
        var ev = DATA.EVIDENCE[evId];
        if (!ev) return;
        var card = document.createElement("button");
        card.type = "button";
        card.id = "ev-bag-" + evId;
        card.className = "item-card";
        card.innerHTML =
          '<div class="item-card-icon">' + (DATA.EV_ICONS[ev.icon] || "") + '</div>' +
          '<div class="item-card-body">' +
          '<p class="item-card-title">' + ev.title + '</p>' +
          '<p class="item-card-desc">' + ev.desc + '</p>' +
          '<p class="item-card-meta">Found: ' + ev.location + ' &middot; Tap for 3D View</p>' +
          '</div>';
        card.addEventListener("click", function () {
          AUDIO.playClick();
          open3DClueModal(evId);
        });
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
          notes.innerHTML += '<div class="item-card"><div class="item-card-body"><p class="item-card-title">Luggage Car Key (Key T)</p><p class="item-card-desc">Brass key surrendered by Conductor Thomas Grey. Opens the rear Luggage Car.</p></div></div>';
        }
        if (state.foundPen) {
          notes.innerHTML += '<div class="item-card"><div class="item-card-body"><p class="item-card-title">Lost Brass Pen (J.W.)</p><p class="item-card-desc">Your own fountain pen lost twelve years ago, resting inside the secret room.</p></div></div>';
        }
        body.appendChild(notes);
      }
    }, "evidence");
  }

  /* ---------- PEOPLE MODAL (REAL HUMAN PORTRAITS) ---------- */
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

        var roomName = isHiddenVictor ? "Whereabouts unknown" : DATA.ROOMS[s.room].name;
        btn.innerHTML =
          '<div class="item-card-icon">' + DATA.renderAvatar(s.portrait, s.name) + '</div>' +
          '<div class="item-card-body">' +
          '<p class="item-card-title">' + getSuspectDisplayName(id) + '</p>' +
          '<p class="item-card-meta">' + s.role + " &middot; " + roomName + '</p>' +
          '</div>' +
          '<span class="status-pill ' + badgeCls + '">' + badge + '</span>';

        btn.addEventListener("click", function () {
          AUDIO.playClick();
          if (isHiddenVictor) {
            showToast("Victor is still missing. Unlock the Luggage Car!", "warn");
            return;
          }
          openInterrogationModal(id);
        });
        list.appendChild(btn);
      });

      body.appendChild(list);
    }, "people");
  }

  /* ---------- LIVE FACE-TO-FACE INTERROGATION STAGE ---------- */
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

    var isBroken = activeSuspectId === "thomas"
      ? state.thomasStage >= 2
      : !!state.lieBroken[activeSuspectId];
    var isDef = !!state.defensive[activeSuspectId] && !isBroken;

    openModal(getSuspectDisplayName(activeSuspectId), function (body) {
      var stage = document.createElement("div");
      stage.className = "interrogate-stage" + (isBroken ? " broken" : (isDef ? " defensive" : ""));

      var statusText = "";
      if (activeSuspectId === "thomas") {
        statusText = state.thomasStage >= 2
          ? "Lie broken — Key T surrendered"
          : (state.thomasStage === 1 ? "Glove exposed — still hiding the log" : "Calm & polite");
      } else if (activeSuspectId === "victor") {
        statusText = "Found hiding in Luggage Car";
      } else {
        statusText = isBroken
          ? "Truth revealed"
          : (isDef ? "Defensive (wrong clue shown)" : "Face-to-face interrogation");
      }

      var speechHtml = activeSuspectReply
        ? '<div class="suspect-reply" id="interrogation-reply">' + activeSuspectReply + '</div>' +
          (activeSuspectReplyTag ? '<p class="item-card-meta">' + activeSuspectReplyTag + '</p>' : '')
        : '<div class="suspect-reply">"Yes, Detective? Ask what you came to ask."</div>';

      stage.innerHTML =
        '<div class="interrogate-actor-fig">' +
          '<img src="' + DATA.CHARACTERS[s.portrait] + '" alt="' + getSuspectDisplayName(activeSuspectId) + '" draggable="false">' +
        '</div>' +
        '<div class="interrogate-speech-col">' +
          '<p class="item-card-title">' + getSuspectDisplayName(activeSuspectId) + '</p>' +
          '<p class="item-card-meta">' + s.role + ' &middot; ' + statusText + '</p>' +
          speechHtml +
        '</div>';
      body.appendChild(stage);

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
        pIntro.textContent = "Present proof to break " + getSuspectDisplayName(activeSuspectId) + "'s lie. Wrong proof costs 15 minutes.";
        body.appendChild(pIntro);

        if (state.evidence.length === 0) {
          body.innerHTML += '<p class="modal-intro">You have no evidence yet. Search the 3D train cars first.</p>';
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
            '<p class="item-card-meta">Tap to confront</p>' +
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
        activeSuspectReplyTag = "Key T added! Walk to the Luggage Car.";
        saveGame();
        renderCarWalkButtons(DATA.ROOMS[state.currentRoom]);
        renderInterrogationModal();
        return;
      }
      if (state.thomasStage === 0 && evId === "ev_9") {
        AUDIO.playError();
        S3D.shakeCamera(7);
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
      renderRoomScene3D(DATA.ROOMS[state.currentRoom]);
      renderInterrogationModal();
      return;
    }

    AUDIO.playError();
    S3D.shakeCamera(8);
    state.defensive[suspectId] = true;
    state.wrongEvidenceCount++;
    activeSuspectReply = s.defensiveLine;
    activeSuspectReplyTag = "Wrong evidence! (-15 min — suspect is defensive)";
    showToast("Wrong evidence! -15 min", "warn");
    if (advanceClock(15)) return;
    renderInterrogationModal();
  }

  /* ---------- 3D LIBRARY BOOKSHELF PUZZLE ---------- */
  function openBookshelfModal() {
    if (state.secretRoomOpen) {
      enterRoom("secret_room", false);
      return;
    }
    openModal("3D Library Shelf — Five Red Volumes", function (body) {
      S3D.build3DBookshelfWidget(body, {
        hasClue: state.foundBookshelfNote,
        audio: AUDIO,
        onUnlock: function () {
          state.secretRoomOpen = true;
          showToast("Secret Room Unlocked!", "ok");
          saveGame();
          closeModal();
          enterRoom("secret_room", false);
        }
      });
    }, "bookshelf");
  }

  /* ---------- 3D SUITCASE COMBINATION CYLINDER PUZZLE ---------- */
  function openSuitcaseModal() {
    if (state.suitcaseOpened) {
      openModal("Unlocked Iron Suitcase", function (body) {
        body.innerHTML =
          '<p class="modal-intro">The 3D iron suitcase stands open. You already recovered the Original Harrow Bridge Crack Report (0317).</p>' +
          '<div class="letter-card"><strong>Harrow Bridge Inspection — 3 March</strong><br>Severe cracks discovered in Center Pier 2. Immediate shutdown required.<br><br><em>Stamped: RECEIVED — VICTOR HALE.</em></div>';
      }, "suitcase");
      return;
    }

    openModal("3D Iron Suitcase Lock", function (body) {
      S3D.build3DSuitcaseWidget(body, {
        audio: AUDIO,
        onUnlock: function () {
          state.suitcaseOpened = true;
          addEvidence("ev_14", true);
          checkAutoDeductions();
          showToast("Suitcase Unlocked! Crack Report Recovered!", "ok");
          saveGame();
          closeModal();
          renderRoomScene3D(DATA.ROOMS.secret_room);
          setDialogueLine(
            "Original Crack Report Recovered!",
            "Inside the iron suitcase lies the stamped engineering report dated two weeks BEFORE the crash. Victor Hale signed 'RECEIVED' right across the cover. Daniel Reed was innocent!",
            "detective",
            "Code 0317 — True Ending Proof Secured"
          );
          setActions([
            { id: "btn-ev-after-case", label: "Inspect in 3D", cls: "btn-gold", onClick: function () { open3DClueModal("ev_14"); } },
            { id: "btn-board-after-case", label: "Go to Board", cls: "btn-crimson", onClick: startConfrontation }
          ]);
        }
      });
    }, "suitcase");
  }

  /* ---------- HINT ENGINE ---------- */
  function getSmartHint() {
    if (!hasEvidence("ev_1") || !hasEvidence("ev_2") || !hasEvidence("ev_3") || !hasEvidence("ev_4")) {
      return "Start right here in Victor's Cabin. Search the watch, blood drops, old photo (flip it in 3D!), and torn note on the desk.";
    }
    if (!hasEvidence("ev_5") || !hasEvidence("ev_6")) {
      return "The torn note in Victor's cabin is missing its second half. Walk to the Kitchen and check the coal stove grate and cook's list.";
    }
    if (!hasEvidence("ev_8") || !hasEvidence("ev_9")) {
      return "How did the lights die at midnight? Walk to the Staff Room and check the fuse box, first-aid kit, and key log.";
    }
    if (state.thomasStage === 0) {
      return "Thomas Grey in the Dining Room claims he never left. Confront him with the glove caught on the fuse box hinge.";
    }
    if (state.thomasStage === 1) {
      return "Thomas admitted checking the fuse box — now prove he unlocked the Luggage Car at 12:03 AM using the Key Log.";
    }
    if (state.hasLuggageKey && !state.foundVictor) {
      return "You hold Key T! Walk back to the Luggage Car and pull open the 3D crimson velvet curtain.";
    }
    if (!hasEvidence("ev_11") || !hasEvidence("ev_12")) {
      return "Visit the Passenger Cabins (Cabin 2 and Cabin 3) to uncover who Clara Moss really is and what Dr. Sen is hiding.";
    }
    if (!state.lieBroken.lena) {
      return "Tap Clara Moss directly in the Observation Lounge and present the ID card from Cabin 2.";
    }
    if (!state.lieBroken.mira) {
      return "Tap Dr. Mira Sen in the Dining Room and confront her with her unsent confession letter.";
    }
    if (!state.foundBookshelfNote && !state.secretRoomOpen) {
      return "Inspect the framed blue train blueprint on the left wall of the Observation Lounge.";
    }
    if (!state.secretRoomOpen) {
      return "Go to the Library and pull the 3rd red book (Volume III) on the 3D shelf.";
    }
    if (!hasEvidence("ev_10") || !hasEvidence("ev_13")) {
      return "Search every spot inside the Secret Room — newspapers, old files, and the brass pen in the inkwell.";
    }
    if (!state.lieBroken.arthur) {
      return "Tap Arthur Cole in the Observation Lounge and present the 17 March newspaper from the Secret Room.";
    }
    if (!state.suitcaseOpened) {
      return "Spin the 4 brass 3D wheels on the Secret Room suitcase to the Harrow Bridge crash date: Month (03) then Day (17).";
    }
    return "You have every clue for the True Ending! Tap Board and begin the Dining Room Confrontation.";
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

  /* ---------- SCENE 6: LIVE FULL-CAST CONFRONTATION ---------- */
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
      note.textContent = "Summoning everyone to the Dining Room begins the final confrontation. Ready to make your accusation?";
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

  function renderConfrontationCast() {
    var cast = [
      { charId: "mira", x: 14, height: 66, z: 20, label: "Dr. Sen", showTag: false },
      { charId: "arthur", x: 32, height: 70, z: 24, label: "Arthur", showTag: false },
      { charId: "thomas", x: 68, height: 74, z: 18, label: "Thomas", showTag: false },
      { charId: "lena", x: 86, height: 66, z: 22, label: "Lena", showTag: false }
    ];
    if (state.foundVictor) {
      cast.splice(2, 0, { charId: "victor", x: 50, height: 74, z: 34, label: "Victor", showTag: false });
    }
    renderEnsembleCast(cast, null);
  }

  function startConfrontation() {
    closeModal();
    clear3DStageLayers();
    state.phase = "confrontation";
    state.solvedClockMinutes = state.clockMinutes;
    saveGame();
    updateTopBar("Dining Room Confrontation");
    setSceneVisual("dining_room", { sway: true, rain: true, fog: false, lamp: true });
    renderConfrontationCast();

    var lines = [
      {
        speaker: "Narrator",
        subtag: "Scene 6 — All Suspects Gathered",
        text: "Thunder rolls down the wet iron tracks. Every passenger stands silent before you under the swaying brass lamps."
      },
      {
        speaker: "Detective",
        portrait: "detective",
        text: "Nobody leaves this car until we name what really happened at midnight — and what happened twelve years ago at Harrow Bridge."
      }
    ];
    if (state.foundVictor) {
      lines.push({
        speaker: "Victor Hale",
        portrait: "victor",
        text: "Victor steps forward with his bandaged palm clenched. \"Say whatever you want, Detective. Prove it.\""
      });
    } else {
      lines.push({
        speaker: "Thomas Grey",
        portrait: "thomas",
        text: "Thomas stands rigid by the aisle, white-gloved hands folded behind his back."
      });
    }
    if (state.lieBroken.lena) {
      lines.push({
        speaker: "Lena Reed",
        portrait: "lena",
        text: "Lena looks straight into your eyes. \"Please, Detective. Tell the truth this time.\""
      });
    }

    playDialogueSequence(lines, function () {
      startBoard(false);
    }, "Open Investigation Board");
  }

  /* ---------- SCENE 7: 3D RED-STRING CORKBOARD ---------- */
  function startBoard(fromDawn) {
    closeModal();
    clear3DStageLayers();
    state.phase = "board";
    state.forcedDawn = !!fromDawn;
    if (state.solvedClockMinutes === null) {
      state.solvedClockMinutes = state.clockMinutes;
    }
    saveGame();
    updateTopBar("Investigation Board");
    setSceneVisual("secret_room", { sway: true, rain: false, fog: false, lamp: true });
    setDialogueLine(
      "Investigation Board",
      fromDawn
        ? "5:30 AM — Dawn breaks over the tracks. Pin your final accusation to the board now."
        : "Pin the culprit, motive, method, and 3 proofs onto the red-string board.",
      "detective",
      "Final Accusation",
      true
    );
    setActions([
      { id: "btn-reopen-board", label: "Open Case Board", cls: "btn-gold", onClick: renderBoardUI }
    ]);
    renderBoardUI();
  }

  function buildCorkboardPreview() {
    var whoId = state.board.who;
    var whoLabel = whoId ? DATA.SUSPECTS[whoId].name.split(" ")[0] : "Who?";
    var motObj = DATA.BOARD.motiveOptions.filter(function (o) { return o.id === state.board.motive; })[0];
    var howObj = DATA.BOARD.howOptions.filter(function (o) { return o.id === state.board.how; })[0];
    var proofs = state.board.proofs;

    var nodes = [
      { x: 18, y: 48, active: !!whoId, html: (whoId ? '<div class="cork-suspect-photo">' + DATA.renderAvatar(whoId, whoLabel) + '</div>' : '') + whoLabel },
      { x: 48, y: 27, active: !!motObj, html: motObj ? "Motive ✓" : "Motive?" },
      { x: 48, y: 74, active: !!howObj, html: howObj ? "Method ✓" : "Method?" },
      { x: 82, y: 24, active: !!proofs[0], html: proofs[0] ? DATA.EVIDENCE[proofs[0]].short : "Proof 1" },
      { x: 82, y: 52, active: !!proofs[1], html: proofs[1] ? DATA.EVIDENCE[proofs[1]].short : "Proof 2" },
      { x: 82, y: 80, active: !!proofs[2], html: proofs[2] ? DATA.EVIDENCE[proofs[2]].short : "Proof 3" }
    ];

    var linesSvg = "";
    if (nodes[0].active && nodes[1].active) {
      linesSvg += '<line x1="18%" y1="48%" x2="48%" y2="27%" stroke="#d12a3a" stroke-width="2.2"/>';
    }
    if (nodes[0].active && nodes[2].active) {
      linesSvg += '<line x1="18%" y1="48%" x2="48%" y2="74%" stroke="#d12a3a" stroke-width="2.2"/>';
    }
    [3, 4, 5].forEach(function (idx) {
      if (nodes[idx].active) {
        linesSvg += '<line x1="48%" y1="' + (idx === 3 ? "27%" : "74%") + '" x2="82%" y2="' + nodes[idx].y + '%" stroke="#d12a3a" stroke-width="1.8"/>';
      }
    });

    var cardsHtml = nodes.map(function (n) {
      return '<div class="cork-pin-card" style="left:' + n.x + '%;top:' + n.y + '%;opacity:' + (n.active ? "1" : "0.52") + ';">' + n.html + '</div>';
    }).join("");

    return '<div class="corkboard-3d"><svg class="cork-strings">' + linesSvg + '</svg>' + cardsHtml + '</div>';
  }

  function renderBoardUI() {
    openModal("Investigation Board", function (body) {
      var reqProofs = Math.min(3, state.evidence.length);

      var corkWrap = document.createElement("div");
      corkWrap.innerHTML = buildCorkboardPreview();
      body.appendChild(corkWrap.firstChild);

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
            var scrollPos = el.modalBody.scrollTop;
            renderBoardUI();
            el.modalBody.scrollTop = scrollPos;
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
        pGrid.innerHTML = '<p class="modal-intro">You reached dawn without collecting physical clues — accuse based on judgment alone.</p>';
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
            var scrollPos = el.modalBody.scrollTop;
            renderBoardUI();
            el.modalBody.scrollTop = scrollPos;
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
    clear3DStageLayers();
    updateTopBar(endData.title);
    setSceneVisual("dining_room", { sway: true, rain: true, fog: false, lamp: true });
    renderConfrontationCast();
    playDialogueSequence(endData.lines, startScene8Abandoned, "Approach the Station");
  }

  /* ==================== SCENE 8: ABANDONED STATION ==================== */
  function startScene8Abandoned() {
    closeModal();
    clear3DStageLayers();
    state.phase = "scene8";
    state.clockMinutes = 335; // 5:35 AM
    saveGame();
    updateTopBar("Unknown Station");
    setSceneVisual("abandoned", { sway: false, rain: false, fog: true, lamp: false });

    playDialogueSequence([
      {
        speaker: "Narrator",
        subtag: "Scene 8 — 5:35 AM Dawn Mist",
        text: "With a long metal shriek, the Midnight Express grinds to a stop. Outside waits a pale stone station half swallowed by fog."
      },
      {
        speaker: "Detective",
        portrait: "detective",
        text: "The wooden sign is cracked clean down the middle — no name at all. This stop was never printed on your ticket."
      },
      {
        speaker: "Narrator",
        text: "No one steps onto the empty platform. A single brass lantern swings gently in the cold wind... then the doors slide shut again."
      }
    ], startScene9Epilogue, "Return to Your Cabin");
  }

  /* ==================== SCENE 9: EPILOGUE & 3D SECOND ENVELOPE ==================== */
  function startScene9Epilogue() {
    closeModal();
    clear3DStageLayers();
    state.phase = "scene9";
    state.clockMinutes = 345; // 5:45 AM
    saveGame();
    updateTopBar("Season 1 Complete");
    setSceneVisual("epilogue", { sway: true, rain: false, fog: true, lamp: true });

    if (!state.scene9EnvelopeRead) {
      setDialogueLine(
        "Cabin — Dawn Fog",
        "The train glides into thick white fog. On your cabin pillow waits a second black envelope, sealed in fresh crimson wax. Tap it.",
        null,
        "Scene 9 — 5:45 AM"
      );
      setActions([
        {
          id: "btn-scene9-open",
          label: "Pick Up Second 3D Letter",
          cls: "btn-crimson",
          onClick: openSecondEnvelope
        }
      ]);
      var hs = document.createElement("button");
      hs.type = "button";
      hs.id = "hs_second_envelope";
      hs.className = "hotspot envelope";
      hs.style.left = "34%";
      hs.style.top = "71%";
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
    openModal("Second Black Envelope", function (body) {
      S3D.build3DEnvelopeWidget(body, {
        ticketText: "UNSCHEDULED LINE · BEYOND DAWN",
        letterQuote: "\"You solved the wrong mystery. The real game begins now.\"",
        subNote: "— Why were YOUR pen and YOUR report in that room?",
        buttonId: "btn-close-second-letter",
        buttonLabel: "Look Out Into the Fog",
        audio: AUDIO,
        onContinue: function () {
          closeModal();
          playScene9Outro();
        }
      });
    }, "second-envelope");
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

    el.btnCamReset.addEventListener("click", function () {
      AUDIO.playClick();
      S3D.resetCamera();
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

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && activeModal) {
        AUDIO.playClick();
        closeModal();
        return;
      }
      if (!activeModal && e.key === "ArrowLeft" && state.phase === "investigate") {
        S3D.nudgePan(-1);
      } else if (!activeModal && e.key === "ArrowRight" && state.phase === "investigate") {
        S3D.nudgePan(1);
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
    S3D.init();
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
