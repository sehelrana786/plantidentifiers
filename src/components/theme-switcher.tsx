import { useEffect, useState } from "react";
import { Moon, Coffee, Waves } from "lucide-react";
import { cn } from "@/lib/utils";

const THEMES = [
  { id: "dark", label: "Sleek Dark", icon: Moon },
  { id: "cream", label: "Elegant Creamy", icon: Coffee },
  { id: "cyan", label: "Cyan & Blue", icon: Waves },
] as const;
type ThemeId = (typeof THEMES)[number]["id"];

export const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem('sehltech-theme');if(t==='dark'||t==='cream'||t==='cyan')document.documentElement.dataset.theme=t;}catch(e){}`;

export function ThemeSwitcher() {
  const [theme, setTheme] = useState<ThemeId>("dark");
  useEffect(() => {
    const t = document.documentElement.dataset['theme'] as ThemeId | undefined;
    if (t) setTheme(t);
  }, []);
  const choose = (id: ThemeId) => {
    setTheme(id);
    document.documentElement.dataset['theme'] = id;
    try {
      localStorage.setItem("sehltech-theme", id);
    } catch {
      /* ignore */
    }
  };
  return (
    <div className="flex items-center gap-1 rounded-full border bg-card/60 p-1" role="radiogroup" aria-label="Theme">
      {THEMES.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={theme === id}
          aria-label={label}
          title={label}
          onClick={() => choose(id)}
          className={cn(
            "grid h-8 w-8 place-items-center rounded-full transition-colors",
            theme === id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Icon className="h-4 w-4" />
        </button>
      ))}
    </div>
  );
}
