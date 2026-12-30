const paths = {
  link:'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7L12 5M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7L12 19',
  photo:'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm-2 13 5-5 5 5 4-4 4 4M16 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
  scan: 'M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3M2 12h20',
  compare:'M3 7h17l-4-4m5 14H4l4 4M20 7l-4 4M4 17l4-4',
  shield:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5L12 2Zm-4 9 3 3 5-5',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c5 4 5 16 0 20-5-4-5-16 0-20',
  down:'m6 9 6 6 6-6', up:'m6 15 6-6 6 6', next:'m9 6 6 6-6 6',
  flask:'M8 3h8m-6 0v7l-6 9q-.7 2 2 2h12q2.7 0 2-2l-6-9V3M7 15h10',
  paste:'M8 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 3h6a1 1 0 0 1 1 1v3H8V4a1 1 0 0 1 1-1ZM8 12h8m-8 4h6',
  file:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8L14 2Zm0 0v6h6M8 13h8m-8 4h6',
  undo:'M3 10h11a6 6 0 0 1 0 12h-2M3 10l6-6m-6 6 6 6',
  restore:'M3 11a9 9 0 1 1 1 6M3 5v6h6m3-4v5l3 2',
  copy:'M9 9h12v12H9zM15 5V3H3v12h2',
  trash:'M3 6h18M9 6V3h6v3m4 0-1 15H6L5 6m5 4v7m4-7v7',
  close:'M6 6l12 12M6 18 18 6',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.5',
  check:'m4 12 5 5L20 6', right:'M3 12h18m-6-6 6 6-6 6',
  cursor:'M15 3h-2a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h2M9 3h2a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H9M9 12h6',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
  sliders:'M3 6h4m4 0h10M7 4h4v4H7zm-4 13h11m4 0h3m-7-2h4v4h-4z',
  eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
}
export type Glyph = keyof typeof paths
export const icon=(name:Glyph,size=18)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
