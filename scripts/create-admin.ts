import "dotenv/config";
import bcrypt from "bcryptjs";
import mysql from "mysql2/promise";

/**
 * Cria (ou atualiza) um administrador com login por e-mail + senha.
 *
 * Uso:
 *   pnpm admin:create <email> <senha> [nome opcional]
 *
 * O script é idempotente: garante a coluna `passwordHash` na tabela `users`
 * e faz upsert do usuário pelo openId "local:<email>" com role = admin.
 */
async function main() {
  const [, , emailArg, passwordArg, ...rest] = process.argv;
  const email = (emailArg ?? "").trim().toLowerCase();
  const password = passwordArg ?? "";
  const name = rest.join(" ").trim() || null;

  if (!email || !password) {
    console.error("Uso: pnpm admin:create <email> <senha> [nome]");
    process.exit(1);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error(`E-mail inválido: ${email}`);
    process.exit(1);
  }
  if (password.length < 6) {
    console.error("A senha deve ter ao menos 6 caracteres.");
    process.exit(1);
  }

  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL não definida (verifique o arquivo .env).");
    process.exit(1);
  }

  const conn = await mysql.createConnection(url);
  try {
    // Garante a coluna passwordHash (idempotente).
    const [cols] = await conn.query(
      `SELECT COLUMN_NAME FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'passwordHash'`
    );
    if ((cols as unknown[]).length === 0) {
      await conn.query("ALTER TABLE users ADD COLUMN passwordHash varchar(255) NULL");
      console.log("→ Coluna passwordHash adicionada à tabela users.");
    }

    const openId = `local:${email}`;
    const hash = await bcrypt.hash(password, 10);

    await conn.query(
      `INSERT INTO users (openId, name, email, loginMethod, passwordHash, role, lastSignedIn)
       VALUES (?, ?, ?, 'password', ?, 'admin', NOW())
       ON DUPLICATE KEY UPDATE
         email = VALUES(email),
         passwordHash = VALUES(passwordHash),
         role = 'admin',
         loginMethod = 'password',
         name = COALESCE(VALUES(name), name)`,
      [openId, name, email, hash]
    );

    console.log(`✔ Administrador pronto: ${email}`);
    console.log("  Agora é só acessar /admin, informar esse e-mail e a senha definida.");
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
