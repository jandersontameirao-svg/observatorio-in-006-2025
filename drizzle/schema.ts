import {
  boolean,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

// ─── Core user table ────────────────────────────────────────────────────────
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  // Hash bcrypt da senha, apenas para contas de login local (e-mail + senha).
  // Null para contas que entram via OAuth Manus.
  passwordHash: varchar("passwordHash", { length: 255 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Contributions (formulário de envio) ────────────────────────────────────
export const contributions = mysqlTable("contributions", {
  id: int("id").autoincrement().primaryKey(),

  // Modo de contribuição
  contributionMode: mysqlEnum("contributionMode", ["anonymous", "identified"]).default("anonymous").notNull(),

  // Bloco 1 — Identificação (apenas para contribuições identificadas)
  contributorName: varchar("contributorName", { length: 255 }),
  contributorEmail: varchar("contributorEmail", { length: 320 }),
  contributorOrg: varchar("contributorOrg", { length: 255 }),
  contributorRole: varchar("contributorRole", { length: 255 }),
  contributorPhone: varchar("contributorPhone", { length: 50 }),

  // Bloco 2 — Natureza
  natureType: mysqlEnum("natureType", [
    "divergencia_interpretativa",
    "exigencia_incompativel",
    "duvida_recorrente",
    "boa_pratica",
    "fluxo_eficiente",
    "sugestao_uniformizacao",
    "outro",
  ]).notNull(),

  // Bloco 3 — Contexto
  state: varchar("state", { length: 2 }),
  region: varchar("region", { length: 100 }),
  processType: varchar("processType", { length: 255 }),
  processStage: varchar("processStage", { length: 255 }),
  mainTheme: varchar("mainTheme", { length: 255 }),
  approximateDate: varchar("approximateDate", { length: 50 }),
  unitInvolved: text("unitInvolved"),

  // Bloco 4 — Descrição
  description: text("description").notNull(),
  interpretationAdopted: text("interpretationAdopted"),
  normativePoint: text("normativePoint"),
  practicalImpacts: text("practicalImpacts"),
  solutionFound: text("solutionFound"),

  // Bloco 6 — Autorizações
  authorizesEditorial: boolean("authorizesEditorial").default(false).notNull(),
  authorizesAnonymized: boolean("authorizesAnonymized").default(false).notNull(),
  declaresNoSensitiveData: boolean("declaresNoSensitiveData").default(false).notNull(),
  awarePendingReview: boolean("awarePendingReview").default(false).notNull(),

  // Status de curadoria
  status: mysqlEnum("status", [
    "pending",
    "under_review",
    "approved",
    "rejected",
    "published",
  ])
    .default("pending")
    .notNull(),
  adminNotes: text("adminNotes"),

  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Contribution = typeof contributions.$inferSelect;
export type InsertContribution = typeof contributions.$inferInsert;

// ─── Attachments (arquivos enviados junto às contribuições) ──────────────────
export const attachments = mysqlTable("attachments", {
  id: int("id").autoincrement().primaryKey(),
  contributionId: int("contributionId").notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileKey: varchar("fileKey", { length: 512 }).notNull(),
  fileUrl: text("fileUrl").notNull(),
  mimeType: varchar("mimeType", { length: 100 }),
  fileSize: int("fileSize"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Attachment = typeof attachments.$inferSelect;
export type InsertAttachment = typeof attachments.$inferInsert;

// ─── Published Cases (casos publicados após curadoria) ───────────────────────
export const cases = mysqlTable("cases", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),

  title: varchar("title", { length: 500 }).notNull(),
  summary: text("summary").notNull(),
  theme: varchar("theme", { length: 255 }).notNull(),
  context: text("context").notNull(),
  interpretativePoint: text("interpretativePoint").notNull(),
  normativeRelation: text("normativeRelation").notNull(),
  practicalImpacts: text("practicalImpacts").notNull(),
  lessonLearned: text("lessonLearned").notNull(),

  classification: mysqlEnum("classification", [
    "desafio_interpretativo",
    "boa_pratica",
    "demanda_uniformizacao",
  ]).notNull(),

  state: varchar("state", { length: 2 }),
  region: varchar("region", { length: 100 }),
  processType: varchar("processType", { length: 255 }),

  published: boolean("published").default(false).notNull(),
  featured: boolean("featured").default(false).notNull(),

  sourceContributionId: int("sourceContributionId"),

  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  publishedAt: timestamp("publishedAt"),
});

export type Case = typeof cases.$inferSelect;
export type InsertCase = typeof cases.$inferInsert;

// ─── Good Practices ──────────────────────────────────────────────────────────
export const goodPractices = mysqlTable("good_practices", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),

  title: varchar("title", { length: 500 }).notNull(),
  summary: text("summary").notNull(),
  description: text("description").notNull(),
  theme: varchar("theme", { length: 255 }).notNull(),
  context: text("context"),
  results: text("results"),
  applicability: text("applicability"),

  state: varchar("state", { length: 2 }),
  region: varchar("region", { length: 100 }),

  published: boolean("published").default(false).notNull(),
  featured: boolean("featured").default(false).notNull(),

  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  publishedAt: timestamp("publishedAt"),
});

export type GoodPractice = typeof goodPractices.$inferSelect;
export type InsertGoodPractice = typeof goodPractices.$inferInsert;

// ─── Recurring Themes ────────────────────────────────────────────────────────
export const recurringThemes = mysqlTable("recurring_themes", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),

  title: varchar("title", { length: 500 }).notNull(),
  description: text("description").notNull(),
  category: varchar("category", { length: 255 }),
  occurrenceCount: int("occurrenceCount").default(0).notNull(),

  published: boolean("published").default(false).notNull(),
  featured: boolean("featured").default(false).notNull(),

  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type RecurringTheme = typeof recurringThemes.$inferSelect;
export type InsertRecurringTheme = typeof recurringThemes.$inferInsert;

// ─── Reports ─────────────────────────────────────────────────────────────────
export const reports = mysqlTable("reports", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),

  title: varchar("title", { length: 500 }).notNull(),
  summary: text("summary").notNull(),
  content: text("content").notNull(),
  reportType: mysqlEnum("reportType", [
    "periodico",
    "tematico",
    "analitico",
    "consolidado",
    "panorama",
  ]).notNull(),

  period: varchar("period", { length: 100 }),
  fileUrl: text("fileUrl"),
  fileKey: varchar("fileKey", { length: 512 }),

  published: boolean("published").default(false).notNull(),
  featured: boolean("featured").default(false).notNull(),

  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  publishedAt: timestamp("publishedAt"),
});

export type Report = typeof reports.$inferSelect;
export type InsertReport = typeof reports.$inferInsert;
