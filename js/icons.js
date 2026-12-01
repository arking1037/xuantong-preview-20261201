'use strict';

const ICONS = {
  home: '<path d="m3 10 9-7 9 7v10H15v-6H9v6H3z"/>',
  box: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>',
  file: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
  user: '<circle cx="12" cy="7" r="3.2"/><path d="M5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2"/>',
  users: '<circle cx="10" cy="7" r="3"/><path d="M3 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2m0-16a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v2"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zm6-3v15m6-12v15"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  checkboard: '<rect x="5" y="5" width="14" height="16" rx="2"/><rect x="9" y="3" width="6" height="5" rx="1"/><path d="m9 14 2 2 4-4"/>',
  chart: '<path d="M4 20h16M7 16v-4m5 4V8m5 8V4"/>',
  scan: '<path d="M3 8V4a1 1 0 0 1 1-1h4m8 0h4a1 1 0 0 1 1 1v4m0 8v4a1 1 0 0 1-1 1h-4m-8 0H4a1 1 0 0 1-1-1v-4M6 12h12"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 6-2 6-2 8h16c0-2-2-2-2-8m-8 11a2 2 0 0 0 4 0"/>',
  fence: '<path d="m4 8 6-4 9 3 1 9-8 4-8-4z"/><circle cx="4" cy="8" r="1.3"/><circle cx="10" cy="4" r="1.3"/><circle cx="19" cy="7" r="1.3"/><circle cx="20" cy="16" r="1.3"/><circle cx="12" cy="20" r="1.3"/><circle cx="4" cy="16" r="1.3"/>',
  wrench: '<path d="m14.5 6.5 2-2a5.4 5.4 0 0 0-7 6.7L4 16.7a2.3 2.3 0 0 0 3.3 3.3l5.5-5.5a5.4 5.4 0 0 0 6.7-7l-2 2-2.7-.7z"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  back: '<path d="m14 6-6 6 6 6"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  diagonal: '<path d="M6 18 18 6M8 6h10v10"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  battery: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M22 10v4m-10-5-3 3h4l-3 3"/>',
  fork: '<path d="M3 16h12v-5H9V5H5v11m10 0V4m4 3v10h3M8 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm7 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z"/>',
  camera: '<path d="M8 6l1.5-2h5L16 6h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/><circle cx="12" cy="13" r="3"/>',
  shield: '<path d="m12 3 8 3v5c0 5-3 8-8 10-5-2-8-5-8-10V6z"/><path d="m9 12 2 2 4-4"/>',
  warning: '<path d="m11 4-8 14a1 1 0 0 0 1 1.5h16a1 1 0 0 0 1-1.5L13 4a1.15 1.15 0 0 0-2 0ZM12 9v4m0 3v.1"/>',
  layers: '<path d="m12 4 9 5-9 5-9-5zm-9 9 9 5 9-5M3 17l9 5 9-5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  swap: '<path d="M4 8h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4"/>',
  undo: '<path d="M4 7v6h6M4 13l4-4a6 6 0 0 1 10 5v3"/>',
  target: '<circle cx="12" cy="12" r="6"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/>'
};

function icon(name, size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}
