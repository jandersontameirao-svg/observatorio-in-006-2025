import nodemailer from "nodemailer";

// ─── Destinatários fixos das notificações de contribuição ────────────────────
export const CONTRIBUTION_RECIPIENTS = [
  "contato@aabap.com.br",
  "presidencia@aabap.com.br",
];

// ─── Criação do transporter SMTP ─────────────────────────────────────────────
function createTransporter() {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT ?? "587", 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM ?? user ?? "observatorio@aabap.com.br";

  if (!host || !user || !pass) {
    console.warn("[Email] SMTP não configurado. Defina SMTP_HOST, SMTP_USER e SMTP_PASS.");
    return null;
  }

  return { transporter: nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass } }), from };
}

// ─── Tipos de notificação ────────────────────────────────────────────────────
export type ContributionEmailData = {
  contributionMode: "anonymous" | "identified";
  natureType: string;
  mainTheme?: string;
  state?: string;
  description: string;
  contributorName?: string;
  contributorEmail?: string;
  contributorOrg?: string;
  contributorRole?: string;
  insertId?: number;
};

const NATURE_LABELS: Record<string, string> = {
  divergencia_interpretativa: "Divergência interpretativa",
  exigencia_incompativel: "Exigência aparentemente incompatível com a normativa",
  duvida_recorrente: "Dúvida recorrente",
  boa_pratica: "Boa prática observada",
  fluxo_eficiente: "Caso de fluxo eficiente",
  sugestao_uniformizacao: "Sugestão de uniformização",
  outro: "Outro",
};

// ─── Envio de notificação de nova contribuição ────────────────────────────────
export async function sendContributionNotification(data: ContributionEmailData): Promise<void> {
  const config = createTransporter();
  if (!config) return;

  const { transporter, from } = config;
  const modeLabel = data.contributionMode === "identified" ? "Identificada" : "Anônima";
  const natureLabel = NATURE_LABELS[data.natureType] ?? data.natureType;
  const idLabel = data.insertId ? ` #${data.insertId}` : "";

  const subject = `[Observatório Normativo ABAP] Nova Contribuição${idLabel} — ${modeLabel} | ${natureLabel}`;

  // ─── Corpo do e-mail ──────────────────────────────────────────────────────
  const identificationBlock =
    data.contributionMode === "identified"
      ? `
DADOS DO CONTRIBUINTE (CONFIDENCIAL)
──────────────────────────────────────
Nome:          ${data.contributorName ?? "—"}
E-mail:        ${data.contributorEmail ?? "—"}
Organização:   ${data.contributorOrg ?? "—"}
Cargo/Função:  ${data.contributorRole ?? "—"}
`
      : `
MODO DE CONTRIBUIÇÃO
──────────────────────────────────────
Contribuição anônima — nenhum dado de identificação foi fornecido.
`;

  const body = `
OBSERVATÓRIO NORMATIVO DA ABAP
Associação Brasileira de Arqueologia Preventiva
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

NOVA CONTRIBUIÇÃO RECEBIDA${idLabel}
Modo: ${modeLabel}
${identificationBlock}
DADOS DA CONTRIBUIÇÃO
──────────────────────────────────────
Tipo/Natureza: ${natureLabel}
Tema principal: ${data.mainTheme ?? "Não informado"}
Estado/UF:     ${data.state ?? "Não informado"}

DESCRIÇÃO (TRECHO INICIAL)
──────────────────────────────────────
${data.description.substring(0, 500)}${data.description.length > 500 ? "..." : ""}

──────────────────────────────────────
Acesse o painel administrativo para revisar a contribuição completa e iniciar o processo de curadoria.

${data.contributionMode === "identified" ? "⚠ Esta contribuição é IDENTIFICADA. O contribuinte aguarda resposta técnica individualizada." : ""}

Este é um e-mail automático gerado pelo Observatório Normativo da ABAP.
`.trim();

  try {
    await transporter.sendMail({
      from: `"Observatório Normativo ABAP" <${from}>`,
      to: CONTRIBUTION_RECIPIENTS.join(", "),
      subject,
      text: body,
    });
    console.log(`[Email] Notificação enviada para: ${CONTRIBUTION_RECIPIENTS.join(", ")}`);
  } catch (err) {
    // Não bloqueia o fluxo principal se o e-mail falhar
    console.error("[Email] Falha ao enviar notificação:", err);
  }
}

// ─── Envio de confirmação ao contribuinte identificado ────────────────────────
export async function sendContributorConfirmation(data: {
  name: string;
  email: string;
  natureType: string;
  insertId?: number;
}): Promise<void> {
  const config = createTransporter();
  if (!config) return;

  const { transporter, from } = config;
  const natureLabel = NATURE_LABELS[data.natureType] ?? data.natureType;
  const idLabel = data.insertId ? ` (Protocolo #${data.insertId})` : "";

  const subject = `Observatório Normativo ABAP — Contribuição recebida${idLabel}`;

  const body = `
Prezado(a) ${data.name},

Sua contribuição ao Observatório Normativo da ABAP foi recebida com sucesso${idLabel}.

TIPO DE CONTRIBUIÇÃO: ${natureLabel}

Como você optou pela contribuição identificada, a equipe do Observatório analisará sua questão e enviará uma resposta técnica individualizada para este endereço de e-mail.

PRÓXIMAS ETAPAS
──────────────────────────────────────
1. Análise editorial e técnica pela equipe do Observatório
2. Verificação de adequação ao escopo e às diretrizes de participação
3. Resposta técnica individualizada à sua questão (quando aplicável)
4. Eventual publicação em formato anonimizado e impessoal (sujeita a aprovação)

Ressaltamos que o envio desta contribuição não implica publicação automática. Todas as contribuições passam por análise editorial antes de eventual publicação.

Em caso de dúvidas, entre em contato pelo e-mail: contato@aabap.com.br

Atenciosamente,
Equipe do Observatório Normativo da ABAP
Associação Brasileira de Arqueologia Preventiva
`.trim();

  try {
    await transporter.sendMail({
      from: `"Observatório Normativo ABAP" <${from}>`,
      to: data.email,
      replyTo: "contato@aabap.com.br",
      subject,
      text: body,
    });
    console.log(`[Email] Confirmação enviada para: ${data.email}`);
  } catch (err) {
    console.error("[Email] Falha ao enviar confirmação ao contribuinte:", err);
  }
}
