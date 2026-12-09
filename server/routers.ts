import { TRPCError } from "@trpc/server";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import { z } from "zod";
import { storagePut } from "./storage";
import { sdk } from "./_core/sdk";
import { getUserByEmailWithPassword } from "./db";
import {
  createAttachment,
  createCase,
  createContribution,
  createGoodPractice,
  createRecurringTheme,
  createReport,
  deleteCase,
  deleteGoodPractice,
  deleteRecurringTheme,
  deleteReport,
  getAttachmentsByContribution,
  getCaseById,
  getCaseBySlug,
  getContributionById,
  getGoodPracticeById,
  getGoodPracticeBySlug,
  getRecurringThemeById,
  getRecurringThemeBySlug,
  getReportById,
  getReportBySlug,
  getStatistics,
  globalSearch,
  listCases,
  listContributions,
  listGoodPractices,
  listRecurringThemes,
  listReports,
  updateCase,
  updateContributionStatus,
  updateGoodPractice,
  updateRecurringTheme,
  updateReport,
} from "./db";
import { notifyOwner } from "./_core/notification";
import { sendContributionNotification, sendContributorConfirmation } from "./email";
import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";

// Admin guard middleware
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Acesso restrito a administradores." });
  }
  return next({ ctx });
});

// ─── Slugify helper ───────────────────────────────────────────────────────────
function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .substring(0, 80) + "-" + nanoid(6);
}

// ─── Contributions Router ─────────────────────────────────────────────────────
const contributionsRouter = router({
  submit: publicProcedure
    .input(
      z.object({
        // Modo de contribuição
        contributionMode: z.enum(["anonymous", "identified"]),
        // Identificação (obrigatória apenas no modo identified)
        contributorName: z.string().min(2).optional(),
        contributorEmail: z.string().email().optional(),
        contributorOrg: z.string().optional(),
        contributorRole: z.string().optional(),
        contributorPhone: z.string().optional(),
        natureType: z.enum([
          "divergencia_interpretativa",
          "exigencia_incompativel",
          "duvida_recorrente",
          "boa_pratica",
          "fluxo_eficiente",
          "sugestao_uniformizacao",
          "outro",
        ]),
        state: z.string().optional(),
        region: z.string().optional(),
        processType: z.string().optional(),
        processStage: z.string().optional(),
        mainTheme: z.string().optional(),
        approximateDate: z.string().optional(),
        unitInvolved: z.string().optional(),
        description: z.string().min(20),
        interpretationAdopted: z.string().optional(),
        normativePoint: z.string().optional(),
        practicalImpacts: z.string().optional(),
        solutionFound: z.string().optional(),
        authorizesEditorial: z.boolean(),
        authorizesAnonymized: z.boolean(),
        declaresNoSensitiveData: z.boolean(),
        awarePendingReview: z.boolean(),
      })
    )
    .mutation(async ({ input }) => {
      const result = await createContribution(input);
      const insertId = (result as any)?.insertId as number | undefined;
      const modeLabel = input.contributionMode === "identified" ? "identificada" : "anônima";
      const senderLabel = input.contributionMode === "identified" && input.contributorName
        ? `${input.contributorName} (${input.contributorOrg ?? "sem organização"})`
        : "Contribuinte anônimo";

      // Notificação interna (painel Manus)
      await notifyOwner({
        title: `Nova contribuição ${modeLabel} recebida`,
        content: `Uma nova contribuição ${modeLabel} foi enviada por ${senderLabel}. Natureza: ${input.natureType}. Tema: ${input.mainTheme ?? "não informado"}.`,
      });

      // Notificação por e-mail para contato@aabap.com.br e presidencia@aabap.com.br
      void sendContributionNotification({
        contributionMode: input.contributionMode,
        natureType: input.natureType,
        mainTheme: input.mainTheme,
        state: input.state,
        description: input.description,
        contributorName: input.contributorName,
        contributorEmail: input.contributorEmail,
        contributorOrg: input.contributorOrg,
        contributorRole: input.contributorRole,
        insertId,
      });

      // Confirmação ao contribuinte identificado
      if (input.contributionMode === "identified" && input.contributorName && input.contributorEmail) {
        void sendContributorConfirmation({
          name: input.contributorName,
          email: input.contributorEmail,
          natureType: input.natureType,
          insertId,
        });
      }

      return { success: true, insertId };
    }),

  uploadAttachment: publicProcedure
    .input(
      z.object({
        contributionId: z.number(),
        fileName: z.string(),
        fileBase64: z.string(),
        mimeType: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const buffer = Buffer.from(input.fileBase64, "base64");
      const fileKey = `contributions/${input.contributionId}/${nanoid(8)}-${input.fileName}`;
      const { url } = await storagePut(fileKey, buffer, input.mimeType);
      await createAttachment({
        contributionId: input.contributionId,
        fileName: input.fileName,
        fileKey,
        fileUrl: url,
        mimeType: input.mimeType,
        fileSize: buffer.length,
      });
      return { url };
    }),

  // Admin only
  list: adminProcedure
    .input(
      z.object({
        status: z.string().optional(),
        theme: z.string().optional(),
        state: z.string().optional(),
        natureType: z.string().optional(),
        search: z.string().optional(),
        limit: z.number().optional(),
        offset: z.number().optional(),
      }).optional()
    )
    .query(async ({ input }) => {
      return listContributions(input ?? {});
    }),

  getById: adminProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const contribution = await getContributionById(input.id);
      if (!contribution) throw new TRPCError({ code: "NOT_FOUND" });
      const files = await getAttachmentsByContribution(input.id);
      return { ...contribution, attachments: files };
    }),

  updateStatus: adminProcedure
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["pending", "under_review", "approved", "rejected", "published"]),
        adminNotes: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      await updateContributionStatus(input.id, input.status, input.adminNotes);
      return { success: true };
    }),
});

