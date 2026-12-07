const cities = {
  bc: { name: "Balneário Camboriú", latitude: -26.9906, longitude: -48.6348 },
  sp: { name: "São Paulo", latitude: -23.5505, longitude: -46.6333 },
  cwb: { name: "Curitiba", latitude: -25.4284, longitude: -49.2733 },
  fln: { name: "Florianópolis", latitude: -27.5954, longitude: -48.5480 }
};

const defaultSettings = { ...cities.bc, preset: "bc", enabled: true };

function siteKey(origin) {
  return "site:" + origin;
}

function validCoordinates({ latitude, longitude }) {
  return Number.isFinite(latitude) && Math.abs(latitude) <= 90
    && Number.isFinite(longitude) && Math.abs(longitude) <= 180;
}
