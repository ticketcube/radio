import { useEffect, useState } from "react";
import { WEEKLY_FEATURES } from "@/lib/weeklyFeatures";

export function WeeklyFeatureStrip() {
  const [today, setToday] = useState<string | null>(null);

  useEffect(() => {
    setToday(
      new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        timeZone: "America/Los_Angeles"
      }).format(new Date())
    );
  }, []);

  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-heading text-2xl text-foreground">Weekly Features</h2>
        <p className="text-muted text-sm mt-1">
          Premieres at 10am Pacific, repeats at 3pm. Same lineup across every desk.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
        {WEEKLY_FEATURES.map((feature) => {
          const isToday = feature.day === today;
          return (
            <div
              key={feature.slug}
              className={`rounded-lg border p-4 flex flex-col gap-1.5 ${
                isToday ? "border-primary bg-primary/5" : "border-accent bg-accent/40"
              }`}
            >
              <span
                className={`font-mono text-[11px] uppercase tracking-wide ${
                  isToday ? "text-primary" : "text-muted"
                }`}
              >
                {feature.day}
                {isToday ? " · Today" : ""}
              </span>
              <h3 className="font-heading text-sm text-foreground leading-snug">{feature.title}</h3>
              <p className="text-xs text-muted leading-relaxed">{feature.description}</p>
              {feature.proposed && (
                <span className="text-[10px] font-mono uppercase tracking-wide text-muted/80 mt-1">
                  Proposed
                </span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}