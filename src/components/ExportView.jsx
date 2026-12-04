import { useState } from "react";
import { useNavigate } from "react-router";
import { useSessionStore } from "../stores/useSessionStore";
import { organisms } from "../data/organisms";
import { tests } from "../data/tests";
import { useI18n } from "../hooks/useI18n";
import { Download, FileText, Shield, AlertTriangle, CheckCircle2, ArrowRight, Printer, Loader2 } from "lucide-react";
import Card from "./shared/Card";
import Badge from "./shared/Badge";
import { buildDataSheetPdf, buildMemoPdf, deliverPdf } from "../utils/pdfExport";

const esc = (v) =>
  String(v ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const escMultiline = (v) => esc(v).replace(/\n/g, "<br>");
const safeImgSrc = (u) => (typeof u === "string" && u.startsWith("data:image/") ? esc(u) : "");

function printDataSheet(data, t) {
  const win = window.open("", "_blank");
  if (!win) return false;
  const { cadet, incident, gram, morphology, biochemical, finalId, org, customOrgName, testPhotos } = data;
  const row = (label, value) => value
    ? `<tr><td style="color:#64748b;padding:4px 8px;border-bottom:1px solid #f1f5f9;width:180px;font-size:12px;">${esc(label)}</td><td style="padding:4px 8px;border-bottom:1px solid #f1f5f9;font-size:12px;font-weight:500;">${esc(value)}</td></tr>`
    : "";

  win.document.write(`<!DOCTYPE html><html><head>
  <title>Bio 431 — ${t("ds_title")}</title>
  <style>
    body{font-family:Arial,sans-serif;margin:20px;color:#1e293b}
    h1{font-size:18px;border-bottom:3px solid #003087;padding-bottom:8px;color:#003087}
    h2{font-size:14px;color:#003087;margin-top:20px;margin-bottom:8px;border-bottom:1px solid #e2e8f0;padding-bottom:4px}
    table{width:100%;border-collapse:collapse;margin-bottom:16px} td{vertical-align:top}
    .header-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:16px}
    .header-field{background:#f8fafc;padding:8px;border-radius:4px}
    .header-field label{font-size:10px;color:#94a3b8;display:block}
    .incident{background:#fff7ed;border:1px solid #fed7aa;padding:12px;border-radius:6px;margin-bottom:16px}
    .final-id{background:#f0fdf4;border:2px solid #86efac;padding:12px;border-radius:6px;margin-bottom:16px}
    @media print{body{margin:10px}}
  </style></head><body>
  <h1>🔬 Bio 431: ${t("ds_title")}</h1>
  <p style="font-size:11px;color:#94a3b8;margin-bottom:16px;">USAFA Department of Biology · Operational Microbiology</p>
  <div class="header-grid">
    <div class="header-field"><label>${t("ds_cadetName")}</label><div>${esc(cadet.name)||"—"}</div></div>
    <div class="header-field"><label>${t("ds_labSection")}</label><div>${esc(cadet.section)||"—"}</div></div>
    <div class="header-field"><label>${t("ds_cultureNumber")}</label><div>${esc(cadet.cultureNumber)||"—"}</div></div>
    <div class="header-field"><label>${t("ds_date")}</label><div>${new Date().toLocaleDateString()}</div></div>
  </div>
  ${incident.scenario?`<div class="incident"><strong style="font-size:12px;color:#9a3412;">📋 ${t("ds_incident")}</strong><p style="margin:6px 0 0;font-size:12px;">${escMultiline(incident.scenario)}</p>${incident.sampleSource?`<p style="font-size:11px;color:#64748b;margin:4px 0 0;">${t("inc_sampleSource")}: ${esc(incident.sampleSource)} | ${t("inc_location")}: ${esc(incident.location)||"N/A"} | ${t("inc_sampleId")}: ${esc(incident.sampleId)||"N/A"}</p>`:""}</div>`:""}
  ${(org||customOrgName)?`<div class="final-id"><strong style="font-size:12px;color:#166534;">✓ ${t("ds_confirmedId")}</strong><p style="margin:6px 0 0;font-size:16px;font-style:italic;font-weight:bold;color:#003087;">${esc(org?org.name:customOrgName)}</p><p style="font-size:11px;color:#64748b;margin:4px 0 0;">${org?`BSL-${org.bslLevel} | `:""}</p></div>`:""}
  <h2>${t("ds_morphSection")}</h2>
  <table>
    ${row(t("ds_gramReaction"),gram.reaction)}${row(t("ds_cellShape"),gram.shape)}${row(t("ds_arrangement"),gram.arrangement)}
    ${row(t("ds_endospore"),morphology.endospore)}${row(t("ds_acidFast"),morphology.acidFast)}${row(t("ds_capsule"),morphology.capsule)}
    ${gram.notes?row(t("ds_notes"),gram.notes):""}
  </table>
  <h2>${t("ds_culturalSection")}</h2>
  <table>
    ${row(t("ds_colonySize"),morphology.colony?.size)}${row(t("ds_colonyShape"),morphology.colony?.shape)}
    ${row(t("ds_margin"),morphology.colony?.margin)}${row(t("ds_elevation"),morphology.colony?.elevation)}
    ${row(t("ds_pigment"),morphology.colony?.pigment)}${row(t("ds_opacity"),morphology.colony?.opacity)}
    ${row(t("ds_texture"),morphology.colony?.surfaceTexture)}${row(t("ds_growthMedium"),morphology.colony?.growthMedium)}
  </table>
  <h2>${t("ds_bioSection")}</h2>
  <table>
    ${Object.entries(biochemical).map(([testId,entry])=>{
      const testDef=tests.find((x)=>x.id===testId);
      const resultStr=typeof entry.result==="object"?Object.entries(entry.result).map(([k,v])=>`${k}: ${v}`).join(", "):entry.result;
      return row(testDef?.name||testId,resultStr+(entry.notes?` (${entry.notes})`:""+(entry.recordedAt?` [${new Date(entry.recordedAt).toLocaleDateString()}]`:"")));
    }).join("")}
  </table>
  ${testPhotos&&Object.keys(testPhotos).length>0?`<h2>📸 Fotografias</h2><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:16px;">${Object.entries(testPhotos).map(([,photo])=>`<div style="border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;page-break-inside:avoid;"><img src="${safeImgSrc(photo.dataUrl)}" alt="${esc(photo.caption||photo.testName)}" style="width:100%;display:block;max-height:160px;object-fit:cover;"/><div style="padding:6px 8px;"><p style="font-size:11px;font-weight:bold;margin:0 0 2px;color:#1e293b;">${esc(photo.testName)}</p>${photo.recordedResult?`<p style="font-size:10px;color:#64748b;margin:0 0 2px;">${esc(photo.recordedResult)}</p>`:""}</div></div>`).join("")}</div>`:""}
  <p style="font-size:10px;color:#94a3b8;margin-top:24px;border-top:1px solid #e2e8f0;padding-top:8px;">
    MicroID Lab Guide · Bio 431 USAFA · ${new Date().toISOString()}
  </p></body></html>`);
  win.document.close();
  setTimeout(() => win.print(), 500);
  return true;
}

export default function ExportView() {
  const navigate = useNavigate();
  const { t } = useI18n();

  const cadetName              = useSessionStore((s) => s.cadetName);
  const labSection             = useSessionStore((s) => s.labSection);
  const cultureNumber          = useSessionStore((s) => s.cultureNumber);
  const incident               = useSessionStore((s) => s.incident);
  const gramStain              = useSessionStore((s) => s.gramStain);
  const endosporeResult        = useSessionStore((s) => s.endosporeResult);
  const acidFastResult         = useSessionStore((s) => s.acidFastResult);
  const capsuleResult          = useSessionStore((s) => s.capsuleResult);
  const colonyMorphology       = useSessionStore((s) => s.colonyMorphology);
  const testResults            = useSessionStore((s) => s.testResults);
  const proposedOrganismId     = useSessionStore((s) => s.proposedOrganismId);
  const customOrganismName     = useSessionStore((s) => s.customOrganismName);
  const identificationConfirmed= useSessionStore((s) => s.identificationConfirmed);
  const identificationConfidence=useSessionStore((s) => s.identificationConfidence);
  const identificationNotes    = useSessionStore((s) => s.identificationNotes);
  const testPhotos             = useSessionStore((s) => s.testPhotos ?? {});
  const memo                   = useSessionStore((s) => s.memo);
  const setMemo                = useSessionStore((s) => s.setMemo);

  const [busy, setBusy]       = useState(null);
  const [pdfError, setPdfError] = useState(null);

  const printFallback = (print) => {
    setPdfError(null);
    let ok = false;
    try { ok = print() !== false; } catch (err) { console.error("Print failed:", err); }
    if (!ok) setPdfError(t("exp_printBlocked"));
  };

  const downloadPdf = async (kind, build) => {
    if (busy) return;
    setBusy(kind); setPdfError(null);
    try { await deliverPdf(await build()); }
    catch (err) { console.error("PDF export failed:", err); setPdfError(t("exp_pdfError")); }
    finally { setBusy(null); }
  };

  const org = proposedOrganismId ? organisms.find((o) => o.id === proposedOrganismId) : null;
  const orgName = org?.name || customOrganismName || t("shared_notYetIdentified");

  if (!cadetName && !incident?.scenario) {
    return (
      <div className="flex flex-col items-center justify-center min-h-full gap-4 p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-usafa-blue/10 dark:bg-usafa-blue/20 flex items-center justify-center">
          <Download className="w-8 h-8 text-usafa-blue dark:text-blue-400" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t("exp_nothingTitle")}</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xs">{t("exp_nothingDesc")}</p>
        </div>
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-2 px-5 py-2.5 bg-usafa-blue hover:bg-usafa-blue-light text-white rounded-xl text-sm font-medium transition-colors"
        >
          {t("dash_newTitle")} <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  const exportData = {
    cadet: { name: cadetName, section: labSection, cultureNumber },
    incident,
    gram: gramStain,
    morphology: { endospore: endosporeResult, acidFast: acidFastResult, capsule: capsuleResult, colony: colonyMorphology },
    biochemical: testResults,
    finalId: { confidence: identificationConfidence, notes: identificationNotes, confirmed: identificationConfirmed },
    org, customOrgName: customOrganismName, testResults, testPhotos,
  };

  const testsCount  = Object.keys(testResults).length;
  const photosCount = Object.keys(testPhotos).length;

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-4">
      <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
        <Download className="w-5 h-5 text-usafa-blue" />
        {t("exp_title")}
      </h1>

      {/* Status summary */}
      <Card>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            {gramStain.reaction ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <AlertTriangle className="w-4 h-4 text-amber-400" />}
            <span className="text-sm text-slate-700 dark:text-slate-300">{t("exp_gramStain")}: {gramStain.reaction || t("exp_notRecorded")}</span>
          </div>
          <div className="flex items-center gap-2">
            {testsCount >= 3 ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <AlertTriangle className="w-4 h-4 text-amber-400" />}
            <span className="text-sm text-slate-700 dark:text-slate-300">{testsCount} {t("exp_biochemTests")}</span>
          </div>
          <div className="flex items-center gap-2">
            {(org || customOrganismName) ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <AlertTriangle className="w-4 h-4 text-amber-400" />}
            <span className="text-sm text-slate-700 dark:text-slate-300">
              {t("exp_identification")}: {orgName !== t("shared_notYetIdentified") ? <em className="italic">{orgName}</em> : t("exp_notConfirmed")}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className={`w-4 h-4 ${photosCount > 0 ? "text-green-500" : "text-slate-300 dark:text-slate-600"}`} />
            <span className="text-sm text-slate-700 dark:text-slate-300">
              {photosCount} {t("exp_labPhotos")}
              {photosCount > 0 && <span className="text-xs text-slate-400 dark:text-slate-500 ml-1">{t("exp_includedExport")}</span>}
            </span>
          </div>
        </div>
      </Card>

      {/* Data Sheet Export */}
      <Card>
        <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-3 flex items-center gap-2">
          <FileText className="w-4 h-4 text-usafa-blue" />
          {t("exp_dataSheetExport")}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">{t("exp_dataSheetDesc")}</p>
        <button
          onClick={() => downloadPdf("sheet", () => buildDataSheetPdf(exportData))}
          disabled={!!busy}
          className="w-full flex items-center justify-center gap-2 bg-usafa-blue hover:bg-usafa-blue-light disabled:opacity-60 text-white font-medium py-3 rounded-xl transition-colors"
        >
          {busy === "sheet" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          {busy === "sheet" ? t("exp_creatingPdf") : t("exp_downloadPdf")}
        </button>
        <button
          onClick={() => printFallback(() => printDataSheet(exportData, t))}
          className="w-full flex items-center justify-center gap-2 mt-2 text-sm text-slate-600 dark:text-slate-300 font-medium py-2 rounded-xl border border-slate-300 dark:border-slate-600 hover:border-usafa-blue transition-colors"
        >
          <Printer className="w-4 h-4" /> {t("exp_printInstead")}
        </button>
        {pdfError && <p role="alert" className="text-xs text-red-600 dark:text-red-400 mt-2">{pdfError}</p>}
      </Card>

      {/* Risk Assessment Memo */}
      <Card>
        <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-3 flex items-center gap-2">
          <Shield className="w-4 h-4 text-red-500" />
          {t("exp_memoTitle")}
        </h2>

        <div className="space-y-3 mb-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              {t("exp_threatAssessment")}
              <span className="ml-2 font-normal text-slate-400 text-xs">{t("exp_required")}</span>
            </label>
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-1">{t("exp_threatDesc")}</p>
            <textarea
              value={memo.operationalThreatAssessment}
              onChange={(e) => setMemo({ operationalThreatAssessment: e.target.value })}
              placeholder={t("exp_threatPlaceholder")}
              rows={4}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm focus:ring-2 focus:ring-usafa-blue outline-none resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              {t("exp_countermeasures")}
              <span className="ml-2 font-normal text-slate-400 text-xs">{t("exp_required")}</span>
            </label>
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-1">{t("exp_countermeasuresDesc")}</p>
            <textarea
              value={memo.recommendedCountermeasures}
              onChange={(e) => setMemo({ recommendedCountermeasures: e.target.value })}
              placeholder={t("exp_countermeasuresPlaceholder")}
              rows={4}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm focus:ring-2 focus:ring-usafa-blue outline-none resize-none"
            />
          </div>
        </div>

        {org && (
          <div className="mb-4 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl text-xs text-slate-600 dark:text-slate-300 space-y-1">
            <p className="font-medium text-slate-800 dark:text-slate-200">{t("exp_autoFilled")}</p>
            <p><strong>{t("exp_bslLevel")}:</strong> {org.bslLevel}</p>
            <p><strong>{t("exp_clinicalSig")}:</strong> {org.clinicalSignificance}</p>
            <p><strong>{t("exp_opContext")}:</strong> {org.operationalThreat}</p>
          </div>
        )}

        <button
          onClick={() => downloadPdf("memo", () => buildMemoPdf({ ...exportData, memo }))}
          disabled={!!busy}
          className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-medium py-3 rounded-xl transition-colors"
        >
          {busy === "memo" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          {busy === "memo" ? t("exp_creatingPdf") : t("exp_downloadMemo")}
        </button>
        <button
          onClick={() => printFallback(() => printDataSheet(exportData, t))}
          className="w-full flex items-center justify-center gap-2 mt-2 text-sm text-slate-600 dark:text-slate-300 font-medium py-2 rounded-xl border border-slate-300 dark:border-slate-600 hover:border-red-500 transition-colors"
        >
          <Printer className="w-4 h-4" /> {t("exp_printInstead")}
        </button>
        {pdfError && <p role="alert" className="text-xs text-red-600 dark:text-red-400 mt-2">{pdfError}</p>}
      </Card>
    </div>
  );
}
