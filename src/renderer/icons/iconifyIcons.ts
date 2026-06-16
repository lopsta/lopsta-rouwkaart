import type { IconifyIcon } from '@iconify/react';

const icon = (body: string): IconifyIcon => ({ width: 24, height: 24, body });

export const icons = {
  home: icon('<path fill="currentColor" d="M10 20v-6h4v6h5v-8h3L12 3L2 12h3v8h5Z"/>'),
  menu: icon('<path fill="currentColor" d="M3 6h18v2H3V6m0 5h18v2H3v-2m0 5h18v2H3v-2Z"/>'),
  dashboard: icon('<path fill="currentColor" d="M4 4h7v7H4V4m9 0h7v7h-7V4M4 13h7v7H4v-7m9 0h7v7h-7v-7Z"/>'),
  edit: icon('<path fill="currentColor" d="M5 4h10l4 4v12H5V4m9 1.5V9h3.5L14 5.5M8 13v2h8v-2H8m0 4v1.5h5V17H8Z"/>'),
  labels: icon('<path fill="currentColor" d="M4 5h16a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-2v4H6v-4H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2m4 11v2h8v-5H8v3m10-7h2V7h-2v2M6 3h12v2H6V3Z"/>'),
  folder: icon('<path fill="currentColor" d="M10 4l2 2h8a2 2 0 0 1 2 2v1H2V6a2 2 0 0 1 2-2h6M2 10h20l-2 9H4l-2-9Z"/>'),
  file: icon('<path fill="currentColor" d="M6 2h9l5 5v15H6V2m8 1.5V8h4.5L14 3.5M8 13h8v2H8v-2m0 4h8v2H8v-2Z"/>'),
  plus: icon('<path fill="currentColor" d="M11 4h2v7h7v2h-7v7h-2v-7H4v-2h7V4Z"/>'),
  users: icon('<path fill="currentColor" d="M16 11c1.66 0 3-1.34 3-3s-1.34-3-3-3s-3 1.34-3 3s1.34 3 3 3M8 11c1.66 0 3-1.34 3-3S9.66 5 8 5S5 6.34 5 8s1.34 3 3 3m0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5C15 14.17 10.33 13 8 13m8 0c-.29 0-.62.02-.97.05c1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5Z"/>'),
  settings: icon('<path fill="currentColor" d="M19.43 12.98c.04-.32.07-.65.07-.98s-.02-.66-.07-.98l2.11-1.65l-2-3.46l-2.49 1a7.3 7.3 0 0 0-1.69-.98L15 3h-4l-.36 2.93c-.61.23-1.18.56-1.69.98l-2.49-1l-2 3.46l2.11 1.65a7.9 7.9 0 0 0 0 1.96l-2.11 1.65l2 3.46l2.49-1c.51.4 1.08.73 1.69.98L11 21h4l.36-2.93c.61-.23 1.18-.56 1.69-.98l2.49 1l2-3.46l-2.11-1.65M13 15.5A3.5 3.5 0 1 1 13 8a3.5 3.5 0 0 1 0 7.5Z"/>'),
  power: icon('<path fill="currentColor" d="M13 3h-2v10h2V3m4.83 2.17l-1.42 1.42A7 7 0 1 1 7.6 6.6L6.17 5.17A9 9 0 1 0 17.83 5.17Z"/>'),
  refresh: icon('<path fill="currentColor" d="M17.65 6.35A7.95 7.95 0 0 0 12 4a8 8 0 1 0 7.45 5h-2.13A6 6 0 1 1 12 6c1.66 0 3.14.69 4.22 1.78L13 11h8V3l-3.35 3.35Z"/>'),
  copy: icon('<path fill="currentColor" d="M16 1H4c-1.1 0-2 .9-2 2v12h2V3h12V1m3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2m0 16H8V7h11v14Z"/>'),
  save: icon('<path fill="currentColor" d="M17 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7l-4-4M12 19a3 3 0 1 1 0-6a3 3 0 0 1 0 6M6 5h9v5H6V5Z"/>'),
  delete: icon('<path fill="currentColor" d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12M8 4l1-1h6l1 1h4v2H4V4h4Z"/>'),
  search: icon('<path fill="currentColor" d="M9.5 3a6.5 6.5 0 0 1 5.16 10.45l4.45 4.44l-1.42 1.42l-4.44-4.45A6.5 6.5 0 1 1 9.5 3m0 2a4.5 4.5 0 1 0 0 9a4.5 4.5 0 0 0 0-9Z"/>'),
  print: icon('<path fill="currentColor" d="M6 9V2h12v7h2a2 2 0 0 1 2 2v7h-4v4H6v-4H2v-7a2 2 0 0 1 2-2h2m2-5v5h8V4H8m0 12v4h8v-4H8m11-4a1 1 0 1 0 0-2a1 1 0 0 0 0 2Z"/>'),
  download: icon('<path fill="currentColor" d="M5 20h14v-2H5v2M19 9h-4V3H9v6H5l7 7l7-7Z"/>')
};
