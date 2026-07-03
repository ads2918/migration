// SVG sprite generation — all drawings use a 128×64 art space.
// Each bird has wings-up and wings-down variants for flap animation.

export function getBirdSVG(id, wingsDown) {
  switch (id) {
    case 'tern':        return ternSVG(wingsDown)
    case 'goose':       return gooseSVG(wingsDown)
    case 'hummingbird': return hummingbirdSVG(wingsDown)
    case 'crane':       return craneSVG(wingsDown)
    case 'osprey':      return ospreySVG(wingsDown)
    case 'falcon':      return falconSVG(wingsDown)
    default:            return ternSVG(wingsDown)
  }
}

export function getBirdBlobURL(id, wingsDown) {
  const svg = getBirdSVG(id, wingsDown)
  return URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
}

// ── Arctic Tern ───────────────────────────────────────────────────────────────
// White seabird: grey swept wings, black cap, orange-red beak, forked tail
function ternSVG(wd) {
  const tipY = wd ? 55 : 7       // where wing tip ends vertically
  const midY = wd ? 45 : 18      // mid-wing Y

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 64" width="128" height="64">

  <!-- Forked tail -->
  <path d="M 17,35 L 1,22 L 13,33 L 1,47 Z"
    fill="#e0e0e0" stroke="#1a1a1a" stroke-width="1.8" stroke-linejoin="round"/>

  <!-- Wing primary feathers – darkest grey, outermost band -->
  <path d="M 22,34 C 42,${midY-3} 70,${tipY-2} 106,${tipY}
           C 90,${tipY+8} 52,${midY+6} 22,34 Z"
    fill="#555" stroke="#1a1a1a" stroke-width="2" stroke-linejoin="round"/>

  <!-- Wing secondary feathers – medium grey -->
  <path d="M 22,34 C 38,${midY+1} 62,${tipY+5} 90,${tipY+4}
           C 76,${tipY+10} 46,${midY+8} 22,34 Z"
    fill="#909090"/>

  <!-- Wing covert feathers – light grey -->
  <path d="M 22,34 C 32,${midY+4} 52,${tipY+8} 72,${tipY+7}
           C 60,${tipY+12} 36,${midY+10} 22,34 Z"
    fill="#c0c0c0"/>

  <!-- Body -->
  <path d="M 17,35 C 20,23 38,17 63,20 C 75,22 85,28 85,35
           C 75,42 41,44 18,42 C 15,40 14,38 17,35 Z"
    fill="#f4f4f4" stroke="#1a1a1a" stroke-width="2.2" stroke-linejoin="round"/>

  <!-- Belly shadow -->
  <path d="M 22,42 C 40,47 64,46 78,40 C 64,44 40,44 22,42 Z"
    fill="#c8c8c8"/>

  <!-- Head -->
  <ellipse cx="89" cy="28" rx="14" ry="13"
    fill="#f4f4f4" stroke="#1a1a1a" stroke-width="2"/>

  <!-- Black cap – clipped inside head -->
  <defs><clipPath id="tc"><ellipse cx="89" cy="28" rx="15" ry="14"/></clipPath></defs>
  <rect x="74" y="12" width="30" height="17" fill="#111" clip-path="url(#tc)"/>

  <!-- Beak – bright red-orange, long and pointed -->
  <path d="M 102,24 L 128,27.5 L 102,31 Z"
    fill="#EE3300" stroke="#1a1a1a" stroke-width="1.6" stroke-linejoin="round"/>
  <line x1="102" y1="27.5" x2="126" y2="27.5" stroke="#aa2200" stroke-width="0.8"/>

  <!-- Eye -->
  <circle cx="93" cy="24" r="4.2" fill="#111"/>
  <circle cx="94.5" cy="22.5" r="1.7" fill="#fff"/>
</svg>`
}

// ── Canada Goose ─────────────────────────────────────────────────────────────
// Tan/brown body, layered dark wings, long black neck, white chin strap
function gooseSVG(wd) {
  const tipY = wd ? 55 : 8
  const midY = wd ? 45 : 21

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 64" width="128" height="64">

  <!-- Tail fan -->
  <path d="M 14,36 C 7,29 3,35 5,44 C 8,49 14,43 14,36 Z"
    fill="#2a1a04" stroke="#1a1a1a" stroke-width="1.8"/>

  <!-- Wing primaries – near-black -->
  <path d="M 18,35 C 38,${midY-3} 66,${tipY-2} 102,${tipY}
           C 86,${tipY+8} 50,${midY+6} 18,35 Z"
    fill="#1e1204" stroke="#1a1a1a" stroke-width="2" stroke-linejoin="round"/>

  <!-- Wing secondaries – dark brown -->
  <path d="M 18,35 C 34,${midY+2} 60,${tipY+5} 88,${tipY+4}
           C 74,${tipY+10} 44,${midY+8} 18,35 Z"
    fill="#5e3e14"/>

  <!-- Wing coverts – warm medium brown -->
  <path d="M 18,35 C 30,${midY+5} 52,${tipY+8} 74,${tipY+7}
           C 62,${tipY+12} 36,${midY+10} 18,35 Z"
    fill="#9a6a28"/>

  <!-- Feather edge highlight line -->
  <path d="M 22,${wd?44:26} C 40,${wd?46:23} 60,${wd?48:22} 78,${wd?49:23}"
    fill="none" stroke="#c89040" stroke-width="1" stroke-opacity="0.55"/>

  <!-- Body -->
  <path d="M 14,36 C 16,22 35,16 59,19 C 71,21 80,28 80,36
           C 70,44 37,47 17,44 C 13,42 12,39 14,36 Z"
    fill="#c8a050" stroke="#1a1a1a" stroke-width="2.2" stroke-linejoin="round"/>

  <!-- Belly lighter -->
  <path d="M 20,44 C 38,49 60,48 74,42 C 60,46 38,46 20,44 Z"
    fill="#d8b865"/>

  <!-- Black neck -->
  <path d="M 68,27 C 71,20 74,13 80,8 C 85,5 90,7 90,15
           C 90,22 86,27 81,30 C 77,32 71,31 68,27 Z"
    fill="#111" stroke="#1a1a1a" stroke-width="2" stroke-linejoin="round"/>

  <!-- White chin / cheek strap -->
  <ellipse cx="78" cy="24" rx="5.5" ry="9" transform="rotate(-8,78,24)"
    fill="#f0f0f0" stroke="#1a1a1a" stroke-width="1"/>

  <!-- Head -->
  <ellipse cx="85" cy="12" rx="13" ry="12"
    fill="#1a1a1a" stroke="#1a1a1a" stroke-width="2"/>
  <!-- Subtle highlight on head -->
  <ellipse cx="82" cy="9" rx="8" ry="5" fill="#333"/>

  <!-- Beak -->
  <path d="M 97,9 L 118,12 L 97,15 Z"
    fill="#2c2c2c" stroke="#1a1a1a" stroke-width="1.5" stroke-linejoin="round"/>
  <line x1="97" y1="12" x2="116" y2="12" stroke="#111" stroke-width="0.8"/>

  <!-- Eye -->
  <circle cx="89" cy="10" r="4" fill="#2a2a2a"/>
  <circle cx="90.5" cy="8.5" r="1.6" fill="#fff"/>
</svg>`
}

