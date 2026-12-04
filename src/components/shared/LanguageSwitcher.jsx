import { useState } from "react";
import { Languages } from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";
import { LANGUAGES } from "../../i18n/index.js";

/**
 * Seletor de idioma compacto para o Header.
 * Mostra a bandeira + código do idioma atual; ao clicar abre um menu dropdown.
 */
export default function LanguageSwitcher() {
  const language = useAppStore((s) => s.language) ?? "pt";
  const setLanguage = useAppStore((s) => s.setLanguage);
  const [open, setOpen] = useState(false);

  const current = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 p-1.5 rounded-full hover:bg-blue-700 transition-colors"
        aria-label={`Idioma atual: ${current.label}. Clique para mudar.`}
        title={current.label}
      >
        <span className="text-base leading-none">{current.flag}</span>
        <span className="text-xs font-semibold text-blue-100 uppercase hidden sm:block">
          {current.code}
        </span>
      </button>

      {open && (
        <>
          {/* Overlay para fechar */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          {/* Dropdown */}
          <div className="absolute right-0 top-full mt-1 z-50 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden min-w-[130px]">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => { setLanguage(lang.code); setOpen(false); }}
                className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-left transition-colors
                  ${lang.code === language
                    ? "bg-usafa-blue text-white font-semibold"
                    : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                  }`}
              >
                <span className="text-base">{lang.flag}</span>
                <span>{lang.label}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
