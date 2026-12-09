"use client";

import {ContentText} from "@/components/content-text";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/preferences";

type PageCopy = { title: string };

const ar: Record<string, PageCopy> = {
  organization: { title: "الجهة" },
  members: { title: "الأعضاء" },
  permissions: { title: "الأعضاء" },
  applications: { title: "الأعضاء" },
  renewals: { title: "التسجيل والتجديد" },
  events: { title: "الفعاليات والإعلانات" },
  tasks: { title: "المهام والساعات" },
  hours: { title: "المهام والساعات" },
};

const en: Record<string, PageCopy> = {
  organization: { title: "Organization" },
  members: { title: "Members" },
  permissions: { title: "Members" },
  applications: { title: "Members" },
  renewals: { title: "Registration and renewal" },
  events: { title: "Events and announcements" },
  tasks: { title: "Tasks and hours" },
  hours: { title: "Tasks and hours" },
};

export function organizationManagementPage(pathname: string, locale: Locale): PageCopy {
  const section = pathname.split("/").filter(Boolean).slice(3)[0] ?? "organization";
  const key = section === "applications" ? "members" : section;
  return (locale === "en" ? en : ar)[key] ?? (locale === "en" ? en : ar).organization;
}

export function OrganizationManagementFrame({ locale, children }: { locale: Locale; children: ReactNode }) {
  const pathname = usePathname() ?? "";
  const segments = pathname.split("/").filter(Boolean);
  const page = organizationManagementPage(pathname, locale);
  const organizationOverview = segments.length === 3;
  const taskDetail = segments[3] === "tasks" && segments.length === 5;
  return <main className={`organization-management-page organization-management-page--wide workspace-content min-w-0${organizationOverview ? " organization-management-page--overview" : ""}`}>
      {!organizationOverview && !taskDetail && <header className="workspace-page-header">
        <h1><ContentText value={page.title}/></h1>
      </header>}
      {children}
    </main>;
}
