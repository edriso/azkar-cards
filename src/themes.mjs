// Colour palettes. Built from the eye-strain / dark-mode guidance: never pure
// white or pure black, dimmed off-white text in dark, lower-saturation accents.

export const THEMES = {
  light: {
    page: '#efe9da', // warm cream (not white)
    box: '#faf7f0',
    border: '#d9d0b9',
    shadow: '#e6dfca',
    title: '#4d5f36', // deep sage
    text: '#2f352a', // near-black olive
    muted: '#6c6f57',
    bar1: '#b8a04e',
    bar2: '#e3d28a', // gold accent bar
    leaf: '#cdd6b8',
    pill: '#e4e0cd',
    pilltext: '#566040',
    brand: '#a6ac90',
  },
  dark: {
    page: '#161a1b', // near-black green-gray (not pure black)
    box: '#1f2527',
    border: '#333d3b',
    shadow: '#101413',
    title: '#a8bf87', // desaturated sage
    text: '#e0dccd', // dimmed warm off-white (avoids halation)
    muted: '#9aa088',
    bar1: '#bda85f',
    bar2: '#e0cf86',
    leaf: '#26312c',
    pill: '#283029',
    pilltext: '#b9c79c',
    brand: '#7a816d',
  },
};

export const THEME_NAMES = Object.keys(THEMES);