// ─── Cases Router ─────────────────────────────────────────────────────────────
const casesRouter = router({
  list: publicProcedure
    .input(
      z.object({
        classification: z.string().optional(),
        theme: z.string().optional(),
        state: z.string().optional(),
        search: z.string().optional(),
        limit: z.number().optional(),
        offset: z.number().optional(),
      }).optional()
    )
    .query(async ({ input }) => {
      return listCases({ ...(input ?? {}), published: true });
    }),

  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const c = await getCaseBySlug(input.slug);
      if (!c || !c.published) throw new TRPCError({ code: "NOT_FOUND" });
      return c;
    }),

  // Admin
  adminList: adminProcedure
    .input(
      z.object({
        published: z.boolean().optional(),
        classification: z.string().optional(),
        search: z.string().optional(),
        limit: z.number().optional(),
        offset: z.number().optional(),
      }).optional()
    )
    .query(async ({ input }) => listCases(input ?? {})),

  create: adminProcedure
    .input(
      z.object({
        title: z.string().min(5),
        summary: z.string().min(10),
        theme: z.string().min(2),
        context: z.string().min(10),
        interpretativePoint: z.string().min(10),
        normativeRelation: z.string().min(10),
        practicalImpacts: z.string().min(10),
        lessonLearned: z.string().min(10),
        classification: z.enum(["desafio_interpretativo", "boa_pratica", "demanda_uniformizacao"]),
        state: z.string().optional(),
        region: z.string().optional(),
        processType: z.string().optional(),
        published: z.boolean().optional(),
        featured: z.boolean().optional(),
        sourceContributionId: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const slug = slugify(input.title);
      await createCase({
        ...input,
        slug,
        published: input.published ?? false,
        featured: input.featured ?? false,
        publishedAt: input.published ? new Date() : undefined,
      });
      return { success: true, slug };
    }),

  update: adminProcedure
    .input(
      z.object({
        id: z.number(),
        title: z.string().optional(),
        summary: z.string().optional(),
        theme: z.string().optional(),
        context: z.string().optional(),
        interpretativePoint: z.string().optional(),
        normativeRelation: z.string().optional(),
        practicalImpacts: z.string().optional(),
        lessonLearned: z.string().optional(),
        classification: z.enum(["desafio_interpretativo", "boa_pratica", "demanda_uniformizacao"]).optional(),
        state: z.string().optional(),
        region: z.string().optional(),
        processType: z.string().optional(),
        published: z.boolean().optional(),
        featured: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      const existing = await getCaseById(id);
      if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
      const updateData: any = { ...data };
      if (data.published && !existing.published) updateData.publishedAt = new Date();
      await updateCase(id, updateData);
      return { success: true };
    }),

  delete: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await deleteCase(input.id);
      return { success: true };
    }),
});

