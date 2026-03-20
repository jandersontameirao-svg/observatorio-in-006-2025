import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import { COOKIE_NAME } from "../shared/const";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as TrpcContext["res"],
  };
}

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@abap.org.br",
    name: "Admin ABAP",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as TrpcContext["res"],
  };
}

function createUserContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "regular-user",
    email: "user@example.com",
    name: "Usuário Regular",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as TrpcContext["res"],
  };
}

describe("auth.logout", () => {
  it("clears the session cookie and reports success", async () => {
    const clearedCookies: { name: string; options: Record<string, unknown> }[] = [];
    const ctx: TrpcContext = {
      user: null,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: {
        clearCookie: (name: string, options: Record<string, unknown>) => {
          clearedCookies.push({ name, options });
        },
      } as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result).toEqual({ success: true });
    expect(clearedCookies).toHaveLength(1);
    expect(clearedCookies[0]?.name).toBe(COOKIE_NAME);
    expect(clearedCookies[0]?.options).toMatchObject({ maxAge: -1 });
  });
});

describe("auth.me", () => {
  it("returns null for unauthenticated user", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.auth.me();
    expect(result).toBeNull();
  });

  it("returns user data for authenticated user", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.auth.me();
    expect(result).not.toBeNull();
    expect(result?.role).toBe("admin");
  });
});

describe("stats.get", () => {
  it("returns statistics object with expected keys", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.stats.get();
    expect(result).toHaveProperty("totalContributions");
    expect(result).toHaveProperty("pendingContributions");
    expect(result).toHaveProperty("publishedCases");
    expect(result).toHaveProperty("publishedGoodPractices");
  });
});

describe("cases.list", () => {
  it("returns paginated list of published cases", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.cases.list({ limit: 10, offset: 0 });
    expect(result).toHaveProperty("items");
    expect(result).toHaveProperty("total");
    expect(Array.isArray(result.items)).toBe(true);
  });
});

describe("goodPractices.list", () => {
  it("returns paginated list of published good practices", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.goodPractices.list({ limit: 10, offset: 0 });
    expect(result).toHaveProperty("items");
    expect(Array.isArray(result.items)).toBe(true);
  });
});

describe("recurringThemes.list", () => {
  it("returns list of published recurring themes", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.recurringThemes.list({ limit: 20 });
    expect(result).toHaveProperty("items");
    expect(Array.isArray(result.items)).toBe(true);
  });
});

describe("reports.list", () => {
  it("returns list of published reports", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.reports.list({ limit: 10 });
    expect(result).toHaveProperty("items");
    expect(Array.isArray(result.items)).toBe(true);
  });
});

describe("contributions.list - access control", () => {
  it("throws FORBIDDEN for non-admin user", async () => {
    const caller = appRouter.createCaller(createUserContext());
    await expect(caller.contributions.list({ limit: 10, offset: 0 })).rejects.toThrow();
  });

  it("returns list for admin user", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.contributions.list({ limit: 10, offset: 0 });
    expect(result).toHaveProperty("items");
    expect(result).toHaveProperty("total");
  });
});

describe("cases.adminList - access control", () => {
  it("throws FORBIDDEN for non-admin user", async () => {
    const caller = appRouter.createCaller(createUserContext());
    await expect(caller.cases.adminList()).rejects.toThrow();
  });

  it("returns full list for admin user", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.cases.adminList();
    expect(result).toHaveProperty("items");
  });
});

describe("search.global", () => {
  it("returns search results with expected structure", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.search.global({ query: "processo" });
    expect(result).toHaveProperty("cases");
    expect(result).toHaveProperty("goodPractices");
    expect(result).toHaveProperty("themes");
    expect(result).toHaveProperty("reports");
  });
});
