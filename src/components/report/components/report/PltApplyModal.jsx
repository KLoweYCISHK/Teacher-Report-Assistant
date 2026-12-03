import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { X, Sparkles, AlertTriangle } from "lucide-react";

// One tick box per subject in the department. Ticked = uses the PLT Attitude to Learning
// and Homework comments. Unticked = keeps its own comments and is never overwritten by PLT.
export default function PltApplyModal({ department, subjects, onClose, onConfirm }) {
  const current = subjects.filter(s => s.atl_source === "plt").map(s => s.id);
  const [selected, setSelected] = useState(current);
  const [busy, setBusy] = useState(false);

  const toggle = (id) => setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  const turningOn = selected.filter(id => !current.includes(id));
  const turningOff = current.filter(id => !selected.includes(id));
  const nameOf = (id) => subjects.find(s => s.id === id)?.name || "";

  const handleConfirm = async () => {
    setBusy(true);
    const ok = await onConfirm(selected, turningOff);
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
          <p className="text-sm">
            Tick the {department.name} subjects that use the PLT Attitude to Learning and Homework comments.
            Untick a subject to keep its own comments.
          </p>

          <div>
            <div className="flex justify-between items-end mb-2">
              <label className="text-xs font-bold text-muted-foreground uppercase">Subjects</label>
              <button
                onClick={() => setSelected(selected.length === subjects.length ? [] : subjects.map(s => s.id))}
                className="text-xs font-bold text-accent hover:underline"
              >
                {selected.length === subjects.length ? "Untick All" : "Tick All"}
              </button>
            </div>
            <div className="space-y-2">
              {subjects.map(s => {
                const on = selected.includes(s.id);
                return (
                  <label
                    key={s.id}
                    className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                      on ? "bg-accent/10 border-accent" : "bg-card hover:bg-muted"
                    }`}
                  >
                    <Checkbox checked={on} onCheckedChange={() => toggle(s.id)} />
                    <span className={`font-medium text-sm flex-1 ${on ? "text-primary" : "text-muted-foreground"}`}>
                      {s.name}
                    </span>
                    <span className={`text-xs ${on ? "text-purple-700" : "text-muted-foreground"}`}>
                      {on ? "PLT comments" : "Own comments"}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {turningOn.length > 0 && (
            <div className="flex gap-2 text-xs bg-destructive/5 border border-destructive/20 rounded-lg p-3">
              <AlertTriangle className="w-4 h-4 text-destructive shrink-0" />
              <span>
                <b>{turningOn.map(nameOf).join(", ")}</b>: Attitude to Learning and Homework comments will be replaced
                with the PLT comments in every progress report. This cannot be undone.
              </span>
            </div>
          )}
          {turningOff.length > 0 && (
            <div className="flex gap-2 text-xs bg-muted border rounded-lg p-3">
              <AlertTriangle className="w-4 h-4 text-muted-foreground shrink-0" />
              <span>
                <b>{turningOff.map(nameOf).join(", ")}</b>: the PLT comments will be removed. Import this subject's own
                Attitude to Learning and Homework comments afterwards (Import Excel).
              </span>
            </div>
          )}
          {selected.length > 0 && (
            <p className="text-xs text-muted-foreground">
              Ticked subjects also get the latest PLT comments from the admin page.
            </p>
          )}
        </div>

        <div className="p-6 border-t flex gap-2 justify-end">
          <Button variant="outline" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button onClick={handleConfirm} disabled={busy || (selected.length === 0 && turningOff.length === 0)}>
            {busy ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>
    </div>
  );
}
