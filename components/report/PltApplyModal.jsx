import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { X, Sparkles, AlertTriangle } from "lucide-react";


// Asks whether the PLT Generated comments go to every subject in the department
// or only to subjects the staff member ticks, then confirms before replacing anything.
export default function PltApplyModal({ department, subjects, onClose, onConfirm }) {
  const [scope, setScope] = useState(null); // "all" | "some"
  const [selected, setSelected] = useState([]);
  const [busy, setBusy] = useState(false);

  const toggle = (id) => setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  const targets = scope === "all" ? subjects.map(s => s.id) : selected;
  const n = targets.length;

  const handleConfirm = async () => {
    if (n === 0) return;
    setBusy(true);
    const ok = await onConfirm(targets);
    setBusy(false);
    if (ok !== false) onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[100] flex justify-end">
      <div className="bg-card w-full max-w-md h-full shadow-2xl flex flex-col animate-in">
        <div className="p-6 border-b flex justify-between items-center bg-muted">
          <h2 className="text-xl font-extrabold text-primary flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-700" /> PLT Generated Comments
          </h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground" disabled={busy}>
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 flex-1 overflow-y-auto space-y-6">
          <p className="text-sm font-bold">
            Do you want to share all PLT comments with the subjects in this department, or choose certain subjects within {department.name}?
          </p>

          <div className="space-y-2">
            <button
              onClick={() => setScope("all")}
              className={`w-full text-left p-3 border rounded-lg transition-colors ${scope === "all" ? "bg-accent/10 border-accent" : "hover:bg-muted"}`}
            >
              <span className="font-bold text-sm">All subjects in {department.name}</span>
              <span className="block text-xs text-muted-foreground">{subjects.length} subject{subjects.length === 1 ? "" : "s"}</span>
            </button>
            <button
              onClick={() => setScope("some")}
              className={`w-full text-left p-3 border rounded-lg transition-colors ${scope === "some" ? "bg-accent/10 border-accent" : "hover:bg-muted"}`}
            >
              <span className="font-bold text-sm">Choose certain subjects</span>
              <span className="block text-xs text-muted-foreground">Tick the subjects that should use the PLT comments</span>
            </button>
          </div>

          {scope === "some" && (
            <div>
              <div className="flex justify-between items-end mb-2">
                <label className="text-xs font-bold text-muted-foreground uppercase">Select Subjects</label>
                <button
                  onClick={() => setSelected(selected.length === subjects.length ? [] : subjects.map(s => s.id))}
                  className="text-xs font-bold text-accent hover:underline"
                >
                  {selected.length === subjects.length ? "Deselect All" : "Select All"}
                </button>
              </div>
              <div className="space-y-2">
                {subjects.map(s => (
                  <label
                    key={s.id}
                    className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                      selected.includes(s.id) ? "bg-accent/10 border-accent" : "bg-card hover:bg-muted"
                    }`}
                  >
                    <Checkbox checked={selected.includes(s.id)} onCheckedChange={() => toggle(s.id)} />
                    <span className={`font-medium text-sm ${selected.includes(s.id) ? "text-primary" : "text-muted-foreground"}`}>
                      {s.name}
                      {s.atl_source === "plt" && <span className="ml-2 text-xs text-purple-700">(already uses PLT)</span>}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {scope && (
            <div className="flex gap-2 text-xs bg-destructive/5 border border-destructive/20 rounded-lg p-3">
              <AlertTriangle className="w-4 h-4 text-destructive shrink-0" />
              <span>
                The Attitude to Learning and Homework comments in the selected subject{n === 1 ? "" : "s"} will be replaced
                with the PLT comments in every progress report. This cannot be undone.
              </span>
            </div>
          )}
        </div>

        <div className="p-6 border-t flex gap-2 justify-end">
          <Button variant="outline" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button onClick={handleConfirm} disabled={!scope || n === 0 || busy}>
            {busy ? "Adding..." : n > 0 ? `Replace comments in ${n} subject${n === 1 ? "" : "s"}` : "Choose subjects"}
          </Button>
        </div>
      </div>
    </div>
  );
}
