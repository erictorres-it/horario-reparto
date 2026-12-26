/**
 *  Delivery Schedule App - Multi-user Real-time Version
 *  Logic for managing routes, drivers, and delivery status.
 *  Sincronización en tiempo real mediante polling cada 5 segundos
 */

/***********************
 *  CONFIGURATION
 ***********************/
const API_BASE_URL = window.location.origin; // Usar el mismo servidor
const POLL_INTERVAL = 5000; // 5 segundos

/***********************
 *  STATE
 ***********************/
const state = {
    data: [],
    q: "",
    driver: "ALL",
    route: "ALL",
    status: "ALL",
    sortKey: "route",
    sortDir: "asc",
    currentEditingRow: null,
    lastUpdate: 0,
    isLoading: false,
};

const columns = [
    { key: "route", label: "Ruta" },
    { key: "driver", label: "Conductor" },
    { key: "s1", label: "Salida 1" },
    { key: "s2", label: "Salida 2" },
    { key: "s3", label: "Salida 3" },
    { key: "s4", label: "Salida 4" },
    { key: "s5", label: "Salida 5" },
    { key: "s6", label: "Salida 6" },
    { key: "status", label: "Estado" },
    { key: "notes", label: "Notas" },
];

/***********************
 *  DEMO MODE (GitHub Pages)
 *  Sin servidor: los datos de ejemplo se guardan en el navegador.
 ***********************/
const DEMO = location.hostname.endsWith('github.io') || new URLSearchParams(location.search).has('demo');
const DEMO_KEY = 'horario-reparto-demo';
const DEMO_DATA = [
    ["Ruta 1", "Conductor A", "07:45", "09:00", "10:15", "11:30", "12:45", "14:15", ""],
    ["Ruta 2", "Conductor B", "08:00", "09:15*", "10:30*", "11:45*", "12:45", "14:00 / 15:30", ""],
    ["Ruta 3", "Conductor C", "08:00", "09:30", "10:45", "12:00", "13:15", "14:30", ""],
    ["Ruta 4", "Conductor D", "08:00**", "09:30", "11:00**", "12:30", "14:15", "--", ""],
    ["Ruta 5", "Conductor E", "08:15", "09:30", "10:45", "12:00", "13:30", "15:00", ""],
    ["Ruta 6", "Conductor F", "08:00", "10:00", "12:00", "14:30", "--", "--", ""],
    ["Ruta 7", "Conductor G / Conductor H", "07:30", "08:45", "10:00", "11:15", "12:30", "13:45 / 15:00", "⚠️ Alternado: 1ª Conductor G, 2ª Conductor H, 3ª Conductor G..."],
    ["Ruta 8", "Por asignar", "08:30", "10:00", "11:30", "13:00", "--", "--", ""],
].map(([route, driver, s1, s2, s3, s4, s5, s6, notes], i) => ({
    id: 'demo-' + (i + 1), route, driver, s1, s2, s3, s4, s5, s6, status: 'pending', notes, deliveryTime: ''
}));

function demoLoad() {
    try {
        const saved = JSON.parse(localStorage.getItem(DEMO_KEY));
        if (Array.isArray(saved)) return saved;
    } catch (e) { /* sin almacenamiento: se usan los datos de ejemplo */ }
    return structuredClone(DEMO_DATA);
}

function demoSave(rows) {
    try { localStorage.setItem(DEMO_KEY, JSON.stringify(rows)); } catch (e) { /* ignorar */ }
}

let demoRows = DEMO ? demoLoad() : [];
let demoStamp = Date.now();

async function demoApi(endpoint, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const body = options.body ? JSON.parse(options.body) : null;
    const id = decodeURIComponent((endpoint.match(/^\/api\/routes\/(.+)$/) || [])[1] || '');
    if (endpoint === '/api/lastUpdate') return { lastUpdate: demoStamp };
    if (method === 'GET') return id ? demoRows.find(r => r.id === id) : structuredClone(demoRows);
    if (method === 'POST') demoRows.push({ ...body, id: 'demo-' + Date.now() });
    if (method === 'PUT') demoRows = demoRows.map(r => r.id === id ? { ...r, ...body, id } : r);
    if (method === 'DELETE') demoRows = demoRows.filter(r => r.id !== id);
    demoStamp = Date.now();
    demoSave(demoRows);
    return { ok: true };
}

