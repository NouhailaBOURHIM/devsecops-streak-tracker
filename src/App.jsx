import { useState, useEffect, useRef } from "react";

// ---------- Objectifs (alignés sur la roadmap 6 mois) ----------
const DAILY = [
  { id: "projet", label: "45 min sur le projet pratique (pipeline, labs)", core: true },
  { id: "cours", label: "25 min de cours (Coursera / Udemy)", core: true },
  { id: "commit", label: "1 commit poussé sur GitHub", core: true },
  { id: "veille", label: "10 min de veille sécurité (newsletter, CVE)", core: false },
  { id: "note", label: "Note du jour : 2-3 lignes sur ce que j'ai appris", core: false },
];

const WEEKLY = [
  { id: "etape", label: "1 étape du mini-projet terminée (cf. roadmap)" },
  { id: "modules", label: "2 modules / sections de cours complétés" },
  { id: "lab", label: "1 lab pratique bonus (Docker, K8s, Terraform…)" },
  { id: "revue", label: "Revue du dimanche : 15 min de bilan + plan semaine" },
  { id: "partage", label: "1 partage public (LinkedIn, Dev.to, README)" },
];

const MONTHLY = [
  { id: "blog", label: "1 article de blog publié" },
  { id: "jalon", label: "Jalon du mois atteint (projet ou certif de la roadmap)" },
  { id: "bilan", label: "Bilan : mettre à jour CV, LinkedIn et READMEs" },
  { id: "certif", label: "Point certif : progression, inscription, budget" },
];

// ---------- Helpers dates ----------
const pad = (n) => String(n).padStart(2, "0");
const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const monthKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
function weekKey(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((t - yearStart) / 86400000 + 1) / 7);
  return `${t.getUTCFullYear()}-S${pad(week)}`;
}
const isValidated = (dayObj) => DAILY.filter((t) => t.core).every((t) => dayObj && dayObj[t.id]);

