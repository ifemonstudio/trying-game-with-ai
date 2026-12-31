/* Midnight Train — Real-Time 3D Diorama Stage, Particle Canvas & 3D Interactive Props Engine */
(function () {
  "use strict";

  var rafId = null;
  var titleCanvas = null;
  var titleCtx = null;
  var fxCanvas = null;
  var fxCtx = null;
  var worldEl = null;
  var stageEl = null;

  // Smooth spring-damped 3D camera state
  var cam = {
    rotX: 0,
    rotY: 0,
    panX: 0,
    panY: 0,
    zoomZ: 0,
    targetRotX: 0,
    targetRotY: 0,
    targetPanX: 0,
    targetPanY: 0,
    targetZoomZ: 0,
    pointerX: 0.5,
    pointerY: 0.45,
    pointerActive: false,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragBaseRotY: 0,
    dragBaseRotX: 0,
    dragMoved: false,
    shake: 0,
    swayEnabled: false,
    mode: "title" // title | game
  };

  // 3D particles for Title storm (rain + embers + mist) & Interior room (3D dust + sparks)
  var titleDrops = [];
  var titleEmbers = [];
  var roomMotes = [];
  var roomSparks = [];

  function initParticles() {
    titleDrops = [];
    for (var i = 0; i < 110; i++) {
      titleDrops.push({
        x: (Math.random() - 0.5) * 900,
        y: (Math.random() - 0.5) * 700,
        z: Math.random() * 900 + 60,
        speed: 14 + Math.random() * 10
      });
    }
    titleEmbers = [];
    for (var j = 0; j < 28; j++) {
      titleEmbers.push({
        x: (Math.random() - 0.5) * 500,
        y: (Math.random() - 0.3) * 420,
        z: Math.random() * 700 + 120,
        vx: 0.6 + Math.random() * 1.4,
        vy: -0.5 - Math.random() * 1.1,
        size: 1.5 + Math.random() * 2.4,
        phase: Math.random() * Math.PI * 2
      });
    }
    roomMotes = [];
    for (var k = 0; k < 44; k++) {
      roomMotes.push({
        x: (Math.random() - 0.5) * 760,
        y: (Math.random() - 0.5) * 420,
        z: 120 + Math.random() * 540,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -0.12 - Math.random() * 0.22,
        r: 1.2 + Math.random() * 2.1,
        alpha: 0.25 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function resizeCanvas(c) {
    if (!c) return false;
    var rect = c.getBoundingClientRect();
    var w = Math.max(1, Math.round(rect.width));
    var h = Math.max(1, Math.round(rect.height));
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    return w > 2 && h > 2;
  }

  function triggerSparks() {
    roomSparks = [];
    for (var i = 0; i < 36; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 2 + Math.random() * 6;
      roomSparks.push({
        x: 0.5,
        y: 0.24,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.5,
        life: 1.0,
        decay: 0.02 + Math.random() * 0.03
      });
    }
    cam.shake = 10;
  }

  function shakeCamera(amount) {
    cam.shake = Math.max(cam.shake, amount || 7);
  }

  function setMode(mode) {
    cam.mode = mode;
  }

  function setSway(enabled) {
    cam.swayEnabled = !!enabled;
  }

  function resetCamera() {
    cam.targetRotX = 0;
    cam.targetRotY = 0;
    cam.targetPanX = 0;
    cam.targetPanY = 0;
    cam.targetZoomZ = 0;
  }

  function nudgePan(dir) {
    // dir: -1 (left) or +1 (right) or 0 (center)
    if (dir === 0) {
      resetCamera();
      return;
    }
    cam.targetRotY = Math.max(-11, Math.min(11, cam.targetRotY - dir * 5.5));
    cam.targetPanX = Math.max(-32, Math.min(32, cam.targetPanX - dir * 16));
  }

  function focusAt(xPct, yPct, zoomZ) {
    var nx = (xPct - 50) / 50; // -1 .. +1
    var ny = (yPct - 50) / 50;
    cam.targetRotY = -nx * 7.5;
    cam.targetRotX = ny * 3.5;
    cam.targetPanX = -nx * 24;
    cam.targetPanY = -ny * 12;
    cam.targetZoomZ = zoomZ !== undefined ? zoomZ : 52;
  }

  function dollyTransition(dir, onMidpoint) {
    if (!worldEl) {
      if (onMidpoint) onMidpoint();
      return;
    }
    cam.targetZoomZ = 95;
    cam.targetPanX = dir * -40;
    cam.targetRotY = dir * -8;
    setTimeout(function () {
      cam.rotY = dir * 6;
      cam.panX = dir * 26;
      cam.zoomZ = -30;
      resetCamera();
      if (onMidpoint) onMidpoint();
    }, 170);
  }

  function renderTitleCanvas(now) {
    if (!titleCanvas || !titleCtx || cam.mode !== "title") return;
    if (!resizeCanvas(titleCanvas)) return;

    var w = titleCanvas.width;
    var h = titleCanvas.height;
    var ctx = titleCtx;
    ctx.clearRect(0, 0, w, h);

    var cx = w * 0.54 + cam.rotY * 3.2;
    var cy = h * 0.37 - cam.rotX * 2.5;
    var f = 320;

    // Soft volumetric 3D locomotive headlight halo & beam bloom (no hard polygon edges)
    var sweep = Math.sin(now * 0.0011) * 14;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    var halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, w * 0.34);
    halo.addColorStop(0, "rgba(255, 244, 196, 0.38)");
    halo.addColorStop(0.35, "rgba(244, 200, 108, 0.14)");
    halo.addColorStop(1, "rgba(244, 200, 108, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);

    var beam = ctx.createRadialGradient(cx + w * 0.18, cy + sweep, 10, cx + w * 0.24, cy + sweep, w * 0.48);
    beam.addColorStop(0, "rgba(255, 228, 156, 0.22)");
    beam.addColorStop(0.5, "rgba(240, 192, 98, 0.08)");
    beam.addColorStop(1, "rgba(240, 192, 98, 0)");
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    // 3D Raindrops flying in Z-perspective toward viewer
    ctx.strokeStyle = "rgba(205, 226, 248, 0.34)";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    for (var i = 0; i < titleDrops.length; i++) {
      var d = titleDrops[i];
      var zPrev = d.z;
      d.z -= d.speed;
      d.x -= 2.2;
      d.y += 6.5;
      if (d.z <= 25) {
        d.z = 920;
        d.x = (Math.random() - 0.5) * 950;
        d.y = (Math.random() - 0.6) * 700;
        zPrev = d.z + d.speed;
      }
      var sx1 = w * 0.5 + (d.x / d.z) * f;
      var sy1 = h * 0.45 + (d.y / d.z) * f;
      var sx2 = w * 0.5 + ((d.x + 2.4) / zPrev) * f;
      var sy2 = h * 0.45 + ((d.y - 9.0) / zPrev) * f;
      ctx.moveTo(sx2, sy2);
      ctx.lineTo(sx1, sy1);
    }
    ctx.stroke();

    // 3D Glowing coal embers drifting across the viaduct
    for (var j = 0; j < titleEmbers.length; j++) {
      var e = titleEmbers[j];
      e.x += e.vx;
      e.y += e.vy + Math.sin(now * 0.003 + e.phase) * 0.3;
      e.z -= 1.8;
      if (e.z < 50 || e.x > 520 || e.y < -420) {
        e.z = 650 + Math.random() * 250;
        e.x = -260 + Math.random() * 260;
        e.y = 40 + Math.random() * 260;
      }
      var ex = w * 0.5 + (e.x / e.z) * f;
      var ey = h * 0.45 + (e.y / e.z) * f;
      var er = Math.max(0.9, (e.size * 260) / e.z);
      var glow = 0.45 + 0.45 * Math.sin(now * 0.007 + e.phase);
      ctx.fillStyle = "rgba(255, 186, 82, " + glow.toFixed(2) + ")";
      ctx.beginPath();
      ctx.arc(ex, ey, er, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function renderRoomCanvas(now) {
    if (!fxCanvas || !fxCtx || cam.mode !== "game") return;
    if (!resizeCanvas(fxCanvas)) return;

    var w = fxCanvas.width;
    var h = fxCanvas.height;
    var ctx = fxCtx;
    ctx.clearRect(0, 0, w, h);

    // 1. Dynamic detective inspection beam / warm tungsten cone following pointer
    var lx = cam.pointerX * w;
    var ly = cam.pointerY * h;
    var spot = ctx.createRadialGradient(lx, ly, 4, lx, ly, Math.max(w, h) * 0.36);
    spot.addColorStop(0, "rgba(255, 232, 168, 0.16)");
    spot.addColorStop(0.5, "rgba(235, 186, 94, 0.06)");
    spot.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, w, h);

    // 2. 3D Floating Dust Motes in perspective depth
    var f = 300;
    for (var i = 0; i < roomMotes.length; i++) {
      var m = roomMotes[i];
      m.x += m.vx + Math.sin(now * 0.0012 + m.phase) * 0.12;
      m.y += m.vy;
      if (m.y < -260) {
        m.y = 250;
        m.x = (Math.random() - 0.5) * 760;
      }
      var rx = m.x - cam.rotY * (m.z * 0.035);
      var ry = m.y + cam.rotX * (m.z * 0.03);
      var sx = w * 0.5 + (rx / m.z) * f;
      var sy = h * 0.5 + (ry / m.z) * f;
      var sr = Math.max(0.7, (m.r * 210) / m.z);
      var pulse = m.alpha * (0.65 + 0.35 * Math.sin(now * 0.003 + m.phase));
      ctx.fillStyle = "rgba(255, 229, 164, " + pulse.toFixed(2) + ")";
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Electrical blackout sparks when triggered
    for (var s = roomSparks.length - 1; s >= 0; s--) {
      var sp = roomSparks[s];
      sp.x += sp.vx / w;
      sp.y += sp.vy / h;
      sp.vy += 0.18;
      sp.life -= sp.decay;
      if (sp.life <= 0) {
        roomSparks.splice(s, 1);
        continue;
      }
      ctx.fillStyle = "rgba(255, 220, 120, " + sp.life.toFixed(2) + ")";
      ctx.beginPath();
      ctx.arc(sp.x * w, sp.y * h, 2.2 * sp.life, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function snapStep(cur, target, factor) {
    var diff = target - cur;
    if (Math.abs(diff) < 0.015) return target;
    return cur + diff * factor;
  }

  function tick(now) {
    // Spring-interpolate camera toward targets and snap cleanly when settled
    cam.rotX = snapStep(cam.rotX, cam.targetRotX, 0.16);
    cam.rotY = snapStep(cam.rotY, cam.targetRotY, 0.16);
    cam.panX = snapStep(cam.panX, cam.targetPanX, 0.16);
    cam.panY = snapStep(cam.panY, cam.targetPanY, 0.16);
    cam.zoomZ = snapStep(cam.zoomZ, cam.targetZoomZ, 0.16);

    var shakeX = 0;
    var shakeY = 0;
    if (cam.shake > 0.15) {
      shakeX = (Math.random() - 0.5) * cam.shake;
      shakeY = (Math.random() - 0.5) * cam.shake;
      cam.shake *= 0.84;
    } else {
      cam.shake = 0;
    }

    if (stageEl && (stageEl.scrollLeft !== 0 || stageEl.scrollTop !== 0)) {
      stageEl.scrollLeft = 0;
      stageEl.scrollTop = 0;
    }

    if (worldEl && cam.mode === "game") {
      var tx = (cam.panX + shakeX).toFixed(2);
      var ty = (cam.panY + shakeY).toFixed(2);
      var tz = cam.zoomZ.toFixed(2);
      var rx = cam.rotX.toFixed(2);
      var ry = cam.rotY.toFixed(2);
      var nextTf =
        "translate3d(" + tx + "px, " + ty + "px, " + tz + "px) " +
        "rotateX(" + rx + "deg) rotateY(" + ry + "deg)";
      if (worldEl._lastTf !== nextTf) {
        worldEl.style.transform = nextTf;
        worldEl._lastTf = nextTf;
      }

      // Apply continuous gentle train sway to the non-interactive room backdrop layer
      var artWrap = document.getElementById("scene-art-wrap");
      if (artWrap) {
        if (cam.swayEnabled) {
          var sx = (Math.sin(now * 0.0015) * 1.4).toFixed(2);
          var sy = (Math.cos(now * 0.0028) * 1.0).toFixed(2);
          artWrap.style.transform = "translate3d(" + sx + "px, " + sy + "px, -55px) scale(1.1)";
        } else if (artWrap._lastStatic !== true) {
          artWrap.style.transform = "translate3d(0px, 0px, -55px) scale(1.1)";
          artWrap._lastStatic = true;
        }
      }
    }

    var titleBg = document.getElementById("title-art-wrap");
    if (titleBg && cam.mode === "title") {
      titleBg.style.transform =
        "scale(1.06) translate3d(" + (-cam.rotY * 1.8).toFixed(1) + "px, " + (cam.rotX * 1.4).toFixed(1) + "px, 0)";
    }

    renderTitleCanvas(now);
    renderRoomCanvas(now);
    rafId = requestAnimationFrame(tick);
  }

  function bindStageControls() {
    stageEl = document.getElementById("scene-visual");
    worldEl = document.getElementById("world-3d");
    titleCanvas = document.getElementById("title-canvas-3d");
    fxCanvas = document.getElementById("fx-canvas-3d");
    if (titleCanvas) titleCtx = titleCanvas.getContext("2d");
    if (fxCanvas) fxCtx = fxCanvas.getContext("2d");

    var titleScreen = document.getElementById("title-screen");
    if (titleScreen) {
      titleScreen.addEventListener("pointermove", function (e) {
        if (cam.mode !== "title") return;
        var r = titleScreen.getBoundingClientRect();
        var nx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
        var ny = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
        cam.targetRotY = nx * 6;
        cam.targetRotX = -ny * 4;
      });
    }

    if (!stageEl) return;

    stageEl.addEventListener("pointerdown", function (e) {
      // Do not hijack button clicks unless user actually drags > 8px
      cam.dragging = true;
      cam.dragMoved = false;
      cam.dragStartX = e.clientX;
      cam.dragStartY = e.clientY;
      cam.dragBaseRotY = cam.targetRotY;
      cam.dragBaseRotX = cam.targetRotX;
      var r = stageEl.getBoundingClientRect();
      cam.pointerX = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
      cam.pointerY = Math.max(0, Math.min(1, (e.clientY - r.top) / Math.max(1, r.height)));
    });

    window.addEventListener("pointermove", function (e) {
      if (!stageEl || cam.mode !== "game") return;
      var r = stageEl.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        cam.pointerX = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
        cam.pointerY = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
      }
      if (cam.dragging) {
        var dx = e.clientX - cam.dragStartX;
        var dy = e.clientY - cam.dragStartY;
        if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
          cam.dragMoved = true;
        }
        var nextRotY = Math.max(-12, Math.min(12, cam.dragBaseRotY + dx * 0.08));
        var nextRotX = Math.max(-5.5, Math.min(5.5, cam.dragBaseRotX - dy * 0.05));
        cam.targetRotY = nextRotY;
        cam.targetRotX = nextRotX;
        cam.targetPanX = nextRotY * 2.6;
        cam.targetPanY = -nextRotX * 2.0;
      } else if (e.pointerType === "mouse") {
        // Gentle mouse-look parallax on desktop when not focused deeply
        if (cam.targetZoomZ < 20) {
          var mx = (cam.pointerX - 0.5) * 2;
          var my = (cam.pointerY - 0.5) * 2;
          cam.targetRotY = mx * 5.5;
          cam.targetRotX = -my * 2.8;
          cam.targetPanX = -mx * 14;
          cam.targetPanY = -my * 7;
        }
      }
    });

    window.addEventListener("pointerup", function () {
      cam.dragging = false;
    });
  }

  /* ==================== 3D INTERACTIVE WIDGET BUILDERS ==================== */

  // 1. 3D Wax-Sealed Black Envelope (tap seal -> crack -> unfold 3D top flap -> slide out ticket & letter)
  function build3DEnvelopeWidget(container, opts) {
    // opts: { ticketText, letterQuote, subNote, buttonLabel, onContinue, audio }
    var wrap = document.createElement("div");
    wrap.className = "prop3d-stage";
    wrap.innerHTML =
      '<p class="prop3d-hint" id="env3d-hint">Tap the crimson 3D wax seal to break it open</p>' +
      '<div class="env3d-scene" id="env3d-scene">' +
        '<div class="env3d-object" id="env3d-object">' +
          '<div class="env3d-back"></div>' +
          '<div class="env3d-letter" id="env3d-letter">' +
            (opts.ticketText ? '<div class="env3d-ticket">' + opts.ticketText + '</div>' : '') +
            '<div class="env3d-quote">' + opts.letterQuote + '</div>' +
            (opts.subNote ? '<div class="env3d-sub">' + opts.subNote + '</div>' : '') +
          '</div>' +
          '<div class="env3d-pocket"></div>' +
          '<div class="env3d-flap" id="env3d-flap"></div>' +
          '<button type="button" class="env3d-seal" id="btn-break-seal" aria-label="Break crimson wax seal">' +
            '<span>JW</span>' +
          '</button>' +
        '</div>' +
      '</div>' +
      '<div id="env3d-footer" class="prop3d-footer hidden"></div>';
    container.appendChild(wrap);

    var obj = wrap.querySelector("#env3d-object");
    var sealBtn = wrap.querySelector("#btn-break-seal");
    var footer = wrap.querySelector("#env3d-footer");
    var hint = wrap.querySelector("#env3d-hint");
    var opened = false;

    // Subtle 3D tilt when dragging/moving over envelope
    wrap.addEventListener("pointermove", function (e) {
      var r = wrap.getBoundingClientRect();
      var nx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
      var ny = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
      obj.style.transform = "rotateY(" + (nx * 14).toFixed(1) + "deg) rotateX(" + (-ny * 10).toFixed(1) + "deg)";
    });

    function openIt() {
      if (opened) return;
      opened = true;
      if (opts.audio) {
        opts.audio.playUnlock();
        opts.audio.playPaper();
      }
      obj.classList.add("opened");
      sealBtn.classList.add("broken");
      hint.textContent = "Seal broken — read the card inside";
      footer.classList.remove("hidden");

      var go = document.createElement("button");
      go.type = "button";
      go.id = opts.buttonId || "btn-env3d-continue";
      go.className = "btn btn-gold btn-block";
      go.textContent = opts.buttonLabel || "Continue";
      go.addEventListener("click", function () {
        if (opts.audio) opts.audio.playClick();
        if (opts.onContinue) opts.onContinue();
      });
      footer.appendChild(go);
    }

    sealBtn.addEventListener("click", openIt);
    obj.addEventListener("click", function () {
      if (!opened) openIt();
    });
  }

  // 2. 3D Flippable Photograph & 3D Clue Turntable
  function build3DClueViewer(container, ev, opts) {
    opts = opts || {};
    var isPhoto = ev.id === "ev_3";
    var rotY = 0;
    var rotX = 6;

    var wrap = document.createElement("div");
    wrap.className = "prop3d-stage";

    var frontHtml = "";
    var backHtml = "";

    if (isPhoto) {
      frontHtml =
        '<div class="card3d-photo-frame">' +
          '<img src="assets/prop_daniel_photo.webp" alt="Daniel Reed and young Lena at Harrow Bridge" draggable="false">' +
          '<span class="card3d-caption">Harrow Bridge Signal Line, c. 1914</span>' +
        '</div>';
      backHtml =
        '<div class="card3d-paper-back">' +
          '<p class="handwriting-ink">"Harrow, 17 March —<br>Never forget."</p>' +
          '<span class="handwriting-sub">Date clue: 03 / 17</span>' +
        '</div>';
    } else if (ev.id === "ev_1") {
      frontHtml =
        '<div class="watch3d-face">' +
          '<div class="watch3d-ring">' +
            '<div class="watch3d-dial">' +
              '<span class="w-num n12">XII</span><span class="w-num n3">III</span><span class="w-num n6">VI</span><span class="w-num n9">IX</span>' +
              '<div class="w-hand hour"></div>' +
              '<div class="w-hand min"></div>' +
              '<div class="w-crack"></div>' +
            '</div>' +
          '</div>' +
          '<div class="watch3d-tag">Hands frozen at 11:40 PM</div>' +
        '</div>';
      backHtml =
        '<div class="card3d-paper-back brass-back">' +
          '<p class="engraving-text">Engraved Caseback:<br><strong>V. HALE</strong><br>Harrow Railway Co.</p>' +
          '<span class="handwriting-sub">Smashed 20 mins before blackout</span>' +
        '</div>';
    } else {
      frontHtml =
        '<div class="card3d-evidence-front">' +
          '<div class="card3d-ev-icon">' + (opts.iconSvg || "") + '</div>' +
          '<h4 class="card3d-ev-title">' + ev.title + '</h4>' +
          '<p class="card3d-ev-loc">Found: ' + ev.location + '</p>' +
        '</div>';
      backHtml =
        '<div class="card3d-paper-back">' +
          '<p class="card3d-ev-detail">' + ev.desc + '</p>' +
        '</div>';
    }

    wrap.innerHTML =
      '<p class="prop3d-hint">' + (isPhoto ? "Drag or tap Flip to inspect the back of the 3D photograph" : "Drag to tilt in 3D or flip to inspect reverse details") + '</p>' +
      '<div class="card3d-viewport" id="card3d-viewport">' +
        '<div class="card3d-object" id="card3d-object">' +
          '<div class="card3d-face front">' + frontHtml + '</div>' +
          '<div class="card3d-face back">' + backHtml + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="prop3d-controls">' +
        '<button type="button" class="btn btn-ghost btn-sm" id="btn-3d-left">&#8634; Tilt Left</button>' +
        '<button type="button" class="btn btn-gold btn-sm" id="btn-3d-flip">&#8645; Flip 180&deg;</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="btn-3d-right">Tilt Right &#8635;</button>' +
      '</div>' +
      '<p class="modal-intro" style="margin-top:10px;">' + ev.desc + '</p>';

    container.appendChild(wrap);

    var cardObj = wrap.querySelector("#card3d-object");
    function applyTransform() {
      cardObj.style.transform = "rotateX(" + rotX.toFixed(1) + "deg) rotateY(" + rotY.toFixed(1) + "deg)";
    }
    applyTransform();

    wrap.querySelector("#btn-3d-flip").addEventListener("click", function () {
      if (opts.audio) opts.audio.playPaper();
      rotY = Math.round(rotY / 180) * 180 + 180;
      rotX = -rotX;
      applyTransform();
    });
    wrap.querySelector("#btn-3d-left").addEventListener("click", function () {
      if (opts.audio) opts.audio.playClick();
      rotY -= 32;
      applyTransform();
    });
    wrap.querySelector("#btn-3d-right").addEventListener("click", function () {
      if (opts.audio) opts.audio.playClick();
      rotY += 32;
      applyTransform();
    });
    cardObj.addEventListener("click", function () {
      if (opts.audio) opts.audio.playPaper();
      rotY += 180;
      applyTransform();
    });

    var dragging = false;
    var sx = 0;
    var sy = 0;
    var baseRY = 0;
    var baseRX = 0;
    var vp = wrap.querySelector("#card3d-viewport");
    vp.addEventListener("pointerdown", function (e) {
      dragging = true;
      sx = e.clientX;
      sy = e.clientY;
      baseRY = rotY;
      baseRX = rotX;
    });
    vp.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      rotY = baseRY + (e.clientX - sx) * 0.7;
      rotX = Math.max(-35, Math.min(35, baseRX - (e.clientY - sy) * 0.4));
      applyTransform();
    });
    window.addEventListener("pointerup", function () {
      dragging = false;
    });
  }

  // 3. 3D Extruded Hardcover Bookshelf Puzzle (5 real 3D books on a walnut shelf + swinging 3D bookcase door!)
  function build3DBookshelfWidget(container, opts) {
    var numerals = ["I", "II", "III", "IV", "V"];
    var wrap = document.createElement("div");
    wrap.className = "prop3d-stage";
    wrap.innerHTML =
      '<p class="prop3d-hint">' +
      (opts.hasClue ? "Blueprint Clue: Pull the THIRD red book (Volume III)" : "Tap a 3D crimson volume to pull it forward from the shelf") +
      '</p>' +
      '<div class="shelf3d-viewport">' +
        '<div class="shelf3d-secret-glow"><span>SECRET ROOM</span></div>' +
        '<div class="shelf3d-case" id="shelf3d-case">' +
          '<div class="shelf3d-plank top"></div>' +
          '<div class="shelf3d-row" id="shelf3d-row"></div>' +
          '<div class="shelf3d-plank bot"></div>' +
        '</div>' +
      '</div>' +
      '<p id="shelf3d-msg" class="modal-intro" style="text-align:center;min-height:24px;margin-top:10px;"></p>';

    container.appendChild(wrap);
    var row = wrap.querySelector("#shelf3d-row");
    var shelfCase = wrap.querySelector("#shelf3d-case");
    var msg = wrap.querySelector("#shelf3d-msg");
    var unlocked = false;

    [1, 2, 3, 4, 5].forEach(function (num, idx) {
      var b = document.createElement("button");
      b.type = "button";
      b.id = "book-spine-" + num;
      b.className = "book3d";
      b.setAttribute("aria-label", "Red Book " + num);
      b.innerHTML =
        '<span class="book3d-face spine">' +
          '<span class="book3d-band"></span>' +
          '<span class="book3d-num">' + numerals[idx] + '<small>' + num + '</small></span>' +
          '<span class="book3d-band"></span>' +
        '</span>' +
        '<span class="book3d-face side"></span>' +
        '<span class="book3d-face top"></span>';

      b.addEventListener("click", function () {
        if (unlocked) return;
        b.classList.add("pulled");
        if (num === 3) {
          unlocked = true;
          if (opts.audio) opts.audio.playUnlock();
          msg.textContent = "A hidden brass latch clicks! The entire bookcase swings inward...";
          setTimeout(function () {
            shelfCase.classList.add("swung-open");
          }, 220);
          setTimeout(function () {
            if (opts.onUnlock) opts.onUnlock();
          }, 760);
        } else {
          if (opts.audio) opts.audio.playError();
          msg.textContent = "Volume " + numerals[idx] + " pulls out an inch, then hits solid wood.";
          setTimeout(function () {
            b.classList.remove("pulled");
          }, 420);
        }
      });
      row.appendChild(b);
    });
  }

  // 4. 3D Iron Suitcase with Rotating 3D Brass Combination Wheels (0-3-1-7)
  function build3DSuitcaseWidget(container, opts) {
    var digits = [0, 0, 0, 0];
    var angles = [0, 0, 0, 0];

    var wrap = document.createElement("div");
    wrap.className = "prop3d-stage";
    wrap.innerHTML =
      '<p class="prop3d-hint">Spin the 4 brass 3D combination wheels to the crash date (Month &middot; Day)</p>' +
      '<div class="case3d-viewport">' +
        '<div class="case3d-box" id="case3d-box">' +
          '<div class="case3d-lid" id="case3d-lid">' +
            '<span class="case3d-clasp left"></span>' +
            '<span class="case3d-handle"></span>' +
            '<span class="case3d-clasp right"></span>' +
          '</div>' +
          '<div class="case3d-paper-inside">HARROW BRIDGE CRACK REPORT</div>' +
          '<div class="case3d-body">' +
            '<div class="wheels3d-housing" id="wheels3d-row"></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<p id="keypad-msg" class="modal-intro" style="text-align:center;min-height:24px;margin:8px 0;"></p>' +
      '<button type="button" id="key-OK" class="btn btn-gold btn-block">Pull Brass Latch (Unlock)</button>';

    container.appendChild(wrap);
    var wheelsRow = wrap.querySelector("#wheels3d-row");
    var msg = wrap.querySelector("#keypad-msg");
    var box = wrap.querySelector("#case3d-box");
    var wheelEls = [];

    function setWheel(idx, newDigit, deltaAngle) {
      digits[idx] = ((newDigit % 10) + 10) % 10;
      if (deltaAngle !== undefined) {
        angles[idx] += deltaAngle;
      } else {
        angles[idx] = -digits[idx] * 36;
      }
      var drum = wheelEls[idx];
      if (drum) {
        drum.style.transform = "rotateX(" + angles[idx] + "deg)";
      }
      msg.textContent = "";
    }

    for (var i = 0; i < 4; i++) {
      (function (wIdx) {
        var col = document.createElement("div");
        col.className = "wheel3d-col";

        var up = document.createElement("button");
        up.type = "button";
        up.id = "wheel-" + wIdx + "-up";
        up.className = "wheel3d-btn";
        up.setAttribute("aria-label", "Wheel " + (wIdx + 1) + " up");
        up.innerHTML = "&#9650;";

        var win = document.createElement("button");
        win.type = "button";
        win.id = "wheel-" + wIdx + "-drum";
        win.className = "wheel3d-window";
        win.setAttribute("aria-label", "Spin wheel " + (wIdx + 1));

        var drum = document.createElement("div");
        drum.className = "wheel3d-drum";
        for (var d = 0; d < 10; d++) {
          var facet = document.createElement("span");
          facet.className = "wheel3d-facet";
          facet.style.transform = "rotateX(" + (d * 36) + "deg) translateZ(34px)";
          facet.textContent = String(d);
          drum.appendChild(facet);
        }
        win.appendChild(drum);
        wheelEls.push(drum);

        var dn = document.createElement("button");
        dn.type = "button";
        dn.id = "wheel-" + wIdx + "-down";
        dn.className = "wheel3d-btn";
        dn.setAttribute("aria-label", "Wheel " + (wIdx + 1) + " down");
        dn.innerHTML = "&#9660;";

        up.addEventListener("click", function () {
          if (opts.audio) opts.audio.playClick();
          setWheel(wIdx, digits[wIdx] + 1, -36);
        });
        win.addEventListener("click", function () {
          if (opts.audio) opts.audio.playClick();
          setWheel(wIdx, digits[wIdx] + 1, -36);
        });
        dn.addEventListener("click", function () {
          if (opts.audio) opts.audio.playClick();
          setWheel(wIdx, digits[wIdx] - 1, 36);
        });

        col.appendChild(up);
        col.appendChild(win);
        col.appendChild(dn);
        wheelsRow.appendChild(col);
      })(i);
    }

    // Expose programmatic helper on container for quick code entry or accessibility
    wrap.setCode = function (codeStr) {
      for (var c = 0; c < 4; c++) {
        setWheel(c, parseInt(codeStr.charAt(c), 10) || 0);
      }
    };

    wrap.querySelector("#key-OK").addEventListener("click", function () {
      var code = digits.join("");
      if (code === "0317") {
        if (opts.audio) opts.audio.playUnlock();
        box.classList.add("unlocked");
        msg.textContent = "CLACK! Both brass clasps release — lid opening!";
        setTimeout(function () {
          if (opts.onUnlock) opts.onUnlock();
        }, 620);
      } else if (code === "1703") {
        if (opts.audio) opts.audio.playError();
        msg.textContent = "Almost! Try Month first, then Day (MM DD).";
      } else {
        if (opts.audio) opts.audio.playError();
        msg.textContent = "Locked tight (" + code + "). Check the Harrow Bridge date on the photo & newspaper.";
      }
    });
  }

  // 5. 3D Torn Note Reconstruction Mini-Game (ev_4 + ev_5)
  function build3DTornNoteWidget(container, opts) {
    var wrap = document.createElement("div");
    wrap.className = "prop3d-stage";
    var already = !!opts.alreadyJoined;
    wrap.innerHTML =
      '<p class="prop3d-hint">' + (already ? "Both torn halves matched together" : "Tap the charred right half to slide and align the torn fibers in 3D") + '</p>' +
      '<div class="note3d-desk ' + (already ? "joined" : "") + '" id="note3d-desk">' +
        '<div class="note3d-half left">' +
          '<span class="note3d-tag">Cabin Desk</span>' +
          '<p>"Thomas, if the girl is really here...</p>' +
        '</div>' +
        '<button type="button" class="note3d-half right" id="btn-join-note" aria-label="Align second half of torn note">' +
          '<span class="note3d-tag">Kitchen Stove</span>' +
          '<p>...make them look at her. Get me the case."</p>' +
        '</button>' +
      '</div>' +
      '<button type="button" id="btn-note3d-action" class="btn ' + (already ? "btn-ghost" : "btn-gold") + ' btn-block">' +
      (already ? "Close Inspection" : "Align & Join Torn Halves") +
      '</button>';

    container.appendChild(wrap);
    var desk = wrap.querySelector("#note3d-desk");
    var joinBtn = wrap.querySelector("#btn-join-note");
    var actBtn = wrap.querySelector("#btn-note3d-action");
    var done = already;

    function joinNow() {
      if (done) {
        if (opts.onDone) opts.onDone();
        return;
      }
      done = true;
      if (opts.audio) {
        opts.audio.playPaper();
        opts.audio.playClue();
      }
      desk.classList.add("joined");
      actBtn.textContent = "Deduction Unlocked — Continue";
      if (opts.onJoin) opts.onJoin();
    }

    joinBtn.addEventListener("click", joinNow);
    actBtn.addEventListener("click", function () {
      if (!done) {
        joinNow();
      } else if (opts.onDone) {
        opts.onDone();
      }
    });
  }

  function init() {
    initParticles();
    bindStageControls();
    if (!rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  window.Stage3D = {
    init: init,
    setMode: setMode,
    setSway: setSway,
    resetCamera: resetCamera,
    nudgePan: nudgePan,
    focusAt: focusAt,
    dollyTransition: dollyTransition,
    triggerSparks: triggerSparks,
    shakeCamera: shakeCamera,
    wasDragGesture: function () { return cam.dragMoved; },
    build3DEnvelopeWidget: build3DEnvelopeWidget,
    build3DClueViewer: build3DClueViewer,
    build3DBookshelfWidget: build3DBookshelfWidget,
    build3DSuitcaseWidget: build3DSuitcaseWidget,
    build3DTornNoteWidget: build3DTornNoteWidget
  };
})();
