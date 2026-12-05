import { useState, useRef } from "react";
import { ChevronRight, Microscope, Info, Camera, Trash2, Loader2 } from "lucide-react";
import { useSessionStore } from "../../stores/useSessionStore";
import { useAppStore } from "../../stores/useAppStore";
import { useI18n } from "../../hooks/useI18n";
import { compressImage } from "../../utils/photoUtils";
import Card from "../shared/Card";
import Badge from "../shared/Badge";

// Options arrays — labels defined inside component so t() is accessible
function useGramOptions(t) {
  return [
    { value: "positive", label: "Gram-Positivo", color: "bg-purple-100 border-purple-400 text-purple-800 dark:bg-purple-900 dark:border-purple-600 dark:text-purple-200", desc: t("p1_gramPosDesc") },
    { value: "negative", label: "Gram-Negativo", color: "bg-red-100 border-red-400 text-red-800 dark:bg-red-900 dark:border-red-600 dark:text-red-200", desc: t("p1_gramNegDesc") },
  ];
}

function useShapeOptions(t) {
  return [
    { value: "coccus",       label: "Coccus",        desc: t("p1_shapeRound")  },
    { value: "rod",          label: "Bacilo (Rod)",   desc: t("p1_shapeCyl")   },
    { value: "coccobacillus",label: "Cocobacilo",     desc: t("p1_shapeShort") },
  ];
}

function useArrangementOptions(t) {
  return [
    { value: "singles",   label: t("p1_singles")   },
    { value: "pairs",     label: t("p1_pairs")     },
    { value: "chains",    label: t("p1_chains")    },
    { value: "clusters",  label: t("p1_clusters")  },
    { value: "tetrads",   label: t("p1_tetrads")   },
    { value: "palisades", label: t("p1_palisades") },
    { value: "irregular", label: t("p1_irregular") },
  ];
}

// ─── Shared photo upload widget ───────────────────────────────────────────────
function LabPhoto({ photoKey, testName, autoCaption, buttonLabel }) {
  const { t } = useI18n();
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [editingCaption, setEditingCaption] = useState(false);
  const [captionDraft, setCaptionDraft] = useState("");
  const photo              = useSessionStore((s) => s.testPhotos?.[photoKey]);
  const uploadTestPhoto    = useSessionStore((s) => s.uploadTestPhoto);
  const removeTestPhoto    = useSessionStore((s) => s.removeTestPhoto);
  const updatePhotoCaption = useSessionStore((s) => s.updatePhotoCaption);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImage(file);
      const caption = autoCaption || testName;
      uploadTestPhoto(photoKey, dataUrl, caption, testName, "");
      setCaptionDraft(caption);
    } catch (err) {
      useSessionStore.setState({ photoError: err?.message || t("p1_photoError") });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  if (!photo) {
    return (
      <div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:border-usafa-blue hover:text-usafa-blue dark:hover:border-blue-500 dark:hover:text-blue-400 transition-colors"
        >
          {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
          {uploading ? t("p1_uploading") : buttonLabel}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
        <img src={photo.dataUrl} alt={photo.caption} className="w-full object-cover max-h-52" />
        <button
          type="button"
          onClick={() => removeTestPhoto(photoKey)}
          className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/50 hover:bg-red-600 text-white transition-colors"
          title={t("photo_remove")}
          aria-label={t("photo_remove")}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
      {editingCaption ? (
        <div className="flex gap-1.5">
          <input
            type="text"
            value={captionDraft}
            onChange={(e) => setCaptionDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") { updatePhotoCaption(photoKey, captionDraft); setEditingCaption(false); }
              if (e.key === "Escape") setEditingCaption(false);
            }}
            className="flex-1 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-2 py-1 focus:ring-2 focus:ring-usafa-blue outline-none"
            autoFocus
          />
          <button
            type="button"
            onClick={() => { updatePhotoCaption(photoKey, captionDraft); setEditingCaption(false); }}
            className="text-xs px-2 py-1 bg-usafa-blue text-white rounded-lg"
          >
            {t("save")}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => { setCaptionDraft(photo.caption); setEditingCaption(true); }}
          className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 italic text-left w-full truncate transition-colors"
        >
          📷 {photo.caption || t("photo_tapCaption")}
        </button>
      )}
    </div>
  );
}

