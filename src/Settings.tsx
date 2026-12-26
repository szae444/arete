import { useEffect, useRef, useState } from "react";
import { Download, Upload, Smartphone, Trash2 } from "lucide-react";
import { fresh, schema, STORAGE_KEY } from "./data";
import type { Store } from "./data";
export default function Settings({
  data,
  update,
  install,
  onDemo,
  storageError,
}: {
  data: Store;
  update: (data: Store) => void;
  install: () => void;
  onDemo: () => void;
  storageError: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    formRef.current?.reset();
  }, [data.name, data.goals]);
  const [message, setMessage] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [pending, setPending] = useState<Store | null>(null);
  const unreadable = storageError.includes("could not be read");
  function exportData() {
    let raw: string | null;
    try {
      raw = unreadable
        ? localStorage.getItem(STORAGE_KEY)
        : JSON.stringify(data, null, 2);
    } catch {
      setMessage(
        "Browser storage is unavailable. Allow site storage, then try exporting again.",
      );
      return;
    }
    const blob = new Blob([raw ?? ""], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `arete-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setMessage("Backup exported. Keep it somewhere safe.");
  }
  return (
    <div className="settings-layout">
      <section className="panel settings-panel">
        <h2>Your preferences</h2>
        <p className="muted">A few details to make this space yours.</p>
        <form
          ref={formRef}
          onSubmit={(e) => {
            e.preventDefault();
            if (unreadable) {
              setMessage(
                "Export the unreadable data, then restore a valid backup or reset before saving preferences.",
              );
              return;
            }
            const f = new FormData(e.currentTarget);
            const next = {
              ...data,
              name: String(f.get("name")).trim(),
              goals: {
                calories: Number(f.get("calories")),
                protein: Number(f.get("protein")),
                carbs: Number(f.get("carbs")),
                fat: Number(f.get("fat")),
                water: Number(f.get("water")),
                sessions: Number(f.get("sessions")),
              },
            };
            const result = schema.safeParse(next);
            if (result.success) {
              update(result.data);
              setMessage("Preferences saved.");
            } else setMessage("Check your targets and try again.");
          }}
        >
          <label>
            Your first name
            <input
              name="name"
              maxLength={40}
              defaultValue={data.name}
              placeholder="What should we call you?"
              autoComplete="given-name"
            />
          </label>
          <h3>Daily targets</h3>
          <p className="helper">
            Starting defaults are placeholders. Choose targets appropriate for
            you with a qualified professional.
          </p>
          <div className="form-grid">
            {[
              ["calories", "Calories (kcal)", 500, 10000],
              ["protein", "Protein (g)", 0, 1000],
              ["carbs", "Carbs (g)", 0, 1000],
              ["fat", "Fat (g)", 0, 1000],
              ["water", "Water (ml)", 250, 10000],
              ["sessions", "Workouts per week", 1, 7],
            ].map(([key, label, min, max]) => (
              <label key={key}>
                {label}
                <input
                  type="number"
                  name={String(key)}
                  min={min}
                  max={max}
                  required
                  defaultValue={data.goals[key as keyof Store["goals"]]}
                />
              </label>
            ))}
          </div>
          <button className="primary" type="submit" disabled={unreadable}>
            Save preferences
          </button>
        </form>
      </section>
      <div className="settings-stack">
        <section className="panel settings-panel">
          <h2>Made to go with you</h2>
          <p>
            Add Arete to your Home Screen for a focused, app-like experience.
          </p>
          <button className="secondary" onClick={install}>
            <Smartphone size={18} />
            Install Arete
          </button>
        </section>
        <section className="panel settings-panel">
          <h2>Your data, your device</h2>
          <p>
            Your entries stay in this browser. There is no account, server
            backup, or cross-device sync. Clearing browser data removes them.
          </p>
          <div className="button-row">
            <button className="secondary" onClick={exportData}>
              <Download size={17} />
              Export backup
            </button>
            <label className="secondary file-button">
              <Upload size={17} />
              Restore backup
              <input
                type="file"
                accept="application/json,.json"
                aria-label="Restore backup"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    if (file.size > 10000000) throw new Error();
                    const imported = schema.parse(
                      JSON.parse(await file.text()),
                    );
                    setPending(imported);
                    setMessage(
                      "Backup validated. Confirm below to replace the current data.",
                    );
                  } catch {
                    setMessage(
                      "This backup could not be read. Choose a valid Arete JSON backup under 10 MB.",
                    );
                  }
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          {pending && (
            <div className="confirm-box">
              <p>
                Replace your current data with {pending.sessions.length}{" "}
                workouts and {pending.meals.length} meals? Export first if you
                want to keep your current entries.
              </p>
              <button
                className="primary"
                onClick={() => {
                  update(pending);
                  setPending(null);
                  setMessage("Backup restored.");
                }}
              >
                Replace with backup
              </button>
              <button className="secondary" onClick={() => setPending(null)}>
                Cancel
              </button>
            </div>
          )}
        </section>
        <section className="panel settings-panel">
          <h2>Explore Arete</h2>
          <p>
            Try sample workouts and meals in a separate demo. Your own data
            stays saved.
          </p>
          <button className="secondary" onClick={onDemo}>
            Open demo
          </button>
          <div className="settings-divider" />
          <button
            className="text-button danger"
            onClick={() => setConfirm(true)}
          >
            <Trash2 size={17} />
            Reset all data
          </button>
          {confirm && (
            <div className="confirm-box">
              <p>
                This permanently removes your entries from this browser. Export
                a backup first.
              </p>
              <button
                className="danger-button"
                onClick={() => {
                  update(fresh());
                  setConfirm(false);
                  setMessage("All data reset.");
                }}
              >
                Delete all entries
              </button>
              <button className="secondary" onClick={() => setConfirm(false)}>
                Cancel
              </button>
            </div>
          )}
        </section>
      </div>
      <p role="status" className="settings-message">
        {message}
      </p>
    </div>
  );
}
