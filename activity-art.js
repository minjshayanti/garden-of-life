/*
 * activity-art.js — inline SVG illustrations for the activity objects.
 * window.ActivityArt[artKey] -> SVG markup string (viewBox 0 0 200 200).
 * Keys are referenced by Scenarios activity.art. Shared gradients are
 * injected once into a hidden <svg> (ids prefixed "aa-").
 */
(function (global) {
  'use strict';

  var DEFS =
    '<svg id="activity-art-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<radialGradient id="aa-cream" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#f1d9c4"/></radialGradient>' +
    '<radialGradient id="aa-pink" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffe1ec"/><stop offset="1" stop-color="#e98ab0"/></radialGradient>' +
    '<radialGradient id="aa-red" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ff9b8f"/><stop offset=".6" stop-color="#e2384d"/><stop offset="1" stop-color="#9e1b3a"/></radialGradient>' +
    '<radialGradient id="aa-blue" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#e3f1ff"/><stop offset="1" stop-color="#7da7e0"/></radialGradient>' +
    '<radialGradient id="aa-gold" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff3b0"/><stop offset="1" stop-color="#f0a531"/></radialGradient>' +
    '<radialGradient id="aa-lilac" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#f1e6ff"/><stop offset="1" stop-color="#9c82d8"/></radialGradient>' +
    '<linearGradient id="aa-leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b6e388"/><stop offset="1" stop-color="#3f9b5a"/></linearGradient>' +
    '<linearGradient id="aa-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98b5a"/><stop offset="1" stop-color="#7d4a2b"/></linearGradient>' +
    '<linearGradient id="aa-copper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb37a"/><stop offset="1" stop-color="#b5532c"/></linearGradient>' +
    '<linearGradient id="aa-coffee" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a86a3d"/><stop offset="1" stop-color="#5b3220"/></linearGradient>' +
    '<radialGradient id="aa-screen" cx="50%" cy="45%" r="65%"><stop offset="0" stop-color="#e9fff9"/><stop offset="1" stop-color="#5cc6b6"/></radialGradient>' +
    '<radialGradient id="aa-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff6c8" stop-opacity=".95"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></radialGradient>' +
    '</defs></svg>';

  function svg(body) {
    return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>';
  }

  var leaf = function (x, y, r, s) {
    return '<path transform="translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + (s || 1) + ')" d="M0,0 C8,-14 26,-14 34,0 C26,14 8,14 0,0Z" fill="url(#aa-leaf)" stroke="#2f7a45" stroke-width="1"/>';
  };

  var ART = {
    dog: svg(
      '<ellipse cx="100" cy="176" rx="74" ry="10" fill="#000" opacity=".12"/>' +
      '<path d="M150,96 C162,70 178,66 186,58" fill="none" stroke="#c76e93" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M46,118 C46,92 70,84 104,86 C138,88 152,100 150,124 C148,146 128,152 100,152 C70,152 46,144 46,118Z" fill="url(#aa-gold)" stroke="#b77a2a" stroke-width="2"/>' +
      '<path d="M60,146 L58,172 M84,150 L84,174 M118,150 L118,174 M140,144 L144,170" stroke="#b77a2a" stroke-width="10" stroke-linecap="round"/>' +
      '<path d="M150,112 C168,98 176,84 170,70" fill="none" stroke="#b77a2a" stroke-width="8" stroke-linecap="round"/>' +
      '<circle cx="54" cy="86" r="30" fill="url(#aa-gold)" stroke="#b77a2a" stroke-width="2"/>' +
      '<path d="M30,70 C14,74 14,104 28,106 C36,96 38,82 30,70Z" fill="url(#aa-coffee)"/>' +
      '<path d="M70,62 C84,56 92,82 82,92 C74,84 68,74 70,62Z" fill="url(#aa-coffee)"/>' +
      '<ellipse cx="34" cy="96" rx="10" ry="8" fill="url(#aa-cream)"/><circle cx="27" cy="92" r="4" fill="#3b2a24"/>' +
      '<circle cx="50" cy="80" r="4" fill="#3b2a24"/><circle cx="51" cy="78.5" r="1.4" fill="#fff"/>' +
      '<path d="M36,104 q6,8 14,4" fill="none" stroke="#3b2a24" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M46,106 q4,10 10,6" fill="#e86a9a"/>' +
      '<path d="M72,108 Q100,118 128,108" fill="none" stroke="#c76e93" stroke-width="6"/><circle cx="100" cy="116" r="5" fill="url(#aa-gold)" stroke="#c98128"/>' +
      leaf(150, 40, -30, 0.7) + '<g transform="translate(176 54)"><circle r="9" fill="url(#aa-pink)"/><circle r="3.5" fill="url(#aa-gold)"/></g>'),

    reels: svg(
      '<circle cx="100" cy="96" r="72" fill="url(#aa-glow)" opacity=".7"/>' +
      '<ellipse cx="100" cy="182" rx="50" ry="8" fill="#000" opacity=".12"/>' +
      '<rect x="56" y="20" width="88" height="156" rx="18" fill="#3b2a4a" stroke="#1f1530" stroke-width="2"/>' +
      '<rect x="63" y="34" width="74" height="126" rx="10" fill="url(#aa-pink)"/>' +
      '<path d="M88,76 L120,96 L88,116Z" fill="#fff" opacity=".95"/>' +
      '<rect x="88" y="25" width="24" height="4" rx="2" fill="#1f1530"/>' +
      '<g fill="url(#aa-red)"><path d="M150,58 c0,-8 10,-10 13,-3 c3,-7 13,-5 13,3 c0,9 -13,15 -13,19 c0,-4 -13,-10 -13,-19Z"/><path d="M26,96 c0,-6 8,-8 10,-2 c2,-6 10,-4 10,2 c0,7 -10,11 -10,14 c0,-3 -10,-7 -10,-14Z"/></g>' +
      '<g fill="#fff3b0"><path d="M160,118 l3,6 6,1 -5,4 2,6 -6,-4 -6,4 2,-6 -5,-4 6,-1Z"/><path d="M38,40 l3,6 6,1 -5,4 2,6 -6,-4 -6,4 2,-6 -5,-4 6,-1Z"/></g>' +
      '<path d="M70,148 L130,148" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/><path d="M70,148 L104,148" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'),

    calendar: svg(
      '<ellipse cx="100" cy="178" rx="72" ry="9" fill="#000" opacity=".12"/>' +
      '<rect x="32" y="44" width="136" height="128" rx="16" fill="url(#aa-cream)" stroke="#a97c4c" stroke-width="2"/>' +
      '<path d="M32,60 a16,16 0 0,1 16,-16 L152,44 a16,16 0 0,1 16,16 L168,78 L32,78Z" fill="url(#aa-red)"/>' +
      '<rect x="58" y="30" width="10" height="28" rx="5" fill="#7a5a4a"/><rect x="132" y="30" width="10" height="28" rx="5" fill="#7a5a4a"/>' +
      '<g fill="#d9c2a8"><rect x="48" y="92" width="20" height="16" rx="4"/><rect x="76" y="92" width="20" height="16" rx="4"/><rect x="132" y="92" width="20" height="16" rx="4"/>' +
      '<rect x="48" y="118" width="20" height="16" rx="4"/><rect x="104" y="118" width="20" height="16" rx="4"/><rect x="132" y="118" width="20" height="16" rx="4"/>' +
      '<rect x="48" y="144" width="20" height="16" rx="4"/><rect x="76" y="144" width="20" height="16" rx="4"/><rect x="104" y="144" width="20" height="16" rx="4"/></g>' +
      '<rect x="104" y="92" width="20" height="16" rx="4" fill="url(#aa-gold)"/><rect x="76" y="118" width="20" height="16" rx="4" fill="url(#aa-lilac)"/><rect x="132" y="144" width="20" height="16" rx="4" fill="url(#aa-pink)"/>' +
      '<path d="M104,100 l6,6 10,-12" fill="none" stroke="#6a3d08" stroke-width="3" stroke-linecap="round"/>' +
      leaf(158, 40, -40, 0.7) + '<g transform="translate(176 34)"><circle r="10" fill="url(#aa-pink)"/><circle r="4" fill="url(#aa-gold)"/></g>'),

    stocks: svg(
      '<circle cx="150" cy="44" r="30" fill="url(#aa-glow)"/>' +
      '<ellipse cx="100" cy="178" rx="74" ry="9" fill="#000" opacity=".12"/>' +
      '<rect x="26" y="52" width="148" height="116" rx="16" fill="url(#aa-screen)" stroke="#2a7a6f" stroke-width="3"/>' +
      '<g fill="#fff" opacity=".7"><rect x="44" y="120" width="16" height="34" rx="3"/><rect x="70" y="104" width="16" height="50" rx="3"/><rect x="96" y="112" width="16" height="42" rx="3"/><rect x="122" y="88" width="16" height="66" rx="3"/><rect x="148" y="74" width="12" height="80" rx="3"/></g>' +
      '<path d="M40,128 L72,100 L98,114 L128,80 L156,64" fill="none" stroke="#e2384d" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M142,58 L164,56 L160,78Z" fill="#e2384d"/>' +
      '<g transform="translate(164 30)"><path d="M0,-16 C10,-6 10,10 0,18 C-10,10 -10,-6 0,-16Z" fill="url(#aa-cream)" stroke="#a97c4c"/><circle cy="-2" r="4" fill="url(#aa-blue)"/><path d="M-5,16 L0,26 L5,16Z" fill="url(#aa-gold)"/></g>' +
      '<g fill="url(#aa-gold)" stroke="#c98128"><ellipse cx="44" cy="176" rx="14" ry="5"/><ellipse cx="44" cy="170" rx="14" ry="5"/><ellipse cx="44" cy="164" rx="14" ry="5"/></g>'),

    sleep: svg(
      '<circle cx="150" cy="44" r="18" fill="url(#aa-glow)"/>' +
      '<path d="M156,30 a16,16 0 1,0 6,26 a12,12 0 1,1 -6,-26Z" fill="#fff4c2"/>' +
      '<ellipse cx="100" cy="150" rx="78" ry="16" fill="#000" opacity=".12"/>' +
      '<path d="M24,138 C30,92 170,92 176,138 Q100,168 24,138Z" fill="url(#aa-blue)" stroke="#5a7fc0" stroke-width="2"/>' +
      '<path d="M40,132 C60,110 140,110 160,132" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>' +
      '<path d="M30,138 C40,60 160,60 170,138" fill="url(#aa-lilac)" opacity=".55" stroke="#8a6fcf" stroke-width="2"/>' +
      '<path d="M60,70 Q100,84 140,70 M50,92 Q100,108 150,92 M44,114 Q100,128 156,114" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/>' +
      '<ellipse cx="70" cy="128" rx="24" ry="11" fill="url(#aa-cream)"/>' +
      '<path d="M86,130 C110,118 150,120 160,134 Q120,146 86,138Z" fill="url(#aa-pink)"/>' +
      '<circle cx="118" cy="52" r="7" fill="none" stroke="#fff" stroke-width="2" opacity=".85"/>' +
      '<circle cx="100" cy="36" r="5" fill="none" stroke="#fff" stroke-width="2" opacity=".75"/>' +
      '<circle cx="88" cy="22" r="3.5" fill="none" stroke="#fff" stroke-width="2" opacity=".65"/>'),

    exercise: svg(
      '<ellipse cx="100" cy="168" rx="70" ry="10" fill="#000" opacity=".12"/>' +
      '<path d="M30,60 Q20,40 34,30 M170,60 Q182,40 166,30" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>' +
      '<rect x="62" y="92" width="76" height="10" rx="5" fill="#4f9b53"/>' +
      '<path d="M100,92 C96,70 110,52 128,48" fill="none" stroke="#4f9b53" stroke-width="5" stroke-linecap="round"/>' +
      leaf(126, 48, -20, 0.9) +
      '<circle cx="54" cy="112" r="38" fill="url(#aa-red)"/>' +
      '<circle cx="146" cy="112" r="38" fill="url(#aa-red)"/>' +
      '<ellipse cx="42" cy="98" rx="10" ry="6" fill="#fff" opacity=".55" transform="rotate(-30 42 98)"/>' +
      '<ellipse cx="134" cy="98" rx="10" ry="6" fill="#fff" opacity=".55" transform="rotate(-30 134 98)"/>' +
      '<path d="M20,150 q10,-8 20,0 M160,150 q10,-8 20,0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M100,30 q4,8 0,12 q-4,-4 0,-12Z" fill="#bfe6ff"/>'),

    coffee: svg(
      '<ellipse cx="100" cy="172" rx="72" ry="12" fill="#000" opacity=".12"/>' +
      '<path d="M98,92 C78,72 112,58 94,36 C88,26 98,16 108,14" fill="none" stroke="#7bbf6a" stroke-width="5" stroke-linecap="round"/>' +
      leaf(96, 64, 200, 0.8) + leaf(100, 46, -30, 0.7) +
      '<g transform="translate(108 14)">' +
      '<circle r="12" fill="url(#aa-pink)"/><circle r="5" fill="url(#aa-gold)"/></g>' +
      '<ellipse cx="100" cy="164" rx="66" ry="12" fill="url(#aa-cream)" stroke="#d9b49a" stroke-width="2"/>' +
      '<path d="M48,98 L152,98 C150,140 132,160 100,160 C68,160 50,140 48,98Z" fill="url(#aa-pink)" stroke="#c76e93" stroke-width="2"/>' +
      '<path d="M150,108 C178,104 180,140 146,142" fill="none" stroke="#c76e93" stroke-width="7"/>' +
      '<ellipse cx="100" cy="98" rx="52" ry="11" fill="url(#aa-coffee)" stroke="#c76e93" stroke-width="2"/>' +
      '<path d="M60,118 Q100,132 140,118" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>' +
      '<circle cx="76" cy="132" r="4" fill="#fff" opacity=".7"/><circle cx="124" cy="132" r="4" fill="#fff" opacity=".7"/><circle cx="100" cy="140" r="4" fill="#fff" opacity=".7"/>'),

    cook: svg(
      '<ellipse cx="96" cy="176" rx="70" ry="9" fill="#000" opacity=".12"/>' +
      '<path d="M60,170 C56,150 70,146 66,130 C80,142 82,150 78,170Z M96,172 C90,146 108,142 100,120 C120,138 118,152 114,172Z M128,170 C126,152 138,148 136,134 C150,146 150,156 146,170Z" fill="#ff8a5c" opacity=".9"/>' +
      '<path d="M70,170 C70,158 76,154 74,146 C82,154 82,162 80,170Z M104,172 C102,156 110,150 108,140 C116,152 116,162 112,172Z" fill="#ffd36e"/>' +
      '<ellipse cx="96" cy="118" rx="76" ry="26" fill="url(#aa-copper)" stroke="#8a3f20" stroke-width="2"/>' +
      '<ellipse cx="96" cy="112" rx="64" ry="18" fill="#3b2a24"/>' +
      '<path d="M168,112 L196,100" stroke="url(#aa-wood)" stroke-width="10" stroke-linecap="round"/>' +
      '<path d="M54,112 C50,96 72,90 84,98 C96,86 128,90 132,104 C146,108 138,124 120,122 C104,130 70,128 54,112Z" fill="#fffaf0"/>' +
      '<circle cx="96" cy="108" r="15" fill="url(#aa-gold)"/>' +
      '<g stroke="#ffd36e" stroke-width="3" stroke-linecap="round" opacity=".85"><path d="M96,78 v-12"/><path d="M118,84 l8,-9"/><path d="M74,84 l-8,-9"/></g>'),

    grab: svg(
      '<ellipse cx="100" cy="178" rx="58" ry="9" fill="#000" opacity=".12"/>' +
      '<path d="M54,92 L146,92 L156,176 L44,176Z" fill="#e8c79a" stroke="#a97c4c" stroke-width="2"/>' +
      '<path d="M54,92 L64,104 L74,92 L84,104 L94,92 L104,104 L114,92 L124,104 L134,92 L146,92" fill="none" stroke="#a97c4c" stroke-width="2"/>' +
      '<path d="M70,130 Q100,148 130,130" fill="none" stroke="#a97c4c" stroke-width="2" opacity=".6"/>' +
      '<path d="M58,92 C50,64 92,48 110,70 C122,54 150,66 140,92Z" fill="url(#aa-gold)" stroke="#c98128" stroke-width="2"/>' +
      '<path d="M74,72 q8,10 4,20 M96,66 q8,12 4,26 M120,70 q8,10 2,22" fill="none" stroke="#c98128" stroke-width="2"/>' +
      '<circle cx="146" cy="50" r="22" fill="url(#aa-red)"/>' +
      '<path d="M146,28 q2,-10 8,-14" stroke="#6b4a2b" stroke-width="3" fill="none"/>' + leaf(150, 24, -40, 0.5) +
      '<path d="M168,44 C188,30 196,46 182,52 C194,58 184,70 170,58" fill="#fff" opacity=".9" stroke="#bcd" stroke-width="1"/>' +
      '<path d="M124,44 C104,30 96,46 110,52 C98,58 108,70 122,58" fill="#fff" opacity=".9" stroke="#bcd" stroke-width="1"/>'),

    skip: svg(
      '<ellipse cx="100" cy="150" rx="82" ry="22" fill="#000" opacity=".1"/>' +
      '<ellipse cx="100" cy="140" rx="80" ry="24" fill="url(#aa-cream)" stroke="#d6b79c" stroke-width="2"/>' +
      '<ellipse cx="100" cy="138" rx="56" ry="15" fill="none" stroke="#e9c9ad" stroke-width="2"/>' +
      '<path d="M40,108 L40,160 M34,108 v14 M46,108 v14" stroke="#c8c3d6" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M162,106 C170,118 166,132 160,134 L160,162" stroke="#c8c3d6" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<g transform="translate(102 112)">' +
      '<path d="M0,0 C-26,-34 -50,-6 -30,8 C-46,22 -20,34 0,4Z" fill="url(#aa-lilac)" stroke="#7d64c9" stroke-width="1.5"/>' +
      '<path d="M0,0 C26,-34 50,-6 30,8 C46,22 20,34 0,4Z" fill="url(#aa-pink)" stroke="#c76e93" stroke-width="1.5"/>' +
      '<ellipse cx="0" cy="4" rx="3" ry="12" fill="#5b3a6e"/>' +
      '<path d="M-1,-8 q-6,-14 -12,-16 M1,-8 q6,-14 12,-16" stroke="#5b3a6e" stroke-width="1.5" fill="none"/></g>' +
      '<path d="M150,40 C160,60 140,70 150,90" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 6" opacity=".7"/>' +
      leaf(140, 30, 30, 0.6)),

    work: svg(
      '<ellipse cx="100" cy="176" rx="80" ry="10" fill="#000" opacity=".12"/>' +
      '<path d="M40,82 L160,82 L160,148 L40,148Z" fill="#4a4370" stroke="#2e2850" stroke-width="3" rx="6"/>' +
      '<rect x="48" y="90" width="104" height="50" fill="url(#aa-screen)"/>' +
      '<path d="M56,130 L76,116 L92,124 L112,104 L128,112 L144,96" fill="none" stroke="#2a9d8f" stroke-width="3"/>' +
      '<circle cx="144" cy="96" r="4" fill="#ff8fc7"/>' +
      '<path d="M24,148 L176,148 L188,166 L12,166Z" fill="#8a82b8" stroke="#2e2850" stroke-width="2"/>' +
      '<path d="M160,86 C180,70 176,46 196,36" fill="none" stroke="#4f9b53" stroke-width="4" stroke-linecap="round"/>' +
      leaf(172, 64, -60, 0.6) + leaf(186, 44, 10, 0.6) +
      '<circle cx="196" cy="34" r="6" fill="url(#aa-pink)"/>' +
      '<path d="M40,84 C24,66 30,44 14,32" fill="none" stroke="#4f9b53" stroke-width="4" stroke-linecap="round"/>' +
      leaf(28, 56, 210, 0.6)),

    study: svg(
      '<ellipse cx="100" cy="176" rx="80" ry="10" fill="#000" opacity=".12"/>' +
      '<path d="M100,118 C80,104 46,104 18,112 L18,166 C46,158 80,158 100,172 C120,158 154,158 182,166 L182,112 C154,104 120,104 100,118Z" fill="url(#aa-cream)" stroke="#a97c4c" stroke-width="2"/>' +
      '<path d="M100,118 L100,172" stroke="#a97c4c" stroke-width="2"/>' +
      '<path d="M30,128 q30,-8 58,2 M30,142 q30,-8 58,2 M112,130 q30,-10 58,-2 M112,144 q30,-10 58,-2" stroke="#c9a98a" stroke-width="2" fill="none"/>' +
      '<path d="M100,116 C98,90 120,70 116,40" fill="none" stroke="#c9a98a" stroke-width="2" stroke-dasharray="4 5"/>' +
      '<g fill="url(#aa-blue)" stroke="#4f7fd6" stroke-width="1.5">' +
      '<path d="M116,40 c-12,-14 -26,-4 -18,4 c-10,2 -6,12 4,8 c4,6 14,-2 14,-12Z"/>' +
      '<path d="M140,62 c10,-12 22,-2 16,4 c8,2 4,10 -4,8 c-4,4 -12,-2 -12,-12Z"/>' +
      '<path d="M76,58 c-8,-10 -18,-2 -12,4 c-6,2 -4,8 4,6 c2,4 10,-2 8,-10Z"/></g>' +
      '<circle cx="62" cy="34" r="4" fill="#fff3b0"/><circle cx="160" cy="30" r="3" fill="#fff3b0"/>'),

    relax: svg(
      '<ellipse cx="100" cy="150" rx="88" ry="22" fill="url(#aa-blue)" opacity=".7"/>' +
      '<path d="M18,150 Q100,182 182,150" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>' +
      '<path d="M30,146 C30,124 170,124 170,146 C170,160 30,160 30,146Z M100,146 L170,136" fill="url(#aa-leaf)" stroke="#2f7a45" stroke-width="2"/>' +
      '<path d="M100,146 L44,134 M100,146 L70,128 M100,146 L130,128 M100,146 L156,134" stroke="#2f7a45" stroke-width="1.5" opacity=".6"/>' +
      '<path d="M106,144 L112,56" stroke="#7d4a2b" stroke-width="4"/>' +
      '<path d="M50,72 C60,30 164,30 174,72 C160,64 146,64 134,72 C122,62 104,62 92,72 C80,64 64,64 50,72Z" fill="url(#aa-pink)" stroke="#c76e93" stroke-width="2"/>' +
      '<path d="M112,40 L92,72 M112,40 L134,72" stroke="#c76e93" stroke-width="1.5" opacity=".6"/>' +
      '<ellipse cx="74" cy="138" rx="18" ry="8" fill="url(#aa-cream)"/>' +
      '<path d="M86,138 Q120,126 150,138 Q120,148 86,142Z" fill="url(#aa-gold)"/>'),

    lunch: svg(
      '<ellipse cx="100" cy="160" rx="84" ry="18" fill="#000" opacity=".1"/>' +
      '<ellipse cx="100" cy="150" rx="84" ry="24" fill="url(#aa-cream)" stroke="#d6b79c" stroke-width="2"/>' +
      '<path d="M64,140 C40,140 30,96 52,80 C62,72 84,76 88,92 C96,110 88,140 64,140Z" fill="url(#aa-red)"/>' +
      '<g fill="#ffe08a"><circle cx="52" cy="98" r="2"/><circle cx="66" cy="92" r="2"/><circle cx="58" cy="112" r="2"/><circle cx="74" cy="108" r="2"/><circle cx="64" cy="126" r="2"/><circle cx="78" cy="124" r="2"/></g>' +
      '<path d="M54,80 C60,66 76,66 82,80 C74,74 62,74 54,80Z" fill="#4f9b53"/>' +
      '<path d="M120,146 C100,146 96,112 112,100 C110,84 132,84 132,100 C148,112 142,146 120,146Z" fill="url(#aa-leaf)" stroke="#2f7a45" stroke-width="1.5"/>' +
      '<path d="M124,86 q4,-12 12,-14" stroke="#6b4a2b" stroke-width="3" fill="none"/>' +
      '<g fill="url(#aa-lilac)" stroke="#7d64c9" stroke-width="1"><circle cx="152" cy="118" r="10"/><circle cx="166" cy="124" r="10"/><circle cx="158" cy="134" r="10"/><circle cx="172" cy="138" r="9"/><circle cx="146" cy="134" r="9"/></g>'),

    walk: svg(
      '<path d="M40,190 C60,150 150,150 120,110 C96,80 140,70 150,54" fill="none" stroke="#f3dcb0" stroke-width="26" stroke-linecap="round"/>' +
      '<path d="M40,190 C60,150 150,150 120,110 C96,80 140,70 150,54" fill="none" stroke="#e2c08a" stroke-width="2" stroke-dasharray="2 14"/>' +
      '<g fill="#a97c4c" opacity=".8"><ellipse cx="62" cy="172" rx="5" ry="8" transform="rotate(30 62 172)"/><ellipse cx="86" cy="158" rx="5" ry="8" transform="rotate(60 86 158)"/><ellipse cx="114" cy="146" rx="5" ry="8" transform="rotate(80 114 146)"/><ellipse cx="124" cy="122" rx="5" ry="8" transform="rotate(10 124 122)"/></g>' +
      '<path d="M156,56 L156,22" stroke="#7d4a2b" stroke-width="6"/>' +
      '<circle cx="156" cy="20" r="26" fill="url(#aa-leaf)"/>' +
      '<g fill="url(#aa-red)"><circle cx="146" cy="14" r="5"/><circle cx="166" cy="24" r="5"/><circle cx="154" cy="32" r="4"/></g>' +
      '<g fill="url(#aa-pink)"><circle cx="30" cy="110" r="10"/><circle cx="20" cy="130" r="8"/><circle cx="176" cy="150" r="10"/></g>' +
      '<g fill="url(#aa-gold)"><circle cx="30" cy="110" r="4"/><circle cx="20" cy="130" r="3"/><circle cx="176" cy="150" r="4"/></g>'),

    friends: svg(
      '<ellipse cx="100" cy="178" rx="70" ry="9" fill="#000" opacity=".12"/>' +
      '<path d="M100,176 C100,140 60,130 56,96 M100,176 C100,130 100,110 100,80 M100,176 C100,140 140,130 144,96" fill="none" stroke="#4f9b53" stroke-width="5" stroke-linecap="round"/>' +
      leaf(70, 150, 200, 0.8) + leaf(128, 148, -20, 0.8) +
      '<g transform="translate(56 88)"><path d="M-22,0 C-24,-30 -8,-32 0,-18 C8,-32 24,-30 22,0 C16,16 -16,16 -22,0Z" fill="url(#aa-pink)" stroke="#c76e93" stroke-width="2"/></g>' +
      '<g transform="translate(100 70)"><path d="M-24,0 C-26,-32 -8,-34 0,-20 C8,-34 26,-32 24,0 C18,18 -18,18 -24,0Z" fill="url(#aa-gold)" stroke="#c98128" stroke-width="2"/></g>' +
      '<g transform="translate(144 88)"><path d="M-22,0 C-24,-30 -8,-32 0,-18 C8,-32 24,-30 22,0 C16,16 -16,16 -22,0Z" fill="url(#aa-lilac)" stroke="#7d64c9" stroke-width="2"/></g>' +
      '<path d="M100,30 C92,18 76,26 86,38 L100,50 L114,38 C124,26 108,18 100,30Z" fill="url(#aa-red)" opacity=".9"/>' +
      '<g fill="#fff3b0"><circle cx="40" cy="40" r="3"/><circle cx="160" cy="46" r="3"/><circle cx="130" cy="20" r="2"/></g>'),

    home: svg(
      '<ellipse cx="100" cy="178" rx="74" ry="10" fill="#000" opacity=".12"/>' +
      '<path d="M40,176 C20,120 50,60 104,60 C154,60 180,104 166,140 C156,166 120,172 104,150 C90,132 104,110 120,116" fill="url(#aa-pink)" stroke="#c76e93" stroke-width="3"/>' +
      '<path d="M104,60 C154,60 180,104 166,140 C156,166 120,172 104,150 C90,132 104,110 120,116 C132,120 132,136 122,138" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/>' +
      '<path d="M52,176 L52,120 L84,96 L116,120 L116,176Z" fill="url(#aa-cream)" stroke="#a97c4c" stroke-width="2"/>' +
      '<path d="M44,124 L84,90 L124,124" fill="none" stroke="#c76e93" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<rect x="72" y="138" width="22" height="38" rx="11" fill="url(#aa-wood)"/>' +
      '<circle cx="84" cy="118" r="8" fill="url(#aa-gold)" stroke="#a97c4c" stroke-width="2"/>' +
      '<circle cx="84" cy="118" r="18" fill="url(#aa-glow)" opacity=".7"/>' +
      '<path d="M100,96 L100,80 L108,80 L108,102" fill="#a97c4c"/>' +
      '<path d="M104,78 q-6,-10 2,-18 q8,-8 2,-18" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>'),

    eatout: svg(
      '<ellipse cx="100" cy="182" rx="76" ry="8" fill="#000" opacity=".12"/>' +
      '<path d="M30,60 L170,60 L184,92 L16,92Z" fill="#fff" stroke="#d94d97" stroke-width="2"/>' +
      '<path d="M44,60 L36,92 M72,60 L68,92 M100,60 L100,92 M128,60 L132,92 M156,60 L164,92" stroke="#ff8fc7" stroke-width="12"/>' +
      '<path d="M16,92 q14,12 28,0 q14,12 28,0 q14,12 28,0 q14,12 28,0 q14,12 28,0 q14,12 28,0" fill="#ff8fc7" stroke="#d94d97" stroke-width="2"/>' +
      '<path d="M30,60 L30,180 M170,60 L170,180" stroke="#7d4a2b" stroke-width="4"/>' +
      '<ellipse cx="100" cy="146" rx="56" ry="12" fill="url(#aa-cream)" stroke="#a97c4c" stroke-width="2"/>' +
      '<path d="M100,158 L100,182 M84,182 L116,182" stroke="#7d4a2b" stroke-width="4"/>' +
      '<ellipse cx="78" cy="142" rx="16" ry="5" fill="#fff" stroke="#d6b79c"/><ellipse cx="122" cy="142" rx="16" ry="5" fill="#fff" stroke="#d6b79c"/>' +
      '<circle cx="78" cy="138" r="6" fill="url(#aa-red)"/><circle cx="122" cy="138" r="6" fill="url(#aa-leaf)"/>' +
      '<path d="M100,118 L100,134" stroke="#c98128" stroke-width="2"/><ellipse cx="100" cy="114" rx="5" ry="8" fill="url(#aa-gold)"/><circle cx="100" cy="114" r="16" fill="url(#aa-glow)"/>'),

    order: svg(
      '<ellipse cx="100" cy="180" rx="56" ry="8" fill="#000" opacity=".12"/>' +
      '<path d="M50,96 C14,64 18,40 46,58 C40,30 70,36 74,80" fill="#fff" stroke="#bcd" stroke-width="2"/>' +
      '<path d="M150,96 C186,64 182,40 154,58 C160,30 130,36 126,80" fill="#fff" stroke="#bcd" stroke-width="2"/>' +
      '<path d="M50,90 L150,90 L150,150 L50,150Z" fill="#e8c79a" stroke="#a97c4c" stroke-width="2"/>' +
      '<path d="M50,90 L70,74 L170,74 L150,90Z" fill="#f3d9b0" stroke="#a97c4c" stroke-width="2"/>' +
      '<path d="M150,90 L170,74 L170,134 L150,150Z" fill="#cfa877" stroke="#a97c4c" stroke-width="2"/>' +
      '<path d="M86,112 C96,100 110,100 116,112 C122,124 106,134 98,128" fill="none" stroke="#d94d97" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M78,56 L122,56 L100,16Z" fill="url(#aa-gold)" stroke="#c98128" stroke-width="2"/>' +
      '<path d="M78,56 Q100,64 122,56" fill="none" stroke="#c98128" stroke-width="5"/>' +
      '<g fill="url(#aa-red)"><circle cx="96" cy="44" r="4"/><circle cx="106" cy="34" r="3.5"/><circle cx="104" cy="48" r="3"/></g>' +
      '<path d="M60,170 q10,-10 20,0 q10,10 20,0 q10,-10 20,0 q10,10 20,0" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>'),

    read: svg(
      '<circle cx="100" cy="70" r="60" fill="url(#aa-glow)" opacity=".7"/>' +
      '<ellipse cx="100" cy="178" rx="80" ry="10" fill="#000" opacity=".12"/>' +
      '<path d="M100,128 C80,114 46,114 18,122 L18,172 C46,164 80,164 100,178 C120,164 154,164 182,172 L182,122 C154,114 120,114 100,128Z" fill="url(#aa-lilac)" stroke="#5b4a9a" stroke-width="2"/>' +
      '<path d="M100,124 C82,112 52,112 26,118 L26,164 C52,158 82,158 100,170 C118,158 148,158 174,164 L174,118 C148,112 118,112 100,124Z" fill="url(#aa-cream)"/>' +
      '<path d="M100,124 L100,170" stroke="#a97c4c" stroke-width="2"/>' +
      '<g fill="#fff3b0"><path d="M100,26 l4,10 10,1 -8,7 3,10 -9,-6 -9,6 3,-10 -8,-7 10,-1Z"/><path d="M58,56 l3,6 6,1 -5,4 2,6 -6,-4 -6,4 2,-6 -5,-4 6,-1Z"/><path d="M144,52 l3,6 6,1 -5,4 2,6 -6,-4 -6,4 2,-6 -5,-4 6,-1Z"/></g>' +
      '<g fill="#fff" opacity=".8"><circle cx="80" cy="94" r="2.5"/><circle cx="122" cy="88" r="2.5"/><circle cx="100" cy="104" r="2"/></g>'),

    tv: svg(
      '<ellipse cx="100" cy="182" rx="72" ry="8" fill="#000" opacity=".12"/>' +
      '<path d="M30,60 C26,40 50,34 60,44 C74,26 126,26 140,44 C150,34 174,40 170,60 L174,170 C140,180 60,180 26,170Z" fill="url(#aa-wood)" stroke="#5b3220" stroke-width="2"/>' +
      '<path d="M44,80 C80,90 120,90 156,80" fill="none" stroke="#5b3220" stroke-width="2" opacity=".4"/>' +
      '<rect x="48" y="70" width="104" height="80" rx="20" fill="url(#aa-screen)" stroke="#3b2a24" stroke-width="4"/>' +
      '<path d="M80,112 C92,96 116,96 126,110 L138,100 L136,122 L126,114 C116,128 92,128 80,112Z" fill="url(#aa-gold)" stroke="#c98128" stroke-width="1.5"/>' +
      '<circle cx="92" cy="108" r="2.5" fill="#3b2a24"/>' +
      '<g fill="none" stroke="#fff" stroke-width="2" opacity=".8"><circle cx="70" cy="92" r="4"/><circle cx="64" cy="80" r="3"/></g>' +
      '<path d="M84,30 L100,48 L116,24" fill="none" stroke="#3b2a24" stroke-width="3" stroke-linecap="round"/>' +
      leaf(46, 44, 220, 0.6) + leaf(156, 44, -40, 0.6))
  };

  function injectDefs() {
    if (document.getElementById('activity-art-defs')) return;
    var holder = document.createElement('div');
    holder.innerHTML = DEFS;
    document.body.appendChild(holder.firstChild);
  }
  if (document.body) injectDefs(); else document.addEventListener('DOMContentLoaded', injectDefs);

  global.ActivityArt = ART;
})(window);
