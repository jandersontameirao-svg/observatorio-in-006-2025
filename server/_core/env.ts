// Administradores definidos por e-mail. Qualquer usuário que fizer login
// (via OAuth Manus) com um destes e-mails é promovido automaticamente a
// "admin" na área restrita. Pode-se acrescentar mais e-mails pela variável
// de ambiente ADMIN_EMAILS (separados por vírgula).
const DEFAULT_ADMIN_EMAILS = ["janderson@grupoarqueo.com.br"];

const adminEmails = Array.from(
  new Set(
    [...DEFAULT_ADMIN_EMAILS, ...(process.env.ADMIN_EMAILS ?? "").split(",")]
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean)
  )
);

export const ENV = {
  appId: process.env.VITE_APP_ID ?? "",
  cookieSecret: process.env.JWT_SECRET ?? "",
  databaseUrl: process.env.DATABASE_URL ?? "",
  oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  adminEmails,
  isProduction: process.env.NODE_ENV === "production",
  forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
  forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? "",
};

/** Retorna true se o e-mail informado pertence à lista de administradores. */
export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return ENV.adminEmails.includes(email.trim().toLowerCase());
}
