import { and, desc, eq, like, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  Attachment,
  Case,
  GoodPractice,
  InsertAttachment,
  InsertCase,
  InsertContribution,
  InsertGoodPractice,
  InsertRecurringTheme,
  InsertReport,
  InsertUser,
  RecurringTheme,
  Report,
  attachments,
  cases,
  contributions,
  goodPractices,
  recurringThemes,
  reports,
  users,
} from "../drizzle/schema";
import { ENV, isAdminEmail } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── Users ───────────────────────────────────────────────────────────────────
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  const textFields = ["name", "email", "loginMethod"] as const;
  type TextField = (typeof textFields)[number];
  const assignNullable = (field: TextField) => {
    const value = user[field];
    if (value === undefined) return;
    const normalized = value ?? null;
    values[field] = normalized;
    updateSet[field] = normalized;
  };
  textFields.forEach(assignNullable);
  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId || isAdminEmail(user.email)) {
    // Promove a admin o dono do app (OWNER_OPEN_ID) ou qualquer e-mail
    // presente na lista de administradores (ENV.adminEmails).
    values.role = "admin";
    updateSet.role = "admin";
  }
  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Busca um usuário de login local (e-mail + senha) pelo e-mail.
export async function getUserByEmailWithPassword(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  const normalized = email.trim().toLowerCase();
  const result = await db
    .select()
    .from(users)
    .where(and(eq(users.email, normalized), sql`${users.passwordHash} IS NOT NULL`))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ─── Contributions ────────────────────────────────────────────────────────────
export async function createContribution(data: InsertContribution) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(contributions).values(data);
  return result[0];
}

export async function listContributions(filters?: {
  status?: string;
  theme?: string;
  state?: string;
  natureType?: string;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return { items: [], total: 0 };

  const conditions = [];
  if (filters?.status) conditions.push(eq(contributions.status, filters.status as any));
  if (filters?.state) conditions.push(eq(contributions.state, filters.state));
  if (filters?.natureType) conditions.push(eq(contributions.natureType, filters.natureType as any));
  if (filters?.theme) conditions.push(like(contributions.mainTheme, `%${filters.theme}%`));
  if (filters?.search) {
    conditions.push(
      or(
        like(contributions.description, `%${filters.search}%`),
        like(contributions.contributorOrg, `%${filters.search}%`),
        like(contributions.mainTheme, `%${filters.search}%`)
      )
    );
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const limit = filters?.limit ?? 20;
  const offset = filters?.offset ?? 0;

  const [items, countResult] = await Promise.all([
    db.select().from(contributions).where(where).orderBy(desc(contributions.createdAt)).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(contributions).where(where),
  ]);

  return { items, total: Number(countResult[0]?.count ?? 0) };
}

export async function getContributionById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(contributions).where(eq(contributions.id, id)).limit(1);
  return result[0];
}

export async function updateContributionStatus(
  id: number,
  status: string,
  adminNotes?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(contributions)
    .set({ status: status as any, adminNotes: adminNotes ?? null })
    .where(eq(contributions.id, id));
}

// ─── Attachments ─────────────────────────────────────────────────────────────
export async function createAttachment(data: InsertAttachment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(attachments).values(data);
}

export async function getAttachmentsByContribution(contributionId: number): Promise<Attachment[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(attachments).where(eq(attachments.contributionId, contributionId));
}

// ─── Cases ────────────────────────────────────────────────────────────────────
export async function createCase(data: InsertCase) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(cases).values(data);
}

export async function listCases(filters?: {
  published?: boolean;
  featured?: boolean;
  classification?: string;
  theme?: string;
  state?: string;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return { items: [], total: 0 };

  const conditions = [];
  if (filters?.published !== undefined) conditions.push(eq(cases.published, filters.published));
  if (filters?.featured !== undefined) conditions.push(eq(cases.featured, filters.featured));
  if (filters?.classification) conditions.push(eq(cases.classification, filters.classification as any));
  if (filters?.state) conditions.push(eq(cases.state, filters.state));
  if (filters?.theme) conditions.push(like(cases.theme, `%${filters.theme}%`));
  if (filters?.search) {
    conditions.push(
      or(
        like(cases.title, `%${filters.search}%`),
        like(cases.summary, `%${filters.search}%`),
        like(cases.theme, `%${filters.search}%`)
      )
    );
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const limit = filters?.limit ?? 20;
  const offset = filters?.offset ?? 0;

  const [items, countResult] = await Promise.all([
    db.select().from(cases).where(where).orderBy(desc(cases.publishedAt)).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(cases).where(where),
  ]);

  return { items, total: Number(countResult[0]?.count ?? 0) };
}

export async function getCaseBySlug(slug: string): Promise<Case | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(cases).where(eq(cases.slug, slug)).limit(1);
  return result[0];
}

export async function getCaseById(id: number): Promise<Case | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(cases).where(eq(cases.id, id)).limit(1);
  return result[0];
}

