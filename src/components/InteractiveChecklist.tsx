"use client";

import { useEffect, useState } from "react";

interface InteractiveChecklistProps {
  items: string[];
  storageKey: string;
}

export default function InteractiveChecklist({
  items,
  storageKey,
}: InteractiveChecklistProps) {
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) setChecked(JSON.parse(raw));
    } catch {
      // Ignore storage errors
    }
  }, [storageKey]);

  function toggle(idx: number) {
    setChecked((prev) => {
      const next = { ...prev, [idx]: !prev[idx] };
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  function resetAll() {
    setChecked({});
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage errors
    }
  }

  const doneCount = items.filter((_, i) => checked[i]).length;

  return (
    <div className="interactive-checklist">
      <div className="checklist-meta">
        <span>
          {doneCount} / {items.length} done
        </span>
        {doneCount > 0 && (
          <button type="button" className="checklist-reset" onClick={resetAll}>
            Reset
          </button>
        )}
      </div>
      <ul className="checklist">
        {items.map((item, i) => {
          const isDone = !!checked[i];
          return (
            <li key={i} className={isDone ? "check-done" : undefined}>
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={isDone}
                  onChange={() => toggle(i)}
                />
                <span>{item}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
