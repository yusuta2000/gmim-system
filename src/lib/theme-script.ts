// Runs in <head> before first paint (no 'use client': the server layout inlines this string). Same rule as
// resolveTheme in theme.ts: 'dark' = dark, 'light' = light, anything else (nothing stored, 'system', unknown) = the OS setting.
export const themeScriptSource = `try{var t=localStorage.getItem("gmim_theme");document.documentElement.classList.toggle("dark",t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches))}catch(e){}`