// ─── Good Practices Router ────────────────────────────────────────────────────
const goodPracticesRouter = router({
  list: publicProcedure
    .input(
      z.object({
        theme: z.string().optional(),
        state: z.string().optional(),
        search: z.string().optional(),
        limit: z.number().optional(),
        offset: z.number().optional(),
      }).optional()
    )
    .query(async ({ input }) => listGoodPractices({ ...(input ?? {}), published: true })),

  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const gp = await getGoodPracticeBySlug(input.slug);
      if (!gp || !gp.published) throw new TRPCError({ code: "NOT_FOUND" });
      return gp;
    }),

  adminList: adminProcedure
    .input(z.object({ published: z.boolean().optional(), search: z.string().optional(), limit: z.number().optional(), offset: z.number().optional() }).optional())
    .query(async ({ input }) => listGoodPractices(input ?? {})),

  create: adminProcedure
    .input(
      z.object({
        title: z.string().min(5),
        summary: z.string().min(10),
        description: z.string().min(10),
        theme: z.string().min(2),
        context: z.string().optional(),
        results: z.string().optional(),
        applicability: z.string().optional(),
        state: z.string().optional(),
        region: z.string().optional(),
        published: z.boolean().optional(),
        featured: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const slug = slugify(input.title);
      await createGoodPractice({
        ...input,
        slug,
        published: input.published ?? false,
        featured: input.featured ?? false,
        publishedAt: input.published ? new Date() : undefined,
      });
      return { success: true, slug };
    }),

  update: adminProcedure
    .input(z.object({ id: z.number() }).and(z.object({ title: z.string().optional(), summary: z.string().optional(), description: z.string().optional(), theme: z.string().optional(), context: z.string().optional(), results: z.string().optional(), applicability: z.string().optional(), state: z.string().optional(), region: z.string().optional(), published: z.boolean().optional(), featured: z.boolean().optional() })))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      const existing = await getGoodPracticeById(id);
      if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
      const updateData: any = { ...data };
      if (data.published && !existing.published) updateData.publishedAt = new Date();
      await updateGoodPractice(id, updateData);
      return { success: true };
    }),

  delete: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => { await deleteGoodPractice(input.id); return { success: true }; }),
});

// ─── Recurring Themes Router ──────────────────────────────────────────────────
const recurringThemesRouter = router({
  list: publicProcedure
    .input(z.object({ search: z.string().optional(), limit: z.number().optional(), offset: z.number().optional() }).optional())
    .query(async ({ input }) => listRecurringThemes({ ...(input ?? {}), published: true })),

  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const t = await getRecurringThemeBySlug(input.slug);
      if (!t || !t.published) throw new TRPCError({ code: "NOT_FOUND" });
      return t;
    }),

  adminList: adminProcedure
    .input(z.object({ published: z.boolean().optional(), search: z.string().optional() }).optional())
    .query(async ({ input }) => listRecurringThemes(input ?? {})),

  create: adminProcedure
    .input(z.object({ title: z.string().min(3), description: z.string().min(10), category: z.string().optional(), occurrenceCount: z.number().optional(), published: z.boolean().optional(), featured: z.boolean().optional() }))
    .mutation(async ({ input }) => {
      const slug = slugify(input.title);
      await createRecurringTheme({ ...input, slug, published: input.published ?? false, featured: input.featured ?? false });
      return { success: true, slug };
    }),

  update: adminProcedure
    .input(z.object({ id: z.number(), title: z.string().optional(), description: z.string().optional(), category: z.string().optional(), occurrenceCount: z.number().optional(), published: z.boolean().optional(), featured: z.boolean().optional() }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      const existing = await getRecurringThemeById(id);
      if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
      await updateRecurringTheme(id, data);
      return { success: true };
    }),

  delete: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => { await deleteRecurringTheme(input.id); return { success: true }; }),
});

