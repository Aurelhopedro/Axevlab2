import { useState } from "react";
import { useNavigate } from "react-router";
import { FileText, ChevronRight } from "lucide-react";
import { useSessionStore } from "../../stores/useSessionStore";
import { useI18n } from "../../hooks/useI18n";
import Card from "../shared/Card";

export default function IncidentForm({ onComplete }) {
  const { t } = useI18n();
  const incident      = useSessionStore((s) => s.incident);
  const cadetName     = useSessionStore((s) => s.cadetName);
  const labSection    = useSessionStore((s) => s.labSection);
  const cultureNumber = useSessionStore((s) => s.cultureNumber);
  const setIncident   = useSessionStore((s) => s.setIncident);
  const setCadetInfo  = useSessionStore((s) => s.setCadetInfo);
  const navigate      = useNavigate();

  const [form, setForm] = useState({
    scenario:     incident.scenario,
    sampleSource: incident.sampleSource,
    location:     incident.location,
    dateReported: incident.dateReported,
    sampleId:     incident.sampleId,
    notes:        incident.notes,
  });
  const [cadet, setCadet] = useState({ cadetName, labSection, cultureNumber });

  const handleSubmit = (e) => {
    e.preventDefault();
    setIncident(form);
    setCadetInfo(cadet);
    if (onComplete) onComplete();
    else navigate("/workflow");
  };

  const inputCls = "w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-usafa-blue focus:border-usafa-blue outline-none transition h-[38px]";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Card>
        <h2 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2 mb-4">
          <FileText className="w-4 h-4 text-usafa-blue" />
          {t("inc_cadetName")} / {t("inc_labSection")}
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t("inc_cadetName")}</label>
            <input
              type="text"
              value={cadet.cadetName}
              onChange={(e) => setCadet((p) => ({ ...p, cadetName: e.target.value }))}
              placeholder="Apelido, Nome"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t("inc_labSection")}</label>
            <input
              type="text"
              value={cadet.labSection}
              onChange={(e) => setCadet((p) => ({ ...p, labSection: e.target.value }))}
              placeholder="ex.: M3A"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t("inc_cultureNumber")}</label>
            <input
              type="text"
              value={cadet.cultureNumber}
              onChange={(e) => setCadet((p) => ({ ...p, cultureNumber: e.target.value }))}
              placeholder="ex.: A-12"
              className={inputCls}
            />
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2 mb-4">
          <FileText className="w-4 h-4 text-red-500" />
          {t("inc_scenario")}
        </h2>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              {t("inc_scenario")} <span className="text-red-500">*</span>
            </label>
            <textarea
              value={form.scenario}
              onChange={(e) => setForm((p) => ({ ...p, scenario: e.target.value }))}
              placeholder={t("p1_incidentPlaceholder")}
              required
              rows={4}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-usafa-blue focus:border-usafa-blue outline-none resize-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t("inc_sampleSource")}</label>
              <input
                type="text"
                value={form.sampleSource}
                onChange={(e) => setForm((p) => ({ ...p, sampleSource: e.target.value }))}
                placeholder={t("p1_sampleSourcePlaceholder")}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t("inc_location")}</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                placeholder={t("p1_locationPlaceholder")}
                className={inputCls}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t("p1_dateReported")}</label>
              <input
                type="date"
                value={form.dateReported}
                onChange={(e) => setForm((p) => ({ ...p, dateReported: e.target.value }))}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t("inc_sampleId")}</label>
              <input
                type="text"
                value={form.sampleId}
                onChange={(e) => setForm((p) => ({ ...p, sampleId: e.target.value }))}
                placeholder="ex.: BIO-2026-047"
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t("p1_additionalNotes")}</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder={t("p1_additionalNotesPlaceholder")}
              rows={2}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-usafa-blue focus:border-usafa-blue outline-none resize-none"
            />
          </div>
        </div>
      </Card>

      <button
        type="submit"
        disabled={!form.scenario.trim()}
        className="w-full flex items-center justify-center gap-2 bg-usafa-blue hover:bg-usafa-blue-light disabled:bg-slate-300 dark:disabled:bg-slate-600 text-white font-medium py-3 rounded-xl transition-colors"
      >
        {t("p1_beginInvestigation")}
        <ChevronRight className="w-4 h-4" />
      </button>
    </form>
  );
}