function GramStainPhoto({ gramReaction, gramShape }) {
  const { t } = useI18n();
  const autoCaption = gramReaction
    ? `Gram ${gramReaction}${gramShape ? ` ${gramShape}` : ""} — Gram Stain`
    : "Gram Stain";
  return (
    <LabPhoto
      photoKey="gramStain"
      testName="Gram Stain"
      autoCaption={autoCaption}
      buttonLabel={t("p1_addGramPhoto")}
    />
  );
}

function ColonyMorphologyPhoto({ colonyMorphology }) {
  const { t } = useI18n();
  const parts = [
    colonyMorphology.pigment,
    colonyMorphology.shape,
    colonyMorphology.margin && `${colonyMorphology.margin} margem`,
    colonyMorphology.elevation,
    colonyMorphology.surfaceTexture,
    colonyMorphology.growthMedium,
  ].filter(Boolean);
  const autoCaption = parts.length ? `Colónia: ${parts.join(", ")}` : t("p1_colonyCaption");
  return (
    <LabPhoto
      photoKey="colonyMorphology"
      testName="Colony Morphology"
      autoCaption={autoCaption}
      buttonLabel={t("p1_addPlatePhoto")}
    />
  );
}

export default function Phase1Initial({ onNext }) {
  const { t } = useI18n();

  const gramStain          = useSessionStore((s) => s.gramStain);
  const setGramStain       = useSessionStore((s) => s.setGramStain);
  const completePhase1     = useSessionStore((s) => s.completePhase1);
  const endosporeResult    = useSessionStore((s) => s.endosporeResult);
  const acidFastResult     = useSessionStore((s) => s.acidFastResult);
  const setEndosporeResult = useSessionStore((s) => s.setEndosporeResult);
  const setAcidFastResult  = useSessionStore((s) => s.setAcidFastResult);
  const disabledTests      = useAppStore((s) => s.disabledTests) || [];
  const showEndospore = !disabledTests.includes("endosporeStain") || endosporeResult !== null;
  const showAcidFast  = !disabledTests.includes("acidFastStain")  || acidFastResult  !== null;
  const capsuleResult      = useSessionStore((s) => s.capsuleResult);
  const setCapsuleResult   = useSessionStore((s) => s.setCapsuleResult);
  const colonyMorphology   = useSessionStore((s) => s.colonyMorphology);
  const setColonyMorphology = useSessionStore((s) => s.setColonyMorphology);

  const gramOptions        = useGramOptions(t);
  const shapeOptions       = useShapeOptions(t);
  const arrangementOptions = useArrangementOptions(t);

  const canAdvance = gramStain.reaction && gramStain.shape && gramStain.arrangement;

  const handleNext = () => {
    if (!canAdvance) return;
    completePhase1();
    onNext();
  };

  // Translated labels for stain result buttons
  const stainResultOptions = (testId) => [
    { value: "positive",      label: t("p1_positive")      },
    { value: "negative",      label: t("p1_negative")      },
    { value: "not performed", label: t("p1_notPerformed")  },
  ];

  const SelectGroup = ({ label, options, value, onChange }) => (
    <div>
      <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`px-3 py-1.5 rounded-lg border-2 text-sm font-medium transition-all ${
              value === opt.value
                ? opt.color || "bg-usafa-blue border-usafa-blue text-white"
                : "bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:border-usafa-blue"
            }`}
          >
            {opt.label}
            {opt.desc && <span className="block text-xs opacity-70">{opt.desc}</span>}
          </button>
        ))}
      </div>
    </div>
  );

  const StainButtons = ({ value, onChange, testId }) => {
    const opts = stainResultOptions(testId);
    return (
      <div className="flex gap-2">
        {opts.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value === "not performed" ? null : opt.value)}
            className={`flex-1 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
              (value === opt.value || (opt.value === "not performed" && value === null))
                ? opt.value === "positive"
                  ? "bg-green-100 border-green-500 text-green-800 dark:bg-green-900 dark:text-green-200"
                  : opt.value === "negative"
                  ? "bg-red-100 border-red-500 text-red-800 dark:bg-red-900 dark:text-red-200"
                  : "bg-slate-200 border-slate-400 text-slate-700 dark:bg-slate-600 dark:text-slate-300"
                : "bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Gram Stain — REQUIRED */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <Microscope className="w-5 h-5 text-usafa-blue" />
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            {t("p1_gramStainTitle")} <Badge variant="phase">{t("p1_required")}</Badge>
          </h2>
        </div>

        <div className="space-y-4">
          <SelectGroup
            label={t("ds_gramReaction")}
            options={gramOptions}
            value={gramStain.reaction}
            onChange={(v) => setGramStain({ reaction: v })}
          />
          <SelectGroup
            label={t("ds_cellShape")}
            options={shapeOptions}
            value={gramStain.shape}
            onChange={(v) => setGramStain({ shape: v })}
          />
          <SelectGroup
            label={t("ds_arrangement")}
            options={arrangementOptions}
            value={gramStain.arrangement}
            onChange={(v) => setGramStain({ arrangement: v })}
          />
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t("p1_microscopeNotes")}</label>
            <input
              type="text"
              value={gramStain.notes}
              onChange={(e) => setGramStain({ notes: e.target.value })}
              placeholder={t("p1_microscopeNotesPlaceholder")}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm focus:ring-2 focus:ring-usafa-blue outline-none"
            />
          </div>
          <GramStainPhoto gramReaction={gramStain.reaction} gramShape={gramStain.shape} />
        </div>
      </Card>

      {/* Additional stains */}
      {gramStain.reaction && (
        <>
          {showEndospore && (gramStain.reaction === "positive" && gramStain.shape === "rod") && (
            <Card>
              <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-3">{t("p1_endosporeTitle")}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">{t("p1_endosporeDesc")}</p>
              <StainButtons value={endosporeResult} onChange={setEndosporeResult} testId="endospore" />
            </Card>
          )}

          {showAcidFast && gramStain.reaction === "positive" && gramStain.shape === "rod" && (
            <Card>
              <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-3">{t("p1_acidFastTitle")}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">{t("p1_acidFastDesc")}</p>
              <StainButtons value={acidFastResult} onChange={setAcidFastResult} testId="acidFast" />
            </Card>
          )}

          {(!disabledTests.includes("capsuleStain") || capsuleResult !== null) && (
            <Card>
              <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-3">{t("p1_capsuleTitle")}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">{t("p1_capsuleDesc")}</p>
              <StainButtons value={capsuleResult} onChange={setCapsuleResult} testId="capsule" />
            </Card>
          )}

          <Card>
            <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-3">{t("p1_colonyTitle")}</h2>
            <div className="grid grid-cols-2 gap-3 text-sm mb-4">
              {[
                [t("ds_colonySize"),   "size",          t("p1_sizePlaceholder")],
                [t("ds_colonyShape"),  "shape",         t("p1_shapePlaceholder")],
                [t("ds_margin"),       "margin",        t("p1_marginPlaceholder")],
                [t("ds_elevation"),    "elevation",     t("p1_elevationPlaceholder")],
                [t("ds_pigment"),      "pigment",       t("p1_pigmentPlaceholder")],
                [t("ds_opacity"),      "opacity",       t("p1_opacityPlaceholder")],
                [t("ds_texture"),      "surfaceTexture",t("p1_texturePlaceholder")],
                [t("ds_growthMedium"), "growthMedium",  t("p1_mediumPlaceholder")],
              ].map(([label, key, placeholder]) => (
                <div key={key}>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">{label}</label>
                  <input
                    type="text"
                    value={colonyMorphology[key] || ""}
                    onChange={(e) => setColonyMorphology({ [key]: e.target.value })}
                    placeholder={placeholder}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-2 py-1.5 text-xs focus:ring-2 focus:ring-usafa-blue outline-none"
                  />
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-700">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">{t("p1_platePhoto")}</p>
              <ColonyMorphologyPhoto colonyMorphology={colonyMorphology} />
            </div>
          </Card>
        </>
      )}

      {/* Advance button */}
      <div className="pb-4">
        {!canAdvance && (
          <div className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-xl mb-3 text-sm text-amber-800 dark:text-amber-200">
            <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{t("p1_completeGramFirst")}</span>
          </div>
        )}
        <button
          onClick={handleNext}
          disabled={!canAdvance}
          className="w-full flex items-center justify-center gap-2 bg-usafa-blue hover:bg-usafa-blue-light disabled:bg-slate-300 dark:disabled:bg-slate-600 text-white font-medium py-3 rounded-xl transition-colors"
        >
          {t("p1_proceedToFlowchart")}
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