// ─── Reports Router ───────────────────────────────────────────────────────────
const reportsRouter = router({
  list: publicProcedure
    .input(z.object({ reportType: z.string().optional(), search: z.string().optional(), limit: z.number().optional(), offset: z.number().optional() }).optional())
    .query(async ({ input }) => listReports({ ...(input ?? {}), published: true })),

  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const r = await getReportBySlug(input.slug);
      if (!r || !r.published) throw new TRPCError({ code: "NOT_FOUND" });
      return r;
    }),

  adminList: adminProcedure
    .input(z.object({ published: z.boolean().optional(), reportType: z.string().optional(), search: z.string().optional() }).optional())
    .query(async ({ input }) => listReports(input ?? {})),

  create: adminProcedure
    .input(z.object({ title: z.string().min(5), summary: z.string().min(10), content: z.string().min(10), reportType: z.enum(["periodico", "tematico", "analitico", "consolidado", "panorama"]), period: z.string().optional(), fileUrl: z.string().optional(), fileKey: z.string().optional(), published: z.boolean().optional(), featured: z.boolean().optional() }))
    .mutation(async ({ input }) => {
      const slug = slugify(input.title);
      await createReport({ ...input, slug, published: input.published ?? false, featured: input.featured ?? false, publishedAt: input.published ? new Date() : undefined });
      return { success: true, slug };
    }),

  update: adminProcedure
    .input(z.object({ id: z.number(), title: z.string().optional(), summary: z.string().optional(), content: z.string().optional(), reportType: z.enum(["periodico", "tematico", "analitico", "consolidado", "panorama"]).optional(), period: z.string().optional(), fileUrl: z.string().optional(), published: z.boolean().optional(), featured: z.boolean().optional() }))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      const existing = await getReportById(id);
      if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
      const updateData: any = { ...data };
      if (data.published && !existing.published) updateData.publishedAt = new Date();
      await updateReport(id, updateData);
      return { success: true };
    }),

  delete: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => { await deleteReport(input.id); return { success: true }; }),
});

// ─── Statistics & Search ──────────────────────────────────────────────────────
const statsRouter = router({
  get: publicProcedure.query(async () => {
    return getStatistics();
  }),
});

const searchRouter = router({
  global: publicProcedure
    .input(z.object({ query: z.string().min(2) }))
    .query(async ({ input }) => globalSearch(input.query)),
});

// ─── App Router ───────────────────────────────────────────────────────────────
export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    // Login local por e-mail + senha (contas criadas via `pnpm admin:create`).
    login: publicProcedure
      .input(
        z.object({
          email: z.string().email(),
          password: z.string().min(1),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const email = input.email.trim().toLowerCase();
        const user = await getUserByEmailWithPassword(email);
        const invalid = new TRPCError({
          code: "UNAUTHORIZED",
          message: "E-mail ou senha inválidos.",
        });
        if (!user || !user.passwordHash) throw invalid;

        const ok = await bcrypt.compare(input.password, user.passwordHash);
        if (!ok) throw invalid;

        const token = await sdk.createSessionToken(user.openId, {
          name: user.name ?? "",
          expiresInMs: ONE_YEAR_MS,
        });
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: ONE_YEAR_MS });

        const { passwordHash: _omit, ...safeUser } = user;
        return { success: true, user: safeUser };
      }),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  contributions: contributionsRouter,
  cases: casesRouter,
  goodPractices: goodPracticesRouter,
  recurringThemes: recurringThemesRouter,
  reports: reportsRouter,
  stats: statsRouter,
  search: searchRouter,
});

export type AppRouter = typeof appRouter;