export async function updateCase(id: number, data: Partial<InsertCase>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(cases).set(data).where(eq(cases.id, id));
}

export async function deleteCase(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(cases).where(eq(cases.id, id));
}

// ─── Good Practices ───────────────────────────────────────────────────────────
export async function createGoodPractice(data: InsertGoodPractice) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(goodPractices).values(data);
}

export async function listGoodPractices(filters?: {
  published?: boolean;
  featured?: boolean;
  theme?: string;
  state?: string;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return { items: [], total: 0 };

  const conditions = [];
  if (filters?.published !== undefined) conditions.push(eq(goodPractices.published, filters.published));
  if (filters?.featured !== undefined) conditions.push(eq(goodPractices.featured, filters.featured));
  if (filters?.state) conditions.push(eq(goodPractices.state, filters.state));
  if (filters?.theme) conditions.push(like(goodPractices.theme, `%${filters.theme}%`));
  if (filters?.search) {
    conditions.push(
      or(
        like(goodPractices.title, `%${filters.search}%`),
        like(goodPractices.summary, `%${filters.search}%`),
        like(goodPractices.theme, `%${filters.search}%`)
      )
    );
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const limit = filters?.limit ?? 20;
  const offset = filters?.offset ?? 0;

  const [items, countResult] = await Promise.all([
    db.select().from(goodPractices).where(where).orderBy(desc(goodPractices.publishedAt)).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(goodPractices).where(where),
  ]);

  return { items, total: Number(countResult[0]?.count ?? 0) };
}

export async function getGoodPracticeBySlug(slug: string): Promise<GoodPractice | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(goodPractices).where(eq(goodPractices.slug, slug)).limit(1);
  return result[0];
}

export async function getGoodPracticeById(id: number): Promise<GoodPractice | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(goodPractices).where(eq(goodPractices.id, id)).limit(1);
  return result[0];
}

export async function updateGoodPractice(id: number, data: Partial<InsertGoodPractice>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(goodPractices).set(data).where(eq(goodPractices.id, id));
}

export async function deleteGoodPractice(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(goodPractices).where(eq(goodPractices.id, id));
}

// ─── Recurring Themes ─────────────────────────────────────────────────────────
export async function createRecurringTheme(data: InsertRecurringTheme) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(recurringThemes).values(data);
}

export async function listRecurringThemes(filters?: {
  published?: boolean;
  featured?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return { items: [], total: 0 };

  const conditions = [];
  if (filters?.published !== undefined) conditions.push(eq(recurringThemes.published, filters.published));
  if (filters?.featured !== undefined) conditions.push(eq(recurringThemes.featured, filters.featured));
  if (filters?.search) {
    conditions.push(
      or(
        like(recurringThemes.title, `%${filters.search}%`),
        like(recurringThemes.description, `%${filters.search}%`)
      )
    );
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const limit = filters?.limit ?? 50;
  const offset = filters?.offset ?? 0;

  const [items, countResult] = await Promise.all([
    db.select().from(recurringThemes).where(where).orderBy(desc(recurringThemes.occurrenceCount)).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(recurringThemes).where(where),
  ]);

  return { items, total: Number(countResult[0]?.count ?? 0) };
}

export async function getRecurringThemeBySlug(slug: string): Promise<RecurringTheme | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(recurringThemes).where(eq(recurringThemes.slug, slug)).limit(1);
  return result[0];
}

export async function getRecurringThemeById(id: number): Promise<RecurringTheme | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(recurringThemes).where(eq(recurringThemes.id, id)).limit(1);
  return result[0];
}

export async function updateRecurringTheme(id: number, data: Partial<InsertRecurringTheme>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(recurringThemes).set(data).where(eq(recurringThemes.id, id));
}

export async function deleteRecurringTheme(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(recurringThemes).where(eq(recurringThemes.id, id));
}

// ─── Reports ──────────────────────────────────────────────────────────────────
export async function createReport(data: InsertReport) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(reports).values(data);
}

export async function listReports(filters?: {
  published?: boolean;
  reportType?: string;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return { items: [], total: 0 };

  const conditions = [];
  if (filters?.published !== undefined) conditions.push(eq(reports.published, filters.published));
  if (filters?.reportType) conditions.push(eq(reports.reportType, filters.reportType as any));
  if (filters?.search) {
    conditions.push(
      or(
        like(reports.title, `%${filters.search}%`),
        like(reports.summary, `%${filters.search}%`)
      )
    );
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const limit = filters?.limit ?? 20;
  const offset = filters?.offset ?? 0;

  const [items, countResult] = await Promise.all([
    db.select().from(reports).where(where).orderBy(desc(reports.publishedAt)).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(reports).where(where),
  ]);

  return { items, total: Number(countResult[0]?.count ?? 0) };
}

export async function getReportBySlug(slug: string): Promise<Report | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(reports).where(eq(reports.slug, slug)).limit(1);
  return result[0];
}

export async function getReportById(id: number): Promise<Report | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(reports).where(eq(reports.id, id)).limit(1);
  return result[0];
}

