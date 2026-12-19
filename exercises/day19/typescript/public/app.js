const saveState = document.getElementById("save-state");
let pendingSaves = 0;
const saveQueues = new Map();

const statusLabels = { down: "Down", "in-progress": "In progress", restored: "Restored" };

function showSaveState() {
  saveState.textContent = pendingSaves > 0 ? "Saving…" : "All changes saved";
}

function saveNotes(systemId, text) {
  pendingSaves++;
  showSaveState();

  const previousSave = saveQueues.get(systemId) ?? Promise.resolve();
  const save = previousSave.catch(() => {}).then(async () => {
    try {
      await fetch(`/api/systems/${systemId}/notes`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text }),
      });
    } finally {
      pendingSaves--;
      showSaveState();
    }
  });

  saveQueues.set(systemId, save);
}

function renderSystem(system) {
  const item = document.createElement("li");
  item.className = "system";

  const title = document.createElement("h2");
  title.textContent = system.name;

  const status = document.createElement("span");
  status.className = `status ${system.status}`;
  status.textContent = statusLabels[system.status];

  const notes = document.createElement("textarea");
  notes.setAttribute("aria-label", `Night notes: ${system.name}`);
  notes.placeholder = "Night notes";
  notes.value = system.notes;
  notes.addEventListener("input", () => saveNotes(system.id, notes.value));

  item.append(title, status, notes);
  return item;
}

async function load() {
  const response = await fetch("/api/systems");
  const systems = await response.json();
  document.getElementById("systems").replaceChildren(...systems.map(renderSystem));
}

load();
