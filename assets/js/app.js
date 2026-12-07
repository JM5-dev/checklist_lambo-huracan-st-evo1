const STORAGE_KEY = "pitlane-huracan-checklist-v2";
const PDF_METADATA_PREFIX = "RACEOPS_CHECKLIST_V1:";
    function showNotice(message, type = "info") {
      const stack = document.getElementById("noticeStack");
      const notice = document.createElement("div");
      const icon = document.createElement("span");
      const copy = document.createElement("div");
      const heading = document.createElement("span");
      const text = document.createElement("span");
      const dismiss = document.createElement("button");
      const symbols = { error: "!", success: "✓", info: "i" };
      const headings = { error: "Attenzione", success: "Completato", info: "Avviso" };
      notice.className = `notice-cloud ${type}`;
      notice.setAttribute("role", type === "error" ? "alert" : "status");
      icon.className = "notice-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = symbols[type] || symbols.info;
      copy.className = "notice-copy";
      heading.className = "notice-heading";
      heading.textContent = headings[type] || headings.info;
      text.className = "notice-message";
      text.textContent = message;
      copy.append(heading, text);
      dismiss.className = "notice-dismiss";
      dismiss.type = "button";
      dismiss.setAttribute("aria-label", "Chiudi notifica");
      dismiss.textContent = "×";
      notice.append(icon, copy, dismiss);
      stack.appendChild(notice);

      let timeoutId;
      const removeNotice = () => {
        window.clearTimeout(timeoutId);
        notice.classList.add("leaving");
        window.setTimeout(() => notice.remove(), 180);
      };
      dismiss.addEventListener("click", removeNotice, { once: true });
      timeoutId = window.setTimeout(removeNotice, type === "error" ? 6500 : 4500);
    }

    function confirmAction(message, options = {}) {
      const dialog = document.getElementById("confirmDialog");
      const cancelButton = document.getElementById("cancelConfirmButton");
      const acceptButton = document.getElementById("acceptConfirmButton");
      document.getElementById("confirmTitle").textContent = options.title || "Conferma azione";
      document.getElementById("confirmMessage").textContent = message;
      cancelButton.textContent = options.cancelLabel || "Annulla";
      acceptButton.textContent = options.confirmLabel || "Conferma";
      acceptButton.classList.toggle("danger", Boolean(options.danger));

      return new Promise(resolve => {
        let settled = false;
        const finish = accepted => {
          if (settled) return;
          settled = true;
          dialog.oncancel = null;
          dialog.onclick = null;
          cancelButton.onclick = null;
          acceptButton.onclick = null;
          dialog.close();
          resolve(accepted);
        };
        cancelButton.onclick = () => finish(false);
        acceptButton.onclick = () => finish(true);
        dialog.oncancel = event => {
          event.preventDefault();
          finish(false);
        };
        dialog.onclick = event => {
          if (event.target === dialog) finish(false);
        };
        dialog.showModal();
        cancelButton.focus();
      });
    }

    const tracks = [
  { id: "cremona", name: "Cremona Circuit", lengthMeters: 3768, image: "assets/img/cremona.svg" },
  { id: "franciacorta", name: "Franciacorta", lengthMeters: 2519, image: "assets/img/franciacorta.png" },
  { id: "ledenon", name: "Circuit de Lédenon", lengthMeters: 3156, image: "assets/img/ledenon.svg" },
  { id: "misano", name: "Misano World Circuit", lengthMeters: 4226, image: "assets/img/misano.webp" },
  { id: "mugello", name: "Autodromo del Mugello", lengthMeters: 5245, image: "assets/img/mugello.webp" },
  { id: "redbull_ring", name: "Red Bull Ring", lengthMeters: 4318, image: "assets/img/redbull_ring.webp" },
  { id: "tazio_nuvolari", name: "Tazio Nuvolari", lengthMeters: 5260, image: "assets/img/tazio_nuvolari.svg" },
  { id: "vallelunga", name: "Vallelunga", lengthMeters: 4085, image: "assets/img/vallelunga.webp" }
    ];
    const DEFAULT_SESSION_IDS = Array.from({ length: 5 }, (_, index) => `session${index + 1}`);

    const entryChecks = [
      { id: "headsetCharge", label: "Ricarica cuffie" },
      { id: "normalPressure", label: "Normalizzazione pressioni", hint: "Riferimento: 1,45–1,55 bar", input: "normalPressureValue", unit: "bar", placeholder: "Valore" },
      { id: "warmers", label: "Termocoperte ON", hint: "45–60 min" },
      { id: "discsEntry", label: "Check dischi" },
      { id: "padsEntry", label: "Check pastiglie" },
      { id: "motecSoftware", label: "Inizializzazione software MoTeC" },
      { id: "sdCheck", label: "Check SD" },
      { id: "fireSystem", label: "Antincendio ON" },
      { id: "fuelCheck", label: "Check fuel", hint: "35–40 kg · max IN 60 L · errore consumo 15%", input: "fuelEntryValue", unit: "L", placeholder: "Valore" },
      { id: "warmEngine", label: "Scaldare ICE + cambio" },
      { id: "belts", label: "Blocco cinture" },
      { id: "hooks", label: "Check ganci" },
      { id: "headsetOn", label: "Cuffie + ricevitore ON" },
      { id: "pressureTest", label: "Test pressioni", hint: "Target in base alla temperatura", input: "pressureTestValue", unit: "bar", placeholder: "Valore" },
      { id: "wheelTorque", label: "Serraggio ruote" },
      { id: "pistons", label: "Check pistoni" }
    ];

    const exitChecks = [
      { id: "pressureOut", label: "Test pressioni OUT" },
      { id: "fuelOut", label: "Check consumo fuel", hint: "Litri totali e litri per giro", fields: [
        { id: "fuelTotal", placeholder: "L tot.", unit: "L" },
        { id: "fuelPerLap", placeholder: "Consumo / giro", unit: "L/g" }
      ] },
      { id: "tyresOut", label: "Check consumo pneumatici", hint: "Km totali · in base alla lunghezza circuito", input: "tyreKm", unit: "km", placeholder: "Km" },
      { id: "motecZero", label: "ZERO MoTeC" },
      { id: "sdVideo", label: "SD video" },
      { id: "motecTelemetry", label: "Telemetria MoTeC" },
      { id: "headsetOff", label: "Cuffie + ricevitore OFF" },
      { id: "discsOut", label: "Check dischi" },
      { id: "padsOut", label: "Check pastiglie", hint: "Annotare eventuali anomalie" }
    ];

    const conditionFields = [
      { id: "weather", label: "Meteo", placeholder: "Es. sereno" },
      { id: "airTemp", label: "Temperatura aria", placeholder: "°C", unit: "°C" },
      { id: "trackTemp", label: "Temperatura pista", placeholder: "°C", unit: "°C" },
      { id: "wind", label: "Vento", placeholder: "Direzione / km/h" },
      { id: "humidity", label: "Umidità relativa", placeholder: "%", unit: "%" }
    ];

    const setupRows = [
      { id: "arbFront", label: "ARB · Front", hint: "Anti-roll bar" },
      { id: "arbRear", label: "ARB · Rear", hint: "Anti-roll bar" },
      { id: "bumpFront", label: "Click bump · Front", hint: "Oro · antiorario" },
      { id: "bumpRear", label: "Click bump · Rear", hint: "Oro · antiorario" },
      { id: "reboundFront", label: "Click rebound · Front", hint: "Nero · antiorario" },
      { id: "reboundRear", label: "Click rebound · Rear", hint: "Nero · antiorario" },
      { id: "wing", label: "Incidenza ala", hint: "Gradi · rake" }
    ];

    const createSessionData = () => ({
      label: "",
      time: "",
      entry: {},
      exit: {},
      conditions: {},
      bestLap: "",
      setup: { comment: "", values: {} }
    });

    const initialData = () => ({
      meta: { eventType: "", eventName: "", eventDate: "", circuit: "", circuitLength: "", driver: "" },
      generalNotes: "",
      sessionOrder: DEFAULT_SESSION_IDS.slice(),
      sessions: Object.fromEntries(DEFAULT_SESSION_IDS.map(id => [id, createSessionData()]))
    });

    const saved = localStorage.getItem(STORAGE_KEY);
    let data = saved ? JSON.parse(saved) : initialData();
    data.generalNotes = typeof data.generalNotes === "string" ? sanitizeRichText(data.generalNotes) : "";
    if (!data.sessions || typeof data.sessions !== "object" || Array.isArray(data.sessions)) {
      data.sessions = {};
    }
    const existingSessionIds = Object.keys(data.sessions)
      .filter(id => /^session\d+$/.test(id))
      .sort((left, right) => Number(left.slice(7)) - Number(right.slice(7)));
    const requestedSessionIds = Array.isArray(data.sessionOrder) && data.sessionOrder.length
      ? data.sessionOrder
      : existingSessionIds;
    data.sessionOrder = [...new Set(requestedSessionIds.filter(id =>
      typeof id === "string" && /^session\d+$/.test(id) && Object.prototype.hasOwnProperty.call(data.sessions, id)
    ))];
    if (!data.sessionOrder.length) {
      const defaults = initialData();
      data.sessionOrder = defaults.sessionOrder;
      data.sessions = { ...data.sessions, ...defaults.sessions };
    }
    Object.values(data.sessions).forEach(sessionData => {
      if (!sessionData || typeof sessionData !== "object" || Array.isArray(sessionData)) return;
      const setup = sessionData.setup && typeof sessionData.setup === "object" && !Array.isArray(sessionData.setup)
        ? sessionData.setup
        : {};
      const values = setup.values && typeof setup.values === "object" && !Array.isArray(setup.values)
        ? { ...setup.values }
        : {};
      // Retain retired stint data as a backup while new session values start empty.
      const legacyStints = Array.isArray(setup.legacyStints)
        ? setup.legacyStints
        : Array.isArray(setup.stints)
          ? setup.stints.map(stint => ({ ...(stint && typeof stint === "object" ? stint : {}) }))
          : null;
      sessionData.setup = { ...setup, comment: setup.comment || "", values };
      delete sessionData.setup.stints;
      if (legacyStints) sessionData.setup.legacyStints = legacyStints;
    });
    let sessions = data.sessionOrder.map(id => ({ id }));
    let activeSession = sessions[0].id;

    function current() {
      return data.sessions[activeSession];
    }

    function save() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    function encodePdfPayload(payload) {
      const bytes = new TextEncoder().encode(JSON.stringify(payload));
      let binary = "";
      for (let offset = 0; offset < bytes.length; offset += 0x8000) {
        binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
      }
      return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    }

    function decodePdfPayload(encoded) {
      const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
      const binary = atob(base64 + "=".repeat((4 - base64.length % 4) % 4));
      const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes));
    }

    function isRecord(value) {
      return Boolean(value) && typeof value === "object" && !Array.isArray(value);
    }

    function normalizeImportedChecklist(value) {
      if (!isRecord(value) || !isRecord(value.meta) || !isRecord(value.sessions) || !Array.isArray(value.sessionOrder)) {
        throw new Error("Il PDF non contiene una checklist valida esportata dal sito.");
      }
      const sessionOrder = [...new Set(value.sessionOrder.filter(id =>
        typeof id === "string" && /^session\d+$/.test(id) && Object.prototype.hasOwnProperty.call(value.sessions, id)
      ))];
      if (!sessionOrder.length || sessionOrder.length > 100) {
        throw new Error("Il PDF contiene un numero di sessioni non valido.");
      }

      const textValue = value => typeof value === "string" ? value : "";
      const objectValues = value => isRecord(value)
        ? Object.fromEntries(Object.entries(value).filter(([, item]) =>
          typeof item === "string" || typeof item === "boolean" || typeof item === "number"
        ))
        : {};
      const defaults = initialData();
      const meta = Object.fromEntries(Object.keys(defaults.meta).map(key => [key, textValue(value.meta[key])]));
      const importedSessions = Object.fromEntries(sessionOrder.map(id => {
        const source = isRecord(value.sessions[id]) ? value.sessions[id] : {};
        const setup = isRecord(source.setup) ? source.setup : {};
        return [id, {
          ...createSessionData(),
          label: textValue(source.label),
          time: textValue(source.time),
          entry: objectValues(source.entry),
          exit: objectValues(source.exit),
          conditions: objectValues(source.conditions),
          bestLap: textValue(source.bestLap),
          setup: {
            comment: textValue(setup.comment),
            values: objectValues(setup.values),
            ...(Array.isArray(setup.legacyStints) ? { legacyStints: setup.legacyStints } : {})
          }
        }];
      }));

      return {
        meta,
        generalNotes: sanitizeRichText(textValue(value.generalNotes)),
        sessionOrder,
        sessions: importedSessions
      };
    }

    async function importChecklistPdf(file) {
      if (!file || file.size > 20 * 1024 * 1024) {
        throw new Error("Il PDF è vuoto o supera la dimensione massima di 20 MB.");
      }
      const bytes = new Uint8Array(await file.arrayBuffer());
      const source = new TextDecoder("latin1").decode(bytes);
      if (!source.startsWith("%PDF-")) {
        throw new Error("Il file selezionato non è un PDF valido.");
      }
      const subject = /\/Subject\s*\(((?:\\.|[^\\)])*)\)/.exec(source)?.[1];
      if (!subject || !subject.startsWith(PDF_METADATA_PREFIX)) {
        throw new Error("Questo PDF non contiene dati esportati da questa checklist. Scarica il PDF dal sito e riprova.");
      }
      const importedData = normalizeImportedChecklist(decodePdfPayload(subject.slice(PDF_METADATA_PREFIX.length)));
      if (!await confirmAction("Aprire i dati del PDF e sostituire la checklist attualmente presente in questo browser?", {
        title: "Apri checklist",
        confirmLabel: "Apri checklist"
      })) return;

      data = importedData;
      sessions = data.sessionOrder.map(id => ({ id }));
      activeSession = sessions[0].id;
      save();
      render();
      showNotice("Checklist aperta dal PDF.", "success");
    }

    function escapeHtml(value) {
      return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
    }

    function sanitizeRichText(html) {
      const source = new DOMParser().parseFromString(String(html ?? ""), "text/html");
      const allowedTags = new Set([
        "P", "DIV", "BR", "STRONG", "B", "EM", "I", "U", "S", "STRIKE",
        "UL", "OL", "LI", "H1", "H2", "H3", "H4", "H5", "H6", "BLOCKQUOTE", "PRE", "CODE"
      ]);
      const blockedTags = new Set(["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "SVG", "MATH", "TEMPLATE"]);
      const cleanNode = node => {
        if (node.nodeType === 3) return document.createTextNode(node.textContent || "");
        if (node.nodeType !== 1 || blockedTags.has(node.tagName)) return document.createDocumentFragment();

        const children = Array.from(node.childNodes, cleanNode);
        if (!allowedTags.has(node.tagName)) {
          const fragment = document.createDocumentFragment();
          children.forEach(child => fragment.appendChild(child));
          return fragment;
        }

        const cleanElement = document.createElement(node.tagName.toLowerCase());
        if (node.hasAttribute("style") && ["P", "DIV", "H1", "H2", "H3", "H4", "H5", "H6", "BLOCKQUOTE"].includes(node.tagName)) {
          const alignment = node.style.textAlign.toLowerCase();
          if (["left", "center", "right", "justify"].includes(alignment)) {
            cleanElement.style.textAlign = alignment;
          }
        }
        children.forEach(child => cleanElement.appendChild(child));
        return cleanElement;
      };
      const cleanContent = document.createElement("div");
      Array.from(source.body.childNodes, cleanNode).forEach(node => cleanContent.appendChild(node));
      return cleanContent.innerHTML;
    }

    function renderSessions() {
      const nav = document.getElementById("sessionNav");
      nav.innerHTML = sessions.map((session, index) => {
        const progress = sessionProgress(session.id);
        const complete = progress.completed === progress.total;
        const sessionData = data.sessions[session.id];
        const name = sessionData.label || `Sessione ${index + 1}`;
        const detail = sessionData.time ? `Orario · ${sessionData.time}` : "Orario da impostare";
        return `<button class="session-button" id="tab-${session.id}" type="button" role="tab" aria-selected="${session.id === activeSession}" aria-controls="preparazione" data-session="${session.id}">
          <span class="session-complete ${complete ? "done" : ""}"></span>
          <span class="session-name">${escapeHtml(name)}</span><span class="session-detail">${escapeHtml(detail)}</span>
        </button>`;
      }).join("");
      document.getElementById("sessionCount").textContent = `${sessions.length} ${sessions.length === 1 ? "SESSIONE" : "SESSIONI"}`;
      const removeButton = document.getElementById("removeSessionButton");
      removeButton.disabled = sessions.length <= 1;
      removeButton.setAttribute("aria-label", `Rimuovi ${current().label || `Sessione ${sessions.findIndex(session => session.id === activeSession) + 1}`}`);
      nav.querySelectorAll("[data-session]").forEach(button => button.addEventListener("click", () => {
        activeSession = button.dataset.session;
        render();
      }));
    }

    function sessionHasData(value) {
      if (typeof value === "string") return value.trim().length > 0;
      if (typeof value === "boolean") return value;
      if (Array.isArray(value)) return value.some(sessionHasData);
      if (value && typeof value === "object") return Object.values(value).some(sessionHasData);
      return false;
    }

    function copyTrackDataToAllSessions() {
      if (sessions.length <= 1) return;

      const sourceConditions = { ...(current().conditions || {}) };
      sessions.filter(session => session.id !== activeSession).forEach(session => {
        data.sessions[session.id].conditions = { ...sourceConditions };
      });
      save();
    }

    function addSession() {
      let nextNumber = 1;
      while (Object.prototype.hasOwnProperty.call(data.sessions, `session${nextNumber}`)) {
        nextNumber += 1;
      }
      const id = `session${nextNumber}`;
      data.sessions[id] = createSessionData();
      data.sessionOrder.push(id);
      sessions = data.sessionOrder.map(sessionId => ({ id: sessionId }));
      activeSession = id;
      save();
      render();
    }

    async function removeActiveSession() {
      if (sessions.length <= 1) return;

      const activeIndex = sessions.findIndex(session => session.id === activeSession);
      const sessionLabel = current().label || `Sessione ${activeIndex + 1}`;
      if (sessionHasData(current()) && !await confirmAction(`Eliminare ${sessionLabel} e tutti i suoi dati? Questa operazione non si può annullare.`, {
        title: "Elimina sessione",
        confirmLabel: "Elimina",
        danger: true
      })) {
        return;
      }

      delete data.sessions[activeSession];
      data.sessionOrder = data.sessionOrder.filter(id => id !== activeSession);
      sessions = data.sessionOrder.map(id => ({ id }));
      activeSession = sessions[Math.min(activeIndex, sessions.length - 1)].id;
      save();
      render();
    }

    function makeCheckRow(item, group) {
      const checked = Boolean(current()[group][item.id]);
      let input = "";
      if (item.input) {
        input = `<label class="input-unit"><span class="sr-only">${item.label} ${item.unit}</span>
          <input class="inline-input" data-group="${group}" data-field="${item.input}" value="${escapeHtml(current()[group][item.input])}" placeholder="${item.placeholder}" inputmode="decimal">
          <span>${item.unit}</span></label>`;
      } else if (item.fields) {
        input = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px">${item.fields.map(field => `<label class="input-unit"><span class="sr-only">${field.placeholder}</span><input class="inline-input" data-group="${group}" data-field="${field.id}" value="${escapeHtml(current()[group][field.id])}" placeholder="${field.placeholder}" inputmode="decimal"><span>${field.unit}</span></label>`).join("")}</div>`;
      }
      return `<div class="check-row">
        <input type="checkbox" data-group="${group}" data-check="${item.id}" aria-label="Completa: ${item.label}" ${checked ? "checked" : ""}>
        <label class="check-label">${item.label}${item.hint ? `<span class="check-hint">${item.hint}</span>` : ""}</label>
        ${input || '<span></span>'}
      </div>`;
    }

    function renderConditions() {
      document.getElementById("conditionsFields").innerHTML = conditionFields.map(field => `<label class="metric-field">
        <span class="field-label">${field.label}</span>
        <input class="metric-input ${field.id === "weather" ? "weather-input" : ""}" data-condition="${field.id}" value="${escapeHtml(current().conditions[field.id])}" placeholder="${field.placeholder}" ${field.unit ? 'inputmode="decimal"' : ""}>
      </label>`).join("");
    }

    function renderSetup() {
      const setup = current().setup;
      const gridColumns = `minmax(160px, 1.2fr) repeat(${sessions.length}, minmax(115px, 1fr))`;
      const table = document.getElementById("setupTable");
      table.style.minWidth = `${160 + sessions.length * 124}px`;
      const sessionHeadings = sessions.map((session, index) => {
        const sessionData = data.sessions[session.id];
        const name = sessionData.label || `Sessione ${index + 1}`;
        return `<span class="setup-session-heading" data-session-heading="${session.id}">${escapeHtml(name)}</span>`;
      }).join("");
      table.innerHTML = `<div class="setup-head" style="grid-template-columns:${gridColumns}"><span>Regolazione</span>${sessionHeadings}</div>` +
        setupRows.map(row => `<div class="setup-row" style="grid-template-columns:${gridColumns}">
          <div class="setup-label">${row.label}<span>${row.hint}</span></div>
          ${sessions.map((session, index) => {
            const sessionData = data.sessions[session.id];
            const name = sessionData.label || `Sessione ${index + 1}`;
            const value = sessionData.setup.values[row.id] || "";
            return `<label><span class="sr-only">${escapeHtml(row.label)}, ${escapeHtml(name)}</span><input class="setup-input" data-setup-session="${session.id}" data-setup="${row.id}" value="${escapeHtml(value)}" placeholder="—"></label>`;
          }).join("")}
        </div>`).join("");
      document.getElementById("setupComment").value = setup.comment || "";
      document.getElementById("setupSessionCount").textContent = `${sessions.length} ${sessions.length === 1 ? "SESSIONE" : "SESSIONI"}`;
    }

    function renderGeneralNotes() {
      document.getElementById("generalNotesEditor").innerHTML = data.generalNotes || "";
    }

    function sessionProgress(sessionId) {
      const session = data.sessions[sessionId];
      const completed = entryChecks.filter(item => session.entry[item.id]).length + exitChecks.filter(item => session.exit[item.id]).length;
      return { completed, total: entryChecks.length + exitChecks.length };
    }

    function updateSummary() {
      const progress = sessionProgress(activeSession);
      const percentage = Math.round(progress.completed / progress.total * 100);
      document.getElementById("progressCount").textContent = progress.completed;
      document.getElementById("totalCount").textContent = progress.total;
      document.getElementById("progressPercent").textContent = `${percentage}%`;
      document.getElementById("progressRing").style.setProperty("--progress", `${percentage}%`);
      document.getElementById("progressRing").setAttribute("aria-label", `Avanzamento ${percentage} per cento`);
      document.querySelector('[data-session-field="label"]').value = current().label || "";
      document.getElementById("entryCount").textContent = `${entryChecks.filter(item => current().entry[item.id]).length} / ${entryChecks.length}`;
      document.getElementById("exitCount").textContent = `${exitChecks.filter(item => current().exit[item.id]).length} / ${exitChecks.length}`;
      document.getElementById("completedSessions").textContent = sessions.filter(session => sessionProgress(session.id).completed === sessionProgress(session.id).total).length;
      document.getElementById("sessionTotal").textContent = sessions.length;
    }

    function render() {
      renderSessions();
      document.getElementById("entryList").innerHTML = entryChecks.map(item => makeCheckRow(item, "entry")).join("");
      document.getElementById("exitList").innerHTML = exitChecks.map(item => makeCheckRow(item, "exit")).join("");
      renderConditions();
      renderSetup();
      document.getElementById("copyTrackDataButton").disabled = sessions.length <= 1;
      renderGeneralNotes();
      renderTrackOptions();
      document.querySelectorAll("[data-meta]").forEach(input => input.value = data.meta[input.dataset.meta] || "");
      syncCircuitLength();
      updateChecklistFilename();
      document.querySelector('[data-session-field="bestLap"]').value = current().bestLap || "";
      document.querySelector('[data-session-field="label"]').value = current().label || "";
      document.querySelector('[data-session-field="time"]').value = current().time || "";
      updateSummary();
      bindInputs();
    }

    function renderTrackOptions() {
      const select = document.getElementById("circuit");
      select.innerHTML = '<option value="">Seleziona pista</option>' +
        tracks.map(track => `<option value="${track.id}">${escapeHtml(track.name)}</option>`).join("");
      select.value = data.meta.circuit || "";
    }

    function syncCircuitLength() {
      const track = tracks.find(item => item.id === data.meta.circuit);
      data.meta.circuitLength = track ? String(track.lengthMeters) : "";
      document.getElementById("circuitLength").value = data.meta.circuitLength;
      document.getElementById("trackLengthNote").textContent = track
        ? `${track.lengthMeters.toLocaleString("it-IT")} m`
        : "non impostata";
    }

    function filenamePart(value, fallback) {
      const slug = String(value || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 48)
        .replace(/-+$/g, "");
      return slug || fallback;
    }

    function checklistFilename() {
      const track = tracks.find(item => item.id === data.meta.circuit);
      const driver = filenamePart(data.meta.driver, "nome-pilota");
      const event = filenamePart(data.meta.eventName || data.meta.eventType, "nome-evento");
      const circuit = filenamePart(track?.name, "nome-del-circuito");
      const date = /^\d{4}-\d{2}-\d{2}$/.test(data.meta.eventDate) ? data.meta.eventDate : "data";
      return `checklist_lambo-huracan-st-evo1_${driver}_${event}_${circuit}_${date}.pdf`;
    }

    function updateChecklistFilename() {
      document.getElementById("checklistFilename").textContent = checklistFilename();
    }

    function printSessionName(session, index) {
      const sessionData = data.sessions[session.id];
      return sessionData.label || `Sessione ${index + 1}`;
    }

    function printSessionHeading(session, index) {
      const sessionData = data.sessions[session.id];
      const time = sessionData.time ? `<span class="print-hint">${escapeHtml(sessionData.time)}</span>` : "";
      return `<th>${escapeHtml(printSessionName(session, index))}${time}</th>`;
    }

    function printCheckCell(item, group, session) {
      const values = session[group];
      const measure = item.input
        ? [values[item.input] ? `${escapeHtml(values[item.input])} ${item.unit}` : ""]
        : (item.fields || []).map(field => values[field.id] ? `${escapeHtml(field.placeholder)} ${escapeHtml(values[field.id])} ${field.unit}` : "");
      const checks = `<span class="print-check ${values[item.id] ? "checked" : ""}"></span>`;
      const readings = measure.filter(Boolean).map(value => `<span class="print-measure">${value}</span>`).join("");
      return `<td>${checks}${readings}</td>`;
    }

    function renderPrintSheet() {
      const printSheet = document.getElementById("printSheet");
      const printMapSheet = document.getElementById("printMapSheet");
      const track = tracks.find(item => item.id === data.meta.circuit);
      const circuitName = track ? track.name : "";
      const eventDate = data.meta.eventDate
        ? new Date(`${data.meta.eventDate}T00:00:00`).toLocaleDateString("it-IT")
        : "";
      const sessionHeaders = sessions.map(printSessionHeading).join("");
      const printColumnStyle = `--session-column-width:${(73 / sessions.length).toFixed(4)}%;--condition-column-width:${(76 / sessions.length).toFixed(4)}%`;
      const entryTable = entryChecks.map(item => `<tr>
        <td class="print-item-name">${escapeHtml(item.label)}${item.hint ? `<span class="print-hint">${escapeHtml(item.hint)}</span>` : ""}</td>
        ${sessions.map(session => printCheckCell(item, "entry", data.sessions[session.id])).join("")}
      </tr>`).join("");
      const exitTable = exitChecks.map(item => `<tr>
        <td class="print-item-name">${escapeHtml(item.label)}${item.hint ? `<span class="print-hint">${escapeHtml(item.hint)}</span>` : ""}</td>
        ${sessions.map(session => printCheckCell(item, "exit", data.sessions[session.id])).join("")}
      </tr>`).join("");
      const conditionTable = conditionFields.map(field => `<tr>
        <td class="print-item-name">${escapeHtml(field.label)}</td>
        ${sessions.map(session => {
          const value = data.sessions[session.id].conditions[field.id];
          return `<td>${value ? `${escapeHtml(value)}${field.unit ? ` ${field.unit}` : ""}` : ""}</td>`;
        }).join("")}
      </tr>`).join("");
      const performanceTable = sessions.map((session, sessionIndex) => {
        const sessionData = data.sessions[session.id];
        const time = sessionData.time ? `<span class="print-hint">${escapeHtml(sessionData.time)}</span>` : "";
        return `<tr>
          <td class="print-setup-session">${escapeHtml(printSessionName(session, sessionIndex))}${time}</td>
          <td>${escapeHtml(sessionData.bestLap || "")}</td>
        </tr>`;
      }).join("");
      const setupTable = setupRows.map(row => `<tr>
        <td class="print-setup-name">${escapeHtml(row.label)}${row.hint ? `<span class="print-hint">${escapeHtml(row.hint)}</span>` : ""}</td>
        ${sessions.map(session => {
          const value = data.sessions[session.id].setup.values[row.id];
          return `<td>${escapeHtml(value || "")}</td>`;
        }).join("")}
      </tr>`).join("");
      const setupCommentRow = sessions.some(session => data.sessions[session.id].setup.comment)
        ? `<tr class="print-setup-comment">
            <td class="print-setup-name">Commento</td>
            ${sessions.map(session => `<td>${escapeHtml(data.sessions[session.id].setup.comment || "")}</td>`).join("")}
          </tr>`
        : "";
      const setupColumnStyle = `--setup-session-column-width:${(73 / sessions.length).toFixed(4)}%`;
      const mapPage = track
        ? `<section class="print-page print-map-page">
            <h2 class="print-section-title">Mappa circuito · ${escapeHtml(track.name)}</h2>
            <div class="print-map-details">${escapeHtml(data.meta.eventName || data.meta.eventType || "")}${eventDate ? ` · ${escapeHtml(eventDate)}` : ""}</div>
            <img class="print-map-image" src="${escapeHtml(track.image)}" alt="Mappa del circuito ${escapeHtml(track.name)}">
          </section>`
        : `<section class="print-page print-map-page">
            <h2 class="print-section-title">Mappa circuito</h2>
            <p class="print-map-empty">Seleziona una pista per includere la relativa mappa.</p>
          </section>`;
      const notesContent = sanitizeRichText(data.generalNotes);
      const hasNotes = new DOMParser().parseFromString(notesContent, "text/html").body.textContent.trim().length > 0;
      const generalNotesPage = `<section class="print-page">
          <h2 class="print-section-title">Note</h2>
          ${hasNotes
            ? `<div class="print-notes-content">${notesContent}</div>`
            : '<p class="print-notes-empty">Nessuna nota inserita.</p>'}
        </section>`;

      printSheet.innerHTML = `<section class="print-page">
        <div class="print-document-title">
          <img class="print-document-logo" src="assets/img/logo_lamborghini.png" alt="Logo Lamborghini Squadra Corse">
          <div class="print-document-title-copy">
            <h1>PRE-RACE CAR CHECKLIST</h1>
            <p>LAMBORGHINI HURACÁN ST EVO1</p>
          </div>
        </div>
        <div class="print-meta">
          <div class="print-meta-item"><span class="print-meta-label">Race car</span><strong class="print-meta-value">LAMBORGHINI HURACÁN ST EVO1</strong></div>
          <div class="print-meta-item"><span class="print-meta-label">Driver</span><strong class="print-meta-value">${escapeHtml(data.meta.driver)}</strong></div>
          <div class="print-meta-item"><span class="print-meta-label">Date</span><strong class="print-meta-value">${escapeHtml(eventDate)}</strong></div>
          <div class="print-meta-item"><span class="print-meta-label">Event</span><strong class="print-meta-value">${escapeHtml(data.meta.eventName || data.meta.eventType)}</strong></div>
          <div class="print-meta-item"><span class="print-meta-label">Circuit</span><strong class="print-meta-value">${escapeHtml(circuitName)}</strong></div>
          <div class="print-meta-item"><span class="print-meta-label">Length</span><strong class="print-meta-value">${data.meta.circuitLength ? `${Number(data.meta.circuitLength).toLocaleString("it-IT")} m` : ""}</strong></div>
        </div>
        <h2 class="print-section-title">01 / PRE-SESSIONE</h2>
        <table class="print-table print-check-table" style="${printColumnStyle}">
          <thead><tr><th>Controllo</th>${sessionHeaders}</tr></thead>
          <tbody>${entryTable}</tbody>
        </table>
        <p class="print-reference">Pressioni a freddo di riferimento: 1,45–1,55 bar. Test pressioni: 1,9 bar (10–18°C), 1,85 bar (18–25°C), 1,8 bar (&gt;25°C).</p>
      </section>
      <section class="print-page">
        <h2 class="print-section-title">02 / POST-SESSIONE</h2>
        <table class="print-table print-check-table print-exit-table" style="${printColumnStyle}">
          <thead><tr><th>Controllo</th>${sessionHeaders}</tr></thead>
          <tbody>${exitTable}</tbody>
        </table>
        <h2 class="print-section-title">03 / TRACK DATA</h2>
        <table class="print-table print-conditions" style="${printColumnStyle}">
          <thead><tr><th>Rilevazione</th>${sessionHeaders}</tr></thead>
          <tbody>${conditionTable}</tbody>
        </table>
        <h2 class="print-section-title">04 / PERFORMANCE</h2>
        <table class="print-table print-performance-table">
          <thead><tr><th>Sessione</th><th>Best lap</th></tr></thead>
          <tbody>${performanceTable}</tbody>
        </table>
        <h2 class="print-section-title">05 / CAR SETUP</h2>
        <table class="print-table print-setup-table" style="${setupColumnStyle}">
          <thead><tr><th>Regolazione</th>${sessionHeaders}</tr></thead>
          <tbody>${setupTable}${setupCommentRow}</tbody>
        </table>
      </section>
      ${generalNotesPage}`;
      printMapSheet.innerHTML = mapPage;
    }

    function printChecklist() {
      renderPrintSheet();
      const originalTitle = document.title;
      document.title = checklistFilename();
      window.addEventListener("afterprint", () => {
        document.title = originalTitle;
      }, { once: true });
      window.print();
    }

    async function downloadChecklistPdf() {
      const button = document.getElementById("downloadPdfButton");
      const printSheet = document.getElementById("printSheet");
      const printMapSheet = document.getElementById("printMapSheet");
      const exportName = checklistFilename();
      const originalPrintStyle = printSheet.getAttribute("style");
      const originalMapSheetStyle = printMapSheet.getAttribute("style");
      const originalButtonText = button.textContent;

      renderPrintSheet();
      const titleLogoImage = printSheet.querySelector(".print-document-logo");
      const mapImage = printMapSheet.querySelector(".print-map-image");
      const originalMapStyle = mapImage ? mapImage.getAttribute("style") : null;
      if (mapImage) {
        mapImage.style.background = "#edf4ef";
      }
      button.disabled = true;
      button.textContent = "Generazione PDF...";
      button.setAttribute("aria-busy", "true");
      document.body.classList.add("pdf-export");
      printSheet.style.cssText = "display: block; position: static; width: 192mm; margin: 0; background: #fff;";

      try {
        if (typeof window.html2pdf !== "function") {
          throw new Error("La libreria di esportazione PDF non e disponibile.");
        }

        if (titleLogoImage && !titleLogoImage.complete) {
          await new Promise((resolve, reject) => {
            titleLogoImage.addEventListener("load", resolve, { once: true });
            titleLogoImage.addEventListener("error", () => reject(new Error("Impossibile caricare il logo Lamborghini.")), { once: true });
          });
        }
        if (titleLogoImage && titleLogoImage.naturalWidth === 0) {
          throw new Error("Il logo Lamborghini non e disponibile per l'esportazione.");
        }

        if (mapImage && !mapImage.complete) {
          await new Promise((resolve, reject) => {
            mapImage.addEventListener("load", resolve, { once: true });
            mapImage.addEventListener("error", () => reject(new Error("Impossibile caricare la mappa del circuito.")), { once: true });
          });
        }
        if (mapImage && mapImage.naturalWidth === 0) {
          throw new Error("La mappa del circuito non e disponibile per l'esportazione.");
        }

        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const html2canvasOptions = { scale: 2, backgroundColor: "#ffffff", useCORS: true };
        const portraitWorker = window.html2pdf().set({
          margin: 9,
          filename: exportName,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: html2canvasOptions,
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
          pagebreak: { mode: ["css", "legacy"] }
        }).from(printSheet).toPdf();
        const pdf = await portraitWorker.get("pdf");

        printMapSheet.style.cssText = "display: block; position: absolute; top: 0; left: 0; width: 279mm; margin: 0; background: #fff;";
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const mapCanvas = await window.html2pdf().set({
          html2canvas: html2canvasOptions,
          jsPDF: { unit: "mm", format: "a4", orientation: "landscape" }
        }).from(printMapSheet).toCanvas().get("canvas");
        if (!mapCanvas.width || !mapCanvas.height) {
          throw new Error("La pagina con la mappa del circuito non e valida.");
        }

        pdf.addPage("a4", "landscape");
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const availableWidth = pageWidth - 18;
        const availableHeight = pageHeight - 18;
        const mapAspectRatio = mapCanvas.width / mapCanvas.height;
        const imageWidth = Math.min(availableWidth, availableHeight * mapAspectRatio);
        const imageHeight = imageWidth / mapAspectRatio;
        const imageX = (pageWidth - imageWidth) / 2;
        const imageY = (pageHeight - imageHeight) / 2;
        pdf.addImage(mapCanvas.toDataURL("image/jpeg", 0.98), "JPEG", imageX, imageY, imageWidth, imageHeight);
        pdf.setProperties({
          title: "Checklist Lamborghini Huracán ST EVO1",
          subject: `${PDF_METADATA_PREFIX}${encodePdfPayload(data)}`
        });
        const pdfBlob = pdf.output("blob");
        if (!(pdfBlob instanceof Blob) || pdfBlob.size === 0) {
          throw new Error("Il PDF generato è vuoto.");
        }

        const pdfUrl = URL.createObjectURL(pdfBlob);
        const downloadLink = document.createElement("a");
        downloadLink.href = pdfUrl;
        downloadLink.download = exportName;
        downloadLink.hidden = true;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        downloadLink.remove();
        window.setTimeout(() => URL.revokeObjectURL(pdfUrl), 60000);
      } catch (error) {
        console.error("Esportazione PDF non riuscita:", error);
        showNotice("Non è stato possibile scaricare il PDF. Riprova.", "error");
      } finally {
        document.body.classList.remove("pdf-export");
        if (originalPrintStyle === null) {
          printSheet.removeAttribute("style");
        } else {
          printSheet.setAttribute("style", originalPrintStyle);
        }
        if (originalMapSheetStyle === null) {
          printMapSheet.removeAttribute("style");
        } else {
          printMapSheet.setAttribute("style", originalMapSheetStyle);
        }
        if (mapImage) {
          if (originalMapStyle === null) {
            mapImage.removeAttribute("style");
          } else {
            mapImage.setAttribute("style", originalMapStyle);
          }
        }
        button.removeAttribute("aria-busy");
        button.disabled = false;
        button.textContent = originalButtonText;
      }
    }

    function bindInputs() {
      document.querySelectorAll("[data-check]").forEach(input => input.addEventListener("change", () => {
        current()[input.dataset.group][input.dataset.check] = input.checked;
        save();
        renderSessions();
        updateSummary();
      }));
      document.querySelectorAll("[data-group][data-field]").forEach(input => input.addEventListener("input", () => {
        current()[input.dataset.group][input.dataset.field] = input.value;
        save();
      }));
      document.querySelectorAll("[data-condition]").forEach(input => input.addEventListener("input", () => {
        current().conditions[input.dataset.condition] = input.value;
        save();
      }));
      document.querySelectorAll("[data-meta]:not([readonly])").forEach(input => input.addEventListener(input.tagName === "SELECT" ? "change" : "input", () => {
        data.meta[input.dataset.meta] = input.value;
        if (input.dataset.meta === "circuit") {
          syncCircuitLength();
        }
        updateChecklistFilename();
        save();
      }));
      document.querySelector('[data-session-field="bestLap"]').addEventListener("input", event => {
        current().bestLap = event.target.value;
        save();
      });
      document.querySelector('[data-session-field="time"]').addEventListener("input", event => {
        current().time = event.target.value;
        save();
        document.querySelector(`#tab-${activeSession} .session-detail`).textContent = event.target.value ? `Orario · ${event.target.value}` : "Orario da impostare";
      });
      document.querySelector('[data-session-field="label"]').addEventListener("input", event => {
        current().label = event.target.value;
        save();
        const fallbackLabel = sessions.findIndex(session => session.id === activeSession) + 1;
        const sessionName = event.target.value || `Sessione ${fallbackLabel}`;
        document.querySelector(`#tab-${activeSession} .session-name`).textContent = sessionName;
        const setupHeading = document.querySelector(`[data-session-heading="${activeSession}"]`);
        if (setupHeading) setupHeading.textContent = sessionName;
      });
      document.querySelectorAll("[data-setup-session][data-setup]").forEach(input => input.addEventListener("input", () => {
        data.sessions[input.dataset.setupSession].setup.values[input.dataset.setup] = input.value;
        save();
      }));
      document.querySelector("[data-setup-field='comment']").addEventListener("input", event => {
        current().setup.comment = event.target.value;
        save();
      });
    }

    const notesEditor = document.getElementById("generalNotesEditor");
    notesEditor.addEventListener("input", () => {
      data.generalNotes = sanitizeRichText(notesEditor.innerHTML);
      save();
    });
    document.querySelectorAll("[data-editor-command]").forEach(button => {
      button.addEventListener("mousedown", event => event.preventDefault());
      button.addEventListener("click", () => {
        notesEditor.focus();
        document.execCommand(button.dataset.editorCommand, false, null);
        notesEditor.dispatchEvent(new Event("input", { bubbles: true }));
      });
    });
    document.getElementById("notesBlockFormat").addEventListener("change", event => {
      notesEditor.focus();
      document.execCommand("formatBlock", false, event.target.value);
      notesEditor.dispatchEvent(new Event("input", { bubbles: true }));
    });

    document.querySelectorAll("[data-scroll]").forEach(button => button.addEventListener("click", () => {
      document.getElementById(button.dataset.scroll).scrollIntoView({ behavior: "smooth", block: "start" });
    }));
    const checklistPdfInput = document.getElementById("checklistPdfInput");
    document.getElementById("openChecklistButton").addEventListener("click", () => checklistPdfInput.click());
    checklistPdfInput.addEventListener("change", async () => {
      try {
        await importChecklistPdf(checklistPdfInput.files[0]);
      } catch (error) {
        console.error("Apertura PDF non riuscita:", error);
        showNotice(error.message || "Non è stato possibile aprire la checklist dal PDF.", "error");
      } finally {
        checklistPdfInput.value = "";
      }
    });
    document.getElementById("addSessionButton").addEventListener("click", addSession);
    document.getElementById("removeSessionButton").addEventListener("click", removeActiveSession);
    document.getElementById("copyTrackDataButton").addEventListener("click", copyTrackDataToAllSessions);
    document.getElementById("downloadPdfButton").addEventListener("click", downloadChecklistPdf);
    document.getElementById("printButton").addEventListener("click", printChecklist);
    document.getElementById("mapButton").addEventListener("click", () => {
      const track = tracks.find(item => item.id === data.meta.circuit);
      if (!track) {
        showNotice("Seleziona prima una pista.", "info");
        document.getElementById("circuit").focus();
        return;
      }
      const mapDialog = document.getElementById("trackMapDialog");
      document.getElementById("trackMapTitle").textContent = track.name;
      document.getElementById("trackMapImage").src = track.image;
      document.getElementById("trackMapImage").alt = `Mappa del circuito ${track.name}`;
      mapDialog.showModal();
    });
    document.getElementById("closeTrackMap").addEventListener("click", () => {
      document.getElementById("trackMapDialog").close();
    });
    document.getElementById("resetButton").addEventListener("click", async () => {
      if (!await confirmAction("Vuoi cancellare tutti i turni, le verifiche e le note salvate in questo browser?", {
        title: "Azzera checklist",
        confirmLabel: "Azzera checklist",
        danger: true
      })) return;
      data = initialData();
      sessions = data.sessionOrder.map(id => ({ id }));
      activeSession = sessions[0].id;
      save();
      render();
    });

    render();
