"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    __chcScripts?: Record<string, true>;
    __chcCleanup?: Record<string, () => void>;
  }
}

/**
 * Runs a baked page script once per page mount.
 *
 * Inline <script> elements rendered through dangerouslySetInnerHTML execute
 * only inside the initial HTML document — after client-side navigation React
 * inserts them inert, so baked widgets (live OPD status, the week planner,
 * carousels) never initialise. Instead this component creates a fresh
 * <script> element on mount, which always executes.
 *
 * The emitted wrapper also traps window.addEventListener,
 * document.addEventListener and window.setInterval for the duration of the
 * script, so page-level listeners and timers are removed on unmount instead
 * of leaking and firing against elements that no longer exist.
 */
export default function RunPageScript({ url, code }: { url: string; code: string }) {
  useEffect(() => {
    const ran = (window.__chcScripts = window.__chcScripts || {});
    if (ran[url]) return;
    ran[url] = true;
    const el = document.createElement("script");
    el.textContent = `(function(){
var __tk={ev:[],iv:[]};
var __wa=window.addEventListener,__da=document.addEventListener,__si=window.setInterval;
window.__chcCleanup=window.__chcCleanup||{};window.__chcCleanup[${JSON.stringify(url)}]=function(){
  __tk.ev.forEach(function(e){e[0].removeEventListener(e[1],e[2],e[3])});
  __tk.iv.forEach(function(i){clearInterval(i)})};
window.addEventListener=function(t,f,o){__tk.ev.push([window,t,f,o]);return __wa.call(window,t,f,o)};
document.addEventListener=function(t,f,o){__tk.ev.push([document,t,f,o]);return __da.call(document,t,f,o)};
window.setInterval=function(f,t){var i=__si.call(window,f,t);__tk.iv.push(i);return i};
try{
${code}
}finally{window.addEventListener=__wa;document.addEventListener=__da;window.setInterval=__si}
})()`;
    document.body.appendChild(el);
    return () => {
      el.remove();
      delete ran[url];
      const clean = window.__chcCleanup?.[url];
      if (clean) {
        try {
          clean();
        } catch {}
        delete window.__chcCleanup![url];
      }
    };
  }, [url, code]);
  return null;
}
