(() => {
  const key = siteKey(location.origin);
  const settings = browser.storage.local.get(key).then((items) => {
    const config = items[key] ?? defaultSettings;
    if (config.enabled === false) return { enabled: false };
    if (!validCoordinates(config)) return null;
    const { latitude, longitude } = config;
    return { latitude, longitude };
  }).catch(() => null);

  async function publishSettings() {
    document.dispatchEvent(new CustomEvent("firefox-localizacao:settings", {
      detail: JSON.stringify(await settings)
    }));
  }

  document.addEventListener("firefox-localizacao:request-settings", publishSettings, { once: true });
  publishSettings();
})();
