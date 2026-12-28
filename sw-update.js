/* Release bootstrap: update the existing root-scoped worker without relying on cached app code. */
(() => {
  if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (window.__disfilmSwReloading) return;
    window.__disfilmSwReloading = true;
    location.reload();
  });
  const updateWorker = () => {
    navigator.serviceWorker.register("./sw.js", { scope: "./", updateViaCache: "none" })
      .then(registration => registration.update().catch(() => {}))
      .catch(() => {});
  };
  if (document.readyState === "complete") updateWorker();
  else window.addEventListener("load", updateWorker, { once: true });
})();
