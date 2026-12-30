/* Midnight Train, Season 1: The Secret Journey — Game Engine & State Machine */
(function () {
  "use strict";

  var SAVE_KEY = "midnight_train_s1_save_v1";
  var DAWN_MINUTES = 330; // 5:30 AM (minutes since midnight)
  var DATA = window.GAME_DATA;
  var AUDIO = window.MidnightAudio;

  function defaultState() {
    return {
      phase: "title", // title | scene1 | scene2 | scene3 | investigate | confrontation | board | ending | scene8 | scene9
      clockMinutes: -60, // 11:00 PM
      currentRoom: "victor_cabin",
      dinnerAsked: {},
      evidence: [], // ["ev_1", ...]
      examined: {}, // hotspotId: true
      askedTopics: {}, // "suspectId:topicId": true
      defensive: {}, // suspectId: true
      lieBroken: { arthur: false, lena: false, mira: false },
      thomasStage: 0, // 0: initial lie, 1: broke fuse lie (ev_8), 2: broke key log lie (ev_9) & got key
      hasLuggageKey: false,
      foundVictor: false,
      foundBookshelfNote: false,
      secretRoomOpen: false,
      foundPen: false,
      suitcaseOpened: false,
      board: { who: null, motive: null, how: null, proofs: [] },
      endingType: null, // true | partial | bad_lena | bad_other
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

  // DOM refs
  var el = {};
  function cacheDom() {
    el.titleScreen = document.getElementById("title-screen");
    el.titleSvgWrap = document.getElementById("title-svg-wrap");
    el.btnContinue = document.getElementById("btn-continue");
    el.continueMeta = document.getElementById("continue-meta");
    el.btnNewGame = document.getElementById("btn-new-game");

    el.gameShell = document.getElementById("game-shell");
    el.clockDisplay = document.getElementById("clock-display");
    el.clockChip = document.querySelector(".clock-chip");
    el.locationDisplay = document.getElementById("location-display");
    el.btnMute = document.getElementById("btn-mute");
    el.muteIconOn = document.getElementById("mute-icon-on");
    el.muteIconOff = document.getElementById("mute-icon-off");

    el.sceneVisual = document.getElementById("scene-visual");
    el.sceneSvgWrap = document.getElementById("scene-svg-wrap");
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

  /* ==================== SAVE / LOAD ==================== */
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
      if (!parsed || typeof parsed !== "object" || !parsed.phase) return null;
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function clearSave() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch (e) {}
  }

  function mergeSave(saved) {
    var base = defaultState();
    Object.keys(base).forEach(function (k) {
      if (saved[k] !== undefined) base[k] = saved[k];
    });
    if (!base.board) base.board = { who: null, motive: null, how: null, proofs: [] };
    if (!Array.isArray(base.board.proofs)) base.board.proofs = [];
    if (!Array.isArray(base.evidence)) base.evidence = [];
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
    var isUrgent = state.phase === "investigate" && state.clockMinutes >= 285; // 4:45 AM+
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
    el.navBoard.classList.toggle("highlight", investigating && (state.foundVictor || state.suitcaseOpened || state.evidence.length >= 6));
  }

  function advanceClock(mins) {
    if (state.phase !== "investigate" || mins <= 0) return false;
    state.clockMinutes += mins;
    if (state.clockMinutes >= DAWN_MINUTES) {
      state.clockMinutes = DAWN_MINUTES;
      updateTopBar();
      saveGame();
      closeModal();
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
    updateTopBar();
    saveGame();
    return true;
  }

  function setSceneVisual(svgKey, opts) {
    opts = opts || {};
    el.sceneVisual.classList.add("fading");
    setTimeout(function () {
      el.sceneSvgWrap.innerHTML = DATA.SVGS[svgKey] || "";
      el.sceneVisual.classList.toggle("train-sway", !!opts.sway);
      el.sceneVisual.classList.toggle("indoor-rain", opts.rain !== false && !opts.heavyRain);
      el.rainLayer.classList.toggle("hidden", opts.rain === false);
      el.fogLayer.classList.toggle("hidden", !opts.fog);
      el.blackoutLayer.classList.toggle("hidden", !opts.blackout);
      el.sceneVisual.classList.remove("fading");
    }, 90);
    AUDIO.setTrainMoving(!!opts.sway);
    AUDIO.setRainIntensity(opts.rain === false ? 0.04 : (opts.heavyRain ? 0.2 : 0.12));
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

  function setDialogueLine(speaker, text, portraitKey, subtag) {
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
    el.dlgText.textContent = "";
    if (!typingFullText) return;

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
    }, 18);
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
    el.titleSvgWrap.innerHTML = DATA.SVGS.title;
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
  }

  function enterGameShell() {
    el.titleScreen.classList.add("hidden");
    el.gameShell.classList.remove("hidden");
  }

  /* ==================== SCENE 1: STATION ==================== */
  function startScene1() {
    enterGameShell();
    closeModal();
    state.phase = "scene1";
    state.clockMinutes = -60; // 11:00 PM
    saveGame();
    updateTopBar("Platform 4");
    el.hotspotsLayer.innerHTML = "";
    setSceneVisual("station", { sway: false, rain: true, heavyRain: true, fog: true });

    playDialogueSequence([
      {
        speaker: "Narrator",
        subtag: "11:00 PM — Rainy Station",
        text: "Cold rain lashes Platform 4. The Midnight Express hisses in dark steam, waiting for passengers who never bought tickets."
      },
      {
        speaker: "Detective",
        portrait: "detective",
        text: "On the wet bench sits a black envelope sealed in crimson wax. Inside: a brass train ticket and one folded card."
      },
      {
        speaker: "Black Letter",
        subtag: "Anonymous Note",
        text: "\"Someone on this train is not who they claim to be.\" No signature. No return address. Only your name on the front."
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
    state.clockMinutes = -30; // 11:30 PM
    saveGame();
    updateTopBar("Dining Room");
    el.hotspotsLayer.innerHTML = "";
    setSceneVisual("dining_room", { sway: true, rain: true, fog: false });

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
          text: "Before midnight, all five people aboard gather in the dining room. You have time to ask each passenger one question."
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
      "11:30 PM — Dinner"
    );
    var btns = remaining.map(function (id) {
      var s = DATA.SUSPECTS[id];
      var lbl = id === "mira" ? "Dr. Sen" : (id === "lena" ? "Clara Moss" : s.name.split(" ")[0]);
      return {
        id: "dinner-ask-" + id,
        label: lbl,
        cls: "btn-ghost",
        onClick: function () {
          askDinnerSuspect(id);
        }
      };
    });
    btns.push({
      id: "dinner-skip",
      label: "End Dinner",
      cls: "btn-crimson",
      onClick: startScene3Blackout
    });
    setActions(btns);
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
    state.clockMinutes = 0; // 12:00 AM
    saveGame();
    updateTopBar("Corridor — Midnight");
    el.hotspotsLayer.innerHTML = "";
    AUDIO.playBlackout();
    setSceneVisual("victor_cabin", { sway: true, rain: true, blackout: true });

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
        text: "Victor is gone. A smashed watch glints on the rug, next to three quiet drops of blood. You have until 5:30 AM before the train reaches the line's end."
      }
    ], function () {
      state.phase = "investigate";
      state.clockMinutes = 5; // 12:05 AM
      state.currentRoom = "victor_cabin";
      saveGame();
      enterRoom("victor_cabin", true);
    }, "Begin Investigation");
  }

  /* ==================== SCENE 4 & 5: INVESTIGATION ==================== */
  function enterRoom(roomId, silent) {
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

    state.phase = "investigate";
    state.currentRoom = roomId;
    saveGame();
    updateTopBar(room.name);
    setSceneVisual(room.svg, { sway: true, rain: roomId !== "secret_room", fog: false });
    renderRoomHotspots(room);

    if (!silent) {
      setDialogueLine(room.name, room.desc, null, "Tap glowing spots to search (-5 min new)");
      setActions([
        { id: "btn-quick-map", label: "Open Map", cls: "btn-ghost", onClick: openMapModal },
        { id: "btn-quick-hint", label: "Hint", cls: "btn-gold", onClick: openHintModal }
      ]);
    } else {
      setDialogueLine(room.name, room.desc, null, "12:05 AM — Investigation Begins");
      setActions([
        { id: "btn-quick-map", label: "Open Map", cls: "btn-ghost", onClick: openMapModal },
        { id: "btn-quick-hint", label: "Hint", cls: "btn-gold", onClick: openHintModal }
      ]);
    }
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
            text: "You yank back the heavy velvet curtain. Behind the empty food tray crouches Victor Hale — alive, sweating, with a freshly bandaged left palm."
          },
          {
            speaker: "Victor Hale",
            portrait: "victor",
            text: "\"Turn off that lamp! Fine — you found me. Don't look at me like a killer. I didn't touch the girl.\""
          },
          {
            speaker: "Detective",
            portrait: "detective",
            text: "Victor is alive! You can question him right here or through People anytime, then head to the Board when ready."
          }
        ], function () {
          setDialogueLine("Luggage Car", "Victor Hale sits trapped beside the trunks. Tap him to question him, or open the Board to face everyone.", "victor");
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

    // Standard examine / evidence / flag hotspot
    var firstTime = !state.examined[hs.id];
    state.examined[hs.id] = true;

    var gotNewEv = false;
    if (hs.evidence && !hasEvidence(hs.evidence)) {
      gotNewEv = addEvidence(hs.evidence);
    }

    if (hs.flag && !state[hs.flag]) {
      state[hs.flag] = true;
      AUDIO.playClue();
      if (hs.flag === "foundBookshelfNote") {
        showToast("Note Found: Third Red Book in Library!", "ok");
      } else if (hs.flag === "foundPen") {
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

  /* ---------- MAP MODAL ---------- */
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
    openModal("Train Map", function (body) {
      var intro = document.createElement("p");
      intro.className = "modal-intro";
      intro.textContent = "Tap any unlocked car to move. Found " + collectedNumberedCount() + "/13 main clues" + (state.suitcaseOpened ? " + Crack Report." : ".");
      body.appendChild(intro);

      var list = document.createElement("div");
      list.className = "card-list";

      DATA.ROOM_ORDER.forEach(function (roomId) {
        var r = DATA.ROOMS[roomId];
        if (r.hiddenUntil && !state[r.hiddenUntil]) return;
        var isLocked = (roomId === "luggage_car" && !state.hasLuggageKey);
        var isCurrent = state.currentRoom === roomId;
        var rem = roomRemainingCount(roomId);

        var card = document.createElement("button");
        card.type = "button";
        card.id = "map-room-" + roomId;
        card.className = "item-card" + (isCurrent ? " current" : "") + (isLocked ? " locked" : "");

        var statusText = isLocked
          ? "LOCKED — Needs Key T"
          : (rem > 0 ? rem + " key spot" + (rem > 1 ? "s" : "") + " left" : "Checked");

        card.innerHTML =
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
        list.appendChild(card);
      });

      body.appendChild(list);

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

  /* ---------- EVIDENCE MODAL ---------- */
  function openEvidenceModal() {
    openModal("Evidence (" + state.evidence.length + ")", function (body) {
      if (state.evidence.length === 0) {
        body.innerHTML = '<p class="modal-intro">No evidence collected yet. Tap glowing hotspots inside the train cars to gather clues.</p>';
        return;
      }
      var intro = document.createElement("p");
      intro.className = "modal-intro";
      intro.textContent = "Re-reading clues is free (0 minutes).";
      body.appendChild(intro);

      var list = document.createElement("div");
      list.className = "card-list";
      state.evidence.forEach(function (evId) {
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
  function openInterrogationModal(suspectId, keepReply) {
    activeSuspectId = suspectId;
    presentMode = false;
    if (!keepReply) {
      activeSuspectReply = "";
      activeSuspectReplyTag = "";
    }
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
        state.evidence.forEach(function (evId) {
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

      // Normal question topics view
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
        tb.innerHTML = '<span>' + t.label + '</span><span class="status-pill">' + (asked ? "Read" : "-5m") + '</span>';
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

    // Thomas two-stage lie: ev_8 then ev_9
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

    // Wrong evidence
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
        : "Five identical crimson leather books sit tightly locked on the middle shelf. Which one feels loose?";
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
      intro.textContent = "A heavy brass lock asks for 4 digits. Think of the accident date (Month then Day — check the old photo and newspaper).";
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
        var padded = keypadDigits + "----".slice(keypadDigits.length);
        disp.textContent = padded;
      }

      var grid = document.createElement("div");
      grid.className = "keypad-grid";
      var keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "CLR", "0", "OK"];
      keys.forEach(function (k) {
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
              showToast("Suitcase Unlocked! Crack Report Recovered!", "ok");
              saveGame();
              closeModal();
              renderRoomHotspots(DATA.ROOMS.secret_room);
              setDialogueLine(
                "Original Crack Report Recovered!",
                "Inside the suitcase sits the stamped engineering warning dated two weeks BEFORE the crash. Victor Hale signed 'RECEIVED' right across the cover. Daniel Reed was innocent!",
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
      return "The torn note in Victor's cabin is missing its second half. Check the Kitchen stove and the cook's list.";
    }
    if (!hasEvidence("ev_8") || !hasEvidence("ev_9")) {
      return "How did the lights die at midnight? Check the Staff Room's fuse box, first-aid kit, and key log.";
    }
    if (state.thomasStage === 0) {
      return "Thomas Grey claims he never left the dining room. Confront him with the evidence found on the fuse box hinge.";
    }
    if (state.thomasStage === 1) {
      return "Thomas admitted checking the fuse box — now prove he unlocked the Luggage Car at 12:03 AM using the Key Log.";
    }
    if (state.hasLuggageKey && !state.foundVictor) {
      return "You hold Key T! Open the Map, enter the Luggage Car, and check behind the velvet curtain.";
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
      return "Look carefully at the framed train blueprint in the Observation Lounge — there's a note hidden on it.";
    }
    if (!state.secretRoomOpen) {
      return "Go to the Library and pull the third red book on the shelf.";
    }
    if (!hasEvidence("ev_10") || !hasEvidence("ev_13")) {
      return "Search every spot inside the Secret Room — the newspapers, the old company files, and the shiny brass pen.";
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

  /* ---------- BOARD PREVIEW / SCENE 6 CONFRONTATION ---------- */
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
      note.textContent = "When you gather everyone in the Dining Room, there is no turning back to search rooms. Ready to make your accusation?";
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
    saveGame();
    updateTopBar("Dining Room Confrontation");
    el.hotspotsLayer.innerHTML = "";
    setSceneVisual("dining_room", { sway: true, rain: true, fog: false });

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
    saveGame();
    updateTopBar("Investigation Board");
    el.hotspotsLayer.innerHTML = "";
    setSceneVisual("secret_room", { sway: true, rain: false, fog: false });
    stopTyping();
    el.dlgSpeaker.textContent = "Investigation Board";
    el.dlgSubtag.textContent = "Final Accusation";
    el.dlgSubtag.classList.remove("hidden");
    if (DATA.PORTRAITS.detective) {
      el.dlgPortrait.innerHTML = DATA.PORTRAITS.detective;
      el.dlgPortrait.classList.remove("hidden");
    }
    el.dlgText.textContent = fromDawn
      ? "5:30 AM — Dawn breaks over the tracks. You must make your final accusation now."
      : "Connect the truth: pick WHO staged it, their MOTIVE, HOW they did it, and up to 3 proofs.";
    setActions([
      { id: "btn-reopen-board", label: "Open Case Board", cls: "btn-gold", onClick: renderBoardUI }
    ]);
    renderBoardUI();
  }

  function renderBoardUI() {
    openModal("Investigation Board", function (body) {
      var intro = document.createElement("p");
      intro.className = "modal-intro";
      intro.textContent = "Tap your choices below to solve the mystery.";
      body.appendChild(intro);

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

      // Proofs section (up to 3, gracefully allows fewer if player has < 3 clues)
      var reqProofs = Math.min(3, state.evidence.length);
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
        pGrid.innerHTML = '<p class="modal-intro">You reached dawn without collecting physical clues — you must accuse based on your judgment alone.</p>';
      } else {
        state.evidence.forEach(function (evId) {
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
    state.phase = "ending";
    saveGame();
    closeModal();
    AUDIO.playReveal();
    playEndingScene(endingType);
  }

  function playEndingScene(type) {
    var endData = DATA.ENDINGS[type] || DATA.ENDINGS.bad_other;
    updateTopBar(endData.title);
    setSceneVisual("dining_room", { sway: true, rain: true, fog: false });
    playDialogueSequence(endData.lines, startScene8Abandoned, "Approach the Station");
  }

  /* ==================== SCENE 8: ABANDONED STATION ==================== */
  function startScene8Abandoned() {
    closeModal();
    state.phase = "scene8";
    saveGame();
    updateTopBar("Unknown Station");
    el.hotspotsLayer.innerHTML = "";
    setSceneVisual("abandoned", { sway: false, rain: false, fog: true });

    playDialogueSequence([
      {
        speaker: "Narrator",
        subtag: "Scene 8 — Dawn Mist",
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
    saveGame();
    updateTopBar("Season 1 Complete");
    el.hotspotsLayer.innerHTML = "";
    setSceneVisual("epilogue", { sway: true, rain: false, fog: true });

    playDialogueSequence([
      {
        speaker: "Narrator",
        subtag: "Scene 9 — The Fog",
        text: "The train pulls back into thick white fog. On your cabin pillow waits a second black envelope, sealed in fresh crimson wax."
      },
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
        '<div class="stat-box"><span class="stat-val">' + formatClock(state.clockMinutes) + '</span><span class="stat-label">Final Time</span></div>' +
        '<div class="stat-box"><span class="stat-val">' + state.hintsUsed + '</span><span class="stat-label">Hints Used</span></div>' +
        '<div class="stat-box"><span class="stat-val">' + state.wrongEvidenceCount + '</span><span class="stat-label">Wrong Proofs</span></div>' +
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
    // Unlock Web Audio on first tap anywhere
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

    // Tap dialogue text box to skip typewriter immediately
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
