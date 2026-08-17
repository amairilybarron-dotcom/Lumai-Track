import { useState, useEffect, useMemo, useRef } from "react";
import {
  Moon, Sun, Baby, Apple, Ruler, Bell, Plus, Trash2, Check,
  Clock, Calendar, Syringe, Stethoscope, X, ChevronRight, Sparkles
} from "lucide-react";

/* ---------------------------------------------------------
   Paleta — "Bitácora": el ciclo día/noche del sueño del bebé
   como hilo conductor visual de toda la app.
--------------------------------------------------------- */
const C = {
  night: "#2B2A4C",
  nightSoft: "#4A4770",
  ink: "#3A3550",
  dawn: "#E89A78",
  dawnSoft: "#F3B79A",
  cream: "#FBF6F1",
  card: "#FFFFFF",
  sage: "#7C9878",
  sageDeep: "#5C7A58",
  sageBg: "#EAF0E6",
  lavender: "#C9BBDE",
  lavenderDeep: "#8C76A8",
  lavenderBg: "#F1ECF7",
  line: "#E8E1D6",
  muted: "#8A8496",
  danger: "#C1613F",
};

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600;700&display=swap');
`;

const uid = () => Math.random().toString(36).slice(2, 10);

const DEFAULT_FOODS = [
  "Aguacate", "Plátano", "Manzana", "Pera", "Camote", "Calabaza",
  "Zanahoria", "Papa", "Avena", "Arroz", "Chayote", "Brócoli",
  "Espinaca", "Mango", "Papaya", "Frijol", "Lenteja", "Pollo",
  "Pavo", "Huevo",
];

const REMINDER_TYPES = [
  { id: "siesta", label: "Siesta", icon: Moon },
  { id: "doctor", label: "Consulta médica", icon: Stethoscope },
  { id: "vacuna", label: "Vacuna", icon: Syringe },
  { id: "otro", label: "Otro", icon: Bell },
];

function wakeWindowDefault(ageMonths) {
  if (ageMonths <= 2) return 60;
  if (ageMonths <= 5) return 105;
  if (ageMonths <= 8) return 150;
  if (ageMonths <= 12) return 210;
  return 240;
}

function ageFromBirth(birthDate) {
  if (!birthDate) return { months: 0, weeks: 0, label: "—" };
  const b = new Date(birthDate + "T00:00:00");
  const now = new Date();
  const diffMs = now - b;
  const days = Math.max(0, Math.floor(diffMs / 86400000));
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30.44);
  const label =
    months < 1 ? `${weeks} semana${weeks === 1 ? "" : "s"}` :
    `${months} mes${months === 1 ? "" : "es"}`;
  return { months, weeks, label };
}

function fmtTime(d) {
  return new Date(d).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
}
function fmtDateShort(d) {
  return new Date(d).toLocaleDateString("es-MX", { day: "2-digit", month: "short" });
}
function todayISO() {
  return new Date().toISOString().slice(0, 10);
}
function nowLocalInput() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

/* ---------------------------------------------------------
   Storage
--------------------------------------------------------- */
const STORAGE_KEY = "bitacora:baby-data";

const emptyData = () => ({
  profile: { name: "", birthDate: "", wakeWindowMin: null },
  sleepSessions: [],
  reminders: [],
  growth: [],
  feeding: DEFAULT_FOODS.map((f) => ({
    id: uid(), food: f, tried: false, reaction: null, notes: "", date: null,
  })),
});

function useBabyData() {
  const [data, setData] = useState(null);
  const [ready, setReady] = useState(false);
  const saveTimer = useRef(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      setData(raw ? JSON.parse(raw) : emptyData());
    } catch (e) {
      setData(emptyData());
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || !data) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (e) {
        console.error("No se pudo guardar", e);
      }
    }, 300);
  }, [data, ready]);

  return [data, setData, ready];
}

/* ---------------------------------------------------------
   Piezas pequeñas de UI
--------------------------------------------------------- */
function Card({ children, style }) {
  return (
    <div
      style={{
        background: C.card,
        borderRadius: 18,
        border: `1px solid ${C.line}`,
        padding: "20px 22px",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function SectionTitle({ children, eyebrow }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {eyebrow && (
        <div style={{ fontSize: 12, letterSpacing: 1.5, textTransform: "uppercase", color: C.muted, fontFamily: "Inter", marginBottom: 4 }}>
          {eyebrow}
        </div>
      )}
      <div style={{ fontFamily: "Fraunces", fontSize: 22, color: C.ink, fontWeight: 500 }}>
        {children}
      </div>
    </div>
  );
}

function PrimaryBtn({ children, onClick, color = C.night, style, type = "button" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      style={{
        background: color,
        color: "#fff",
        border: "none",
        borderRadius: 12,
        padding: "10px 18px",
        fontFamily: "Inter",
        fontWeight: 600,
        fontSize: 14,
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

function GhostBtn({ children, onClick, style }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: "transparent",
        border: `1px solid ${C.line}`,
        borderRadius: 12,
        padding: "9px 14px",
        fontFamily: "Inter",
        fontWeight: 500,
        fontSize: 13,
        color: C.ink,
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

function TextInput(props) {
  return (
    <input
      {...props}
      style={{
        border: `1px solid ${C.line}`,
        borderRadius: 10,
        padding: "9px 12px",
        fontFamily: "Inter",
        fontSize: 14,
        color: C.ink,
        outline: "none",
        width: "100%",
        boxSizing: "border-box",
        ...props.style,
      }}
    />
  );
}

/* ---------------------------------------------------------
   Franja del día — elemento distintivo: un arco de 24h
   donde se pintan los bloques de sueño de hoy.
--------------------------------------------------------- */
function DayStrip({ sessions }) {
  const W = 680, H = 88, top = 34, barH = 30;
  const now = new Date();
  const startOfDay = new Date(now); startOfDay.setHours(0, 0, 0, 0);
  const dayMs = 86400000;

  const frac = (d) => Math.min(1, Math.max(0, (new Date(d) - startOfDay) / dayMs));
  const nowFrac = frac(now);

  const todaySessions = sessions
    .map((s) => {
      const start = frac(s.start);
      const end = s.end ? frac(s.end) : nowFrac;
      return { ...s, start, end };
    })
    .filter((s) => s.end > 0 && s.start < 1);

  const hourMarks = [0, 6, 12, 18, 24];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block" }}>
      <defs>
        <linearGradient id="dayGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={C.night} />
          <stop offset="22%" stopColor={C.nightSoft} />
          <stop offset="40%" stopColor={C.dawnSoft} />
          <stop offset="60%" stopColor="#FBEADD" />
          <stop offset="78%" stopColor={C.dawnSoft} />
          <stop offset="100%" stopColor={C.night} />
        </linearGradient>
      </defs>
      <rect x="0" y={top} width={W} height={barH} rx="15" fill="url(#dayGrad)" />
      {hourMarks.map((h) => (
        <g key={h}>
          <line x1={(h / 24) * W} y1={top} x2={(h / 24) * W} y2={top + barH} stroke="#ffffff55" strokeWidth="1" />
          <text x={Math.min(Math.max((h / 24) * W, 10), W - 10)} y={top + barH + 16} fontSize="11" fontFamily="Inter" fill={C.muted} textAnchor="middle">
            {h === 24 ? "24" : h}h
          </text>
        </g>
      ))}
      {todaySessions.map((s, i) => (
        <rect
          key={i}
          x={s.start * W}
          y={top + 4}
          width={Math.max(3, (s.end - s.start) * W)}
          height={barH - 8}
          rx="8"
          fill={C.ink}
          opacity="0.82"
        />
      ))}
      <line x1={nowFrac * W} y1={top - 6} x2={nowFrac * W} y2={top + barH + 6} stroke={C.dawn} strokeWidth="2" />
      <circle cx={nowFrac * W} cy={top - 6} r="4" fill={C.dawn} />
    </svg>
  );
}

/* ---------------------------------------------------------
   Tab: Sueño
--------------------------------------------------------- */
function SleepTab({ data, setData, ageMonths }) {
  const [manualStart, setManualStart] = useState(nowLocalInput());
  const [manualEnd, setManualEnd] = useState("");

  const sessions = data.sleepSessions;
  const ongoing = sessions.find((s) => !s.end);

  const wakeWindow = data.profile.wakeWindowMin || wakeWindowDefault(ageMonths);

  const lastCompleted = [...sessions]
    .filter((s) => s.end)
    .sort((a, b) => new Date(b.end) - new Date(a.end))[0];

  const nextNap = useMemo(() => {
    if (ongoing) return null;
    if (!lastCompleted) return null;
    const t = new Date(lastCompleted.end);
    t.setMinutes(t.getMinutes() + wakeWindow);
    return t;
  }, [ongoing, lastCompleted, wakeWindow]);

  const todayTotalMin = useMemo(() => {
    const start = new Date(); start.setHours(0, 0, 0, 0);
    let total = 0;
    sessions.forEach((s) => {
      const sStart = new Date(s.start);
      const sEnd = s.end ? new Date(s.end) : new Date();
      const from = sStart < start ? start : sStart;
      if (sEnd > from) total += (sEnd - from) / 60000;
    });
    return Math.round(total);
  }, [sessions]);

  function startNap() {
    setData((d) => ({
      ...d,
      sleepSessions: [...d.sleepSessions, { id: uid(), start: new Date().toISOString(), end: null }],
    }));
  }
  function endNap() {
    setData((d) => ({
      ...d,
      sleepSessions: d.sleepSessions.map((s) => (s.id === ongoing.id ? { ...s, end: new Date().toISOString() } : s)),
    }));
  }
  function addManual() {
    if (!manualStart || !manualEnd) return;
    const startD = new Date(manualStart), endD = new Date(manualEnd);
    if (endD <= startD) return;
    setData((d) => ({
      ...d,
      sleepSessions: [...d.sleepSessions, { id: uid(), start: startD.toISOString(), end: endD.toISOString() }],
    }));
    setManualEnd("");
  }
  function removeSession(id) {
    setData((d) => ({ ...d, sleepSessions: d.sleepSessions.filter((s) => s.id !== id) }));
  }

  const recentSessions = [...sessions].sort((a, b) => new Date(b.start) - new Date(a.start)).slice(0, 8);

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <Card>
        <SectionTitle eyebrow="Hoy">El ritmo del día</SectionTitle>
        <DayStrip sessions={sessions} />
        <div style={{ display: "flex", gap: 24, marginTop: 16, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: 12, color: C.muted, fontFamily: "Inter" }}>Sueño acumulado hoy</div>
            <div style={{ fontFamily: "Fraunces", fontSize: 26, color: C.ink }}>
              {Math.floor(todayTotalMin / 60)}h {todayTotalMin % 60}m
            </div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: C.muted, fontFamily: "Inter" }}>
              {ongoing ? "Durmiendo desde" : "Próxima siesta estimada"}
            </div>
            <div style={{ fontFamily: "Fraunces", fontSize: 26, color: ongoing ? C.sageDeep : C.dawn }}>
              {ongoing ? fmtTime(ongoing.start) : nextNap ? fmtTime(nextNap) : "—"}
            </div>
          </div>
          <div style={{ marginLeft: "auto", alignSelf: "center" }}>
            {ongoing ? (
              <PrimaryBtn color={C.sageDeep} onClick={endNap}>
                <Sun size={16} /> Terminar siesta
              </PrimaryBtn>
            ) : (
              <PrimaryBtn color={C.night} onClick={startNap}>
                <Moon size={16} /> Empezar siesta
              </PrimaryBtn>
            )}
          </div>
        </div>
      </Card>

      <Card>
        <SectionTitle eyebrow="Ventana de sueño">Ajustar predicción</SectionTitle>
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <span style={{ fontFamily: "Inter", fontSize: 13, color: C.ink }}>
            Tiempo despierto antes de la próxima siesta:
          </span>
          <input
            type="range" min="30" max="300" step="5"
            value={wakeWindow}
            onChange={(e) =>
              setData((d) => ({ ...d, profile: { ...d.profile, wakeWindowMin: Number(e.target.value) } }))
            }
            style={{ flex: 1, minWidth: 160 }}
          />
          <span style={{ fontFamily: "Fraunces", fontSize: 16, color: C.dawn, minWidth: 70 }}>
            {Math.floor(wakeWindow / 60)}h {wakeWindow % 60}m
          </span>
        </div>
        <p style={{ fontFamily: "Inter", fontSize: 12, color: C.muted, marginTop: 8 }}>
          Sugerencia inicial según la edad — cada bebé es distinto, ajusta según lo que observes.
        </p>
      </Card>

      <Card>
        <SectionTitle eyebrow="Registro manual">Añadir siesta pasada</SectionTitle>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
          <div style={{ flex: "1 1 180px" }}>
            <label style={{ fontSize: 12, color: C.muted, fontFamily: "Inter" }}>Inicio</label>
            <TextInput type="datetime-local" value={manualStart} onChange={(e) => setManualStart(e.target.value)} />
          </div>
          <div style={{ flex: "1 1 180px" }}>
            <label style={{ fontSize: 12, color: C.muted, fontFamily: "Inter" }}>Fin</label>
            <TextInput type="datetime-local" value={manualEnd} onChange={(e) => setManualEnd(e.target.value)} />
          </div>
          <PrimaryBtn color={C.lavenderDeep} onClick={addManual}><Plus size={16} /> Añadir</PrimaryBtn>
        </div>
      </Card>

      <Card>
        <SectionTitle eyebrow="Historial">Últimas siestas</SectionTitle>
        {recentSessions.length === 0 && <p style={{ color: C.muted, fontFamily: "Inter", fontSize: 14 }}>Aún no hay siestas registradas.</p>}
        <div style={{ display: "grid", gap: 8 }}>
          {recentSessions.map((s) => (
            <div key={s.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${C.line}` }}>
              <div style={{ fontFamily: "Inter", fontSize: 14, color: C.ink }}>
                {fmtDateShort(s.start)} · {fmtTime(s.start)} – {s.end ? fmtTime(s.end) : "en curso"}
              </div>
              <button onClick={() => removeSession(s.id)} style={{ background: "none", border: "none", cursor: "pointer", color: C.muted }}>
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------
   Tab: Alimentación complementaria
