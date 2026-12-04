import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, Plus, Trash2, Upload, Download, Smartphone, CheckCircle2, XCircle, HelpCircle, MinusCircle } from "lucide-react";
import { useAppStore } from "../stores/useAppStore";
import { useSessionStore } from "../stores/useSessionStore";
import { organisms } from "../data/organisms";
import { useI18n } from "../hooks/useI18n";
import { gradeSnapshot, toCsv, normalizeCulture, STATUS_LABELS } from "../utils/grading";
import Card from "./shared/Card";

const sortedOrganisms = [...organisms].sort((a, b) => a.name.localeCompare(b.name));

const STATUS_STYLE = {
  correct:   { Icon: CheckCircle2, cls: "text-green-600 dark:text-green-400" },
  incorrect: { Icon: XCircle,      cls: "text-red-600 dark:text-red-400"     },
  "no-id":   { Icon: MinusCircle,  cls: "text-slate-400 dark:text-slate-500" },
  "no-key":  { Icon: HelpCircle,   cls: "text-amber-600 dark:text-amber-400" },
};

function slimSnapshot(data) {
  const { sessionId, cadetName, labSection, cultureNumber, gramStain, testResults, proposedOrganismId,
    customOrganismName, identificationConfirmed, identificationConfidence, lastModifiedAt } = data;
  return { sessionId, cadetName, labSection, cultureNumber, gramStain, testResults, proposedOrganismId,
    customOrganismName, identificationConfirmed, identificationConfidence, lastModifiedAt };
}

const submissionKey = (s) =>
  [s.sessionId, String(s.cadetName || "").trim().toLowerCase(), normalizeCulture(s.cultureNumber)].join("|");

const readFile = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });

