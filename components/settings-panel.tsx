"use client";

import { Download, Moon, Paintbrush, RotateCcw, Sun } from "lucide-react";
import { useApp } from "@/components/providers/app-providers";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/form";
import { downloadText } from "@/lib/utils";

export function SettingsPanel() {
  const { theme, setTheme, notify } = useApp();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-primary">Settings</p>
        <h1 className="mt-2 text-4xl font-semibold">Workspace preferences</h1>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="glass-panel rounded-2xl p-6">
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <Paintbrush className="h-5 w-5 text-primary" />
            Appearance
          </h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Button variant={theme === "light" ? "default" : "outline"} onClick={() => setTheme("light")}>
              <Sun className="h-4 w-4" /> Light
            </Button>
            <Button variant={theme === "dark" ? "default" : "outline"} onClick={() => setTheme("dark")}>
              <Moon className="h-4 w-4" /> Dark
            </Button>
          </div>
          <div className="mt-5 grid gap-3">
            <Label>Accent preview</Label>
            <Input type="color" defaultValue="#0ea5e9" />
            <Label>Density</Label>
            <Select defaultValue="comfortable">
              <option value="compact">Compact</option>
              <option value="comfortable">Comfortable</option>
              <option value="spacious">Spacious</option>
            </Select>
          </div>
        </section>
        <section className="glass-panel rounded-2xl p-6">
          <h2 className="text-xl font-semibold">Local data</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Export localStorage data or reset this browser workspace.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button
              onClick={() => {
                const data = { ...localStorage };
                downloadText("ultimate-office-toolbox-storage.json", JSON.stringify(data, null, 2), "application/json");
                notify("Storage exported");
              }}
            >
              <Download className="h-4 w-4" /> Export data
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                Object.keys(localStorage)
                  .filter((key) => key.startsWith("uot-"))
                  .forEach((key) => localStorage.removeItem(key));
                notify("Workspace reset", "Reload the app to see a clean state.");
              }}
            >
              <RotateCcw className="h-4 w-4" /> Reset app data
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
