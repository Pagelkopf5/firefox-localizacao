(() => {
  const geolocation = navigator.geolocation;
  if (!window.isSecureContext || !geolocation) return;

  const nativeGet = geolocation.getCurrentPosition.bind(geolocation);
  const nativeWatch = geolocation.watchPosition.bind(geolocation);
  const nativeClear = geolocation.clearWatch.bind(geolocation);
  const prototype = Object.getPrototypeOf(geolocation);
  const settings = new Promise((resolve) => {
    document.addEventListener("firefox-localizacao:settings", (event) => {
      try {
        resolve(JSON.parse(event.detail));
      } catch {
        resolve(null);
      }
    }, { once: true });
    document.dispatchEvent(new Event("firefox-localizacao:request-settings"));
  });
  const watches = new Map();
  let nextWatchId = 1;

  function deliver(config, success, error, callNative) {
    if (config?.enabled === false) return callNative();
    if (!config) {
      error?.({ code: 2, message: "Localização simulada indisponível." });
      return;
    }

    const policy = document.permissionsPolicy ?? document.featurePolicy;
    if (policy && !policy.allowsFeature("geolocation")) {
      error?.({ code: 1, message: "Geolocalização bloqueada pela página." });
      return;
    }

    success({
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
    });
  }

  function requireCallback(success) {
    if (typeof success !== "function") {
      throw new TypeError("O primeiro argumento deve ser uma função.");
    }
  }

  prototype.getCurrentPosition = (success, error, options) => {
    requireCallback(success);
    settings.then((config) => setTimeout(() => {
      deliver(config, success, typeof error === "function" ? error : undefined,
        () => nativeGet(success, error, options));
    }, 0));
  };

  prototype.watchPosition = (success, error, options) => {
    requireCallback(success);
    const id = nextWatchId++;
    const watch = { nativeId: null };
    watches.set(id, watch);
    settings.then((config) => setTimeout(() => {
      if (!watches.has(id)) return;
      deliver(config, success, typeof error === "function" ? error : undefined, () => {
        watch.nativeId = nativeWatch(success, error, options);
      });
    }, 0));
    return id;
  };

  prototype.clearWatch = (id) => {
    const numericId = Number(id) | 0;
    const watch = watches.get(numericId);
    if (watch?.nativeId != null) nativeClear(watch.nativeId);
    watches.delete(numericId);
  };
})();