--------------------------------------------------------- */
const REACTIONS = [
  { id: "gusto", label: "Le encantó", color: C.sageDeep, bg: C.sageBg },
  { id: "neutral", label: "Neutral", color: "#A78956", bg: "#F6EFE0" },
  { id: "no_gusto", label: "No le gustó", color: C.danger, bg: "#F7E7DF" },
];

function FeedingTab({ data, setData }) {
  const [newFood, setNewFood] = useState("");
  const items = data.feeding;
  const triedCount = items.filter((i) => i.tried).length;

  function update(id, patch) {
    setData((d) => ({ ...d, feeding: d.feeding.map((it) => (it.id === id ? { ...it, ...patch } : it)) }));
  }
  function toggleTried(id) {
    const item = items.find((i) => i.id === id);
    update(id, { tried: !item.tried, date: !item.tried ? todayISO() : item.date });
  }
  function addFood() {
    if (!newFood.trim()) return;
    setData((d) => ({
      ...d,
      feeding: [...d.feeding, { id: uid(), food: newFood.trim(), tried: false, reaction: null, notes: "", date: null }],
    }));
    setNewFood("");
  }
  function removeFood(id) {
    setData((d) => ({ ...d, feeding: d.feeding.filter((i) => i.id !== id) }));
  }

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <SectionTitle eyebrow="Progreso">Alimentos probados</SectionTitle>
          <div style={{ fontFamily: "Fraunces", fontSize: 22, color: C.sageDeep }}>{triedCount}/{items.length}</div>
        </div>
        <div style={{ height: 8, background: C.sageBg, borderRadius: 6, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${items.length ? (triedCount / items.length) * 100 : 0}%`, background: C.sageDeep, transition: "width .3s" }} />
        </div>
      </Card>

      <Card>
        <SectionTitle eyebrow="Checklist">Lista de alimentos</SectionTitle>
        <div style={{ display: "grid", gap: 10 }}>
          {items.map((item) => (
            <div key={item.id} style={{ border: `1px solid ${C.line}`, borderRadius: 12, padding: "12px 14px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <button
                  onClick={() => toggleTried(item.id)}
                  aria-label="Marcar como probado"
                  style={{
                    width: 24, height: 24, borderRadius: 7, border: `1.5px solid ${item.tried ? C.sageDeep : C.line}`,
                    background: item.tried ? C.sageDeep : "transparent", display: "flex", alignItems: "center",
                    justifyContent: "center", cursor: "pointer", flexShrink: 0,
                  }}
                >
                  {item.tried && <Check size={15} color="#fff" />}
                </button>
                <div style={{ fontFamily: "Inter", fontSize: 15, color: C.ink, fontWeight: 500, flex: 1 }}>
                  {item.food}
                </div>
                {item.date && <div style={{ fontFamily: "Inter", fontSize: 12, color: C.muted }}>{fmtDateShort(item.date)}</div>}
                <button onClick={() => removeFood(item.id)} style={{ background: "none", border: "none", cursor: "pointer", color: C.muted }}>
                  <Trash2 size={15} />
                </button>
              </div>
              {item.tried && (
                <div style={{ marginTop: 10, paddingLeft: 36, display: "grid", gap: 8 }}>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {REACTIONS.map((r) => (
                      <button
                        key={r.id}
                        onClick={() => update(item.id, { reaction: r.id })}
                        style={{
                          border: `1px solid ${item.reaction === r.id ? r.color : C.line}`,
                          background: item.reaction === r.id ? r.bg : "transparent",
                          color: item.reaction === r.id ? r.color : C.muted,
                          borderRadius: 999, padding: "5px 12px", fontFamily: "Inter", fontSize: 12,
                          fontWeight: 600, cursor: "pointer",
                        }}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                  <textarea
                    placeholder="Notas — textura, cuánto comió, reacciones…"
                    value={item.notes}
                    onChange={(e) => update(item.id, { notes: e.target.value })}
                    rows={2}
                    style={{
                      border: `1px solid ${C.line}`, borderRadius: 10, padding: "8px 10px", fontFamily: "Inter",
                      fontSize: 13, color: C.ink, outline: "none", resize: "vertical",
                    }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
          <TextInput placeholder="Agregar otro alimento" value={newFood} onChange={(e) => setNewFood(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addFood()} />
          <PrimaryBtn color={C.sageDeep} onClick={addFood}><Plus size={16} /> Añadir</PrimaryBtn>
        </div>
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------
   Tab: Crecimiento
--------------------------------------------------------- */
function GrowthChart({ entries, field, unit, color }) {
  const W = 640, H = 160, pad = 28;
  const sorted = [...entries].sort((a, b) => new Date(a.date) - new Date(b.date));
  if (sorted.length < 2) {
    return <div style={{ color: C.muted, fontFamily: "Inter", fontSize: 13, padding: "24px 0" }}>Agrega al menos dos registros para ver la gráfica.</div>;
  }
  const values = sorted.map((s) => Number(s[field]));
  const min = Math.min(...values), max = Math.max(...values);
  const range = max - min || 1;
  const pts = sorted.map((s, i) => {
    const x = pad + (i / (sorted.length - 1)) * (W - pad * 2);
    const y = H - pad - ((Number(s[field]) - min) / range) * (H - pad * 2);
    return [x, y];
  });
  const path = pts.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block" }}>
      <path d={path} fill="none" stroke={color} strokeWidth="2.5" />
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p[0]} cy={p[1]} r="4" fill={color} />
          <text x={p[0]} y={H - 8} fontSize="10" fontFamily="Inter" fill={C.muted} textAnchor="middle">{fmtDateShort(sorted[i].date)}</text>
          <text x={p[0]} y={p[1] - 10} fontSize="11" fontFamily="Inter" fill={C.ink} textAnchor="middle">{sorted[i][field]}{unit}</text>
        </g>
      ))}
    </svg>
  );
}

function GrowthTab({ data, setData }) {
  const [date, setDate] = useState(todayISO());
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");

  function addEntry() {
    if (!weight && !height) return;
    setData((d) => ({
      ...d,
      growth: [...d.growth, { id: uid(), date, weight: weight || null, height: height || null }],
    }));
    setWeight(""); setHeight("");
  }
  function removeEntry(id) {
    setData((d) => ({ ...d, growth: d.growth.filter((g) => g.id !== id) }));
  }

  const sorted = [...data.growth].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <Card>
        <SectionTitle eyebrow="Nuevo registro">Peso y talla</SectionTitle>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
          <div style={{ flex: "1 1 140px" }}>
            <label style={{ fontSize: 12, color: C.muted, fontFamily: "Inter" }}>Fecha</label>
            <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div style={{ flex: "1 1 120px" }}>
            <label style={{ fontSize: 12, color: C.muted, fontFamily: "Inter" }}>Peso (kg)</label>
            <TextInput type="number" step="0.01" placeholder="7.20" value={weight} onChange={(e) => setWeight(e.target.value)} />
          </div>
          <div style={{ flex: "1 1 120px" }}>
            <label style={{ fontSize: 12, color: C.muted, fontFamily: "Inter" }}>Talla (cm)</label>
            <TextInput type="number" step="0.1" placeholder="65.5" value={height} onChange={(e) => setHeight(e.target.value)} />
          </div>
          <PrimaryBtn color={C.lavenderDeep} onClick={addEntry}><Plus size={16} /> Guardar</PrimaryBtn>
        </div>
      </Card>

      <Card>
        <SectionTitle eyebrow="Tendencia">Peso (kg)</SectionTitle>
        <GrowthChart entries={data.growth.filter((g) => g.weight)} field="weight" unit=" kg" color={C.lavenderDeep} />
      </Card>

      <Card>
        <SectionTitle eyebrow="Tendencia">Talla (cm)</SectionTitle>
        <GrowthChart entries={data.growth.filter((g) => g.height)} field="height" unit=" cm" color={C.dawn} />
      </Card>

      <Card>
        <SectionTitle eyebrow="Historial">Registros</SectionTitle>
        {sorted.length === 0 && <p style={{ color: C.muted, fontFamily: "Inter", fontSize: 14 }}>Aún no hay registros de crecimiento.</p>}
        <div style={{ display: "grid", gap: 8 }}>
          {sorted.map((g) => (
            <div key={g.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${C.line}` }}>
              <div style={{ fontFamily: "Inter", fontSize: 14, color: C.ink }}>
                {fmtDateShort(g.date)} · {g.weight ? `${g.weight} kg` : "—"} · {g.height ? `${g.height} cm` : "—"}
              </div>
              <button onClick={() => removeEntry(g.id)} style={{ background: "none", border: "none", cursor: "pointer", color: C.muted }}>
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------
   Tab: Recordatorios
--------------------------------------------------------- */
function RemindersTab({ data, setData }) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState("doctor");
  const [when, setWhen] = useState(nowLocalInput());

  function addReminder() {
    if (!title.trim() || !when) return;
    setData((d) => ({
      ...d,
      reminders: [...d.reminders, { id: uid(), title: title.trim(), type, date: new Date(when).toISOString(), done: false }],
    }));
    setTitle("");
  }
  function toggleDone(id) {
    setData((d) => ({ ...d, reminders: d.reminders.map((r) => (r.id === id ? { ...r, done: !r.done } : r)) }));
  }
  function removeReminder(id) {
    setData((d) => ({ ...d, reminders: d.reminders.filter((r) => r.id !== id) }));
  }

  const sorted = [...data.reminders].sort((a, b) => new Date(a.date) - new Date(b.date));
  const upcoming = sorted.filter((r) => !r.done);
  const done = sorted.filter((r) => r.done);

  const iconFor = (t) => (REMINDER_TYPES.find((rt) => rt.id === t) || REMINDER_TYPES[3]).icon;

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <Card>
        <SectionTitle eyebrow="Nuevo">Añadir recordatorio</SectionTitle>
        <div style={{ display: "grid", gap: 12 }}>
          <TextInput placeholder="Ej. Vacuna de los 6 meses" value={title} onChange={(e) => setTitle(e.target.value)} />
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {REMINDER_TYPES.map((rt) => (
              <button
                key={rt.id}
                onClick={() => setType(rt.id)}
                style={{
                  border: `1px solid ${type === rt.id ? C.lavenderDeep : C.line}`,
                  background: type === rt.id ? C.lavenderBg : "transparent",
                  color: type === rt.id ? C.lavenderDeep : C.muted,
                  borderRadius: 999, padding: "6px 14px", fontFamily: "Inter", fontSize: 13,
                  fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6,
                }}
              >
                <rt.icon size={14} /> {rt.label}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-end", flexWrap: "wrap" }}>
            <div style={{ flex: "1 1 220px" }}>
              <label style={{ fontSize: 12, color: C.muted, fontFamily: "Inter" }}>Fecha y hora</label>
              <TextInput type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
            </div>
            <PrimaryBtn color={C.lavenderDeep} onClick={addReminder}><Plus size={16} /> Añadir</PrimaryBtn>
          </div>
        </div>
      </Card>

      <Card>
        <SectionTitle eyebrow={`${upcoming.length} pendientes`}>Próximos</SectionTitle>
        {upcoming.length === 0 && <p style={{ color: C.muted, fontFamily: "Inter", fontSize: 14 }}>No tienes recordatorios pendientes.</p>}
        <div style={{ display: "grid", gap: 10 }}>
          {upcoming.map((r) => {
            const Icon = iconFor(r.type);
            const overdue = new Date(r.date) < new Date();
            return (
              <div key={r.id} style={{
                display: "flex", alignItems: "center", gap: 12, padding: "12px 14px",
                border: `1px solid ${overdue ? C.dawn : C.line}`, borderRadius: 12,
                background: overdue ? "#FDF3EE" : "transparent",
              }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: C.lavenderBg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon size={16} color={C.lavenderDeep} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: "Inter", fontSize: 14, fontWeight: 500, color: C.ink }}>{r.title}</div>
                  <div style={{ fontFamily: "Inter", fontSize: 12, color: overdue ? C.danger : C.muted }}>
                    {fmtDateShort(r.date)} · {fmtTime(r.date)} {overdue && "· vencido"}
                  </div>
                </div>
                <button onClick={() => toggleDone(r.id)} style={{ background: "none", border: `1px solid ${C.line}`, borderRadius: 8, padding: 6, cursor: "pointer", color: C.sageDeep }}>
                  <Check size={15} />
                </button>
                <button onClick={() => removeReminder(r.id)} style={{ background: "none", border: "none", cursor: "pointer", color: C.muted }}>
                  <Trash2 size={15} />
                </button>
              </div>
            );
          })}
        </div>
      </Card>

      {done.length > 0 && (
        <Card>
          <SectionTitle eyebrow="Completados">Historial</SectionTitle>
          <div style={{ display: "grid", gap: 8 }}>
            {done.map((r) => (
              <div key={r.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", opacity: 0.6 }}>
                <div style={{ fontFamily: "Inter", fontSize: 13, color: C.ink, textDecoration: "line-through" }}>{r.title}</div>
                <button onClick={() => removeReminder(r.id)} style={{ background: "none", border: "none", cursor: "pointer", color: C.muted }}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

/* ---------------------------------------------------------
   Perfil del bebé
--------------------------------------------------------- */
function ProfileSetup({ data, setData }) {
  const [name, setName] = useState(data.profile.name);
  const [birthDate, setBirthDate] = useState(data.profile.birthDate);

  return (
    <div style={{ minHeight: "70vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem 0" }}>
      <Card style={{ maxWidth: 420, width: "100%" }}>
        <div style={{ width: 46, height: 46, borderRadius: 14, background: C.lavenderBg, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
          <Baby size={22} color={C.lavenderDeep} />
        </div>
        <div style={{ fontFamily: "Fraunces", fontSize: 26, color: C.ink, marginBottom: 6 }}>Bitácora</div>
        <p style={{ fontFamily: "Inter", fontSize: 14, color: C.muted, marginBottom: 22 }}>
          Un lugar tranquilo para llevar el ritmo de tu bebé: sueño, alimentación, crecimiento y citas.
        </p>
        <div style={{ display: "grid", gap: 12 }}>
          <div>
            <label style={{ fontSize: 12, color: C.muted, fontFamily: "Inter" }}>Nombre del bebé</label>
            <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Emilia" />
          </div>
          <div>
            <label style={{ fontSize: 12, color: C.muted, fontFamily: "Inter" }}>Fecha de nacimiento</label>
            <TextInput type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
          </div>
          <PrimaryBtn
            color={C.night}
            style={{ justifyContent: "center", marginTop: 6 }}
            onClick={() => {
              if (!name.trim() || !birthDate) return;
              setData((d) => ({ ...d, profile: { ...d.profile, name: name.trim(), birthDate } }));
            }}
          >
            Comenzar <ChevronRight size={16} />
          </PrimaryBtn>
        </div>
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------
   App
--------------------------------------------------------- */
const TABS = [
  { id: "sleep", label: "Sueño", icon: Moon },
  { id: "feeding", label: "Alimentación", icon: Apple },
  { id: "growth", label: "Crecimiento", icon: Ruler },
  { id: "reminders", label: "Recordatorios", icon: Bell },
];

export default function App() {
  const [data, setData, ready] = useBabyData();
  const [tab, setTab] = useState("sleep");
  const [editingProfile, setEditingProfile] = useState(false);

  if (!ready || !data) {
    return (
      <div style={{ fontFamily: "Inter", color: C.muted, padding: 40, textAlign: "center" }}>
        <style>{FONTS}</style>
        Cargando tu bitácora…
      </div>
    );
  }

  if (!data.profile.name || editingProfile) {
    return (
      <div style={{ background: C.cream, minHeight: "100vh", padding: "0 20px" }}>
        <style>{FONTS}</style>
        <ProfileSetup data={data} setData={(fn) => { setData(fn); setEditingProfile(false); }} />
      </div>
    );
  }

  const age = ageFromBirth(data.profile.birthDate);

  return (
    <div style={{ background: C.cream, minHeight: "100vh" }}>
      <style>{FONTS}</style>
      <div style={{ maxWidth: 760, margin: "0 auto", padding: "28px 20px 60px" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 26 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: C.night, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Sparkles size={18} color={C.dawnSoft} />
            </div>
            <div>
              <div style={{ fontFamily: "Fraunces", fontSize: 20, color: C.ink, lineHeight: 1.1 }}>{data.profile.name}</div>
              <div style={{ fontFamily: "Inter", fontSize: 12, color: C.muted }}>{age.label}</div>
            </div>
          </div>
          <GhostBtn onClick={() => setEditingProfile(true)}>Editar perfil</GhostBtn>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 8, marginBottom: 22, flexWrap: "wrap" }}>
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                display: "flex", alignItems: "center", gap: 7, padding: "9px 16px", borderRadius: 12,
                border: `1px solid ${tab === t.id ? C.ink : C.line}`,
                background: tab === t.id ? C.ink : "transparent",
                color: tab === t.id ? "#fff" : C.ink,
                fontFamily: "Inter", fontWeight: 500, fontSize: 13.5, cursor: "pointer",
              }}
            >
              <t.icon size={15} /> {t.label}
            </button>
          ))}
        </div>

        {tab === "sleep" && <SleepTab data={data} setData={setData} ageMonths={age.months} />}
        {tab === "feeding" && <FeedingTab data={data} setData={setData} />}
        {tab === "growth" && <GrowthTab data={data} setData={setData} />}
        {tab === "reminders" && <RemindersTab data={data} setData={setData} />}
      </div>
    </div>
  );
}
