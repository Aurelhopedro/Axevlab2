import { NavLink } from "react-router";
import {
  LayoutDashboard,
  FlaskConical,
  ClipboardList,
  BookOpen,
  Image,
  Download,
} from "lucide-react";
import { useI18n } from "../../hooks/useI18n";

export default function TabBar() {
  const { t } = useI18n();

  const tabs = [
    { to: "/dashboard",  icon: LayoutDashboard, labelKey: "tab_dashboard"  },
    { to: "/workflow",   icon: FlaskConical,     labelKey: "tab_workflow"   },
    { to: "/datasheet",  icon: ClipboardList,    labelKey: "tab_datasheet"  },
    { to: "/reference",  icon: BookOpen,         labelKey: "tab_reference"  },
    { to: "/gallery",    icon: Image,            labelKey: "tab_gallery"    },
    { to: "/export",     icon: Download,         labelKey: "tab_export"     },
  ];

  return (
    <nav className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 safe-pb">
      <div className="flex">
        {tabs.map(({ to, icon: Icon, labelKey }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center flex-1 py-2 px-1 text-xs transition-colors ${
                isActive
                  ? "text-usafa-blue dark:text-blue-400 bg-blue-50 dark:bg-blue-950"
                  : "text-slate-500 dark:text-slate-400 hover:text-usafa-blue dark:hover:text-blue-400"
              }`
            }
          >
            <Icon className="w-5 h-5 mb-0.5" />
            <span className="truncate text-[10px]">{t(labelKey)}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
