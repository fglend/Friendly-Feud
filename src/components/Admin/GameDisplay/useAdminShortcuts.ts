import { useEffect } from "react";

/**
 * Keyboard shortcuts for the admin console. Each key presses the matching on-screen button,
 * so the shortcut behaves exactly like a click (and does nothing if that button is disabled or hidden).
 */
export const ADMIN_SHORTCUTS: { keys: string[]; label: string; buttonId: string }[] = [
  { keys: ["a"], label: "A", buttonId: "hideQuestionsInput" }, // show / hide question
  { keys: ["s"], label: "S", buttonId: "startRoundOneButton" },
  { keys: ["n"], label: "N", buttonId: "nextRoundButton" },
  { keys: ["x"], label: "X", buttonId: "showMistakeButton" }, // wrong
  { keys: ["<", ","], label: "<", buttonId: "team0GivePointsButton" }, // team 1 gets points
  { keys: [">", "."], label: ">", buttonId: "team1GivePointsButton" }, // team 2 gets points
  { keys: ["c"], label: "C", buttonId: "clearBuzzersButton" },
];

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

export function useAdminShortcuts() {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Leave typing in fields and browser shortcuts (Cmd/Ctrl/Alt) alone
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;

      const key = e.key.toLowerCase();
      const shortcut = ADMIN_SHORTCUTS.find((s) => s.keys.includes(key));
      if (!shortcut) return;

      const button = document.getElementById(shortcut.buttonId);
      if (!(button instanceof HTMLButtonElement) || button.disabled) return;

      e.preventDefault();
      button.click();
      // Brief highlight so the host sees which control fired
      button.classList.add("shortcut-flash");
      window.setTimeout(() => button.classList.remove("shortcut-flash"), 350);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
