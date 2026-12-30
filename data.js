/* Midnight Train, Season 1: The Secret Journey — Complete Story Data & Inline SVG Art */
(function () {
  "use strict";

  var SVG_DEFS =
    '<defs>' +
    '<linearGradient id="gWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3a2417"/><stop offset="100%" stop-color="#1a0f09"/></linearGradient>' +
    '<linearGradient id="gWoodH" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#1b1009"/><stop offset="50%" stop-color="#402719"/><stop offset="100%" stop-color="#1b1009"/></linearGradient>' +
    '<linearGradient id="gVelvet" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#841c2d"/><stop offset="100%" stop-color="#3c0b13"/></linearGradient>' +
    '<linearGradient id="gNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0a121b"/><stop offset="100%" stop-color="#1d2c3c"/></linearGradient>' +
    '<linearGradient id="gDawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3c4652"/><stop offset="65%" stop-color="#8d969d"/><stop offset="100%" stop-color="#4b5054"/></linearGradient>' +
    '<radialGradient id="gLamp" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffeab0" stop-opacity="0.95"/><stop offset="45%" stop-color="#d8a23d" stop-opacity="0.42"/><stop offset="100%" stop-color="#d8a23d" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="gGlowR" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ff8c3a" stop-opacity="0.9"/><stop offset="55%" stop-color="#a83118" stop-opacity="0.4"/><stop offset="100%" stop-color="#a83118" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f6da8e"/><stop offset="55%" stop-color="#c99635"/><stop offset="100%" stop-color="#7c5819"/></linearGradient>' +
    '<linearGradient id="gMetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#626a73"/><stop offset="100%" stop-color="#2c3238"/></linearGradient>' +
    '</defs>';

  function wrapScene(inner) {
    return '<svg viewBox="0 0 420 260" xmlns="http://www.w3.org/2000/svg">' + SVG_DEFS + inner + '</svg>';
  }

  var SVGS = {
    title:
      '<svg viewBox="0 0 420 420" xmlns="http://www.w3.org/2000/svg">' + SVG_DEFS +
      '<rect width="420" height="420" fill="url(#gNight)"/>' +
      // Moon halo
      '<circle cx="315" cy="86" r="56" fill="#d9e4f0" opacity="0.08"/>' +
      '<circle cx="315" cy="86" r="24" fill="#e6edf4" opacity="0.22"/>' +
      // Distant hills & Harrow bridge silhouette
      '<path d="M0 245 Q90 210 185 236 T420 220 L420 420 L0 420 Z" fill="#0d141c"/>' +
      '<rect x="0" y="218" width="420" height="10" fill="#181f27"/>' +
      '<path d="M40 228 Q75 188 110 228 M130 228 Q165 188 200 228 M220 228 Q255 188 290 228 M310 228 Q345 188 380 228" fill="none" stroke="#202a35" stroke-width="6"/>' +
      // Rails receding in perspective
      '<polygon points="155,228 265,228 420,420 0,420" fill="#121820"/>' +
      '<line x1="175" y1="228" x2="72" y2="420" stroke="#535d68" stroke-width="4"/>' +
      '<line x1="245" y1="228" x2="348" y2="420" stroke="#535d68" stroke-width="4"/>' +
      // Steam cloud
      '<ellipse cx="215" cy="118" rx="95" ry="26" fill="#2b3744" opacity="0.55"/>' +
      '<ellipse cx="165" cy="136" rx="68" ry="22" fill="#3a4756" opacity="0.45"/>' +
      '<ellipse cx="255" cy="100" rx="52" ry="18" fill="#465564" opacity="0.35"/>' +
      // Locomotive body
      '<rect x="132" y="160" width="156" height="110" rx="14" fill="#14100d" stroke="#3c2a1d" stroke-width="3"/>' +
      '<ellipse cx="210" cy="212" rx="60" ry="52" fill="#1d1814" stroke="#4f3825" stroke-width="3"/>' +
      '<rect x="192" y="122" width="36" height="44" rx="4" fill="#171310"/>' +
      '<rect x="186" y="116" width="48" height="10" rx="3" fill="#2b2017"/>' +
      // Cowcatcher
      '<polygon points="145,270 275,270 295,305 125,305" fill="#100d0b" stroke="#57402a" stroke-width="2"/>' +
      '<line x1="168" y1="270" x2="152" y2="305" stroke="#57402a" stroke-width="2"/>' +
      '<line x1="210" y1="270" x2="210" y2="305" stroke="#57402a" stroke-width="2"/>' +
      '<line x1="252" y1="270" x2="268" y2="305" stroke="#57402a" stroke-width="2"/>' +
      // Brass side lamps
      '<circle cx="152" cy="252" r="22" fill="url(#gLamp)" opacity="0.5"/>' +
      '<circle cx="268" cy="252" r="22" fill="url(#gLamp)" opacity="0.5"/>' +
      '<circle cx="152" cy="252" r="6" fill="#f6da8e"/>' +
      '<circle cx="268" cy="252" r="6" fill="#f6da8e"/>' +
      // Center headlight beam
      '<polygon points="210,192 26,420 394,420" fill="url(#gLamp)" opacity="0.34"/>' +
      '<circle cx="210" cy="192" r="46" fill="url(#gLamp)"/>' +
      '<circle cx="210" cy="192" r="14" fill="#fff6d4" stroke="url(#gGold)" stroke-width="3"/>' +
      '</svg>',

    station: wrapScene(
      '<rect width="420" height="260" fill="url(#gNight)"/>' +
      // Station canopy
      '<polygon points="0,0 420,0 380,68 0,58" fill="#18120e"/>' +
      '<line x1="0" y1="58" x2="380" y2="68" stroke="#6c5024" stroke-width="3"/>' +
      // Train cars on right
      '<rect x="200" y="96" width="220" height="106" rx="6" fill="#231215" stroke="#6b4b22" stroke-width="2"/>' +
      '<rect x="200" y="88" width="220" height="12" rx="4" fill="#130e0b"/>' +
      '<rect x="218" y="114" width="46" height="36" rx="4" fill="#e6b75e" opacity="0.82"/>' +
      '<rect x="280" y="114" width="46" height="36" rx="4" fill="#d9a145" opacity="0.72"/>' +
      '<rect x="342" y="114" width="46" height="36" rx="4" fill="#b47e32" opacity="0.55"/>' +
      '<rect x="200" y="160" width="220" height="6" fill="url(#gGold)"/>' +
      // Wet platform floor
      '<polygon points="0,200 420,200 420,260 0,260" fill="#1b1c20"/>' +
      '<ellipse cx="110" cy="222" rx="70" ry="18" fill="#d0a03e" opacity="0.14"/>' +
      // Station gas lamp post
      '<rect x="96" y="60" width="7" height="156" fill="#1c1916"/>' +
      '<circle cx="99.5" cy="64" r="68" fill="url(#gLamp)" opacity="0.85"/>' +
      '<path d="M88 76 L91 54 L108 54 L111 76 Z" fill="#fff0be" stroke="#5b411c" stroke-width="2"/>' +
      // Station clock sign
      '<circle cx="170" cy="78" r="22" fill="#efe3c9" stroke="#785620" stroke-width="4"/>' +
      '<line x1="170" y1="78" x2="170" y2="63" stroke="#221810" stroke-width="2.5" stroke-linecap="round"/>' +
      '<line x1="170" y1="78" x2="161" y2="82" stroke="#221810" stroke-width="2.5" stroke-linecap="round"/>' +
      // Bench & black envelope
      '<rect x="32" y="182" width="110" height="14" rx="2" fill="#3a2315"/>' +
      '<rect x="42" y="196" width="8" height="22" fill="#1e130c"/>' +
      '<rect x="122" y="196" width="8" height="22" fill="#1e130c"/>' +
      '<g transform="rotate(-8 86 183)">' +
      '<rect x="66" y="173" width="42" height="26" rx="2" fill="#161414" stroke="#b58d3c" stroke-width="1.5"/>' +
      '<path d="M66 173 L87 187 L108 173" fill="none" stroke="#b58d3c" stroke-width="1.2"/>' +
      '<circle cx="87" cy="186" r="4" fill="#8f1e2c"/>' +
      '</g>' +
      // Platform 4 sign
      '<rect x="12" y="102" width="66" height="24" rx="2" fill="#1a120d" stroke="#a67c2c" stroke-width="1.5"/>' +
      '<text x="45" y="118" font-family="Georgia,serif" font-size="10" fill="#f2cf7e" text-anchor="middle">PLATFORM 4</text>'
    ),

    victor_cabin: wrapScene(
      '<rect width="420" height="260" fill="url(#gWood)"/>' +
      // Wood panels
      '<rect x="8" y="8" width="90" height="200" fill="none" stroke="#5b3923" stroke-width="2"/>' +
      '<rect x="322" y="8" width="90" height="200" fill="none" stroke="#5b3923" stroke-width="2"/>' +
      // Open cabin door left
      '<rect x="18" y="34" width="68" height="176" fill="#090b0f" stroke="#7c5624" stroke-width="3"/>' +
      '<polygon points="86,34 114,48 114,224 86,210" fill="#2c1910" stroke="#7c5624" stroke-width="2"/>' +
      '<circle cx="96" cy="128" r="4" fill="#e8c36c"/>' +
      // Rain window center
      '<rect x="148" y="30" width="124" height="84" rx="6" fill="url(#gNight)" stroke="url(#gGold)" stroke-width="4"/>' +
      '<path d="M138 26 L160 26 L154 122 L134 122 Z" fill="url(#gVelvet)"/>' +
      '<path d="M282 26 L260 26 L266 122 L286 122 Z" fill="url(#gVelvet)"/>' +
      // Brass sconce lamp
      '<circle cx="305" cy="70" r="68" fill="url(#gLamp)" opacity="0.72"/>' +
      '<path d="M297 72 L301 58 L309 58 L313 72 Z" fill="#fff2c4" stroke="#8e6522" stroke-width="1.5"/>' +
      // Carpet floor
      '<polygon points="0,206 420,206 420,260 0,260" fill="#3a0d15"/>' +
      '<line x1="0" y1="206" x2="420" y2="206" stroke="#b38732" stroke-width="2"/>' +
      // Rumpled bunk bed right
      '<rect x="268" y="136" width="142" height="72" rx="4" fill="#5e1522" stroke="#8f6626" stroke-width="2"/>' +
      '<rect x="274" y="132" width="126" height="24" rx="5" fill="#e8dbc2"/>' +
      '<path d="M276 154 Q312 142 350 156 T404 152 L404 198 L276 198 Z" fill="#6f1927"/>' +
      // Small mahogany desk
      '<rect x="132" y="138" width="112" height="12" rx="2" fill="#5a3620" stroke="#9b702a" stroke-width="1.5"/>' +
      '<rect x="142" y="150" width="8" height="58" fill="#2d1a10"/>' +
      '<rect x="226" y="150" width="8" height="58" fill="#2d1a10"/>' +
      // Smashed watch glint
      '<circle cx="152" cy="218" r="10" fill="#e3bc66" stroke="#7d591b" stroke-width="2"/>' +
      '<line x1="152" y1="218" x2="152" y2="211" stroke="#221710" stroke-width="1.5"/>' +
      '<line x1="152" y1="218" x2="146" y2="220" stroke="#221710" stroke-width="1.5"/>' +
      // Subtle blood drops
      '<ellipse cx="226" cy="226" rx="6" ry="3.2" fill="#7c121e"/>' +
      '<ellipse cx="242" cy="233" rx="4" ry="2.2" fill="#7c121e"/>' +
      '<ellipse cx="215" cy="235" rx="3" ry="1.8" fill="#620e17"/>' +
      // Half note & old photo on desk
      '<rect x="146" y="128" width="28" height="13" fill="#efe2c5" transform="rotate(-6 160 134)"/>' +
      '<rect x="192" y="126" width="32" height="18" fill="#d9c6a3" stroke="#6c4d2c" stroke-width="1.5" transform="rotate(8 208 135)"/>'
    ),

    other_cabins: wrapScene(
      '<rect width="420" height="260" fill="url(#gWood)"/>' +
      // Corridor ceiling & runner carpet
      '<polygon points="0,0 420,0 320,44 100,44" fill="#170f0a"/>' +
      '<polygon points="0,260 420,260 320,192 100,192" fill="#2c1910"/>' +
      '<polygon points="104,260 316,260 278,192 142,192" fill="url(#gVelvet)"/>' +
      // Left cabin 2 (Lena)
      '<rect x="24" y="42" width="144" height="162" rx="4" fill="#2c1b12" stroke="#99702b" stroke-width="2.5"/>' +
      '<rect x="38" y="54" width="116" height="62" rx="3" fill="url(#gNight)" stroke="#7c5624" stroke-width="2"/>' +
      '<rect x="64" y="28" width="64" height="16" rx="2" fill="#19100a" stroke="#c99a3a" stroke-width="1.2"/>' +
      '<text x="96" y="40" font-family="Georgia,serif" font-size="10" fill="#f2cf7e" text-anchor="middle">CABIN 2</text>' +
      // Music case & sheet music
      '<rect x="44" y="146" width="66" height="40" rx="5" fill="#462214" stroke="#b38732" stroke-width="1.8"/>' +
      '<rect x="112" y="138" width="38" height="24" rx="2" fill="#f0e2c6" transform="rotate(-7 131 150)"/>' +
      '<line x1="116" y1="145" x2="144" y2="142" stroke="#3c2a1d" stroke-width="1"/>' +
      '<line x1="116" y1="150" x2="144" y2="147" stroke="#3c2a1d" stroke-width="1"/>' +
      // Right cabin 3 (Mira)
      '<rect x="252" y="42" width="144" height="162" rx="4" fill="#2c1b12" stroke="#99702b" stroke-width="2.5"/>' +
      '<rect x="266" y="54" width="116" height="62" rx="3" fill="url(#gNight)" stroke="#7c5624" stroke-width="2"/>' +
      '<rect x="292" y="28" width="64" height="16" rx="2" fill="#19100a" stroke="#c99a3a" stroke-width="1.2"/>' +
      '<text x="324" y="40" font-family="Georgia,serif" font-size="10" fill="#f2cf7e" text-anchor="middle">CABIN 3</text>' +
      // Medical desk & pills
      '<rect x="268" y="148" width="112" height="12" fill="#4a2c1a" stroke="#8f6626" stroke-width="1.4"/>' +
      '<rect x="280" y="136" width="34" height="16" fill="#efe2c6" transform="rotate(6 297 144)"/>' +
      '<rect x="334" y="128" width="22" height="24" rx="3" fill="#c98541" opacity="0.9"/>' +
      '<rect x="334" y="124" width="22" height="6" rx="2" fill="#ebe1cb"/>' +
      // Center warm corridor lamp
      '<circle cx="210" cy="70" r="90" fill="url(#gLamp)" opacity="0.65"/>' +
      '<rect x="196" y="16" width="28" height="18" rx="6" fill="#fff0bd" stroke="#8a6421" stroke-width="2"/>' +
      // Center divider doorway
      '<rect x="180" y="72" width="60" height="120" fill="#140c08" stroke="#6c4d24" stroke-width="2"/>'
    ),

    dining_room: wrapScene(
      '<rect width="420" height="260" fill="url(#gWood)"/>' +
      // Arched panoramic windows
      '<rect x="24" y="22" width="110" height="92" rx="18" fill="url(#gNight)" stroke="url(#gGold)" stroke-width="3.5"/>' +
      '<rect x="155" y="22" width="110" height="92" rx="18" fill="url(#gNight)" stroke="url(#gGold)" stroke-width="3.5"/>' +
      '<rect x="286" y="22" width="110" height="92" rx="18" fill="url(#gNight)" stroke="url(#gGold)" stroke-width="3.5"/>' +
      // Crimson velvet booths
      '<rect x="16" y="122" width="116" height="94" rx="10" fill="url(#gVelvet)" stroke="#9e7329" stroke-width="2"/>' +
      '<rect x="288" y="122" width="116" height="94" rx="10" fill="url(#gVelvet)" stroke="#9e7329" stroke-width="2"/>' +
      // Floor
      '<polygon points="0,206 420,206 420,260 0,260" fill="#2b0c12"/>' +
      // Center tablecloth
      '<rect x="116" y="140" width="188" height="72" rx="8" fill="#efe2c6" stroke="#c39a4b" stroke-width="2"/>' +
      '<path d="M116 164 L304 164 L304 218 L116 218 Z" fill="#dcd0b3"/>' +
      // Warm table lamps
      '<circle cx="152" cy="116" r="56" fill="url(#gLamp)" opacity="0.8"/>' +
      '<polygon points="140,126 164,126 158,110 146,110" fill="#ffe7a3" stroke="#996d24" stroke-width="1.5"/>' +
      '<rect x="150" y="126" width="4" height="18" fill="#8b6220"/>' +
      '<circle cx="268" cy="116" r="56" fill="url(#gLamp)" opacity="0.8"/>' +
      '<polygon points="256,126 280,126 274,110 262,110" fill="#ffe7a3" stroke="#996d24" stroke-width="1.5"/>' +
      '<rect x="266" y="126" width="4" height="18" fill="#8b6220"/>' +
      // Dinner plates & candle
      '<ellipse cx="182" cy="154" rx="16" ry="6" fill="#fffaf0" stroke="#bba889" stroke-width="1.5"/>' +
      '<ellipse cx="238" cy="154" rx="16" ry="6" fill="#fffaf0" stroke="#bba889" stroke-width="1.5"/>' +
      // Silhouettes for Dr. Sen & Thomas
      '<circle cx="76" cy="118" r="18" fill="#1e1513" stroke="#9b702a" stroke-width="1.5"/>' +
      '<path d="M44 176 Q76 138 108 176 Z" fill="#2a1d20"/>' +
      '<circle cx="344" cy="112" r="18" fill="#14181e" stroke="#9b702a" stroke-width="1.5"/>' +
      '<path d="M312 176 Q344 132 376 176 Z" fill="#1c2430"/>' +
      // Framed schedule plaque
      '<rect x="184" y="166" width="52" height="30" rx="2" fill="#23160f" stroke="url(#gGold)" stroke-width="1.8"/>' +
      '<line x1="192" y1="176" x2="228" y2="176" stroke="#e4c274" stroke-width="1.5"/>' +
      '<line x1="192" y1="184" x2="220" y2="184" stroke="#e4c274" stroke-width="1.5"/>'
    ),

    library: wrapScene(
      '<rect width="420" height="260" fill="url(#gWood)"/>' +
      // Tall walnut bookcase
      '<rect x="44" y="16" width="224" height="196" rx="4" fill="#20130c" stroke="#9a6f2a" stroke-width="3"/>' +
      '<line x1="44" y1="68" x2="268" y2="68" stroke="#6d4822" stroke-width="6"/>' +
      '<line x1="44" y1="126" x2="268" y2="126" stroke="#6d4822" stroke-width="6"/>' +
      '<line x1="44" y1="182" x2="268" y2="182" stroke="#6d4822" stroke-width="6"/>' +
      // Top shelf mixed books
      '<rect x="58" y="30" width="16" height="36" fill="#2e3f35"/>' +
      '<rect x="76" y="34" width="14" height="32" fill="#463322"/>' +
      '<rect x="93" y="28" width="18" height="38" fill="#2a3548"/>' +
      '<rect x="115" y="33" width="16" height="33" fill="#5e4621"/>' +
      '<rect x="136" y="29" width="20" height="37" fill="#3a281e"/>' +
      '<rect x="162" y="34" width="16" height="32" fill="#2e3f35"/>' +
      '<rect x="184" y="30" width="18" height="36" fill="#4b2920"/>' +
      '<rect x="208" y="34" width="16" height="32" fill="#2a3548"/>' +
      '<rect x="228" y="28" width="22" height="38" fill="#5a4122"/>' +
      // Middle shelf — 5 standout RED leather books!
      '<rect x="64" y="79" width="26" height="45" rx="2" fill="#821928" stroke="#f2cf7e" stroke-width="1.3"/>' +
      '<rect x="96" y="79" width="26" height="45" rx="2" fill="#8d1b2b" stroke="#f2cf7e" stroke-width="1.3"/>' +
      '<rect x="128" y="76" width="28" height="48" rx="2" fill="#a21f31" stroke="#ffe5a0" stroke-width="2"/>' +
      '<rect x="162" y="79" width="26" height="45" rx="2" fill="#8d1b2b" stroke="#f2cf7e" stroke-width="1.3"/>' +
      '<rect x="194" y="79" width="26" height="45" rx="2" fill="#821928" stroke="#f2cf7e" stroke-width="1.3"/>' +
      '<rect x="228" y="84" width="24" height="40" fill="#2e3b4a"/>' +
      // Lower shelf books
      '<rect x="58" y="138" width="22" height="42" fill="#493321"/>' +
      '<rect x="84" y="142" width="18" height="38" fill="#25343f"/>' +
      '<rect x="108" y="136" width="24" height="44" fill="#513c1f"/>' +
      '<rect x="138" y="140" width="20" height="40" fill="#2d3b2f"/>' +
      '<rect x="164" y="138" width="24" height="42" fill="#4d2e20"/>' +
      '<rect x="194" y="142" width="20" height="38" fill="#25343f"/>' +
      '<rect x="220" y="138" width="28" height="42" fill="#3a281d"/>' +
      // Reading lamp & table right
      '<rect x="288" y="148" width="114" height="12" rx="2" fill="#5a3620" stroke="#9b702a" stroke-width="1.5"/>' +
      '<rect x="296" y="160" width="8" height="52" fill="#2d1a10"/>' +
      '<rect x="386" y="160" width="8" height="52" fill="#2d1a10"/>' +
      '<circle cx="348" cy="108" r="76" fill="url(#gLamp)" opacity="0.72"/>' +
      '<polygon points="328,118 368,118 358,96 338,96" fill="#396b45" stroke="#d0a03e" stroke-width="2"/>' +
      '<rect x="346" y="118" width="4" height="30" fill="#c99a3a"/>' +
      // Open leather ledger
      '<rect x="302" y="138" width="46" height="12" rx="1" fill="#efe2c6" stroke="#6c4d2c" stroke-width="1.2"/>' +
      // Floor
      '<polygon points="0,212 420,212 420,260 0,260" fill="#23120b"/>'
    ),

    observation_lounge: wrapScene(
      '<rect width="420" height="260" fill="url(#gWood)"/>' +
      // Huge curved glass rear observation window
      '<path d="M22 142 L22 68 Q210 2 398 68 L398 142 Z" fill="url(#gNight)" stroke="url(#gGold)" stroke-width="4"/>' +
      '<line x1="115" y1="38" x2="115" y2="142" stroke="#7c5624" stroke-width="3"/>' +
      '<line x1="210" y1="22" x2="210" y2="142" stroke="#7c5624" stroke-width="3"/>' +
      '<line x1="305" y1="38" x2="305" y2="142" stroke="#7c5624" stroke-width="3"/>' +
      // Distant dark pines outside
      '<path d="M40 140 L55 104 L70 140 L90 112 L110 140 L150 118 L180 140 L250 114 L290 140 L340 100 L380 140 Z" fill="#0d1722"/>' +
      // Floor
      '<polygon points="0,192 420,192 420,260 0,260" fill="#320c14"/>' +
      // Upright piano right
      '<rect x="278" y="102" width="120" height="96" rx="4" fill="#1a110d" stroke="#8a6220" stroke-width="2"/>' +
      '<rect x="284" y="150" width="108" height="16" fill="#f3ebd8"/>' +
      '<path d="M294 150v10M306 150v10M326 150v10M338 150v10M350 150v10M370 150v10M382 150v10" stroke="#18120e" stroke-width="4"/>' +
      // Framed train blueprint left wall
      '<rect x="24" y="152" width="90" height="44" rx="2" fill="#16344a" stroke="url(#gGold)" stroke-width="2"/>' +
      '<line x1="32" y1="168" x2="106" y2="168" stroke="#9fd0ee" stroke-width="1.3"/>' +
      '<line x1="32" y1="178" x2="88" y2="178" stroke="#9fd0ee" stroke-width="1.3"/>' +
      '<rect x="46" y="160" width="20" height="16" fill="none" stroke="#f2cf7e" stroke-width="1.3"/>' +
      // Velvet armchairs & Arthur / Lena silhouettes
      '<rect x="138" y="148" width="58" height="54" rx="8" fill="url(#gVelvet)" stroke="#8c6323" stroke-width="1.5"/>' +
      '<circle cx="168" cy="128" r="16" fill="#1c1918" stroke="#c99a3a" stroke-width="1.5"/>' +
      '<circle cx="338" cy="124" r="15" fill="#1e1518" stroke="#f5b996" stroke-width="1.5"/>' +
      '<circle cx="210" cy="64" r="68" fill="url(#gLamp)" opacity="0.45"/>'
    ),

    kitchen: wrapScene(
      '<rect width="420" height="260" fill="#231c18"/>' +
      // Warm subway tiles backdrop
      '<rect x="0" y="0" width="420" height="148" fill="#2d2621"/>' +
      '<path d="M0 30H420M0 60H420M0 90H420M0 120H420" stroke="#1e1916" stroke-width="2"/>' +
      // Hanging copper pans
      '<rect x="40" y="26" width="160" height="5" fill="#9a7230"/>' +
      '<circle cx="68" cy="62" r="16" fill="#9e5e32" stroke="#d99a62" stroke-width="2"/>' +
      '<rect x="66" y="28" width="4" height="20" fill="#8b6232"/>' +
      '<circle cx="114" cy="66" r="20" fill="#8f532c" stroke="#d99a62" stroke-width="2"/>' +
      '<rect x="112" y="28" width="4" height="20" fill="#8b6232"/>' +
      '<circle cx="166" cy="58" r="13" fill="#b06d3c" stroke="#e4b07e" stroke-width="2"/>' +
      '<rect x="164" y="28" width="4" height="18" fill="#8b6232"/>' +
      // Knife rack right
      '<rect x="266" y="38" width="120" height="10" rx="2" fill="#4f3321"/>' +
      '<path d="M282 48 L286 92 L292 48 Z M312 48 L316 88 L322 48 Z M342 48 L345 96 L352 48 Z" fill="#a8b4be"/>' +
      // Cast-iron coal stove left
      '<rect x="24" y="118" width="152" height="106" rx="4" fill="#18191b" stroke="#4d5258" stroke-width="2.5"/>' +
      '<circle cx="98" cy="184" r="60" fill="url(#gGlowR)" opacity="0.8"/>' +
      '<rect x="52" y="156" width="92" height="44" rx="3" fill="#2a1109" stroke="#5b5f66" stroke-width="2"/>' +
      '<path d="M62 192 Q80 162 98 188 Q116 160 134 192 Z" fill="#ff7b29"/>' +
      // Half note edge sticking out near grate
      '<polygon points="122,146 148,140 152,154 126,158" fill="#f0dfb8" stroke="#6d4c23" stroke-width="1"/>' +
      // Steel prep counter & cook's list right
      '<rect x="206" y="138" width="204" height="16" fill="#707880"/>' +
      '<rect x="212" y="154" width="194" height="70" fill="#3a281d"/>' +
      '<rect x="246" y="128" width="48" height="28" fill="#efe2c6" stroke="#6c4d2c" stroke-width="1.5" transform="rotate(-6 270 142)"/>' +
      // Service door far right
      '<rect x="366" y="18" width="46" height="118" fill="#312015" stroke="#8a6526" stroke-width="2"/>' +
      '<circle cx="376" cy="82" r="3.5" fill="#e8c36c"/>' +
      // Floor
      '<polygon points="0,224 420,224 420,260 0,260" fill="#181513"/>'
    ),

    staff_room: wrapScene(
      '<rect width="420" height="260" fill="#1e1c1a"/>' +
      // Wooden wainscoting
      '<rect x="0" y="140" width="420" height="86" fill="#2c1d13"/>' +
      '<rect x="0" y="224" width="420" height="36" fill="#151210"/>' +
      // Electrical Fuse Box left
      '<rect x="30" y="42" width="96" height="122" rx="4" fill="url(#gMetal)" stroke="#171b20" stroke-width="3"/>' +
      '<rect x="44" y="60" width="68" height="86" fill="#15191d"/>' +
      '<path d="M84 72 L68 104 L82 104 L74 134 L98 96 L82 96 Z" fill="#f2cf7e"/>' +
      // White conductor glove dangling from hinge
      '<path d="M116 126 Q134 128 136 144 L132 162 L120 162 L116 142 Z" fill="#efe9da" stroke="#7d7362" stroke-width="1.2"/>' +
      // First-Aid Cabinet center
      '<rect x="166" y="54" width="88" height="72" rx="5" fill="#e8e2d5" stroke="#7a746a" stroke-width="2"/>' +
      '<rect x="202" y="68" width="16" height="44" fill="#9e1e2b"/>' +
      '<rect x="188" y="82" width="44" height="16" fill="#9e1e2b"/>' +
      // Brass key pegboard & log desk right
      '<rect x="292" y="46" width="104" height="76" rx="3" fill="#3a2518" stroke="#9b702a" stroke-width="2"/>' +
      '<circle cx="316" cy="70" r="5" fill="#f2cf7e"/><rect x="314" y="75" width="4" height="16" fill="#c99635"/>' +
      '<circle cx="344" cy="70" r="5" fill="#c99a3a"/><rect x="342" y="75" width="4" height="16" fill="#8f6626"/>' +
      // Empty hook labeled T
      '<text x="372" y="66" font-family="Georgia,serif" font-size="11" fill="#f2cf7e" text-anchor="middle">T</text>' +
      '<circle cx="372" cy="74" r="3" fill="#c99a3a"/>' +
      // Desk with key logbook
      '<rect x="282" y="148" width="124" height="12" fill="#4f3220" stroke="#8a6220" stroke-width="1.5"/>' +
      '<rect x="304" y="138" width="76" height="16" fill="#efe2c6" stroke="#6c4d2c" stroke-width="1.5"/>' +
      '<circle cx="210" cy="34" r="76" fill="url(#gLamp)" opacity="0.5"/>'
    ),

    luggage_car: wrapScene(
      '<rect width="420" height="260" fill="#18120e"/>' +
      // Ribbed wooden cargo walls
      '<path d="M50 0V220M110 0V220M170 0V220M250 0V220M310 0V220M370 0V220" stroke="#281c14" stroke-width="6"/>' +
      // Bare swinging bulb glow
      '<line x1="210" y1="0" x2="210" y2="42" stroke="#111" stroke-width="3"/>' +
      '<circle cx="210" cy="48" r="88" fill="url(#gLamp)" opacity="0.62"/>' +
      '<circle cx="210" cy="48" r="7" fill="#fff2be"/>' +
      // Steamer trunks left
      '<rect x="24" y="128" width="110" height="92" rx="4" fill="#4d311b" stroke="#b38732" stroke-width="2.5"/>' +
      '<line x1="24" y1="158" x2="134" y2="158" stroke="#b38732" stroke-width="3"/>' +
      '<rect x="44" y="88" width="72" height="40" rx="3" fill="#2c3e4d" stroke="#8d7240" stroke-width="2"/>' +
      // Heavy curtain alcove center-right
      '<rect x="166" y="76" width="128" height="144" fill="#0d0a09" stroke="#5b3e22" stroke-width="2"/>' +
      '<path d="M166 76 L210 76 L194 220 L166 220 Z" fill="url(#gVelvet)" opacity="0.9"/>' +
      // Hiding coat & food tray glint
      '<path d="M220 112 Q242 96 266 112 L274 206 L212 206 Z" fill="#1d2228"/>' +
      '<ellipse cx="242" cy="196" rx="22" ry="6" fill="#c7cbd0"/>' +
      // Rear locked iron door
      '<rect x="334" y="54" width="68" height="166" rx="3" fill="#25282c" stroke="#626970" stroke-width="3"/>' +
      '<circle cx="348" cy="140" r="5" fill="#d0a03e"/>' +
      // Floor
      '<polygon points="0,220 420,220 420,260 0,260" fill="#1c140e"/>'
    ),

    secret_room: wrapScene(
      '<rect width="420" height="260" fill="#160f0b"/>' +
      // Corkboard wall with red string & clippings
      '<rect x="18" y="22" width="228" height="122" rx="4" fill="#462b1b" stroke="#996f2a" stroke-width="2.5"/>' +
      // Newspaper clippings
      '<rect x="34" y="36" width="54" height="44" fill="#dfd2b6" transform="rotate(-4 61 58)"/>' +
      '<rect x="108" y="32" width="60" height="52" fill="#d5c6a7" transform="rotate(3 138 58)"/>' +
      '<rect x="182" y="42" width="48" height="42" fill="#e6dac0" transform="rotate(-2 206 63)"/>' +
      // Passenger photos row
      '<rect x="44" y="92" width="32" height="36" fill="#20262e" stroke="#e4d6bb" stroke-width="2"/>' +
      '<rect x="92" y="94" width="32" height="36" fill="#20262e" stroke="#e4d6bb" stroke-width="2"/>' +
      '<rect x="142" y="92" width="32" height="36" fill="#20262e" stroke="#e4d6bb" stroke-width="2"/>' +
      '<rect x="190" y="94" width="32" height="36" fill="#20262e" stroke="#e4d6bb" stroke-width="2"/>' +
      // Red yarn connections
      '<path d="M60 58 L138 56 L206 62 M60 58 L108 110 L158 108 L206 62" fill="none" stroke="#b92a38" stroke-width="2"/>' +
      '<circle cx="60" cy="58" r="3.5" fill="#f2cf7e"/>' +
      '<circle cx="138" cy="56" r="3.5" fill="#f2cf7e"/>' +
      '<circle cx="206" cy="62" r="3.5" fill="#f2cf7e"/>' +
      // Desk with docs & detective's brass pen
      '<rect x="266" y="138" width="140" height="14" fill="#4f311f" stroke="#99702a" stroke-width="1.5"/>' +
      '<rect x="282" y="126" width="54" height="16" fill="#efe2c6" transform="rotate(-4 309 134)"/>' +
      '<line x1="348" y1="136" x2="386" y2="128" stroke="#f2cf7e" stroke-width="4" stroke-linecap="round"/>' +
      // Locked iron suitcase front-center
      '<rect x="64" y="162" width="166" height="78" rx="6" fill="#25282e" stroke="url(#gGold)" stroke-width="3"/>' +
      '<path d="M122 162 L122 146 Q147 136 172 146 L172 162" fill="none" stroke="#c99a3a" stroke-width="5"/>' +
      '<rect x="130" y="186" width="34" height="24" rx="3" fill="#0d0e11" stroke="#f2cf7e" stroke-width="1.8"/>' +
      '<text x="147" y="202" font-family="Georgia,serif" font-size="9" fill="#f2cf7e" text-anchor="middle">LOCK</text>' +
      // Warm hanging lamp
      '<circle cx="212" cy="40" r="108" fill="url(#gLamp)" opacity="0.55"/>'
    ),

    abandoned: wrapScene(
      '<rect width="420" height="260" fill="url(#gDawn)"/>' +
      // Dead pines in mist
      '<path d="M0 185 L22 128 L44 185 L68 140 L92 185 M328 185 L350 132 L372 185 L394 124 L420 185" fill="#2d343b" opacity="0.65"/>' +
      // Ruined stone station building
      '<polygon points="88,194 88,108 164,74 336,96 336,194" fill="#3a3d40"/>' +
      '<rect x="128" y="128" width="44" height="66" fill="#181c20"/>' +
      '<rect x="206" y="124" width="38" height="36" fill="#1f2428"/>' +
      '<rect x="274" y="124" width="38" height="36" fill="#1f2428"/>' +
      // Blank cracked station sign
      '<rect x="166" y="96" width="128" height="22" rx="2" fill="#e6e1d5" stroke="#535658" stroke-width="2" transform="rotate(-3 230 107)"/>' +
      '<path d="M214 96 L224 108 L218 118" fill="none" stroke="#5e5a52" stroke-width="1.5"/>' +
      // Single flickering platform lantern
      '<rect x="64" y="106" width="5" height="94" fill="#202326"/>' +
      '<circle cx="66.5" cy="108" r="46" fill="url(#gLamp)" opacity="0.68"/>' +
      '<rect x="60" y="100" width="13" height="16" rx="2" fill="#ffefc2"/>' +
      // Mist platform floor
      '<rect x="0" y="194" width="420" height="66" fill="#2e3236"/>' +
      '<ellipse cx="210" cy="230" rx="190" ry="30" fill="#cdd4da" opacity="0.28"/>'
    ),

    epilogue: wrapScene(
      '<rect width="420" height="260" fill="url(#gWood)"/>' +
      // Foggy morning train window
      '<rect x="76" y="20" width="268" height="128" rx="10" fill="url(#gDawn)" stroke="url(#gGold)" stroke-width="4"/>' +
      '<ellipse cx="170" cy="96" rx="95" ry="42" fill="#e4eaef" opacity="0.45"/>' +
      '<ellipse cx="280" cy="70" rx="80" ry="34" fill="#f0f4f7" opacity="0.38"/>' +
      '<path d="M58 14 L104 14 L92 158 L54 158 Z" fill="url(#gVelvet)"/>' +
      '<path d="M362 14 L316 14 L328 158 L366 158 Z" fill="url(#gVelvet)"/>' +
      // Cabin berth pillow with second black envelope
      '<rect x="44" y="168" width="332" height="84" rx="10" fill="#4f121d" stroke="#8f6626" stroke-width="2"/>' +
      '<rect x="92" y="162" width="236" height="58" rx="12" fill="#efe4cd" stroke="#b9a585" stroke-width="2"/>' +
      '<g transform="rotate(-4 210 192)">' +
      '<rect x="160" y="164" width="100" height="58" rx="3" fill="#141212" stroke="#d0a03e" stroke-width="2"/>' +
      '<path d="M160 164 L210 198 L260 164" fill="none" stroke="#d0a03e" stroke-width="1.6"/>' +
      '<circle cx="210" cy="196" r="10" fill="#8d1c2c" stroke="#f2cf7e" stroke-width="1"/>' +
      '</g>'
    )
  };

  function wrapPortrait(bg, inner) {
    return '<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">' +
      '<rect width="96" height="96" fill="' + bg + '"/>' + inner + '</svg>';
  }

  var PORTRAITS = {
    detective: wrapPortrait("#161d24",
      '<path d="M14 96 Q48 64 82 96 Z" fill="#2c241e"/>' +
      '<path d="M32 74 L48 88 L64 74" fill="#d9c6a3"/>' +
      '<circle cx="48" cy="48" r="18" fill="#d2aa86"/>' +
      '<path d="M22 36 Q48 22 74 36 L78 40 L18 40 Z" fill="#1f1813"/>' +
      '<path d="M32 36 Q48 16 64 36 Z" fill="#2b211a"/>' +
      '<rect x="38" y="45" width="7" height="2.5" rx="1" fill="#1a1410"/>' +
      '<rect x="51" y="45" width="7" height="2.5" rx="1" fill="#1a1410"/>' +
      '<line x1="42" y1="56" x2="54" y2="56" stroke="#6c4532" stroke-width="2" stroke-linecap="round"/>'
    ),
    victor: wrapPortrait("#231512",
      '<path d="M12 96 Q48 62 84 96 Z" fill="#1e1b1e"/>' +
      '<polygon points="48,74 42,96 54,96" fill="#7c1826"/>' +
      '<circle cx="48" cy="46" r="19" fill="#d6ae8c"/>' +
      '<path d="M30 40 Q48 16 66 40 Q58 28 48 30 Q38 28 30 40 Z" fill="#8f949a"/>' +
      '<path d="M38 56 Q48 52 58 56" fill="none" stroke="#5f646a" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="41" cy="44" r="2.2" fill="#1e1510"/>' +
      '<circle cx="55" cy="44" r="2.2" fill="#1e1510"/>' +
      '<rect x="36" y="38" width="10" height="2" fill="#6f747a"/>' +
      '<rect x="50" y="38" width="10" height="2" fill="#6f747a"/>'
    ),
    mira: wrapPortrait("#1c1d24",
      '<path d="M14 96 Q48 64 82 96 Z" fill="#2c3e44"/>' +
      '<path d="M38 72 L48 84 L58 72" fill="#ebe3d2"/>' +
      '<circle cx="48" cy="46" r="18" fill="#c79572"/>' +
      '<path d="M28 50 Q26 24 48 22 Q70 24 68 50 Q62 34 48 34 Q34 34 28 50 Z" fill="#1b1414"/>' +
      '<circle cx="48" cy="24" r="8" fill="#1b1414"/>' +
      '<circle cx="41" cy="46" r="5" fill="none" stroke="#d0a03e" stroke-width="1.6"/>' +
      '<circle cx="55" cy="46" r="5" fill="none" stroke="#d0a03e" stroke-width="1.6"/>' +
      '<line x1="46" y1="46" x2="50" y2="46" stroke="#d0a03e" stroke-width="1.6"/>' +
      '<circle cx="41" cy="46" r="1.8" fill="#1b1414"/>' +
      '<circle cx="55" cy="46" r="1.8" fill="#1b1414"/>' +
      '<path d="M43 57 Q48 55 53 57" fill="none" stroke="#6c3d2d" stroke-width="1.8"/>'
    ),
    arthur: wrapPortrait("#221a12",
      '<path d="M12 96 Q48 62 84 96 Z" fill="#463221"/>' +
      '<path d="M38 70 L48 84 L58 70" fill="#efe2c6"/>' +
      '<circle cx="48" cy="47" r="18" fill="#d9b392"/>' +
      '<path d="M30 42 Q32 22 50 22 Q68 24 66 42 Q56 30 44 34 Q34 34 30 42 Z" fill="#5e3e24"/>' +
      '<path d="M36 40 L44 43 M60 40 L52 43" stroke="#3c2614" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="41" cy="46" r="2.2" fill="#1c140e"/>' +
      '<circle cx="55" cy="46" r="2.2" fill="#1c140e"/>' +
      '<path d="M41 58 Q50 54 57 57" fill="none" stroke="#7c4632" stroke-width="2" stroke-linecap="round"/>'
    ),
    thomas: wrapPortrait("#121a24",
      '<path d="M12 96 Q48 62 84 96 Z" fill="#1c2736"/>' +
      '<circle cx="48" cy="78" r="2.4" fill="#d0a03e"/>' +
      '<circle cx="48" cy="87" r="2.4" fill="#d0a03e"/>' +
      '<circle cx="48" cy="48" r="17.5" fill="#d2ad8d"/>' +
      '<path d="M24 34 Q48 26 72 34 L68 22 Q48 16 28 22 Z" fill="#1b2635" stroke="#c99a3a" stroke-width="1.4"/>' +
      '<rect x="26" y="34" width="44" height="5" rx="2" fill="#0d131a"/>' +
      '<circle cx="41" cy="47" r="2" fill="#1a1816"/>' +
      '<circle cx="55" cy="47" r="2" fill="#1a1816"/>' +
      '<line x1="42" y1="57" x2="54" y2="57" stroke="#6c4532" stroke-width="1.8" stroke-linecap="round"/>'
    ),
    lena: wrapPortrait("#221218",
      '<path d="M16 96 Q48 66 80 96 Z" fill="#5b1524"/>' +
      '<circle cx="48" cy="46" r="17" fill="#e1be9e"/>' +
      '<path d="M28 74 Q22 44 34 26 Q48 16 64 26 Q74 44 68 74 Q64 52 60 40 Q48 30 34 42 Q32 54 28 74 Z" fill="#231614"/>' +
      '<circle cx="41" cy="46" r="2.3" fill="#1b1210"/>' +
      '<circle cx="55" cy="46" r="2.3" fill="#1b1210"/>' +
      '<path d="M43 56 Q48 58 53 56" fill="none" stroke="#8f4542" stroke-width="1.8" stroke-linecap="round"/>'
    )
  };

  function iconWrap(inner) {
    return '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
  }

  var EV_ICONS = {
    watch: iconWrap('<circle cx="24" cy="26" r="14" fill="#2b1e14" stroke="#f2cf7e" stroke-width="3"/><line x1="24" y1="26" x2="24" y2="17" stroke="#f2cf7e" stroke-width="2.5"/><line x1="24" y1="26" x2="17" y2="29" stroke="#f2cf7e" stroke-width="2.5"/><path d="M18 16 L24 26 L31 35" stroke="#d95d52" stroke-width="1.5" fill="none"/>'),
    blood: iconWrap('<path d="M24 10 Q36 26 34 34 A10 10 0 0 1 14 34 Q12 26 24 10 Z" fill="#9e1c28" stroke="#f2cf7e" stroke-width="1.5"/>'),
    photo: iconWrap('<rect x="8" y="12" width="32" height="24" rx="2" fill="#d9c6a3" stroke="#7c5624" stroke-width="2"/><circle cx="19" cy="21" r="4" fill="#4f3e2e"/><circle cx="29" cy="23" r="3" fill="#4f3e2e"/><path d="M13 33 Q19 25 25 33 M24 33 Q29 27 34 33" stroke="#4f3e2e" stroke-width="2" fill="none"/>'),
    note: iconWrap('<polygon points="8,10 38,10 34,24 40,38 8,38" fill="#efe2c6" stroke="#99702a" stroke-width="2"/><line x1="14" y1="18" x2="30" y2="18" stroke="#3a281d" stroke-width="2"/><line x1="14" y1="25" x2="26" y2="25" stroke="#3a281d" stroke-width="2"/>'),
    tray: iconWrap('<rect x="8" y="10" width="32" height="28" rx="3" fill="#efe2c6" stroke="#8a6220" stroke-width="2"/><line x1="14" y1="18" x2="34" y2="18" stroke="#3a281d" stroke-width="2"/><line x1="14" y1="24" x2="28" y2="24" stroke="#8c1c2c" stroke-width="2"/><line x1="14" y1="30" x2="32" y2="30" stroke="#3a281d" stroke-width="2"/>'),
    aid: iconWrap('<rect x="8" y="12" width="32" height="26" rx="4" fill="#ebe5d8" stroke="#6c665c" stroke-width="2"/><rect x="21" y="17" width="6" height="16" fill="#9e1e2b"/><rect x="16" y="22" width="16" height="6" fill="#9e1e2b"/>'),
    fuse: iconWrap('<rect x="10" y="8" width="28" height="32" rx="3" fill="#464d54" stroke="#f2cf7e" stroke-width="1.8"/><path d="M26 12 L17 26 L24 26 L21 36 L31 22 L24 22 Z" fill="#f2cf7e"/>'),
    keylog: iconWrap('<rect x="8" y="8" width="32" height="32" rx="2" fill="#e8dbc0" stroke="#7c5624" stroke-width="2"/><circle cx="24" cy="20" r="6" fill="none" stroke="#8f6626" stroke-width="2.5"/><path d="M24 26 V35 M24 31 H30" stroke="#8f6626" stroke-width="2.5"/>'),
    news: iconWrap('<rect x="8" y="10" width="32" height="28" rx="2" fill="#dfd2b6" stroke="#4d3d28" stroke-width="2"/><rect x="12" y="14" width="24" height="6" fill="#2a221a"/><line x1="12" y1="24" x2="36" y2="24" stroke="#4d3d28" stroke-width="1.8"/><line x1="12" y1="29" x2="28" y2="29" stroke="#4d3d28" stroke-width="1.8"/>'),
    id: iconWrap('<rect x="6" y="12" width="36" height="24" rx="3" fill="#2c3e4d" stroke="#f2cf7e" stroke-width="2"/><circle cx="15" cy="24" r="5" fill="#d9c6a3"/><line x1="24" y1="20" x2="36" y2="20" stroke="#f2cf7e" stroke-width="2"/><line x1="24" y1="26" x2="33" y2="26" stroke="#d9c6a3" stroke-width="2"/>'),
    letter: iconWrap('<rect x="7" y="12" width="34" height="24" rx="2" fill="#efe2c6" stroke="#8a6220" stroke-width="2"/><path d="M7 12 L24 25 L41 12" fill="none" stroke="#8a6220" stroke-width="1.8"/><circle cx="24" cy="25" r="4" fill="#9e1e2b"/>'),
    report: iconWrap('<rect x="9" y="8" width="30" height="32" rx="2" fill="#dfd0b2" stroke="#9e1e2b" stroke-width="2"/><line x1="14" y1="16" x2="34" y2="16" stroke="#2c1d13" stroke-width="2"/><line x1="14" y1="22" x2="34" y2="22" stroke="#2c1d13" stroke-width="2"/><path d="M16 32 L22 28 L32 34" stroke="#9e1e2b" stroke-width="2.5" fill="none"/>'),
    crack: iconWrap('<rect x="8" y="8" width="32" height="32" rx="2" fill="#f0dfb8" stroke="#f2cf7e" stroke-width="2.5"/><path d="M12 16 L36 16 M12 22 L36 22 M18 36 L24 26 L30 34" stroke="#8f1e2c" stroke-width="2.2" fill="none"/>')
  };

  var EVIDENCE = {
    ev_1: {
      id: "ev_1",
      short: "Broken Watch (11:40)",
      title: "1. Broken Watch — Stopped at 11:40",
      location: "Victor's Cabin",
      icon: "watch",
      desc: "Victor Hale's gold pocket watch lies smashed on the carpet. Its hands stopped at 11:40 PM — twenty minutes BEFORE the midnight blackout."
    },
    ev_2: {
      id: "ev_2",
      short: "Few Blood Drops",
      title: "2. Few Blood Drops, No Drag Marks",
      location: "Victor's Cabin",
      icon: "blood",
      desc: "Only three neat drops of blood sit beside the desk. Nothing is knocked over, and there are no drag marks leading toward the open door."
    },
    ev_3: {
      id: "ev_3",
      short: "Old Photo (17 March)",
      title: "3. Old Photo of Daniel & Little Girl",
      location: "Victor's Cabin",
      icon: "photo",
      desc: "A faded photo of signalman Daniel Reed smiling beside a little girl. Written on the back: 'Harrow, 17 March — Never forget.'"
    },
    ev_4: {
      id: "ev_4",
      short: "Half Note (Part 1)",
      title: "4. Half Note — First Half",
      location: "Victor's Cabin",
      icon: "note",
      desc: "A torn scrap of thick cream paper hidden under the desk lip: \"Thomas, if the girl is really here...\""
    },
    ev_5: {
      id: "ev_5",
      short: "Half Note (Part 2)",
      title: "5. Half Note — Second Half",
      location: "Kitchen Stove",
      icon: "note",
      desc: "Charred at the edge near the kitchen stove. Together with Part 1 it reads: \"...make them look at her. Get me the case.\""
    },
    ev_6: {
      id: "ev_6",
      short: "Missing Food Tray",
      title: "6. Missing Food Tray & Cook's List",
      location: "Kitchen",
      icon: "tray",
      desc: "The cook's checklist shows a cold roast tray, bread, and water went missing after midnight. A hungry person is still hiding aboard."
    },
    ev_7: {
      id: "ev_7",
      short: "First-Aid Kit",
      title: "7. First-Aid Kit Missing a Bandage",
      location: "Staff Room",
      icon: "aid",
      desc: "One sterile roll of bandage and antiseptic are gone. A fresh smear of blood stains the white tin lid."
    },
    ev_8: {
      id: "ev_8",
      short: "Fuse Box & Glove",
      title: "8. Fuse Box with Conductor's Glove",
      location: "Staff Room",
      icon: "fuse",
      desc: "The main breaker was pulled down by hand, not blown by rain. Caught on the sharp hinge is a white conductor's glove."
    },
    ev_9: {
      id: "ev_9",
      short: "Key Log (Key T, 12:03)",
      title: "9. Key Log — Luggage Car 12:03 AM",
      location: "Staff Room",
      icon: "keylog",
      desc: "The locked Luggage Car was opened at 12:03 AM — right after the blackout — using Key T. Only Conductor Thomas Grey holds Key T."
    },
    ev_10: {
      id: "ev_10",
      short: "17 March Newspaper",
      title: "10. Newspaper by Arthur Cole (17 March)",
      location: "Secret Room",
      icon: "news",
      desc: "A yellowed front page dated 17 March, twelve years ago. Headline by Arthur Cole: 'DRUNK SIGNALMAN KILLS TWELVE AT HARROW BRIDGE.'"
    },
    ev_11: {
      id: "ev_11",
      short: "Lena's Real ID",
      title: "11. Lena's Real ID",
      location: "Other Cabins (Cabin 2)",
      icon: "id",
      desc: "Tucked inside Clara Moss's music bag is a worn ID card: 'LENA REED — Daughter of Daniel Reed.' She boarded under a fake name."
    },
    ev_12: {
      id: "ev_12",
      short: "Dr. Sen's Confession",
      title: "12. Dr. Sen's Unsent Confession",
      location: "Other Cabins (Cabin 3)",
      icon: "letter",
      desc: "An unsent letter by Dr. Mira Sen: \"I signed the report saying Daniel Reed was drunk. Victor Hale paid off my debts. God forgive me.\""
    },
    ev_13: {
      id: "ev_13",
      short: "Torn Case Report (J.W.)",
      title: "13. Torn Case Closing Report",
      location: "Secret Room",
      icon: "report",
      desc: "The official police closing report from 12 years ago. Half the evidence page was skipped. At the bottom sit YOUR initials: 'J.W.'"
    },
    ev_14: {
      id: "ev_14",
      short: "Original Crack Report",
      title: "Original Harrow Bridge Crack Report",
      location: "Secret Room Suitcase",
      icon: "crack",
      desc: "A stamped engineering report warning of deep cracks in Harrow Bridge two weeks BEFORE the crash. Signed: 'RECEIVED — VICTOR HALE.'"
    }
  };

  var ROOMS = {
    victor_cabin: {
      id: "victor_cabin",
      name: "Victor's Cabin",
      shortName: "Victor's Cabin",
      svg: "victor_cabin",
      desc: "The brass lamp flickers. Victor Hale is gone, the door hangs open, and the cabin looks almost too staged.",
      hotspots: [
        { id: "hs_watch", label: "Watch", x: 36, y: 80, evidence: "ev_1", text: "A shattered gold watch stopped at 11:40 PM. Twenty minutes before the blackout." },
        { id: "hs_blood", label: "Blood", x: 56, y: 86, evidence: "ev_2", text: "Three neat drops of blood by the desk. No struggle, no broken glass, no drag marks toward the door." },
        { id: "hs_photo", label: "Old Photo", x: 58, y: 54, evidence: "ev_3", text: "An old photo of Daniel Reed and a little girl. On the back: 'Harrow, 17 March — Never forget.' Notice the date: 03/17." },
        { id: "hs_note1", label: "Torn Note", x: 35, y: 42, evidence: "ev_4", text: "A torn slip of cream paper: \"Thomas, if the girl is really here...\" The other half is missing." },
        { id: "hs_door", label: "Door", x: 16, y: 48, text: "The brass lock is completely undamaged. Whoever opened this door used a key — or opened it from the inside." }
      ]
    },
    other_cabins: {
      id: "other_cabins",
      name: "Passenger Cabins",
      shortName: "Other Cabins",
      svg: "other_cabins",
      desc: "Cabin 2 belongs to pianist Clara Moss. Cabin 3 belongs to Dr. Mira Sen. Both doors were left ajar.",
      hotspots: [
        { id: "hs_lena_bag", label: "Music Bag", x: 18, y: 66, evidence: "ev_11", text: "Inside Clara's leather music bag sits a folded ID card: 'LENA REED — Daughter of Daniel Reed.'" },
        { id: "hs_sheet", label: "Sheet Music", x: 31, y: 58, text: "A lullaby written in faint pencil: 'For Lena, when the trains go quiet. — Papa.'" },
        { id: "hs_mira_desk", label: "Desk Letter", x: 70, y: 56, evidence: "ev_12", text: "An unsent confession letter in Dr. Sen's handwriting. She admits Victor paid her to say Daniel was drunk!" },
        { id: "hs_pills", label: "Medicine", x: 83, y: 54, text: "Dr. Sen's shaking-hand sedatives. Almost empty. Whatever happened twelve years ago still keeps her awake." }
      ]
    },
    dining_room: {
      id: "dining_room",
      name: "Dining Room",
      shortName: "Dining Room",
      svg: "dining_room",
      desc: "Red velvet booths sway gently in the storm. Dr. Sen sits nervously in the corner; Thomas Grey stands rigid by the aisle.",
      hotspots: [
        { id: "hs_mira", label: "Dr. Sen", x: 18, y: 52, type: "person", suspect: "mira" },
        { id: "hs_thomas", label: "Thomas", x: 82, y: 52, type: "person", suspect: "thomas" },
        { id: "hs_table", label: "Table", x: 50, y: 60, text: "Two wine glasses remain untouched from dinner. Victor left his napkin folded neatly before heading to his cabin." },
        { id: "hs_schedule", label: "Notice", x: 50, y: 74, text: "Train timetable: 'Express — No stops until 5:30 AM.' Yet someone wrote a question mark next to the final station." }
      ]
    },
    library: {
      id: "library",
      name: "Library",
      shortName: "Library",
      svg: "library",
      desc: "Tall walnut shelves smell of old paper and damp wool. A row of five crimson leather books catches the lamplight.",
      hotspots: [
        { id: "hs_bookshelf", label: "Red Books", x: 35, y: 40, type: "bookshelf" },
        { id: "hs_desk", label: "Reading Desk", x: 78, y: 58, text: "An old railway ledger lies open to the Harrow Bridge line. Page 17 has been neatly sliced out with a razor." },
        { id: "hs_lamp", label: "Green Lamp", x: 84, y: 40, text: "The brass base is still warm. Someone was reading here right before the midnight blackout." },
        { id: "hs_secret_door", label: "Secret Door", x: 56, y: 58, type: "secret_enter" }
      ]
    },
    observation_lounge: {
      id: "observation_lounge",
      name: "Observation Lounge",
      shortName: "Lounge",
      svg: "observation_lounge",
      desc: "Rain sheets across the huge rear windows. Journalist Arthur Cole watches the dark pines while Clara sits near the silent piano.",
      hotspots: [
        { id: "hs_arthur", label: "Arthur", x: 40, y: 52, type: "person", suspect: "arthur" },
        { id: "hs_lena", label: "Clara Moss", x: 80, y: 50, type: "person", suspect: "lena" },
        { id: "hs_blueprint", label: "Blueprint", x: 16, y: 68, flag: "foundBookshelfNote", text: "A framed blueprint of Car 4 — with a hidden pencil note taped to the corner: 'Behind the Library shelf. Pull the THIRD RED BOOK.'" },
        { id: "hs_window", label: "Rain Window", x: 52, y: 30, text: "No one could have jumped out at this speed and survived the rocks below. If Victor didn't jump, he is still on this train." }
      ]
    },
    kitchen: {
      id: "kitchen",
      name: "Kitchen",
      shortName: "Kitchen",
      svg: "kitchen",
      desc: "The coal stove glows dull orange. The cook is asleep in the pantry after a long shift, leaving the counter quiet.",
      hotspots: [
        { id: "hs_stove", label: "Coal Stove", x: 30, y: 64, evidence: "ev_5", text: "Half-burned paper stuck on the iron lip of the stove: \"...make them look at her. Get me the case.\" It matches the note in Victor's cabin!" },
        { id: "hs_list", label: "Cook's List", x: 64, y: 58, evidence: "ev_6", text: "A checklist crossed out after midnight: one cold meal tray, bread roll, and flask of water are missing." },
        { id: "hs_knives", label: "Knife Rack", x: 76, y: 28, text: "All five kitchen knives are counted and dry. No weapon was taken from here." },
        { id: "hs_service", label: "Service Door", x: 91, y: 40, text: "This narrow passage leads straight back toward the staff room and the rear luggage car." }
      ]
    },
    staff_room: {
      id: "staff_room",
      name: "Staff Room",
      shortName: "Staff Room",
      svg: "staff_room",
      desc: "Steel lockers, a bright electrical fuse box, a tin first-aid box, and the conductor's key board.",
      hotspots: [
        { id: "hs_aid", label: "First-Aid", x: 50, y: 36, evidence: "ev_7", text: "A roll of clean bandage and antiseptic are missing. A small drop of fresh red blood smudges the lid." },
        { id: "hs_fuse", label: "Fuse Box", x: 18, y: 40, evidence: "ev_8", text: "The midnight breaker did not blow — someone pulled it down by hand. A white conductor's glove hangs torn on the hinge." },
        { id: "hs_keylog", label: "Key Log", x: 80, y: 58, evidence: "ev_9", text: "The logbook says: 'Luggage Car unlocked — 12:03 AM — Key T.' Key T is missing from its hook!" },
        { id: "hs_locker", label: "Locker", x: 66, y: 76, text: "Inside Thomas Grey's locker: polished buttons, a spare timetable, and a thick stack of cash inside a bank envelope." }
      ]
    },
    luggage_car: {
      id: "luggage_car",
      name: "Luggage Car",
      shortName: "Luggage Car",
      locked: true,
      svg: "luggage_car",
      desc: "A dim bare bulb swings above stacks of leather steamer trunks. Behind a velvet curtain, something shifts.",
      hotspots: [
        { id: "hs_alcove", label: "Curtain", x: 56, y: 58, type: "victor_spot" },
        { id: "hs_trunks", label: "Trunks", x: 19, y: 62, text: "Brass-bound trunks stamped 'V. HALE' — packed hastily for a long trip abroad." },
        { id: "hs_coat", label: "Coat", x: 42, y: 52, text: "A dry wool overcoat hangs here, pockets empty. Whoever hid here wasn't planning to face the rain." },
        { id: "hs_rear", label: "Rear Door", x: 86, y: 56, text: "Bolted from the inside. Outside lies only storm and black tracks rushing past." }
      ]
    },
    secret_room: {
      id: "secret_room",
      name: "Secret Room",
      shortName: "Secret Room",
      hiddenUntil: "secretRoomOpen",
      svg: "secret_room",
      desc: "Dust drifts beneath a hidden lamp. A wall of old clippings connects every passenger on this train — and a locked iron suitcase sits on the floor.",
      hotspots: [
        { id: "hs_news", label: "Newspapers", x: 24, y: 26, evidence: "ev_10", text: "A framed newspaper dated 17 March, 12 years ago. Byline: Arthur Cole. It loudly blamed signalman Daniel Reed for the crash." },
        { id: "hs_photos", label: "Photo Wall", x: 44, y: 42, text: "Photos of Victor, Mira, Arthur, Thomas, and Lena — linked by red string to one final shadowed silhouette whose face is scratched out." },
        { id: "hs_docs", label: "Old Files", x: 69, y: 60, evidence: "ev_13", text: "A torn police closing report from 12 years ago. No bridge check was ever requested. At the bottom sit YOUR initials: 'J.W.'" },
        { id: "hs_pen", label: "Brass Pen", x: 89, y: 44, flag: "foundPen", text: "A worn brass fountain pen rests beside the files. Engraved on the clip: 'J.W.' — you lost this pen twelve years ago. How did it get here?" },
        { id: "hs_suitcase", label: "Suitcase", x: 35, y: 78, type: "suitcase" }
      ]
    }
  };

  var ROOM_ORDER = [
    "victor_cabin",
    "other_cabins",
    "dining_room",
    "library",
    "observation_lounge",
    "kitchen",
    "staff_room",
    "luggage_car",
    "secret_room"
  ];

  var SUSPECTS = {
    arthur: {
      id: "arthur",
      name: "Arthur Cole",
      role: "Journalist",
      portrait: "arthur",
      room: "observation_lounge",
      dinnerIntro: "Arthur Cole smirks over his whiskey glass. A headline hunter with sharp eyes and zero patience.",
      dinnerQ: "What brings a reporter onto this train?",
      dinnerA: "Same reason as everyone — a shiny black ticket I didn't ask for. I write about scandals, Detective. This train smells like one.",
      defensiveLine: "Careful, Detective. Throw junk at me again and my next column will carry your name.",
      lieBrokenTitle: "Journalist Exposed",
      lieTopicId: "t2",
      lieEvidence: "ev_10",
      lieBrokenReply: "Arthur's smug smile collapses. \"Fine! I wrote that Harrow Bridge piece! Victor fed me the story and threatened to pull our ads if I dug deeper. I buried Daniel Reed in ink.\"",
      topics: [
        {
          id: "t1",
          label: "When did you last see Victor?",
          text: "I passed him in the corridor at 11:50 PM. Completely calm, no panic. Funny thing — his left wrist was bare. No watch at all.",
          noteWithEv1: "Wait — you found his watch stopped at 11:40? Then he broke it BEFORE I even saw him walking around at 11:50!"
        },
        {
          id: "t2",
          label: "Did you ever know Daniel Reed?",
          isLie: true,
          lieText: "Daniel Reed? Never heard the man's name in my life. Sounds like a nobody.",
          afterBreak: "Yes, I destroyed Daniel Reed in print twelve years ago. The 17 March paper was my biggest mistake — and Victor's best shield."
        },
        {
          id: "t3",
          label: "Where were you at midnight?",
          text: "Here in the lounge, watching the pines vanish. When the lights died, Clara stopped playing piano. That's all I heard."
        },
        {
          id: "t4",
          label: "Did you notice anything odd tonight?",
          text: "Thomas Grey kept glancing toward the rear luggage car. A conductor shouldn't sweat that much just checking tickets."
        },
        {
          id: "t5",
          label: "Did you receive a black letter?",
          text: "Plain card, wax seal: 'Someone on this train is not who they claim to be.' I thought it was a parlor game. Now I'm not laughing."
        }
      ]
    },
    lena: {
      id: "lena",
      name: "Clara Moss",
      realName: "Lena Reed (Clara Moss)",
      role: "Pianist",
      portrait: "lena",
      room: "observation_lounge",
      dinnerIntro: "Clara Moss sits quietly by the edge of the cloth, fingers resting like she's hearing a song no one else knows.",
      dinnerQ: "Why are you traveling alone tonight?",
      dinnerA: "The letter promised answers. Wait... You really don't remember me, Detective? Never mind. It was a long time ago.",
      defensiveLine: "Please stop accusing me with things that aren't mine. I'm tired of being blamed for someone else's storm.",
      lieBrokenTitle: "True Identity Revealed",
      lieTopicId: "t1",
      lieEvidence: "ev_11",
      lieBrokenReply: "Her breath trembles, then steadies. \"Yes. I am Lena Reed — Daniel's daughter. I only hid my name so Victor wouldn't throw me off the train. I came to prove my father was innocent, not hurt him. You really don't remember me, do you?\"",
      topics: [
        {
          id: "t1",
          label: "Is Clara Moss your real name?",
          isLie: true,
          lieText: "Of course it is. Clara Moss, touring pianist. Why would I carry someone else's name on a train?",
          afterBreak: "I am Lena Reed. My father died in a cell because powerful men lied. I did nothing to Victor Hale."
        },
        {
          id: "t2",
          label: "What happened during the blackout?",
          text: "I stayed right here by the piano bench. My hands shook too hard to even touch the keys."
        },
        {
          id: "t3",
          label: "Did you ever go near Victor's cabin?",
          text: "Never. I saw his face once at dinner and my stomach turned cold. That was close enough."
        },
        {
          id: "t4",
          label: "Why is your old photo in his cabin?",
          text: "That photo was stolen from my mother's house years ago! If it's in Victor's cabin, someone put it there so you'd arrest me."
        },
        {
          id: "t5",
          label: "Who else seemed nervous tonight?",
          text: "Dr. Sen couldn't even hold her teacup straight. And Victor barely touched his dinner — he kept whispering to the conductor."
        }
      ]
    },
    mira: {
      id: "mira",
      name: "Dr. Mira Sen",
      role: "Physician",
      portrait: "mira",
      room: "dining_room",
      dinnerIntro: "Dr. Mira Sen grips her glass tightly. Her polite smile never quite reaches her tired eyes.",
      dinnerQ: "Do you know any of these passengers?",
      dinnerA: "I know Victor Hale from charity committees years back. As for the rest... I prefer quiet company.",
      defensiveLine: "Please, Detective! That has nothing to do with me. Leave me alone unless you have real proof.",
      lieBrokenTitle: "Confession Forced",
      lieTopicId: "t1",
      lieEvidence: "ev_12",
      lieBrokenReply: "Mira covers her face, tears slipping past her rings. \"Yes! I wrote that letter! Daniel Reed wasn't drunk that night — he had a clean blood test! Victor paid my hospital debts and made me sign the lie. I've been haunted for twelve years.\"",
      topics: [
        {
          id: "t1",
          label: "Did you know signalman Daniel Reed?",
          isLie: true,
          lieText: "No. I treat wealthy families, not railway signalmen. You must have me mixed up with another doctor.",
          afterBreak: "I lied about Daniel Reed's blood test twelve years ago. Victor bought my silence and I've hated myself every day since."
        },
        {
          id: "t2",
          label: "Where were you at 12:00 AM?",
          text: "Right here in the dining room, finishing my tea. When the lights failed, Thomas told everyone not to move."
        },
        {
          id: "t3",
          label: "Did you open the first-aid kit?",
          text: "No! I have my own medical bag in Cabin 3. Wait... if a bandage is missing from the staff kit, someone on board has a fresh cut."
        },
        {
          id: "t4",
          label: "What scared Victor tonight?",
          text: "When he heard piano music before dinner, his face went grey. He muttered that there was an old file somewhere on this train he had to burn."
        },
        {
          id: "t5",
          label: "Did Victor look hurt at dinner?",
          text: "Not a scratch on him. Smooth hands, expensive cufflinks, loud voice. If there's blood in his cabin, it happened later."
        }
      ]
    },
    thomas: {
      id: "thomas",
      name: "Thomas Grey",
      role: "Conductor",
      portrait: "thomas",
      room: "dining_room",
      dinnerIntro: "Conductor Thomas Grey stands with spotless brass buttons and calm, practiced posture.",
      dinnerQ: "How long have you worked this line?",
      dinnerA: "Fourteen years, Detective. Trains run on order. Tonight, however, someone off the manifest booked us all.",
      defensiveLine: "With respect, Detective, wild guesses waste precious minutes before dawn.",
      lieBrokenTitle: "Conductor Broken — Luggage Key Taken",
      lieTopicId: "t1",
      lieStage1Evidence: "ev_8",
      lieStage2Evidence: "ev_9",
      lieStage1Reply: "Thomas's jaw tightens slightly. \"Very well — that glove is mine. I stepped into the staff room to check the fuse box during the storm, nothing more. I never went near the luggage car.\"",
      lieStage2Reply: "Thomas exhales slowly and places a heavy brass key on the table. \"Enough. You caught me. I pulled the fuse at midnight and hid Mr. Hale in the luggage car at 12:03. Take Key T. Go see him yourself.\"",
      topics: [
        {
          id: "t1",
          label: "Did you leave the dining car at midnight?",
          isTwoStageLie: true,
          lieText: "Not once. I stayed at the dining car doorway the entire blackout to keep passengers calm.",
          stage1LieText: "I only checked the fuse box in the staff room! I never touched the luggage car — you have no proof otherwise.",
          afterBreak: "I told you everything. I pulled the fuse and locked Mr. Hale in the luggage car with Key T. The key is yours now."
        },
        {
          id: "t2",
          label: "Who else has keys to the cabins?",
          text: "Only myself. Master keys hang on the staff board. Every opening is written down in the logbook — strictly by rule."
        },
        {
          id: "t3",
          label: "Could someone jump off the train?",
          text: "At fifty miles an hour across iron bridges? No, Detective. Whoever boarded tonight is still riding with us."
        },
        {
          id: "t4",
          label: "Did you serve Victor after dinner?",
          text: "I simply showed him to his cabin and wished him a restful night. Everything seemed orderly."
        },
        {
          id: "t5",
          label: "What do you know about Harrow Bridge?",
          text: "A terrible accident twelve years ago. The courts settled it. Better left in the dark, sir."
        }
      ]
    },
    victor: {
      id: "victor",
      name: "Victor Hale",
      role: "Company Director",
      portrait: "victor",
      room: "luggage_car",
      hiddenUntil: "foundVictor",
      dinnerIntro: "Director Victor Hale smiles broadly — the smile of a man used to buying silence.",
      dinnerQ: "Why are you on this old night train?",
      dinnerA: "The letter dared me to board. I'm a businessman, Detective — when someone holds old paper over your head, you come to buy it or burn it.",
      defensiveLine: "Careful who you point fingers at. I still own more lawyers than you have badges.",
      topics: [
        {
          id: "t1",
          label: "Show me your left hand.",
          text: "He holds up a freshly bandaged palm. \"A shallow cut. Just enough red drops to look dramatic. Thomas helped me stage it at 11:40.\""
        },
        {
          id: "t2",
          label: "Why frame Lena Reed?",
          text: "\"She's Daniel's girl! If you arrested her, everyone would stare at her grief instead of my old engineering files.\""
        },
        {
          id: "t3",
          label: "Did you ignore the Harrow Bridge cracks?",
          text: "\"We were losing money! Repairing the bridge meant shutting the line for a month. I gambled... and twelve people fell.\""
        },
        {
          id: "t4",
          label: "Do you know the suitcase code?",
          text: "\"No! I tried to pry it open before dinner, I swear! Whoever locked that crack report in the secret room wanted one of us to find it.\""
        },
        {
          id: "t5",
          label: "Who sent the black letters?",
          text: "\"I thought it was the girl until tonight. Now I'm terrified it isn't. Look at the secret room, Detective — you're part of this too.\""
        }
      ]
    }
  };

  var BOARD = {
    whoOptions: [
      { id: "victor", label: "Victor Hale (Company Director)" },
      { id: "thomas", label: "Thomas Grey (Conductor)" },
      { id: "lena", label: "Lena Reed / Clara Moss (Pianist)" },
      { id: "mira", label: "Dr. Mira Sen (Physician)" },
      { id: "arthur", label: "Arthur Cole (Journalist)" }
    ],
    motiveOptions: [
      { id: "revenge_father", label: "Revenge for Daniel Reed's death" },
      { id: "destroy_report", label: "To destroy the original bridge crack report" },
      { id: "blackmail_money", label: "To steal money from the luggage car" },
      { id: "hide_article", label: "To silence a newspaper story" }
    ],
    howOptions: [
      { id: "pushed_window", label: "Pushed out of the train window" },
      { id: "faked_with_thomas", label: "Faked his disappearance with Thomas's help" },
      { id: "poisoned_dinner", label: "Poisoned during dinner and moved" },
      { id: "jumped_alone", label: "Jumped off the train at Harrow Bridge" }
    ],
    validWho: "victor",
    validMotive: "destroy_report",
    validHow: "faked_with_thomas",
    validProofs: ["ev_1", "ev_2", "ev_5", "ev_6", "ev_9"]
  };

  var ENDINGS = {
    true: {
      badge: "TRUE ENDING",
      title: "The Truth at Harrow Bridge",
      lines: [
        { speaker: "Detective", portrait: "detective", text: "You lay the stamped Crack Report beside the broken watch, burned note, and Key T log. Every silence in the dining car snaps into place." },
        { speaker: "Victor Hale", portrait: "victor", text: "Victor's shoulders collapse. \"Enough. Lock me up. Twelve years... I thought the bridge would bury it forever.\"" },
        { speaker: "Lena Reed", portrait: "lena", text: "Lena presses her hand to her mouth, tears shining in the gold lamplight. \"My father's name... it's finally clean.\"" },
        { speaker: "Dr. Mira Sen", portrait: "mira", text: "\"I'll sign a full confession at dawn,\" Dr. Sen whispers. Arthur lowers his notebook without a word of defense." },
        { speaker: "Narrator", text: "Because you uncovered both the staged disappearance and the original crack report, Daniel Reed's name is cleared at last." }
      ]
    },
    partial: {
      badge: "PARTIAL ENDING",
      title: "A Half-Solved Night",
      lines: [
        { speaker: "Detective", portrait: "detective", text: "You exposed Victor Hale as the mastermind behind tonight's vanishing trick — and the dining car falls quiet." },
        { speaker: "Victor Hale", portrait: "victor", text: "\"Clever enough to find me,\" Victor mutters coldly. \"Wait until my lawyers walk into court without the full proof.\"" },
        { speaker: "Narrator", text: "Without the original crack report and every matching clue, Victor may face charges for the staged scene — while the truth of Harrow Bridge remains partly buried." }
      ]
    },
    bad_lena: {
      badge: "BAD ENDING",
      title: "The Wrong Arrest",
      lines: [
        { speaker: "Detective", portrait: "detective", text: "You point at Clara Moss — Lena Reed — and place her under arrest for Victor's disappearance." },
        { speaker: "Lena Reed", portrait: "lena", text: "Lena doesn't even fight the cuffs. She just stares at you with quiet heartbreak. \"First my father. Now me. You never did check the truth, Detective.\"" },
        { speaker: "Narrator", text: "From the shadows of the luggage car, a bandaged hand smiles behind the velvet curtain. The real guilty man walks free into the fog." }
      ]
    },
    bad_other: {
      badge: "BAD ENDING",
      title: "The Real Culprit Escapes",
      lines: [
        { speaker: "Detective", portrait: "detective", text: "You name the wrong culprit. Shock and shouting erupt across the dining car as the real staged crime stays hidden." },
        { speaker: "Narrator", text: "Minutes later, the truth slips through your fingers. Whoever orchestrated the midnight blackout stays one step ahead." }
      ]
    }
  };

  window.GAME_DATA = {
    SVGS: SVGS,
    PORTRAITS: PORTRAITS,
    EV_ICONS: EV_ICONS,
    EVIDENCE: EVIDENCE,
    ROOMS: ROOMS,
    ROOM_ORDER: ROOM_ORDER,
    SUSPECTS: SUSPECTS,
    BOARD: BOARD,
    ENDINGS: ENDINGS
  };
})();
