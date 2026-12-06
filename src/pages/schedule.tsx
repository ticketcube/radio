import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { DeskSchedule } from "@/components/DeskSchedule";
import { WeeklyFeatureStrip } from "@/components/WeeklyFeatureStrip";

export default function SchedulePage() {
  return (
    <Layout>
      <SEO
        title="Schedule | OTW Radio"
        description="OTW Radio's global desk schedule and weekly features, one stream running follow-the-sun across Europe and Africa, the Americas, and Asia-Pacific."
      />
      <div className="container py-10 space-y-12">
        <div>
          <h1 className="font-heading text-3xl md:text-4xl text-foreground">Schedule</h1>
          <p className="text-muted mt-2 max-w-2xl">
            OTW Radio runs one stream, 24/7. Programming is timed so a live desk always lands in its
            region&apos;s evening prime time.
          </p>
        </div>
        <DeskSchedule />
        <WeeklyFeatureStrip />
      </div>
    </Layout>
  );
}