function computeStreaks(days) {
  const today = new Date();
  let current = 0;
  const cursor = new Date(today);
  if (!isValidated(days[dayKey(cursor)])) cursor.setDate(cursor.getDate() - 1); // aujourd'hui pas encore fini ≠ streak cassé
  while (isValidated(days[dayKey(cursor)])) {
    current += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  let best = current;
  const validated = Object.keys(days).filter((k) => isValidated(days[k])).sort();
  let run = 0;
  let prev = null;
  for (const k of validated) {
    if (prev) {
      const d = new Date(prev);
      d.setDate(d.getDate() + 1);
      run = dayKey(d) === k ? run + 1 : 1;
    } else run = 1;
    if (run > best) best = run;
    prev = k;
  }
  return { current, best };
}

// ---------- Styles ----------
const C = {
  bg: "#0E1420",
  panel: "#161F2E",
  panelSoft: "#1C2738",
  border: "#26334A",
  text: "#E8EDF5",
  muted: "#8A97AB",
  green: "#3FCF8E",
  amber: "#F5B455",
  fire: "#FF7A45",
};
const mono = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace";
const sans = "-apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif";
const STORAGE_KEY = "devsecops-streak";

export default function StreakDevSecOps() {
  const [tab, setTab] = useState("daily");
  const [data, setData] = useState({ days: {}, weeks: {}, months: {} });
  const [loaded, setLoaded] = useState(false);
  const [storageOk, setStorageOk] = useState(true);
  const saveTimer = useRef(null);

  const now = new Date();
  const dk = dayKey(now), wk = weekKey(now), mk = monthKey(now);

  useEffect(() => {
    try {
      const savedData = window.localStorage.getItem(STORAGE_KEY);
      if (savedData) setData(JSON.parse(savedData));
    } catch {
      setStorageOk(false);
    } finally {
      setLoaded(true);
    }

    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, []);

  const persist = (next) => {
    setData(next);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        setStorageOk(true);
      } catch {
        setStorageOk(false);
      }
    }, 400);
  };

  const toggle = (scope, key, taskId) => {
    const next = { ...data, [scope]: { ...data[scope] } };
    const bucket = { ...(next[scope][key] || {}) };
    bucket[taskId] = !bucket[taskId];
    next[scope][key] = bucket;
    persist(next);
  };

  const todayObj = data.days[dk] || {};
  const weekObj = data.weeks[wk] || {};
  const monthObj = data.months[mk] || {};
  const { current, best } = computeStreaks(data.days);

  const doneCount = (list, obj) => list.filter((t) => obj[t.id]).length;
  const coreDone = DAILY.filter((t) => t.core && todayObj[t.id]).length;
  const coreTotal = DAILY.filter((t) => t.core).length;
  const validated = isValidated(todayObj);
  const perfect = doneCount(DAILY, todayObj) === DAILY.length;

  // 7 derniers jours pour la frise
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    return { key: dayKey(d), label: ["D", "L", "M", "M", "J", "V", "S"][d.getDay()], ok: isValidated(data.days[dayKey(d)]) };
  });

  const tabs = [
    { id: "daily", label: "Quotidien" },
    { id: "weekly", label: "Hebdo" },
    { id: "monthly", label: "Mensuel" },
  ];

  const lists = {
    daily: { items: DAILY, obj: todayObj, scope: "days", key: dk, title: `pipeline: jour ${dk}` },
    weekly: { items: WEEKLY, obj: weekObj, scope: "weeks", key: wk, title: `pipeline: semaine ${wk}` },
    monthly: { items: MONTHLY, obj: monthObj, scope: "months", key: mk, title: `pipeline: mois ${mk}` },
  };
  const cur = lists[tab];
  const curDone = doneCount(cur.items, cur.obj);
  const pct = Math.round((curDone / cur.items.length) * 100);

  const statusChip = (ok, text, color) => (
    <span style={{ fontFamily: mono, fontSize: 11, letterSpacing: 1, color: ok ? "#0E1420" : color, background: ok ? color : "transparent", border: `1px solid ${color}`, borderRadius: 4, padding: "3px 8px" }}>{text}</span>
  );

  if (!loaded) {
    return (
      <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", color: C.muted, fontFamily: mono }}>
        chargement…
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: sans, padding: "24px 16px 48px" }}>
      <div style={{ maxWidth: 620, margin: "0 auto" }}>
        {/* En-tête streak */}
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
          <div>
            <div style={{ fontFamily: mono, fontSize: 11, letterSpacing: 2, color: C.muted, textTransform: "uppercase" }}>devsecops · streak tracker</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 6 }}>
              <span style={{ fontSize: 44, fontWeight: 800, color: current > 0 ? C.fire : C.muted, lineHeight: 1 }}>
                {current > 0 ? "🔥" : "·"} {current}
              </span>
              <span style={{ color: C.muted, fontSize: 14 }}>jour{current > 1 ? "s" : ""} d'affilée</span>
            </div>
          </div>
          <div style={{ textAlign: "right", fontFamily: mono, fontSize: 12, color: C.muted }}>
            record : <span style={{ color: C.text }}>{best} j</span>
          </div>
        </div>

        {/* Frise 7 jours */}
        <div style={{ display: "flex", gap: 6, marginTop: 16 }}>
          {last7.map((d, i) => (
            <div key={d.key} style={{ flex: 1, textAlign: "center" }}>
              <div
                style={{
                  height: 34,
                  borderRadius: 6,
                  border: `1px solid ${d.ok ? C.green : C.border}`,
                  background: d.ok ? "rgba(63,207,142,0.15)" : C.panel,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: d.ok ? C.green : C.muted,
                  fontFamily: mono,
                  fontSize: 13,
                }}
              >
                {d.ok ? "✓" : "·"}
              </div>
              <div style={{ fontFamily: mono, fontSize: 10, color: i === 6 ? C.text : C.muted, marginTop: 4 }}>{i === 6 ? "auj." : d.label}</div>
            </div>
          ))}
        </div>

        {/* Statut du jour */}
        <div style={{ marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          {validated
            ? statusChip(true, perfect ? "BUILD PASSED · PARFAIT" : "BUILD PASSED", C.green)
            : statusChip(false, `RUNNING · ${coreDone}/${coreTotal} tâches clés`, C.amber)}
          <span style={{ fontSize: 12, color: C.muted }}>Journée validée = les {coreTotal} tâches marquées ★ sont cochées.</span>
        </div>

        {/* Onglets */}
        <div style={{ display: "flex", gap: 6, marginTop: 24, background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8, padding: 4 }}>
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                flex: 1,
                padding: "8px 0",
                borderRadius: 6,
                border: "none",
                cursor: "pointer",
                fontFamily: mono,
                fontSize: 12,
                letterSpacing: 1,
                background: tab === t.id ? C.panelSoft : "transparent",
                color: tab === t.id ? C.text : C.muted,
                outline: "none",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Pipeline de tâches */}
        <div style={{ marginTop: 16, background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden" }}>
          <div style={{ padding: "10px 14px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
            <span style={{ fontFamily: mono, fontSize: 12, color: C.muted }}>{cur.title}</span>
            <span style={{ fontFamily: mono, fontSize: 12, color: pct === 100 ? C.green : C.amber }}>{curDone}/{cur.items.length} · {pct}%</span>
          </div>
          <div style={{ height: 4, background: C.panelSoft }}>
            <div style={{ height: "100%", width: `${pct}%`, background: pct === 100 ? C.green : C.amber, transition: "width .3s" }} />
          </div>
          <div>
            {cur.items.map((t, i) => {
              const done = !!cur.obj[t.id];
              return (
                <button
                  key={t.id}
                  onClick={() => toggle(cur.scope, cur.key, t.id)}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 12,
                    width: "100%",
                    textAlign: "left",
                    background: "transparent",
                    border: "none",
                    borderBottom: i < cur.items.length - 1 ? `1px solid ${C.border}` : "none",
                    padding: "13px 14px",
                    cursor: "pointer",
                    color: C.text,
                    outline: "none",
                  }}
                >
                  <span
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                      flexShrink: 0,
                      border: `2px solid ${done ? C.green : C.border}`,
                      background: done ? C.green : "transparent",
                      color: "#0E1420",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 13,
                      fontWeight: 700,
                      marginTop: 1,
                    }}
                  >
                    {done ? "✓" : ""}
                  </span>
                  <span style={{ fontSize: 14, lineHeight: 1.45, color: done ? C.muted : C.text, textDecoration: done ? "line-through" : "none" }}>
                    {t.label}
                    {t.core && <span style={{ color: C.amber, marginLeft: 6 }}>★</span>}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Règles du streak */}
        <div style={{ marginTop: 16, fontSize: 12.5, color: C.muted, lineHeight: 1.6 }}>
          <span style={{ color: C.text, fontFamily: mono, fontSize: 11, letterSpacing: 1 }}>RÈGLES ·</span>{" "}
          Le streak compte les jours où les 3 tâches ★ sont faites (~1 h 15). Les 2 autres sont des bonus. L'hebdo se valide idéalement le dimanche, le mensuel en fin de mois. Rater un jour remet le compteur à zéro — mais jamais ta progression.
        </div>

        {!storageOk && (
          <div style={{ marginTop: 12, fontFamily: mono, fontSize: 12, color: C.amber }}>
            ⚠ Sauvegarde indisponible dans cet aperçu — tes coches ne persisteront que pendant la session.
          </div>
        )}
      </div>
    </div>
  );
}