export default function InstructorTools() {
  const navigate = useNavigate();
  const { t } = useI18n();

  const answerKey    = useAppStore((s) => s.answerKey) || [];
  const setAnswerKey = useAppStore((s) => s.setAnswerKey);
  const getSnapshot  = useSessionStore((s) => s.getSnapshot);

  const [culture, setCulture]       = useState("");
  const [organismId, setOrganismId] = useState("");
  const [keyError, setKeyError]     = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loadMessage, setLoadMessage] = useState(null);
  const fileRef = useRef(null);

  const addKeyRow = () => {
    const c = culture.trim();
    if (!c || !organismId) { setKeyError(t("instr_keyError")); return; }
    const rest = answerKey.filter((k) => normalizeCulture(k.culture) !== normalizeCulture(c));
    setAnswerKey([...rest, { culture: c, organismId }]);
    setCulture(""); setOrganismId(""); setKeyError(null);
  };

  const removeKeyRow = (c) => setAnswerKey(answerKey.filter((k) => k.culture !== c));

  const addSubmissions = (snaps) =>
    setSubmissions((prev) => {
      const byId = new Map(prev.map((s) => [submissionKey(s), s]));
      snaps.forEach((s) => byId.set(submissionKey(s), s));
      return [...byId.values()];
    });

  const handleFiles = async (e) => {
    const files = [...(e.target.files || [])];
    if (fileRef.current) fileRef.current.value = "";
    if (!files.length) return;
    const good = [], bad = [];
    for (const file of files) {
      try {
        const data = JSON.parse(await readFile(file));
        if (!data || typeof data !== "object" || !data._microidBackup || !data.sessionId) throw new Error("not a backup");
        good.push(slimSnapshot(data));
      } catch { bad.push(file.name); }
    }
    if (good.length) addSubmissions(good);
    setLoadMessage({
      ok: bad.length === 0,
      text: `${good.length} ficheiro${good.length === 1 ? "" : "s"} carregado${good.length === 1 ? "" : "s"}.` +
        (bad.length ? ` Ignorados (não são cópias MicroID): ${bad.join(", ")}` : ""),
    });
  };

  const addThisDevice = () => {
    addSubmissions([slimSnapshot(getSnapshot())]);
    setLoadMessage({ ok: true, text: t("instr_addedDevice") });
  };

  const rows = useMemo(
    () => submissions
      .map((s) => ({ ...gradeSnapshot(s, answerKey), rowKey: submissionKey(s) }))
      .sort((a, b) => a.labSection.localeCompare(b.labSection) || a.cadetName.localeCompare(b.cadetName)),
    [submissions, answerKey]
  );

  const counts = useMemo(() => {
    const c = { correct: 0, incorrect: 0, "no-id": 0, "no-key": 0 };
    rows.forEach((r) => { c[r.status] += 1; });
    return c;
  }, [rows]);

  const downloadCsv = () => {
    const blob = new Blob(["﻿" + toCsv(rows)], { type: "text/csv;charset=utf-8" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = `MicroID_Resumo_Turma_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  const orgName = (id) => organisms.find((o) => o.id === id)?.name || t("shared_unknownOrganism");
  const inputCls = "rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm focus:ring-2 focus:ring-usafa-blue outline-none";

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-4">
      <div>
        <button type="button" onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-usafa-blue dark:text-blue-400 mb-2">
          <ArrowLeft className="w-4 h-4" /> {t("back")}
        </button>
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">{t("instr_title")}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t("instr_desc")}</p>
      </div>

      {/* Answer key */}
      <Card>
        <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-1">{t("instr_answerKey")}</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">{t("instr_keyDesc")}</p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={culture}
            onChange={(e) => { setCulture(e.target.value); setKeyError(null); }}
            placeholder={t("instr_cultureNum")}
            aria-label={t("instr_cultureNum")}
            className={`${inputCls} sm:w-28`}
          />
          <select
            value={organismId}
            onChange={(e) => { setOrganismId(e.target.value); setKeyError(null); }}
            aria-label={t("instr_chooseOrg")}
            className={`${inputCls} flex-1 min-w-0`}
          >
            <option value="">{t("instr_chooseOrg")}</option>
            {sortedOrganisms.map((o) => (
              <option key={o.id} value={o.id}>{o.name}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={addKeyRow}
            className="flex items-center justify-center gap-1 px-4 py-2 rounded-lg bg-usafa-blue text-white text-sm font-medium"
          >
            <Plus className="w-4 h-4" /> {t("instr_add")}
          </button>
        </div>
        {keyError && <p role="alert" className="text-xs text-red-600 dark:text-red-400 mt-2">{keyError}</p>}

        {answerKey.length === 0 ? (
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-3">{t("instr_noEntries")}</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-700">
            {[...answerKey]
              .sort((a, b) => a.culture.localeCompare(b.culture, undefined, { numeric: true }))
              .map((k) => (
                <li key={k.culture} className="flex items-center justify-between gap-3 py-2">
                  <span className="text-sm text-slate-800 dark:text-slate-200">
                    <span className="font-semibold">#{k.culture}</span> — <em>{orgName(k.organismId)}</em>
                  </span>
                  <button
                    type="button"
                    onClick={() => removeKeyRow(k.culture)}
                    aria-label={`Remover entrada para cultura ${k.culture}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
          </ul>
        )}
      </Card>

      {/* Cadet work */}
      <Card>
        <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-1">{t("instr_cadetWork")}</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">{t("instr_cadetDesc")}</p>
        <input ref={fileRef} type="file" accept=".json,application/json" multiple className="hidden" onChange={handleFiles} />
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex-1 flex items-center justify-center gap-2 bg-usafa-blue hover:bg-usafa-blue-light text-white font-medium py-2.5 rounded-xl text-sm"
          >
            <Upload className="w-4 h-4" /> {t("instr_loadFiles")}
          </button>
          <button
            type="button"
            onClick={addThisDevice}
            className="flex-1 flex items-center justify-center gap-2 border-2 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-medium py-2.5 rounded-xl text-sm"
          >
            <Smartphone className="w-4 h-4" /> {t("instr_checkDevice")}
          </button>
        </div>
        {loadMessage && (
          <p className={`text-xs mt-2 ${loadMessage.ok ? "text-green-700 dark:text-green-400" : "text-amber-700 dark:text-amber-300"}`}>
            {loadMessage.text}
          </p>
        )}
      </Card>

      {/* Results */}
      {rows.length > 0 && (
        <Card>
          <div className="flex items-center justify-between gap-2 mb-2">
            <h2 className="font-semibold text-slate-900 dark:text-slate-100">{t("instr_results")} ({rows.length})</h2>
            <button type="button" onClick={() => setSubmissions([])} className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t("instr_clearList")}
            </button>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 mb-3">
            {counts.correct} {t("instr_correct")} · {counts.incorrect} {t("instr_incorrect")} · {counts["no-id"]} {t("instr_noId")} · {counts["no-key"]} {t("instr_noKey")}
          </p>
          <ul className="divide-y divide-slate-100 dark:divide-slate-700">
            {rows.map((r) => {
              const { Icon, cls } = STATUS_STYLE[r.status];
              return (
                <li key={r.rowKey} className="py-2.5 flex items-start gap-3">
                  <Icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${cls}`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {r.cadetName || t("instr_noName")}
                      <span className="font-normal text-slate-500 dark:text-slate-400">
                        {r.labSection ? ` · ${r.labSection}` : ""} · {t("ds_cultureNumber")}: {r.cultureNumber || "—"}
                      </span>
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {t("instr_identifiedAs")} {r.identifiedAs ? <em>{r.identifiedAs}</em> : "—"}
                      {r.writeIn ? ` ${t("instr_writeIn")}` : ""}
                      {r.identifiedAs && !r.confirmed ? ` · ${t("instr_notConfirmed")}` : ""}
                      {r.confidence ? ` · ${r.confidence} ${t("ds_confidence")}` : ""}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      <span className={`font-semibold ${cls}`}>{STATUS_LABELS[r.status]}</span>
                      {r.keyOrganism ? <> · {t("instr_keyOrganism")} <em>{r.keyOrganism}</em></> : ""}
                      {` · ${r.testsRecorded} ${t("instr_tests")}`}
                      {r.gram ? ` · ${r.gram}` : ""}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            onClick={downloadCsv}
            className="w-full flex items-center justify-center gap-2 mt-3 border-2 border-usafa-blue text-usafa-blue dark:text-blue-300 dark:border-blue-500 font-medium py-2.5 rounded-xl text-sm"
          >
            <Download className="w-4 h-4" /> {t("instr_downloadCsv")}
          </button>
        </Card>
      )}
    </div>
  );
}
