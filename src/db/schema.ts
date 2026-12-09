import type { OrganizationPublicProfileContent } from "@/features/organizations/organization-public-profile";
import { pgSchema, uuid, text, jsonb, boolean } from "drizzle-orm/pg-core";

// Selected-column query mappings. The complete database contract lives in database/.
const lub = pgSchema("lub");
export const users = lub.table("users", {
  id: uuid("id").primaryKey(),
  statusCode: text("status_code").notNull(),
}).enableRLS();

export const organizations = lub.table("organizations", {
  id: uuid("id").primaryKey(),
  slug: text("slug").notNull(),
  nameAr: text("name_ar").notNull(),
  typeCode: text("type_code").notNull(),
  statusCode: text("status_code").notNull(),
  summary: text("summary").notNull(),
  mission: text("mission").notNull(),
  publicProfileContent: jsonb("public_profile_content").$type<OrganizationPublicProfileContent>(),
  logoUrl: text("logo_url").notNull(),
  linksCustomized: boolean("links_customized").notNull(),
  showLeadershipPublicly: boolean("show_leadership_publicly").notNull(),
}).enableRLS();
