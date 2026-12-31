(() => {
  if (!("serviceWorker" in navigator)) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/trist-platform/sw.js", { scope: "/trist-platform/" })
      .catch(error => console.warn("TRIST offline shell registration failed:", error));
  });
})();