/***********************
 *  API FUNCTIONS
 ***********************/
async function apiRequest(endpoint, options = {}) {
    if (DEMO) return demoApi(endpoint, options);
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
            ...options,
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        toast('❌ Error de conexión con el servidor');
        throw error;
    }
}

async function loadDataFromAPI() {
    state.isLoading = true;
    try {
        const routes = await apiRequest('/api/routes');
        state.data = routes;
        return routes;
    } catch (error) {
        console.error('Error loading data:', error);
        return [];
    } finally {
        state.isLoading = false;
    }
}

async function saveRouteToAPI(route) {
    try {
        if (route.id && state.data.find(r => r.id === route.id)) {
            // Actualizar existente
            await apiRequest(`/api/routes/${route.id}`, {
                method: 'PUT',
                body: JSON.stringify(route),
            });
        } else {
            // Crear nuevo
            await apiRequest('/api/routes', {
                method: 'POST',
                body: JSON.stringify(route),
            });
        }
        await loadDataFromAPI();
    } catch (error) {
        console.error('Error saving route:', error);
    }
}

async function deleteRouteFromAPI(id) {
    try {
        await apiRequest(`/api/routes/${id}`, {
            method: 'DELETE',
        });
        await loadDataFromAPI();
    } catch (error) {
        console.error('Error deleting route:', error);
    }
}

async function checkForUpdates() {
    try {
        const { lastUpdate } = await apiRequest('/api/lastUpdate');
        if (lastUpdate > state.lastUpdate) {
            state.lastUpdate = lastUpdate;
            await loadDataFromAPI();
            render();
        }
    } catch (error) {
        // Silenciar errores de polling para no molestar al usuario
        console.error('Polling error:', error);
    }
}

/***********************
 *  UI HELPERS
 ***********************/
function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.style.display = 'none';
    el.offsetHeight;
    el.style.display = 'block';

    clearTimeout(toast._t);
    toast._t = setTimeout(() => {
        el.style.display = 'none';
    }, 3000);
}

