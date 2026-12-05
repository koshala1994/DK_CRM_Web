// ========= FESTIVE EFFECTS: hama ekakma source code eken on/off =========
// true  = on (eka eke maasaya awama pennanawa)
// false = off (maasaya awath pennanne naha)
export const SNOW         = false   // December: snow
export const SANTA        = false   // December: Santa page eka hamathanaka yanawa
export const BELLS        = false   // December: top-right bells gif
export const SNOWMAN      = false   // December: tleft-bottom Snowman
export const KEVUM_KOKIS  = false  // April: kevum + kokis watenawa
export const KOHA         = false   // April: top-right koha gif (new year)
export const OIL_LAMP     = false   // April: tleft-bottom Oil Lamp
export const BO_BRANCH    = true   // May: top-right bo-leaf gif
export const BUDDHA_BG    = true   // May: bottom-right Buddha background
export const STUPA        = true   // May: left-bottom stupa
export const LANTERNS     = true   // May: lanterns udata yanawa

// Maasa (0 = Jan ... 11 = Dec)
export const MONTHS = {
  snow: 11,
  santa: 11,
  bells: 11,
  snowman: 11,
  kevumKokis: 3,
  koha: 3,
  oil_lamp: 3,
  boBranch: 4, 
  buddhaBg: 4, 
  stupa: 4,
  lanterns: 4,
}

// Testing: true karoth maasaya balanne naha, true wela thiyena ewa hama welawema pennanawa
export const IGNORE_MONTH = true