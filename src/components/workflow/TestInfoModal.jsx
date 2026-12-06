// TestInfoModal.jsx
// Painel de informação de um teste bioquímico.
// Mostra: categoria, resultado positivo/negativo, quickRef, firstPrinciple,
// pré-requisitos e pré-requisitos aplicáveis.

import { FlaskConical, Microscope, Lightbulb, CheckCircle2, XCircle, Info, BookOpen, Hash } from "lucide-react";
import Modal from "../shared/Modal";
import { useI18n } from "../../hooks/useI18n";
import Badge from "../shared/Badge";

// Mapear categorias para labels PT/EN
const CATEGORY_LABELS = {
  staining:               { pt: "Coloração",             en: "Staining"            },
  enzymatic:              { pt: "Enzimático",             en: "Enzymatic"           },
  metabolic:              { pt: "Metabólico",             en: "Metabolic"           },
  "differential-media":   { pt: "Meio Diferencial",       en: "Differential Media"  },
  "selective-media":      { pt: "Meio Seletivo",          en: "Selective Media"     },
  "antibiotic-sensitivity":{ pt: "Sensibilidade Antibiótica", en: "Antibiotic Sensitivity" },
};

// Resultado badge variant
function resultVariant(value) {
  if (!value) return "default";
  const v = String(value).toLowerCase();
  if (v === "positive" || v === "acid" || v === "acid and gas" || v === "sensitive" || v === "alpha" || v === "beta")
    return "positive";
  if (v === "negative" || v === "resistant" || v === "gamma")
    return "critical";
  return "variable";
}

// Chips de resultado para tests simples (string[]) ou compostos (object[])
function ResultChips({ possibleResults, lang }) {
  if (!possibleResults || !possibleResults.length) return null;

  // Fermentation: ["acid", "acid and gas", "negative"]
  if (typeof possibleResults[0] === "string") {
    return (
      <div className="flex flex-wrap gap-2">
        {possibleResults.map((r) => (
          <Badge key={r} variant={resultVariant(r)}>{r}</Badge>
        ))}
      </div>
    );
  }

  // Compound (KIA): [{ subTest, options }]
  if (typeof possibleResults[0] === "object" && possibleResults[0].subTest) {
    return (
      <div className="space-y-2">
        {possibleResults.map((sub) => (
          <div key={sub.subTest} className="flex items-start gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 w-20 pt-0.5 capitalize">
              {sub.subTest}:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {sub.options.map((o) => (
                <Badge key={o} variant={resultVariant(o)}>{o}</Badge>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return null;
}

export default function TestInfoModal({ test, isOpen, onClose }) {
  const { t, lang } = useI18n();

  if (!test || !isOpen) return null;

  const categoryLabel = CATEGORY_LABELS[test.category]?.[lang] ?? test.category;
  const isSugarFerm = test.id.endsWith("Fermentation");

  // Para testes de fermentação de açúcar gerados programaticamente,
  // construímos um quickRef simples se não existir
  const quickRef = test.quickRef
    ?? (isSugarFerm
      ? `${t("ti_inoculate")} ${test.name.replace(" Fermentation", "").replace("Fermentação de ","")} ${t("ti_broth")}. ${t("ti_incubate")} 24-48h. ${t("ti_yellow")} = ${t("ti_acid")}. ${t("ti_bubble")} = ${t("ti_gas")}.`
      : "—");

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={test.name}
      size="lg"
    >
      <div className="space-y-5 pb-2">

        {/* Categoria + Fase */}
        <div className="flex flex-wrap gap-2">
          <Badge variant="info">{categoryLabel}</Badge>
          <Badge variant="default">{t("ref_phase")} {test.phase}</Badge>
          {test.interpretationQuestion && (
            <Badge variant="phase">
              <BookOpen className="w-3 h-3 inline mr-1" />
              {t("p3_guided")}
            </Badge>
          )}
        </div>

        {/* Referência Rápida */}
        <div className="rounded-xl bg-usafa-blue/10 dark:bg-usafa-blue/20 border border-usafa-blue/20 dark:border-usafa-blue/30 p-3">
          <div className="flex items-start gap-2">
            <FlaskConical className="w-4 h-4 text-usafa-blue dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-usafa-blue dark:text-blue-300 uppercase tracking-wide mb-1">
                {t("ref_quickRef")}
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{quickRef}</p>
            </div>
          </div>
        </div>

        {/* Resultados possíveis */}
        {test.possibleResults && (
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">
              {t("ti_possibleResults")}
            </p>
            <ResultChips possibleResults={test.possibleResults} lang={lang} />

            {/* Descrições de resultado (positivo / negativo) */}
            {test.resultDescriptions && (
              <div className="mt-3 space-y-2">
                {Object.entries(test.resultDescriptions).map(([key, desc]) => (
                  <div key={key} className="flex items-start gap-2">
                    <Badge variant={resultVariant(key)} className="flex-shrink-0 mt-0.5">{key}</Badge>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Primeiro Princípio */}
        {test.firstPrinciple && (
          <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-3">
            <div className="flex items-start gap-2">
              <Lightbulb className="w-4 h-4 text-blue-500 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-blue-700 dark:text-blue-300 uppercase tracking-wide mb-1">
                  {t("ref_firstPrinciples")}
                </p>
                <p className="text-sm text-blue-800 dark:text-blue-200 leading-relaxed">
                  {test.firstPrinciple}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Pré-requisitos */}
        {test.prerequisiteTests?.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">
              {t("ref_prerequisites")}
            </p>
            <div className="flex flex-wrap gap-2">
              {test.prerequisiteTests.map((id) => (
                <Badge key={id} variant="default">{id}</Badge>
              ))}
            </div>
          </div>
        )}

        {/* Secções aplicáveis */}
        {test.applicableSections?.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">
              {t("ref_appliesTo")}
            </p>
            <div className="flex flex-wrap gap-2">
              {test.applicableSections.map((s) => (
                <Badge key={s} variant="default">{t("ref_section")} {s}</Badge>
              ))}
            </div>
          </div>
        )}

      </div>
    </Modal>
  );
}