// ── Ruby-throated Hummingbird ─────────────────────────────────────────────────
// Iridescent green body, ruby red throat, very long beak, blurred wing ovals
function hummingbirdSVG(wd) {
  const wcy   = wd ? 40 : 14
  const wcx   = 38
  const wbody = 28
  const wCY   = (wcy + wbody) / 2
  const wRY   = Math.abs(wcy - wbody) / 2 + 9
  const rot   = wd ? '18' : '-22'

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 64" width="128" height="64">

  <!-- Wing – semi-transparent oval (fast wingbeat = blur effect) -->
  <ellipse cx="${wcx}" cy="${wCY}" rx="21" ry="${wRY}"
    transform="rotate(${rot},${wcx},${wCY})"
    fill="#88ddee" fill-opacity="0.5" stroke="#2299bb" stroke-width="1.2"/>
  <ellipse cx="${wcx - 2}" cy="${wCY - 2}" rx="14" ry="${Math.max(4, wRY - 5)}"
    transform="rotate(${rot},${wcx-2},${wCY-2})"
    fill="#bbf0ff" fill-opacity="0.28"/>

  <!-- Short tail -->
  <path d="M 11,31 L 1,22 L 9,30 L 1,40 Z"
    fill="#0d4422" stroke="#0a3320" stroke-width="1.5" stroke-linejoin="round"/>

  <!-- Body -->
  <path d="M 11,31 C 13,22 23,17 43,20 C 55,22 66,27 66,32
           C 60,39 31,41 13,37 C 10,35 9,33 11,31 Z"
    fill="#22aa55" stroke="#1a1a1a" stroke-width="2.2" stroke-linejoin="round"/>

  <!-- Iridescent back sheen -->
  <path d="M 16,23 C 28,19 46,19 58,22 C 46,19 26,20 16,23 Z"
    fill="#66ee99" fill-opacity="0.6"/>

  <!-- Ruby throat -->
  <path d="M 29,33 C 31,25 38,21 46,23 C 52,25 56,31 54,36
           C 50,40 33,40 29,36 Z"
    fill="#CC1133" stroke="#880022" stroke-width="1.2" stroke-linejoin="round"/>
  <!-- Throat bright highlight -->
  <path d="M 33,28 C 37,25 42,24 46,26 C 41,24 36,25 33,28 Z"
    fill="#FF5577" fill-opacity="0.55"/>

  <!-- Head -->
  <ellipse cx="71" cy="26" rx="13" ry="12"
    fill="#22aa55" stroke="#1a1a1a" stroke-width="2"/>
  <!-- Head sheen -->
  <ellipse cx="68" cy="22" rx="7" ry="5" fill="#55dd88" fill-opacity="0.55"/>

  <!-- Dark eye mask -->
  <ellipse cx="72" cy="23" rx="8" ry="4.5" transform="rotate(-10,72,23)"
    fill="#0d2a14"/>

  <!-- Long thin beak -->
  <path d="M 83,22 L 128,25.5 L 83,29 Z"
    fill="#111" stroke="#1a1a1a" stroke-width="1.3" stroke-linejoin="round"/>
  <line x1="83" y1="25.5" x2="126" y2="25.5" stroke="#333" stroke-width="0.5"/>

  <!-- Eye -->
  <circle cx="75" cy="22" r="4" fill="#111"/>
  <circle cx="76.5" cy="20.5" r="1.6" fill="#fff"/>
</svg>`
}

// ── Whooping Crane ────────────────────────────────────────────────────────────
// Tall white bird: black wingtips, red-black crown/mask, long orange beak
function craneSVG(wd) {
  const tipY = wd ? 55 : 8
  const midY = wd ? 46 : 20

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 64" width="128" height="64">

  <!-- Tail fan -->
  <path d="M 14,34 L 1,24 L 11,32 L 1,44 Z"
    fill="#eeeeee" stroke="#aaa" stroke-width="1.2" stroke-linejoin="round"/>

  <!-- Wing primaries – black tips (outermost) -->
  <path d="M 20,34 C 44,${midY-3} 76,${tipY-3} 112,${tipY}
           C 94,${tipY+8} 56,${midY+5} 20,34 Z"
    fill="#111" stroke="#000" stroke-width="1.8" stroke-linejoin="round"/>

  <!-- Wing secondaries – pure white -->
  <path d="M 20,34 C 38,${midY+1} 66,${tipY+4} 92,${tipY+3}
           C 78,${tipY+9} 48,${midY+7} 20,34 Z"
    fill="#f0f0f0"/>

  <!-- Wing coverts – bright white -->
  <path d="M 20,34 C 32,${midY+4} 56,${tipY+7} 76,${tipY+6}
           C 64,${tipY+11} 40,${midY+9} 20,34 Z"
    fill="#ffffff"/>

  <!-- Black wingtip re-accent on leading edge -->
  <path d="M 86,${tipY+2} C 96,${tipY-1} 112,${tipY} C 100,${tipY+6} 86,${tipY+5} Z"
    fill="#1a1a1a"/>

  <!-- Body – sleek white -->
  <path d="M 15,35 C 18,25 34,20 58,23 C 70,25 78,31 76,37
           C 68,43 34,46 17,41 Z"
    fill="#f8f8f8" stroke="#aaaaaa" stroke-width="1.8" stroke-linejoin="round"/>

  <!-- Long elegant neck -->
  <path d="M 62,28 C 68,21 76,15 88,12 C 90,16 84,20 76,26 Z"
    fill="#f0f0f0" stroke="#aaa" stroke-width="1"/>

  <!-- Head -->
  <ellipse cx="93" cy="12" rx="8" ry="7.5"
    fill="#f0f0f0" stroke="#999" stroke-width="1.5"/>

  <!-- Black face mask -->
  <path d="M 86,11 C 88,8 98,8 101,11 C 98,10 88,10 86,11 Z"
    fill="#111"/>
  <ellipse cx="94" cy="12" rx="7" ry="3" fill="#111" fill-opacity="0.55"/>

  <!-- Red crown -->
  <path d="M 87,8 C 90,4 97,5 100,8 C 97,7 90,6 87,8 Z"
    fill="#CC1100"/>

  <!-- Beak – long, orange-yellow -->
  <path d="M 100,11 L 128,14 L 100,17 Z"
    fill="#d4891a" stroke="#996600" stroke-width="1.2" stroke-linejoin="round"/>
  <line x1="100" y1="14" x2="126" y2="14" stroke="#aa6600" stroke-width="0.7"/>

  <!-- Eye – red iris (characteristic of whooping crane) -->
  <circle cx="93" cy="11" r="3.5" fill="#cc2200"/>
  <circle cx="93" cy="11" r="2" fill="#111"/>
  <circle cx="94" cy="10" r="1" fill="#fff"/>
</svg>`
}

