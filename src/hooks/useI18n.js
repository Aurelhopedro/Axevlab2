import { useCallback } from "react";
import { useAppStore } from "../stores/useAppStore";
import { t as translate } from "../i18n/index.js";

/**
 * Hook de internacionalização.
 * Uso: const { t, lang } = useI18n();
 *       t("key")            → string traduzida
 *       t("key", { n: 5 }) → com substituição de variáveis
 */
export function useI18n() {
  const lang = useAppStore((s) => s.language) ?? "pt";

  const t = useCallback(
    (key, vars = {}) => translate(key, lang, vars),
    [lang]
  );

  return { t, lang };
}
