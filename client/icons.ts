const paths={
 create:'<circle cx="9" cy="7.2" r="4.5" fill="currentColor" stroke="none"/><path d="M1 21v-2a7 6 0 0 1 7-6h2a7 6 0 0 1 7 6v2z" stroke="none" fill="currentColor"/><path d="M19 7v7m-3.5-3.5h7"/>',
 join:'<path d="M10 4h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-8M2 12h12m-5-5 5 5-5 5"/>',
 sound:'<path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3z"/><path d="M16 8.5q3 3.5 0 7M19 5q6 7 0 14"/>',
 muted:'<path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3z"/><path d="m16 10 5 5m-5 0 5-5"/>',
 expand:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
 shrink:'<path d="M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5"/>',
 play:'<path d="M5 3.8 Q5 2 7 3L21 11Q22 12 21 13L7 21Q5 22 5 20Z" fill="currentColor"/>',
 book:'<path d="M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14" stroke-width="2"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
 close:'<path d="M6 6l12 12M6 18 18 6"/>',
 copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 4H5a1 1 0 0 0-1 1v10"/>'
}
export function icon(key:string){
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+paths[key as keyof typeof paths]+'</svg>'
}
document.querySelectorAll<HTMLElement>('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon!))
