(() => {
  const geolocation = navigator.geolocation;
  if (!window.isSecureContext || !geolocation) return;

  const nativeGet = geolocation.getCurrentPosition.bind(geolocation);
  const nativeWatch = geolocation.watchPosition.bind(geolocation);
  const nativeClear = geolocation.clearWatch.bind(geolocation);
  const prototype = window.wrappedJSObject.Geolocation.prototype;
  const key = siteKey(location.origin);
  const settings = browser.storage.local.get(key).then(
    (items) => items[key] ?? { enabled: false },
    () => null
  );
  const watches = new Map();
  let nextWatchId = 1;

  function deliver(config, success, error, options, callNative) {
    if (config?.enabled === false) return callNative();
    if (!config || !validCoordinates(config)) {
      error?.(cloneInto({ code: 2, message: "Localização simulada indisponível." }, window));
      return;
    }

    const policy = document.permissionsPolicy ?? document.featurePolicy;
    if (policy && !policy.allowsFeature("geolocation")) {
      error?.(cloneInto({ code: 1, message: "Geolocalização bloqueada pela página." }, window));
      return;
    }

    if (Number(options?.timeout) === 0) {
      error?.(cloneInto({ code: 3, message: "Tempo limite excedido." }, window));
      return;
    }

    success(cloneInto({
      coords: {
        latitude: config.latitude,
        longitude: config.longitude,
        accuracy: 25,
        altitude: null,
        altitudeAccuracy: null,
        heading: null,
        speed: null
      },
      timestamp: Date.now()
    }, window));
  }

  function requireCallback(success) {
    if (typeof success !== "function") {
      throw new window.TypeError("O primeiro argumento deve ser uma função.");
    }
  }

  exportFunction((success, error, options) => {
    requireCallback(success);
    settings.then((config) => setTimeout(() => {
      deliver(config, success, typeof error === "function" ? error : undefined, options,
        () => nativeGet(success, error, options));
    }, 0));
  }, prototype, { defineAs: "getCurrentPosition" });

  exportFunction((success, error, options) => {
    requireCallback(success);
    const id = nextWatchId++;
    const watch = { nativeId: null };
    watches.set(id, watch);
    settings.then((config) => setTimeout(() => {
      if (!watches.has(id)) return;
      deliver(config, success, typeof error === "function" ? error : undefined, options, () => {
        watch.nativeId = nativeWatch(success, error, options);
      });
    }, 0));
    return id;
  }, prototype, { defineAs: "watchPosition" });

  exportFunction((id) => {
    const numericId = Number(id) | 0;
    const watch = watches.get(numericId);
    if (watch?.nativeId != null) nativeClear(watch.nativeId);
    watches.delete(numericId);
  }, prototype, { defineAs: "clearWatch" });
})();
