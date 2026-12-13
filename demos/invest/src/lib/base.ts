/** A file of public/, under the address the demo is served from. */
export const asset = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path}`;

/** The demo holds the home page only: links to other pages lead here and show a note (demos/demo-note.ts). */
export const INNER = '#demo';