function norm(s) {
    return (s ?? "").toString().toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

function extractTimes(cell) {
    if (!cell) return [];
    const txt = cell.toString();
    const matches = txt.match(/\b([01]\d|2[0-3]):[0-5]\d\b/g);
    return matches ? matches : [];
}

function timeToMinutes(hhmm) {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
}

function nowMinutes() {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
}

function timeClassFromHHMM(hhmm) {
    const n = nowMinutes();
    const t = timeToMinutes(hhmm);
    const diff = t - n;

    if (Math.abs(diff) <= 2) return "now";
    if (diff > 0 && diff <= 45) return "soon";
    if (diff < 0) return "past";
    return "";
}

function firstTimeOrEmpty(v) {
    const t = extractTimes(v)[0];
    return t ? t : "";
}

function compareSort(a, b, key) {
    const va = (a[key] ?? "").toString();
    const vb = (b[key] ?? "").toString();

    if (/^s[1-6]$/.test(key)) {
        const ta = firstTimeOrEmpty(va);
        const tb = firstTimeOrEmpty(vb);
        if (ta && tb) return timeToMinutes(ta) - timeToMinutes(tb);
        if (ta && !tb) return -1;
        if (!ta && tb) return 1;
    }
    return va.localeCompare(vb, "es", { numeric: true, sensitivity: "base" });
}

function getFilteredSorted() {
    const q = norm(state.q);
    let rows = state.data.filter(r => {
        if (state.driver !== "ALL" && r.driver !== state.driver) return false;
        if (state.route !== "ALL" && r.route !== state.route) return false;
        if (state.status !== "ALL" && r.status !== state.status) return false;

        if (!q) return true;
        const hay = columns.map(c => r[c.key]).join(" ");
        return norm(hay).includes(q);
    });

    rows.sort((a, b) => {
        const res = compareSort(a, b, state.sortKey);
        return state.sortDir === "asc" ? res : -res;
    });

    return rows;
}

function fillSelects() {
    const drivers = Array.from(new Set(state.data.map(r => r.driver))).sort((a, b) => a.localeCompare(b, "es", { sensitivity: "base" }));
    const routes = Array.from(new Set(state.data.map(r => r.route))).sort((a, b) => a.localeCompare(b, "es", { numeric: true, sensitivity: "base" }));

    const driverSel = document.getElementById("driverFilter");
    const routeSel = document.getElementById("routeFilter");

    function fill(sel, items, current) {
        const prev = sel.value;
        sel.innerHTML = "";
        const optAll = document.createElement("option");
        optAll.value = "ALL";
        optAll.textContent = (sel === driverSel) ? "Todos" : "Todas";
        sel.appendChild(optAll);

        for (const it of items) {
            const o = document.createElement("option");
            o.value = it;
            o.textContent = it;
            sel.appendChild(o);
        }

        const valueToSet =
            (current && (current === "ALL" || items.includes(current))) ? current :
                (prev && (prev === "ALL" || items.includes(prev))) ? prev : "ALL";
        sel.value = valueToSet;
    }

    fill(driverSel, drivers, state.driver);
    fill(routeSel, routes, state.route);
}

/***********************
 *  RENDERERS
 ***********************/
function tdEditable(row, key, className = "") {
    const td = document.createElement("td");
    if (className) td.className = className;

    const div = document.createElement("div");
    div.className = "inline-edit";
    div.contentEditable = "true";
    div.spellcheck = false;
    div.textContent = row[key] ?? "";

    div.addEventListener("input", () => {
        row[key] = div.textContent.trim();
    });

    div.addEventListener("blur", async () => {
        await saveRouteToAPI(row);
        toast("✓ Guardado");
    });

    td.appendChild(div);
    return td;
}

function tdSalida(row, key) {
    const td = document.createElement("td");
    const raw = (row[key] ?? "").toString().trim();
    const times = extractTimes(raw);

    const chipsWrap = document.createElement("div");
    chipsWrap.className = "chips";

    if (times.length === 0) {
        const placeholder = document.createElement("span");
        placeholder.style.opacity = ".4";
        placeholder.style.fontSize = "12px";
        placeholder.textContent = (raw && raw !== "--") ? raw : "--";
        chipsWrap.appendChild(placeholder);
    } else {
        times.forEach((t, i) => {
            const chip = document.createElement("span");
            chip.className = "chip " + (timeClassFromHHMM(t) || "");
            chip.textContent = t;

            chip.addEventListener("dblclick", (ev) => {
                ev.stopPropagation();

                const input = document.createElement("input");
                input.type = "time";
                input.className = "chip-edit";
                input.value = t;

                const saveOne = async () => {
                    const newVal = input.value || t;
                    const currentTimes = extractTimes(row[key]);
                    if (currentTimes.length > i) {
                        currentTimes[i] = newVal;
                        row[key] = currentTimes.join(" / ");
                        await saveRouteToAPI(row);
                        toast("✓ Hora actualizada");
                    }
                };

                input.addEventListener("keydown", (e) => {
                    if (e.key === "Enter") saveOne();
                    if (e.key === "Escape") render();
                });
                input.addEventListener("blur", saveOne);

                chip.replaceWith(input);
                input.focus();
            });

            chipsWrap.appendChild(chip);
        });
    }

    td.addEventListener("dblclick", () => {
        const editor = document.createElement("div");
        editor.className = "inline-edit";
        editor.contentEditable = "true";
        editor.spellcheck = false;
        editor.textContent = row[key] ?? "";
        editor.style.whiteSpace = "nowrap";

        const saveAll = async () => {
            row[key] = editor.textContent.trim();
            await saveRouteToAPI(row);
            toast("✓ Salida actualizada");
        };

        editor.addEventListener("keydown", (e) => {
            if (e.key === "Enter") { e.preventDefault(); saveAll(); }
            if (e.key === "Escape") { render(); }
        });
        editor.addEventListener("blur", saveAll);

        td.innerHTML = "";
        td.appendChild(editor);
        editor.focus();
    });

    td.appendChild(chipsWrap);
    return td;
}

/***********************
 *  MODAL LOGIC
 ***********************/
function openDeliveryModal(row) {
    state.currentEditingRow = row;
    document.getElementById("modalRoute").value = row.route + " - " + row.driver;
    document.getElementById("modalStatus").value = row.status || "pending";
    document.getElementById("modalTime").value = row.deliveryTime || "";
    document.getElementById("modalNotes").value = row.notes || "";
    document.getElementById("deliveryModal").classList.add("active");
}

function closeDeliveryModal() {
    document.getElementById("deliveryModal").classList.remove("active");
    state.currentEditingRow = null;
}

async function saveDeliveryStatus() {
    if (!state.currentEditingRow) return;

    const row = state.currentEditingRow;
    row.status = document.getElementById("modalStatus").value;
    row.deliveryTime = document.getElementById("modalTime").value;
    row.notes = document.getElementById("modalNotes").value;

    await saveRouteToAPI(row);
    closeDeliveryModal();
    toast("✓ Estado actualizado");
}

/***********************
 *  MAIN RENDER LOOP
 ***********************/
function render() {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    document.getElementById("nowText").textContent = `${hh}:${mm}`;

    fillSelects();

    const tbody = document.getElementById("tbody");
    tbody.innerHTML = "";

    const rows = getFilteredSorted();
    document.getElementById("countText").textContent = rows.length;

    for (const r of rows) {
        const tr = document.createElement("tr");
        if (r.status === "completed") tr.classList.add("completed");

        tr.appendChild(tdEditable(r, "route", "route"));
        tr.appendChild(tdEditable(r, "driver", "driver"));

        tr.appendChild(tdSalida(r, "s1"));
        tr.appendChild(tdSalida(r, "s2"));
        tr.appendChild(tdSalida(r, "s3"));
        tr.appendChild(tdSalida(r, "s4"));
        tr.appendChild(tdSalida(r, "s5"));
        tr.appendChild(tdSalida(r, "s6"));

        const tdStatus = document.createElement("td");
        const statusBadge = document.createElement("span");
        statusBadge.className = `status-badge ${r.status || "pending"}`;
        const statusLabels = {
            pending: "Pendiente",
            completed: "Completado",
            delayed: "Retrasado",
            cancelled: "Cancelado"
        };
        statusBadge.textContent = statusLabels[r.status] || "Pendiente";
        statusBadge.addEventListener("click", () => openDeliveryModal(r));
        tdStatus.appendChild(statusBadge);
        tr.appendChild(tdStatus);

        tr.appendChild(tdEditable(r, "notes", "notes-field"));

        const tdA = document.createElement("td");
        tdA.style.whiteSpace = "nowrap";

        const del = document.createElement("button");
        del.textContent = "Eliminar";
        del.className = "danger small";
        del.addEventListener("click", async () => {
            if (confirm(`¿Eliminar ${r.route} (${r.driver})?`)) {
                await deleteRouteFromAPI(r.id);
                toast("✓ Ruta eliminada");
            }
        });

        tdA.appendChild(del);
        tr.appendChild(tdA);

        tbody.appendChild(tr);
    }

    for (const th of document.querySelectorAll("thead th[data-key]")) {
        const key = th.getAttribute("data-key");
        const span = document.getElementById("s_" + key);
        if (!span) continue;
        span.textContent = (key === state.sortKey) ? (state.sortDir === "asc" ? "▲" : "▼") : "";
    }
}

/***********************
 *  EVENT LISTENERS
 ***********************/
document.getElementById("q").addEventListener("input", (e) => { state.q = e.target.value; render(); });
document.getElementById("driverFilter").addEventListener("change", (e) => { state.driver = e.target.value; render(); });
document.getElementById("routeFilter").addEventListener("change", (e) => { state.route = e.target.value; render(); });
document.getElementById("statusFilter").addEventListener("change", (e) => { state.status = e.target.value; render(); });

document.getElementById("addRowBtn").addEventListener("click", async () => {
    const nextNum = nextRouteNumber();
    const newRoute = {
        route: `Ruta ${nextNum}`,
        driver: "Nuevo",
        s1: "--", s2: "--", s3: "--", s4: "--", s5: "--", s6: "--",
        status: "pending",
        notes: "",
        deliveryTime: ""
    };

    await saveRouteToAPI(newRoute);
    toast("✓ Ruta añadida");
});

function nextRouteNumber() {
    const nums = state.data.map(r => {
        const m = (r.route || "").match(/(\d+)/);
        return m ? parseInt(m[1], 10) : 0;
    }).filter(n => Number.isFinite(n));
    const max = nums.length ? Math.max(...nums) : 1;
    return max + 1;
}

document.getElementById("exportBtn").addEventListener("click", () => {
    const rows = getFilteredSorted();
    const csv = toCSV(rows);
    downloadText(csv, `horario_reparto_${new Date().toISOString().split('T')[0]}.csv`, "text/csv;charset=utf-8");
    toast("✓ CSV exportado");
});

function toCSV(rows) {
    const header = columns.map(c => c.label);
    const lines = [header.join(";")];
    for (const r of rows) {
        const line = columns.map(c => {
            const v = (r[c.key] ?? "").toString().replaceAll('"', '""');
            return `"${v}"`;
        }).join(";");
        lines.push(line);
    }
    return lines.join("\n");
}

function downloadText(text, filename, mime) {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

document.getElementById("printBtn").addEventListener("click", () => window.print());

document.querySelectorAll("thead th[data-key]").forEach(th => {
    th.addEventListener("click", () => {
        const key = th.getAttribute("data-key");
        if (key === "_actions") return;
        if (state.sortKey === key) {
            state.sortDir = (state.sortDir === "asc") ? "desc" : "asc";
        } else {
            state.sortKey = key;
            state.sortDir = "asc";
        }
        render();
    });
});

document.getElementById("modalCancel").addEventListener("click", closeDeliveryModal);
document.getElementById("modalSave").addEventListener("click", saveDeliveryStatus);
document.getElementById("deliveryModal").addEventListener("click", (e) => {
    if (e.target.id === "deliveryModal") closeDeliveryModal();
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        const modal = document.getElementById("deliveryModal");
        if (modal.classList.contains("active")) {
            closeDeliveryModal();
        }
    }
});

/***********************
 *  INITIALIZATION
 ***********************/
document.getElementById("resetBtn").addEventListener("click", async () => {
    if (!DEMO) return toast("ℹ️ Reset solo disponible en la demo");
    demoRows = structuredClone(DEMO_DATA);
    demoStamp = Date.now();
    demoSave(demoRows);
    await loadDataFromAPI();
    render();
    toast("✓ Datos de ejemplo restaurados");
});

async function init() {
    if (DEMO) {
        const banner = document.createElement("div");
        banner.className = "demo-banner";
        banner.textContent = "Demo con datos de ejemplo: los cambios se guardan solo en tu navegador. «Reset» restaura los datos.";
        document.body.prepend(banner);
    }
    await loadDataFromAPI();
    render();

    // Iniciar polling para sincronización en tiempo real
    setInterval(checkForUpdates, POLL_INTERVAL);

    // Actualizar colores de chips cada 30 segundos
    setInterval(() => render(), 30000);

    console.log('✓ Aplicación iniciada con sincronización en tiempo real');
    console.log(`✓ Polling cada ${POLL_INTERVAL / 1000} segundos`);
}

init();