// ── Osprey ────────────────────────────────────────────────────────────────────
// Fish hawk: dark brown back, white underparts, bold dark eye stripe, yellow eye
function ospreySVG(wd) {
  const tipY = wd ? 55 : 7
  const midY = wd ? 46 : 20

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 64" width="128" height="64">

  <!-- Tail – banded brown/white -->
  <path d="M 16,35 L 2,25 L 13,33 L 2,44 Z"
    fill="#5a3a10" stroke="#333" stroke-width="1.5" stroke-linejoin="round"/>

  <!-- Wing primaries – near-black -->
  <path d="M 20,34 C 42,${midY-3} 72,${tipY-2} 108,${tipY}
           C 90,${tipY+8} 52,${midY+6} 20,34 Z"
    fill="#1e1208" stroke="#111" stroke-width="2" stroke-linejoin="round"/>

  <!-- Wing secondaries – dark brown -->
  <path d="M 20,34 C 36,${midY+2} 62,${tipY+5} 88,${tipY+4}
           C 74,${tipY+10} 44,${midY+8} 20,34 Z"
    fill="#4a2a0a"/>

  <!-- Wing coverts – medium brown -->
  <path d="M 20,34 C 30,${midY+5} 52,${tipY+8} 74,${tipY+7}
           C 62,${tipY+12} 36,${midY+10} 20,34 Z"
    fill="#7a4a18"/>

  <!-- Pale secondary bar -->
  <path d="M 26,${wd?43:26} C 44,${wd?45:23} 65,${wd?47:22} 80,${wd?48:23}"
    fill="none" stroke="#c8a870" stroke-width="1.2" stroke-opacity="0.65"/>

  <!-- White body underside (belly) -->
  <path d="M 16,35 C 18,24 34,18 60,21 C 72,23 80,29 79,36
           C 70,43 36,46 18,42 Z"
    fill="#eae0cc" stroke="#777" stroke-width="2" stroke-linejoin="round"/>

  <!-- Brown breast band -->
  <path d="M 22,30 C 32,26 52,25 66,27 C 52,28 32,30 22,30 Z"
    fill="#7a4a18" fill-opacity="0.45"/>

  <!-- Head – white with dark brown crown cap -->
  <ellipse cx="88" cy="27" rx="13" ry="12"
    fill="#eae0cc" stroke="#555" stroke-width="1.8"/>

  <!-- Dark crown -->
  <path d="M 76,21 C 80,15 96,15 101,21 C 95,18 81,18 76,21 Z"
    fill="#3a2008"/>

  <!-- Bold dark eye stripe (osprey's most distinctive mark) -->
  <path d="M 76,26 C 82,23 96,23 102,26 C 96,25 82,25 76,26 Z"
    fill="#1e1208"/>
  <path d="M 78,28 C 84,26 96,26 102,28 C 96,27 84,27 78,28 Z"
    fill="#1e1208" fill-opacity="0.7"/>

  <!-- Hooked beak -->
  <path d="M 100,24 L 122,27 L 115,31 L 102,29 Z"
    fill="#444" stroke="#222" stroke-width="1.2" stroke-linejoin="round"/>

  <!-- Eye – bright yellow (osprey characteristic) -->
  <circle cx="93" cy="25" r="4.5" fill="#FFCC00"/>
  <circle cx="93" cy="25" r="2.8" fill="#111"/>
  <circle cx="94" cy="24" r="1.2" fill="#fff"/>
</svg>`
}

// ── Peregrine Falcon ──────────────────────────────────────────────────────────
// Fastest animal: blue-grey back, black helmet, white cheek, barred buff chest
function falconSVG(wd) {
  const tipY = wd ? 55 : 7
  const midY = wd ? 46 : 19

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 64" width="128" height="64">

  <!-- Tail – banded blue-grey -->
  <path d="M 15,34 L 1,25 L 12,32 L 1,43 Z"
    fill="#5a6878" stroke="#333" stroke-width="1.5" stroke-linejoin="round"/>

  <!-- Wing primaries – dark blue-grey -->
  <path d="M 20,34 C 42,${midY-3} 74,${tipY-2} 110,${tipY}
           C 92,${tipY+8} 54,${midY+6} 20,34 Z"
    fill="#2a3848" stroke="#1a1a1a" stroke-width="2" stroke-linejoin="round"/>

  <!-- Wing secondaries – medium blue-grey -->
  <path d="M 20,34 C 36,${midY+2} 62,${tipY+5} 90,${tipY+4}
           C 76,${tipY+10} 44,${midY+8} 20,34 Z"
    fill="#4a5a6a"/>

  <!-- Wing coverts – lighter blue-grey -->
  <path d="M 20,34 C 30,${midY+5} 52,${tipY+8} 74,${tipY+7}
           C 62,${tipY+12} 36,${midY+10} 20,34 Z"
    fill="#6a7a88"/>

  <!-- Pale buff body / chest (underparts) -->
  <path d="M 15,35 C 18,24 34,19 58,22 C 70,24 78,30 77,37
           C 68,44 34,46 17,42 Z"
    fill="#e8d8b0" stroke="#666" stroke-width="2" stroke-linejoin="round"/>

  <!-- Breast barring (horizontal dark streaks on buff) -->
  <line x1="20" y1="30" x2="52" y2="29" stroke="#7a5830" stroke-width="1.5" stroke-opacity="0.45"/>
  <line x1="19" y1="34" x2="54" y2="33" stroke="#7a5830" stroke-width="1.5" stroke-opacity="0.45"/>
  <line x1="20" y1="38" x2="52" y2="38" stroke="#7a5830" stroke-width="1.2" stroke-opacity="0.38"/>

  <!-- Head – dark "helmet" (black/charcoal) -->
  <ellipse cx="88" cy="27" rx="13" ry="12"
    fill="#1a1a28" stroke="#111" stroke-width="2"/>

  <!-- White cheek patch -->
  <ellipse cx="83" cy="31" rx="5" ry="7.5" transform="rotate(-5,83,31)"
    fill="#e8d8b0"/>

  <!-- Black "mustache" malar stripe -->
  <path d="M 83,30 C 86,27 93,25 98,27 C 93,29 86,31 83,30 Z"
    fill="#111"/>

  <!-- Hooked beak with yellow cere -->
  <ellipse cx="100" cy="26" rx="4" ry="3.5" fill="#FFCC00"/>
  <path d="M 101,24 L 122,27 L 114,31 L 102,29 Z"
    fill="#666" stroke="#444" stroke-width="1.2" stroke-linejoin="round"/>

  <!-- Eye – dark with yellow orbital ring -->
  <circle cx="92" cy="26" r="5" fill="#FFCC00"/>
  <circle cx="92" cy="26" r="3.5" fill="#111"/>
  <circle cx="93" cy="25" r="1.4" fill="#fff"/>
</svg>`
}
