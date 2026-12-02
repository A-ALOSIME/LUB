import { Download, ExternalLink } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { localizedMetadata } from "@/lib/localized-metadata";
import { getPreferences } from "@/lib/preferences";
import { references } from "./sources";

export function generateMetadata() {
  return localizedMetadata("مراجع المشروع", "Project references", {}, {
    index: false,
    canonical: "/references",
    description: {
      ar: "المراجع العلمية والمصادر المستخدمة في مشروع لُبّ.",
      en: "Bibliography and sources used in the LUB graduation project.",
    },
  });
}

export default async function ReferencesPage() {
  const { locale } = await getPreferences();
  const en = locale === "en";

  return <main id="main" className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-16">
    <header className="mb-8 space-y-4">
      <p className="text-sm font-medium text-muted-foreground">{en ? "LUB · Graduation project" : "لُبّ · مشروع التخرج"}</p>
      <h1 className="text-3xl font-semibold sm:text-4xl">{en ? "References" : "المراجع"}</h1>
      <p className="leading-relaxed text-muted-foreground">{en
        ? "The references used in our project report. Browse the sources below or download the original bibliography."
        : "المراجع المستخدمة في تقرير مشروعنا. يمكنك تصفّح المصادر أدناه أو تحميل صفحات المراجع الأصلية."}</p>
      <a href="/references/LUB-References.pdf" download className={buttonVariants({ variant: "outline", className: "gap-2" })}>
        <Download aria-hidden="true" />{en ? "Download references (PDF)" : "تحميل المراجع (PDF)"}
      </a>
    </header>
    <ol dir="ltr" lang="en" aria-label={en ? "Project references" : "مراجع المشروع"} className="divide-y divide-border text-left">
      {references.map((reference, index) => <li key={`${reference.number}-${index}`} className="flex gap-3 py-5 sm:gap-5">
        <span className="w-9 shrink-0 pt-0.5 text-sm tabular-nums text-muted-foreground">[{reference.number}]</span>
        <div className="min-w-0 space-y-2">
          <p className="text-sm leading-7 [overflow-wrap:anywhere] sm:text-base">{reference.citation}</p>
          {reference.url && <a href={reference.url} target="_blank" rel="noopener noreferrer" className="inline-flex max-w-full items-start gap-2 rounded-sm text-sm text-primary underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span className="min-w-0 [overflow-wrap:anywhere]">{reference.url}</span><ExternalLink className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          </a>}
        </div>
      </li>)}
    </ol>
  </main>;
}
