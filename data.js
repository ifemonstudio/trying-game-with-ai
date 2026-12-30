/* Midnight Train, Season 1: The Secret Journey — Story Data, Painted Art Map & Noir Portraits */
(function () {
  "use strict";

  var ASSETS = {
    title: "assets/scene_title.webp",
    station: "assets/scene_station.webp",
    victor_cabin: "assets/scene_victor_cabin.webp",
    other_cabins: "assets/scene_other_cabins.webp",
    dining_room: "assets/scene_dining_room.webp",
    library: "assets/scene_library.webp",
    observation_lounge: "assets/scene_observation_lounge.webp",
    kitchen: "assets/scene_kitchen.webp",
    staff_room: "assets/scene_staff_room.webp",
    luggage_car: "assets/scene_luggage_car.webp",
    secret_room: "assets/scene_secret_room.webp",
    abandoned: "assets/scene_abandoned.webp",
    epilogue: "assets/scene_epilogue.webp"
  };

  // Upgraded painterly multi-layered SVG portraits with warm tungsten rim light
  function wrapPortrait(bgTop, bgBot, inner) {
    var uid = Math.random().toString(36).slice(2, 7);
    return '<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
      '<linearGradient id="bg_' + uid + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="' + bgTop + '"/><stop offset="100%" stop-color="' + bgBot + '"/></linearGradient>' +
      '<radialGradient id="rim_' + uid + '" cx="76%" cy="28%" r="58%">' +
      '<stop offset="0%" stop-color="#f6cc76" stop-opacity="0.34"/><stop offset="100%" stop-color="#f6cc76" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      '<rect width="96" height="96" fill="url(#bg_' + uid + ')"/>' +
      '<rect width="96" height="96" fill="url(#rim_' + uid + ')"/>' +
      inner +
      '<rect width="96" height="96" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="6"/>' +
      '</svg>';
  }

  var PORTRAITS = {
    detective: wrapPortrait("#1a2430", "#0b0e14",
      '<path d="M10 96 Q48 61 86 96 Z" fill="#2c2118"/>' +
      '<path d="M26 74 L48 92 L70 74 L62 66 L48 80 L34 66 Z" fill="#463324"/>' +
      '<path d="M38 72 L48 88 L58 72" fill="#e0cfa9"/>' +
      '<polygon points="48,76 44,96 52,96" fill="#5e1522"/>' +
      '<ellipse cx="48" cy="49" rx="16.5" ry="18.5" fill="#d3a682"/>' +
      '<path d="M33 48 Q33 65 48 67 Q55 67 60 60 Q48 62 33 48 Z" fill="#a87b59" opacity="0.5"/>' +
      '<path d="M15 36 Q48 25 81 36 L76 40 Q48 31 20 40 Z" fill="#18120e" stroke="#6c5130" stroke-width="0.9"/>' +
      '<path d="M30 35 Q36 14 48 16 Q60 14 66 35 Z" fill="#241b15"/>' +
      '<rect x="31" y="30" width="34" height="4" rx="1" fill="#5e1522"/>' +
      '<path d="M36 44 L44 45.5 M60 44 L52 45.5" stroke="#221710" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="41" cy="48" r="2.1" fill="#18120e"/><circle cx="41.6" cy="47.3" r="0.7" fill="#fff"/>' +
      '<circle cx="55" cy="48" r="2.1" fill="#18120e"/><circle cx="55.6" cy="47.3" r="0.7" fill="#fff"/>' +
      '<path d="M47.5 48 L46 55 L49.5 55.5" fill="none" stroke="#996d50" stroke-width="1.3" stroke-linecap="round"/>' +
      '<path d="M42 60 Q48 59 54 60" fill="none" stroke="#6c412d" stroke-width="1.9" stroke-linecap="round"/>'
    ),
    victor: wrapPortrait("#2c1814", "#110808",
      '<path d="M10 96 Q48 60 86 96 Z" fill="#171418"/>' +
      '<path d="M30 72 L48 94 L66 72" fill="#f0e4cd"/>' +
      '<polygon points="48,74 40,96 56,96" fill="#7c1826"/>' +
      '<circle cx="48" cy="79" r="2.3" fill="#f2cf7e"/>' +
      '<rect x="42" y="61" width="12" height="14" fill="#c79b79"/>' +
      '<ellipse cx="48" cy="46" rx="17.5" ry="19" fill="#d9b08e"/>' +
      '<path d="M30 42 Q29 20 48 18 Q67 20 66 42 Q60 28 48 29 Q36 28 30 42 Z" fill="#9ea3a8"/>' +
      '<path d="M35 28 Q48 20 61 28" fill="none" stroke="#d0d4d8" stroke-width="2"/>' +
      '<path d="M35 39 L44 41 M61 39 L52 41" stroke="#60656b" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="41" cy="44.5" r="2.2" fill="#18120e"/><circle cx="41.6" cy="43.8" r="0.7" fill="#fff"/>' +
      '<circle cx="55" cy="44.5" r="2.2" fill="#18120e"/><circle cx="55.6" cy="43.8" r="0.7" fill="#fff"/>' +
      '<path d="M47.5 45 L46 51.5 L50 52" fill="none" stroke="#a67c5d" stroke-width="1.4" stroke-linecap="round"/>' +
      '<path d="M38 56 Q48 52 58 56 Q52 59 48 57 Q44 59 38 56 Z" fill="#6f7378"/>' +
      '<path d="M43 60 Q48 59 53 60" fill="none" stroke="#7d4a39" stroke-width="1.6" stroke-linecap="round"/>'
    ),
    mira: wrapPortrait("#1e262c", "#0c0f12",
      '<path d="M12 96 Q48 63 84 96 Z" fill="#26434a"/>' +
      '<path d="M22 86 Q48 70 74 86" fill="none" stroke="#c99a3a" stroke-width="1.5" opacity="0.7"/>' +
      '<path d="M38 71 L48 84 L58 71" fill="#ebe0c9"/>' +
      '<rect x="43" y="61" width="10" height="12" fill="#b4805d"/>' +
      '<circle cx="48" cy="21" r="9" fill="#161010"/>' +
      '<path d="M28 50 Q26 24 48 22 Q70 24 68 50 Z" fill="#1d1414"/>' +
      '<ellipse cx="48" cy="46" rx="16" ry="18" fill="#c6916d"/>' +
      '<path d="M30 42 Q32 28 48 28 Q64 28 66 42 Q56 32 48 33 Q40 32 30 42 Z" fill="#1d1414"/>' +
      '<circle cx="41" cy="46" r="5.5" fill="rgba(255,244,214,0.08)" stroke="#e4bc63" stroke-width="1.6"/>' +
      '<circle cx="55" cy="46" r="5.5" fill="rgba(255,244,214,0.08)" stroke="#e4bc63" stroke-width="1.6"/>' +
      '<line x1="46.5" y1="46" x2="49.5" y2="46" stroke="#e4bc63" stroke-width="1.6"/>' +
      '<path d="M36 39 Q41 37 45 40 M60 39 Q55 37 51 40" fill="none" stroke="#1d1414" stroke-width="1.7" stroke-linecap="round"/>' +
      '<circle cx="41" cy="46" r="2" fill="#161010"/><circle cx="41.6" cy="45.3" r="0.7" fill="#fff"/>' +
      '<circle cx="55" cy="46" r="2" fill="#161010"/><circle cx="55.6" cy="45.3" r="0.7" fill="#fff"/>' +
      '<circle cx="48" cy="39" r="1.4" fill="#8f1e2c"/>' +
      '<path d="M43 58 Q48 56 53 58" fill="none" stroke="#7d4132" stroke-width="1.8" stroke-linecap="round"/>'
    ),
    arthur: wrapPortrait("#2a1e14", "#110c08",
      '<path d="M10 96 Q48 61 86 96 Z" fill="#4f3723"/>' +
      '<path d="M34 72 L48 88 L62 72" fill="#efe2c6"/>' +
      '<polygon points="48,78 40,73 40,83" fill="#7c1e28"/>' +
      '<polygon points="48,78 56,73 56,83" fill="#7c1e28"/>' +
      '<circle cx="48" cy="78" r="2.1" fill="#9a2634"/>' +
      '<rect x="42" y="61" width="12" height="14" fill="#c79e7c"/>' +
      '<ellipse cx="48" cy="47" rx="16.8" ry="18.2" fill="#dbb493"/>' +
      '<path d="M30 43 Q30 21 49 20 Q68 22 66 43 Q58 29 44 33 Q34 32 30 43 Z" fill="#5b3a20"/>' +
      '<path d="M37 28 Q49 22 61 30" fill="none" stroke="#855a36" stroke-width="1.8"/>' +
      '<path d="M36 41 Q41 39 45 43 M51 41 Q56 37 60 40" fill="none" stroke="#3c2412" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="41" cy="46" r="2.1" fill="#1b120c"/><circle cx="41.6" cy="45.3" r="0.7" fill="#fff"/>' +
      '<circle cx="55" cy="46" r="2.1" fill="#1b120c"/><circle cx="55.6" cy="45.3" r="0.7" fill="#fff"/>' +
      '<path d="M47.5 46 L46 52.5 L49.5 53" fill="none" stroke="#a67c5c" stroke-width="1.3" stroke-linecap="round"/>' +
      '<path d="M41 58.5 Q49 57 57 55" fill="none" stroke="#7d4430" stroke-width="2" stroke-linecap="round"/>'
    ),
    thomas: wrapPortrait("#141e2c", "#080c12",
      '<path d="M10 96 Q48 61 86 96 Z" fill="#1b293b"/>' +
      '<path d="M30 72 L48 92 L66 72" fill="none" stroke="#d0a03e" stroke-width="1.4"/>' +
      '<circle cx="48" cy="79" r="2.4" fill="#f2cf7e"/>' +
      '<circle cx="48" cy="88" r="2.4" fill="#f2cf7e"/>' +
      '<rect x="42" y="61" width="12" height="14" fill="#be9676"/>' +
      '<ellipse cx="48" cy="48" rx="16.2" ry="17.8" fill="#d3ac8c"/>' +
      '<path d="M22 33 Q48 25 74 33 L69 19 Q48 13 27 19 Z" fill="#1c2a3c" stroke="#d0a03e" stroke-width="1.5"/>' +
      '<circle cx="48" cy="24" r="3" fill="#f2cf7e"/>' +
      '<rect x="25" y="32" width="46" height="5.5" rx="2.5" fill="#0d1218"/>' +
      '<path d="M36 42 L44 43 M52 43 L60 42" stroke="#2c221b" stroke-width="1.8" stroke-linecap="round"/>' +
      '<circle cx="41" cy="47" r="2.1" fill="#181412"/><circle cx="41.6" cy="46.3" r="0.7" fill="#fff"/>' +
      '<circle cx="55" cy="47" r="2.1" fill="#181412"/><circle cx="55.6" cy="46.3" r="0.7" fill="#fff"/>' +
      '<path d="M40 56.5 Q48 53.5 56 56.5" fill="none" stroke="#3b281c" stroke-width="2.6" stroke-linecap="round"/>'
    ),
    lena: wrapPortrait("#28131b", "#10080c",
      '<path d="M12 96 Q48 64 84 96 Z" fill="#641626"/>' +
      '<path d="M32 72 Q48 80 64 72" fill="none" stroke="#e4bc63" stroke-width="1.3" opacity="0.8"/>' +
      '<rect x="43" y="60" width="10" height="13" fill="#d0a888"/>' +
      '<path d="M24 76 Q19 42 32 23 Q48 13 64 23 Q77 42 72 76 Z" fill="#1e1312"/>' +
      '<ellipse cx="48" cy="46" rx="15.5" ry="17.5" fill="#e5c2a3"/>' +
      '<path d="M30 46 Q29 24 48 22 Q67 24 66 46 Q60 30 48 33 Q36 30 30 46 Z" fill="#231614"/>' +
      '<path d="M37 40 Q41 38 45 40 M51 40 Q55 38 59 40" fill="none" stroke="#3a231c" stroke-width="1.5" stroke-linecap="round"/>' +
      '<circle cx="41" cy="45.5" r="2.3" fill="#1b1210"/><circle cx="41.7" cy="44.7" r="0.8" fill="#fff"/>' +
      '<circle cx="55" cy="45.5" r="2.3" fill="#1b1210"/><circle cx="55.7" cy="44.7" r="0.8" fill="#fff"/>' +
      '<path d="M47.5 46 L46.5 51.5 L49 52" fill="none" stroke="#b5896b" stroke-width="1.2" stroke-linecap="round"/>' +
      '<path d="M43 56.5 Q48 58 53 56.5" fill="none" stroke="#994246" stroke-width="1.9" stroke-linecap="round"/>'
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

  var EVIDENCE_ORDER = [
    "ev_1", "ev_2", "ev_3", "ev_4", "ev_5", "ev_6", "ev_7",
    "ev_8", "ev_9", "ev_10", "ev_11", "ev_12", "ev_13", "ev_14"
  ];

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
      desc: "A torn slip of thick cream paper hidden on the desk: \"Thomas, if the girl is really here...\""
    },
    ev_5: {
      id: "ev_5",
      short: "Half Note (Part 2)",
      title: "5. Half Note — Second Half",
      location: "Kitchen Stove",
      icon: "note",
      desc: "Charred at the edge inside the kitchen coal stove grate. Together with Part 1 it reads: \"...make them look at her. Get me the case.\""
    },
    ev_6: {
      id: "ev_6",
      short: "Missing Food Tray",
      title: "6. Missing Food Tray & Cook's List",
      location: "Kitchen",
      icon: "tray",
      desc: "The cook's clipboard shows a cold roast tray, bread, and water went missing after midnight. A hungry person is still hiding aboard."
    },
    ev_7: {
      id: "ev_7",
      short: "First-Aid Kit",
      title: "7. First-Aid Kit Missing a Bandage",
      location: "Staff Room",
      icon: "aid",
      desc: "One sterile roll of bandage and antiseptic are gone. A fresh smear of blood stains the white enamel door."
    },
    ev_8: {
      id: "ev_8",
      short: "Fuse Box & Glove",
      title: "8. Fuse Box with Conductor's Glove",
      location: "Staff Room",
      icon: "fuse",
      desc: "The main breaker was pulled down by hand, not blown by rain. Caught on the hinge is a white conductor's glove."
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
      desc: "Tucked inside Clara Moss's music case is a worn ID card: 'LENA REED — Daughter of Daniel Reed.' She boarded under a fake name."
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

  var DEDUCTIONS = [
    {
      id: "ded_note",
      title: "Combined Torn Note",
      text: "\"Thomas, if the girl is really here... make them look at her. Get me the case.\" — Someone planned to frame Lena Reed and retrieve a hidden case."
    },
    {
      id: "ded_timeline",
      title: "Timeline Contradiction",
      text: "Arthur saw Victor calm with NO watch at 11:50 PM — ten minutes AFTER the broken watch stopped at 11:40. The attack scene was staged."
    },
    {
      id: "ded_blood",
      title: "Small Cut, Not a Murder",
      text: "Only three calm drops of blood sit beside the desk, and a single sterile bandage is missing from the staff first-aid box."
    },
    {
      id: "ded_thomas",
      title: "The Midnight Cover-Up",
      text: "Thomas Grey pulled the breaker at midnight, unlocked the Luggage Car at 12:03 with Key T, and hid Victor inside."
    },
    {
      id: "ded_truth",
      title: "Harrow Bridge Truth",
      text: "Victor Hale ignored severe bridge crack warnings twelve years ago. Signalman Daniel Reed died in prison for a crime he never committed."
    }
  ];

  // Physical order of cars along the Midnight Express
  var ROOM_ORDER = [
    "dining_room",
    "library",
    "secret_room",
    "victor_cabin",
    "other_cabins",
    "observation_lounge",
    "kitchen",
    "staff_room",
    "luggage_car"
  ];

  // Hotspot coordinates calibrated directly to the painted 16:9 artwork
  var ROOMS = {
    victor_cabin: {
      id: "victor_cabin",
      name: "Victor's Cabin",
      shortName: "Victor's Cabin",
      art: "victor_cabin",
      desc: "The brass sconce glows warm against mahogany panels. Victor Hale is gone, the door hangs ajar, and the room looks almost too staged.",
      hotspots: [
        { id: "hs_door", label: "Door", x: 11, y: 38, text: "The brass lock is completely undamaged. Whoever opened this door used a key — or stepped out from the inside." },
        { id: "hs_note1", label: "Torn Note", x: 49, y: 45, evidence: "ev_4", text: "A torn slip of cream paper on the desk: \"Thomas, if the girl is really here...\" The other half is missing." },
        { id: "hs_photo", label: "Old Photo", x: 27, y: 63, evidence: "ev_3", text: "An old photo of Daniel Reed and a little girl. On the back: 'Harrow, 17 March — Never forget.' Notice the date: 03/17." },
        { id: "hs_watch", label: "Watch", x: 35, y: 88, evidence: "ev_1", text: "A shattered gold pocket watch stopped at 11:40 PM — twenty minutes BEFORE the midnight blackout." },
        { id: "hs_blood", label: "Blood", x: 56, y: 88, evidence: "ev_2", text: "Three neat drops of blood by the desk. No overturned furniture, no broken glass, and no drag marks toward the door." }
      ]
    },
    other_cabins: {
      id: "other_cabins",
      name: "Passenger Cabins",
      shortName: "Other Cabins",
      art: "other_cabins",
      desc: "Two half-open doors flank the crimson runner: Cabin 2 belongs to pianist Clara Moss; Cabin 3 belongs to Dr. Mira Sen.",
      hotspots: [
        { id: "hs_lena_bag", label: "Music Case", x: 16, y: 52, evidence: "ev_11", text: "Inside Clara's leather music case sits a folded ID card: 'LENA REED — Daughter of Daniel Reed.'" },
        { id: "hs_sheet", label: "Sheet Music", x: 19, y: 78, text: "A lullaby written in faint pencil: 'For Lena, when the trains go quiet. — Papa.'" },
        { id: "hs_mira_desk", label: "Letter", x: 81, y: 68, evidence: "ev_12", text: "An unsent confession letter sealed on Dr. Sen's desk. She admits Victor paid her debts to falsely claim Daniel was drunk!" },
        { id: "hs_pills", label: "Medicine", x: 88, y: 47, text: "Dr. Sen's amber bottle of sedatives for shaking hands. Almost empty — guilt keeps her awake." }
      ]
    },
    dining_room: {
      id: "dining_room",
      name: "Dining Room",
      shortName: "Dining Room",
      art: "dining_room",
      desc: "Crystal glasses softly chime with the swaying rails. Dr. Sen sits tense in the left booth; Conductor Thomas watches from the rear door.",
      hotspots: [
        { id: "hs_mira", label: "Dr. Sen", x: 25, y: 56, type: "person", suspect: "mira" },
        { id: "hs_schedule", label: "Plaque", x: 50, y: 34, text: "Brass route plaque: 'Express — No stops until 5:30 AM.' Yet someone penciled a question mark after the final stop." },
        { id: "hs_thomas", label: "Thomas", x: 67, y: 53, type: "person", suspect: "thomas" },
        { id: "hs_table", label: "Table", x: 80, y: 80, text: "Two wine glasses remain untouched from dinner. Victor folded his napkin neatly before heading back to his cabin." }
      ]
    },
    library: {
      id: "library",
      name: "Library",
      shortName: "Library",
      art: "library",
      desc: "Old paper, polished walnut, and rain against curved glass. Five crimson leather books stand out brightly along the middle shelf.",
      hotspots: [
        { id: "hs_bookshelf", label: "Red Books", x: 44, y: 48, type: "bookshelf" },
        { id: "hs_secret_door", label: "Secret Door", x: 58, y: 58, type: "secret_enter" },
        { id: "hs_lamp", label: "Green Lamp", x: 79, y: 57, text: "The brass base is still warm. Someone was reading here right before the midnight blackout." },
        { id: "hs_desk", label: "Ledger", x: 73, y: 80, text: "An old railway ledger lies open to the Harrow Bridge line. Page 17 has been sliced cleanly out with a razor." }
      ]
    },
    observation_lounge: {
      id: "observation_lounge",
      name: "Observation Lounge",
      shortName: "Lounge",
      art: "observation_lounge",
      desc: "Stormy pines blur past the curved panoramic windows. Arthur Cole watches from the crimson armchair while Clara sits near the parlor piano.",
      hotspots: [
        { id: "hs_blueprint", label: "Blueprint", x: 19, y: 42, flag: "foundBookshelfNote", text: "A framed blueprint of Car 4 — with a hidden pencil note taped to the corner: 'Behind the Library shelf. Pull the THIRD RED BOOK.'" },
        { id: "hs_arthur", label: "Arthur", x: 33, y: 66, type: "person", suspect: "arthur" },
        { id: "hs_window", label: "Rain Window", x: 59, y: 42, text: "No one could have jumped out at this speed and survived the rocks below. If Victor didn't jump, he's still on this train." },
        { id: "hs_lena", label: "Clara Moss", x: 81, y: 60, type: "person", suspect: "lena" }
      ]
    },
    kitchen: {
      id: "kitchen",
      name: "Kitchen",
      shortName: "Kitchen",
      art: "kitchen",
      desc: "Copper pans sway above the glowing coal stove. The cook rests in the pantry, leaving the steel prep counter quiet.",
      hotspots: [
        { id: "hs_stove", label: "Coal Stove", x: 26, y: 78, evidence: "ev_5", text: "A half-burned scrap peeks from the stove grate: \"...make them look at her. Get me the case.\" It matches the note in Victor's cabin!" },
        { id: "hs_list", label: "Cook's List", x: 54, y: 72, evidence: "ev_6", text: "The clipboard shows one cold roast tray, bread roll, and flask of water disappeared after midnight." },
        { id: "hs_knives", label: "Knife Rack", x: 70, y: 38, text: "Every kitchen knife is counted and clean. No blade was taken from here." },
        { id: "hs_service", label: "Service Door", x: 88, y: 62, text: "This narrow mahogany doorway leads straight back to the staff room and rear luggage car." }
      ]
    },
    staff_room: {
      id: "staff_room",
      name: "Staff Room",
      shortName: "Staff Room",
      art: "staff_room",
      desc: "Crew quarters smell of oil and wet wool. An open breaker box, a red-cross tin cabinet, brass keys, and a logbook tell tonight's real story.",
      hotspots: [
        { id: "hs_fuse", label: "Fuse Box", x: 22, y: 44, evidence: "ev_8", text: "The main breaker was pulled down by hand, not blown by rain. A white conductor's glove hangs caught on the steel door hinge." },
        { id: "hs_aid", label: "First-Aid", x: 53, y: 40, evidence: "ev_7", text: "A sterile roll of bandage and antiseptic are missing. A small drop of fresh crimson blood smudges the white tin lid." },
        { id: "hs_keylog", label: "Key Log", x: 67, y: 73, evidence: "ev_9", text: "The open logbook reads: 'Luggage Car unlocked — 12:03 AM — Key T.' Up on the pegboard, Key T's hook is bare!" },
        { id: "hs_locker", label: "Locker", x: 89, y: 74, text: "Inside Thomas Grey's iron locker: polished brass buttons, a spare timetable, and a thick envelope of cash." }
      ]
    },
    luggage_car: {
      id: "luggage_car",
      name: "Luggage Car",
      shortName: "Luggage Car",
      locked: true,
      art: "luggage_car",
      desc: "A bare bulb swings overhead. Steamer trunks line the wall, and beside the parted crimson curtain glints a silver food tray.",
      hotspots: [
        { id: "hs_trunks", label: "Trunks", x: 16, y: 75, text: "Brass-bound leather trunks stamped 'V. HALE' — packed hastily for a long trip abroad." },
        { id: "hs_coat", label: "Overcoat", x: 41, y: 50, text: "A completely dry wool overcoat hangs here. Whoever hid in this car never stepped into the storm." },
        { id: "hs_alcove", label: "Curtain", x: 64, y: 62, type: "victor_spot" },
        { id: "hs_rear", label: "Rear Door", x: 86, y: 52, text: "Bolted tightly from the inside. Outside lies only rain and dark steel tracks." }
      ]
    },
    secret_room: {
      id: "secret_room",
      name: "Secret Room",
      shortName: "Secret Room",
      hiddenUntil: "secretRoomOpen",
      art: "secret_room",
      desc: "Behind the hinged bookcase, a hidden room hums in warm lamplight. Red string links everyone aboard — and a locked iron suitcase waits on the floor.",
      hotspots: [
        { id: "hs_news", label: "Newspapers", x: 39, y: 24, evidence: "ev_10", text: "A framed newspaper dated 17 March, 12 years ago. Byline: Arthur Cole. It blamed signalman Daniel Reed for the crash." },
        { id: "hs_photos", label: "Photo Wall", x: 52, y: 46, text: "Portraits of Victor, Mira, Arthur, Thomas, and Lena — connected by red yarn to one shadowed silhouette whose face is scratched out." },
        { id: "hs_suitcase", label: "Suitcase", x: 45, y: 84, type: "suitcase" },
        { id: "hs_docs", label: "Old Files", x: 66, y: 69, evidence: "ev_13", text: "A torn police closing report from 12 years ago. No bridge check was ever requested. At the bottom sit YOUR initials: 'J.W.'" },
        { id: "hs_pen", label: "Brass Pen", x: 82, y: 46, flag: "foundPen", text: "A worn brass fountain pen rests in the inkwell. Engraved on the clip: 'J.W.' — you lost this pen twelve years ago. How did it get here?" }
      ]
    }
  };

  var SUSPECTS = {
    arthur: {
      id: "arthur",
      name: "Arthur Cole",
      role: "Journalist",
      portrait: "arthur",
      room: "observation_lounge",
      dinnerIntro: "Arthur Cole smirks over his whiskey glass. A headline hunter with sharp eyes and zero patience.",
      dinnerQ: "What brings a reporter onto this train?",
      dinnerA: "Same reason as everyone — a black ticket I didn't ask for. I write about scandals, Detective. This train smells like one.",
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
      dinnerIntro: "Clara Moss sits quietly at the table's edge, fingers resting like she's hearing a song no one else knows.",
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
      key: "true",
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
      key: "partial",
      badge: "PARTIAL ENDING",
      title: "A Half-Solved Night",
      lines: [
        { speaker: "Detective", portrait: "detective", text: "You exposed Victor Hale as the mastermind behind tonight's vanishing trick — and the dining car falls quiet." },
        { speaker: "Victor Hale", portrait: "victor", text: "\"Clever enough to find me,\" Victor mutters coldly. \"Wait until my lawyers walk into court without the full proof.\"" },
        { speaker: "Narrator", text: "Without the original crack report and every matching clue, Victor may face charges for the staged scene — while the truth of Harrow Bridge remains partly buried." }
      ]
    },
    bad_lena: {
      key: "bad",
      badge: "BAD ENDING",
      title: "The Wrong Arrest",
      lines: [
        { speaker: "Detective", portrait: "detective", text: "You point at Clara Moss — Lena Reed — and place her under arrest for Victor's disappearance." },
        { speaker: "Lena Reed", portrait: "lena", text: "Lena doesn't even fight the cuffs. She just stares at you with quiet heartbreak. \"First my father. Now me. You never did check the truth, Detective.\"" },
        { speaker: "Narrator", text: "From the shadows of the luggage car, a bandaged hand smiles behind the velvet curtain. The real guilty man walks free into the fog." }
      ]
    },
    bad_other: {
      key: "bad",
      badge: "BAD ENDING",
      title: "The Real Culprit Escapes",
      lines: [
        { speaker: "Detective", portrait: "detective", text: "You name the wrong culprit. Shock and shouting erupt across the dining car as the real staged crime stays hidden." },
        { speaker: "Narrator", text: "Minutes later, the truth slips through your fingers. Whoever orchestrated the midnight blackout stays one step ahead." }
      ]
    }
  };

  window.GAME_DATA = {
    ASSETS: ASSETS,
    PORTRAITS: PORTRAITS,
    EV_ICONS: EV_ICONS,
    EVIDENCE_ORDER: EVIDENCE_ORDER,
    EVIDENCE: EVIDENCE,
    DEDUCTIONS: DEDUCTIONS,
    ROOMS: ROOMS,
    ROOM_ORDER: ROOM_ORDER,
    SUSPECTS: SUSPECTS,
    BOARD: BOARD,
    ENDINGS: ENDINGS
  };
})();
