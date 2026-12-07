const form = document.querySelector("#settings");
const fields = document.querySelector("#fields");
const preset = document.querySelector("#preset");
const latitude = document.querySelector("#latitude");
const longitude = document.querySelector("#longitude");
const enabled = document.querySelector("#enabled");
const status = document.querySelector("#status");

for (const [id, city] of Object.entries(cities)) {
  preset.add(new Option(city.name, id));
}
preset.add(new Option("Personalizada", "custom"));

function showCoordinates(coordinates) {
  latitude.value = coordinates.latitude;
  longitude.value = coordinates.longitude;
}

function parseCoordinate(input) {
  const value = input.value.trim().replace(",", ".");
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) ? Number(value) : NaN;
}

preset.addEventListener("change", () => {
  if (preset.value !== "custom") showCoordinates(cities[preset.value]);
});

for (const input of [latitude, longitude]) {
  input.addEventListener("input", () => { preset.value = "custom"; });
}

async function initialize() {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (!tab?.url || !/^https?:\/\//.test(tab.url)) {
    document.querySelector("#site").textContent = "Abra um site para configurar a localização.";
    return;
  }

  const url = new URL(tab.url);
  const key = siteKey(url.origin);
  document.querySelector("#site").textContent = url.host;
  const stored = (await browser.storage.local.get(key))[key];
  preset.value = stored?.preset ?? "bc";
  enabled.checked = stored?.enabled ?? false;
  showCoordinates(stored ?? cities.bc);
  fields.disabled = false;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const coordinates = {
      latitude: parseCoordinate(latitude),
      longitude: parseCoordinate(longitude)
    };
    if (!validCoordinates(coordinates)) {
      status.textContent = "Use latitude de −90 a 90 e longitude de −180 a 180.";
      return;
    }

    fields.disabled = true;
    try {
      await browser.storage.local.set({
        [key]: { ...coordinates, enabled: enabled.checked, preset: preset.value }
      });
      status.textContent = "Configuração salva. Recarregando…";
      try {
        await browser.tabs.reload(tab.id);
        status.textContent = "Configuração salva e página recarregada.";
      } catch {
        status.textContent = "Configuração salva. Recarregue a página para aplicar.";
      }
    } catch {
      status.textContent = "Não foi possível salvar a configuração.";
    } finally {
      fields.disabled = false;
    }
  });
}

initialize().catch(() => {
  status.textContent = "Não foi possível carregar a configuração.";
});
