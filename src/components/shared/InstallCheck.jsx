import { useEffect, useState } from "react";
import { Smartphone, X, Download } from "lucide-react";
import { useSessionStore } from "../../stores/useSessionStore";
import { useI18n } from "../../hooks/useI18n";

const DISMISS_KEY = "microid-install-check-dismissed";

function readSafeTop() {
  const probe = document.createElement("div");
  probe.style.cssText =
    "position:fixed;top:0;left:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px)";
  document.body.appendChild(probe);
  const value = parseFloat(getComputedStyle(probe).paddingTop) || 0;
  probe.remove();
  return value;
}

export function hasStaleInstall() {
  const isIOS =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const standalone =
    navigator.standalone === true || window.matchMedia("(display-mode: standalone)").matches;
  if (!isIOS || !standalone) return false;
  const safeTop = readSafeTop();
  if (safeTop <= 0) return false;
  const portrait = window.innerHeight > window.innerWidth;
  if (!portrait) return false;
  const screenLong = Math.max(window.screen.width, window.screen.height);
  const shortfall  = screenLong - window.innerHeight;
  return shortfall > 0 && Math.abs(shortfall - safeTop) <= 4;
}

export default function InstallCheck() {
  const { t } = useI18n();
  const [show, setShow]   = useState(false);
  const saveBackupFile    = useSessionStore((s) => s.saveBackupFile);
  const hasWork           = useSessionStore((s) => !!(s.cadetName || s.incident?.scenario));

  useEffect(() => {
    let dismissed = false;
    try { dismissed = localStorage.getItem(DISMISS_KEY) === "1"; } catch { /* ignore */ }
    if (dismissed) return;
    let done = false;
    const check = () => {
      if (!done && hasStaleInstall()) { done = true; setShow(true); }
    };
    check();
    const timers = [400, 1200, 3000].map((ms) => setTimeout(check, ms));
    window.addEventListener("resize", check);
    return () => { timers.forEach(clearTimeout); window.removeEventListener("resize", check); };
  }, []);

  if (!show) return null;

  const dismiss = () => {
    try { localStorage.setItem(DISMISS_KEY, "1"); } catch { /* ignore */ }
    setShow(false);
  };

  return (
    <div
      role="status"
      className="flex items-start gap-2 px-4 py-2.5 bg-amber-100 dark:bg-amber-950 border-b border-amber-300 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-100"
    >
      <Smartphone className="w-4 h-4 mt-0.5 flex-shrink-0" />
      <div className="flex-1 space-y-1.5">
        <p className="font-semibold">{t("install_title")}</p>
        <p>
          {t("install_body1")}
          {hasWork && <> {t("install_downloadFirst")} </>}
          {hasWork ? t("install_deleteAfter") : t("install_delete")} <strong>microid.netlify.app</strong> {t("install_body2")}
          {hasWork && <> {t("install_restore")}</>}
        </p>
        {hasWork && (
          <button
            type="button"
            onClick={() => saveBackupFile()}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-usafa-blue text-white font-semibold hover:bg-usafa-blue-light"
          >
            <Download className="w-3.5 h-3.5" />
            {t("dash_downloadBackup")}
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={dismiss}
        className="p-0.5 rounded hover:bg-amber-200 dark:hover:bg-amber-900"
        aria-label={t("close")}
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
