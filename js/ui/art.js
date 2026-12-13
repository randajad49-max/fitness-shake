// Drawings of the «Сок» style. Colours of the glasses and vessels come from css/app.css.

/** One 250 ml glass of the water tracker; `.on` on its wrapper fills it. */
export const WATER_GLASS = '<svg viewBox="0 0 28 36" aria-hidden="true">'
  + '<path class="juice" d="M4.2 13Q9 10.5 14 13T23.8 13L21.9 32.5Q21.7 34 20 34H8Q6.3 34 6.1 32.5Z"/>'
  + '<path class="rim" d="M2.5 2.5H25.5L22.6 32.6Q22.4 34.5 20.4 34.5H7.6Q5.6 34.5 5.4 32.6Z"/></svg>';

/** The three workouts as vessels of growing size; `.featured` on the button colours one in. */
export const VESSELS = {
  sip: '<svg viewBox="0 0 96 110" aria-hidden="true">'
    + '<ellipse class="v-blob" cx="48" cy="70" rx="46" ry="40"/>'
    + '<path class="v-juice" d="M16.4 44Q32 38 48 44T79.6 44L74 100Q73 106 66 106H30Q23 106 22 100Z"/>'
    + '<circle class="v-bubble" cx="36" cy="64" r="5"/><circle class="v-bubble" cx="56" cy="80" r="3.5"/><circle class="v-bubble" cx="44" cy="92" r="2.5"/>'
    + '<path class="v-rim" d="M14 20H82L74 100Q73 106 66 106H30Q23 106 22 100Z"/></svg>',
  glass: '<svg viewBox="0 0 96 150" aria-hidden="true">'
    + '<ellipse class="v-blob" cx="48" cy="96" rx="46" ry="52"/>'
    + '<path class="v-juice" d="M18.7 70Q33 64 48 70T77.3 70L74 140Q73.5 146 67 146H29Q22.5 146 22 140Z"/>'
    + '<circle class="v-bubble" cx="40" cy="104" r="4"/><circle class="v-bubble" cx="58" cy="122" r="3"/>'
    + '<path class="v-rim" d="M16 14H80L74 140Q73.5 146 67 146H29Q22.5 146 22 140Z"/></svg>',
  big: '<svg viewBox="0 0 96 190" aria-hidden="true">'
    + '<ellipse class="v-blob" cx="48" cy="126" rx="46" ry="62"/>'
    + '<path class="v-straw" d="M58 50L72 6"/>'
    + '<path class="v-juice" d="M16.8 100Q32 94 48 100T79.2 100L74 180Q73 186 66 186H30Q23 186 22 180Z"/>'
    + '<circle class="v-bubble" cx="38" cy="134" r="4.5"/><circle class="v-bubble" cx="58" cy="156" r="3"/>'
    + '<path class="v-foam" d="M12 54Q48 22 84 54Z"/>'
    + '<path class="v-rim" d="M14 58H82L74 180Q73 186 66 186H30Q23 186 22 180Z"/></svg>',
};

/** A raspberry drop that carries the streak number. */
export const STREAK_DROP = '<svg viewBox="0 0 104 124" aria-hidden="true">'
  + '<path d="M52 4C52 4 10 52 10 80A42 42 0 0 0 94 80C94 52 52 4 52 4Z" fill="#E01F5A"/>'
  + '<circle cx="38" cy="38" r="5" fill="#FFFFFF" opacity="0.35"/></svg>';

/** A soft blob behind the greeting. */
export const BLOB = '<svg viewBox="0 0 300 260" aria-hidden="true">'
  + '<path d="M162 18C220 6 284 44 292 104C300 166 258 236 186 246C120 256 46 222 22 160C0 100 42 32 102 22C124 18 142 22 162 18Z" fill="#FFD6E0"/></svg>';

export const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
export const PLAY = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.2L11 6L3 10.8Z"/></svg>';
export const PAUSE = '<svg viewBox="0 0 14 14" aria-hidden="true"><rect x="2" y="1.5" width="3.5" height="11" rx="1.5"/><rect x="8.5" y="1.5" width="3.5" height="11" rx="1.5"/></svg>';
export const PENCIL = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>';

/** The full shake of a finished workout: foam, a raspberry, a straw, splashes and rising bubbles. */
export function shakeArt(cls = 'art') {
  return `<svg class="${cls}" viewBox="0 0 240 280" aria-hidden="true">`
    + '<ellipse cx="120" cy="170" rx="118" ry="104" fill="#FFD6E0"/>'
    + '<path d="M138 56L170 6" stroke="#E01F5A" stroke-width="9" stroke-linecap="round"/>'
    + '<path d="M51 98Q74 90 97 98T143 98T189 98L176 262Q175 270 166 270H74Q65 270 64 262Z" fill="#E01F5A"/>'
    + '<circle class="bub" cx="92" cy="150" r="7" fill="#FFFFFF" opacity="0.35"/>'
    + '<circle class="bub" cx="140" cy="190" r="5" fill="#FFFFFF" opacity="0.35" style="animation-delay:.3s"/>'
    + '<circle class="bub" cx="110" cy="230" r="4" fill="#FFFFFF" opacity="0.35" style="animation-delay:.6s"/>'
    + '<path d="M50 86H190L176 262Q175 270 166 270H74Q65 270 64 262Z" fill="none" stroke="#8E1040" stroke-width="3.5" stroke-linejoin="round"/>'
    + '<path d="M42 90Q46 62 76 66Q92 40 120 48Q148 38 162 64Q194 62 198 90Z" fill="#FFFFFF" stroke="#8E1040" stroke-width="3.5" stroke-linejoin="round"/>'
    + '<circle cx="104" cy="50" r="13" fill="#C0144B"/>'
    + '<circle cx="99" cy="46" r="2.5" fill="#FFFFFF" opacity="0.5"/><circle cx="108" cy="53" r="2" fill="#FFFFFF" opacity="0.5"/>'
    + '<circle class="splash" cx="24" cy="122" r="8" fill="#E01F5A" style="animation-delay:.2s"/>'
    + '<circle class="splash" cx="214" cy="140" r="6" fill="#E01F5A" style="animation-delay:.35s"/>'
    + '<circle class="splash" cx="18" cy="182" r="5" fill="#FF8FAE" style="animation-delay:.5s"/>'
    + '<circle class="splash" cx="222" cy="98" r="5" fill="#FF8FAE" style="animation-delay:.45s"/>'
    + '<circle class="splash" cx="206" cy="210" r="4" fill="#E01F5A" style="animation-delay:.6s"/>'
    + '</svg>';
}

/** A half-full glass: a workout that did not reach the end still counts for something. */
export function halfGlassArt(cls = 'art small') {
  return `<svg class="${cls}" viewBox="0 0 140 170" aria-hidden="true">`
    + '<ellipse cx="70" cy="100" rx="68" ry="66" fill="#FFD6E0"/>'
    + '<path d="M21.3 100Q45 92 70 100T118.7 100L114 156Q113 164 104 164H36Q27 164 26 156Z" fill="#E01F5A"/>'
    + '<circle class="bub" cx="52" cy="130" r="5" fill="#FFFFFF" opacity="0.35"/>'
    + '<circle class="bub" cx="88" cy="146" r="3.5" fill="#FFFFFF" opacity="0.35" style="animation-delay:.3s"/>'
    + '<path d="M14 14H126L114 156Q113 164 104 164H36Q27 164 26 156Z" fill="none" stroke="#8E1040" stroke-width="3.5" stroke-linejoin="round"/>'
    + '</svg>';
}