export async function updateReport(id: number, data: Partial<InsertReport>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(reports).set(data).where(eq(reports.id, id));
}

export async function deleteReport(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(reports).where(eq(reports.id, id));
}

// ─── Statistics ───────────────────────────────────────────────────────────────
export async function getStatistics() {
  const db = await getDb();
  if (!db) return null;

  const [
    totalContributions,
    pendingContributions,
    underReviewContributions,
    approvedContributions,
    rejectedContributions,
    publishedContributions,
    publishedCases,
    publishedGoodPractices,
    publishedThemes,
    publishedReports,
    byNature,
    byState,
    byClassification,
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(contributions),
    db.select({ count: sql<number>`count(*)` }).from(contributions).where(eq(contributions.status, "pending")),
    db.select({ count: sql<number>`count(*)` }).from(contributions).where(eq(contributions.status, "under_review")),
    db.select({ count: sql<number>`count(*)` }).from(contributions).where(eq(contributions.status, "approved")),
    db.select({ count: sql<number>`count(*)` }).from(contributions).where(eq(contributions.status, "rejected")),
    db.select({ count: sql<number>`count(*)` }).from(contributions).where(eq(contributions.status, "published")),
    db.select({ count: sql<number>`count(*)` }).from(cases).where(eq(cases.published, true)),
    db.select({ count: sql<number>`count(*)` }).from(goodPractices).where(eq(goodPractices.published, true)),
    db.select({ count: sql<number>`count(*)` }).from(recurringThemes).where(eq(recurringThemes.published, true)),
    db.select({ count: sql<number>`count(*)` }).from(reports).where(eq(reports.published, true)),
    db
      .select({ natureType: contributions.natureType, count: sql<number>`count(*)` })
      .from(contributions)
      .groupBy(contributions.natureType),
    db
      .select({ state: contributions.state, count: sql<number>`count(*)` })
      .from(contributions)
      .where(sql`${contributions.state} IS NOT NULL`)
      .groupBy(contributions.state),
    db
      .select({ classification: cases.classification, count: sql<number>`count(*)` })
      .from(cases)
      .where(eq(cases.published, true))
      .groupBy(cases.classification),
  ]);

  return {
    totalContributions: Number(totalContributions[0]?.count ?? 0),
    pendingContributions: Number(pendingContributions[0]?.count ?? 0),
    underReviewContributions: Number(underReviewContributions[0]?.count ?? 0),
    approvedContributions: Number(approvedContributions[0]?.count ?? 0),
    rejectedContributions: Number(rejectedContributions[0]?.count ?? 0),
    publishedContributions: Number(publishedContributions[0]?.count ?? 0),
    publishedCases: Number(publishedCases[0]?.count ?? 0),
    publishedGoodPractices: Number(publishedGoodPractices[0]?.count ?? 0),
    publishedThemes: Number(publishedThemes[0]?.count ?? 0),
    publishedReports: Number(publishedReports[0]?.count ?? 0),
    byNature: byNature.map((r) => ({ label: r.natureType, value: Number(r.count) })),
    byState: byState.map((r) => ({ label: r.state ?? "N/A", value: Number(r.count) })),
    byClassification: byClassification.map((r) => ({ label: r.classification, value: Number(r.count) })),
  };
}

// ─── Global Search ────────────────────────────────────────────────────────────
export async function globalSearch(query: string) {
  const db = await getDb();
  if (!db) return { cases: [], goodPractices: [], themes: [], reports: [] };

  const q = `%${query}%`;

  const [casesResult, gpResult, themesResult, reportsResult] = await Promise.all([
    db
      .select({ id: cases.id, slug: cases.slug, title: cases.title, summary: cases.summary, type: sql<string>`'case'` })
      .from(cases)
      .where(and(eq(cases.published, true), or(like(cases.title, q), like(cases.summary, q), like(cases.theme, q))))
      .limit(5),
    db
      .select({ id: goodPractices.id, slug: goodPractices.slug, title: goodPractices.title, summary: goodPractices.summary, type: sql<string>`'good_practice'` })
      .from(goodPractices)
      .where(and(eq(goodPractices.published, true), or(like(goodPractices.title, q), like(goodPractices.summary, q), like(goodPractices.theme, q))))
      .limit(5),
    db
      .select({ id: recurringThemes.id, slug: recurringThemes.slug, title: recurringThemes.title, summary: recurringThemes.description, type: sql<string>`'theme'` })
      .from(recurringThemes)
      .where(and(eq(recurringThemes.published, true), or(like(recurringThemes.title, q), like(recurringThemes.description, q))))
      .limit(5),
    db
      .select({ id: reports.id, slug: reports.slug, title: reports.title, summary: reports.summary, type: sql<string>`'report'` })
      .from(reports)
      .where(and(eq(reports.published, true), or(like(reports.title, q), like(reports.summary, q))))
      .limit(5),
  ]);

  return { cases: casesResult, goodPractices: gpResult, themes: themesResult, reports: reportsResult };
}
