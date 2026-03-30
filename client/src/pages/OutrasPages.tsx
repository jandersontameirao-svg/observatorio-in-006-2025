import { useState } from "react";
import { Link } from "wouter";
import { BarChart3, FileText, Mail, BookOpen, Shield, ArrowLeft, ChevronRight, Search, ExternalLink, Phone } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PublicLayout from "@/components/PublicLayout";
import { trpc } from "@/lib/trpc";
import { useDebounce } from "@/hooks/useDebounce";
import { toast } from "sonner";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

// ─── Temas Recorrentes ────────────────────────────────────────────────────────
export function TemasPage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const { data, isLoading } = trpc.recurringThemes.list.useQuery({ search: debouncedSearch || undefined, limit: 50 });

  return (
    <PublicLayout>
      <section className="gradient-institutional text-white py-12">
        <div className="container">
          <div className="text-xs font-semibold uppercase tracking-widest text-orange-200 mb-3">Biblioteca Temática</div>
          <h1 className="text-3xl font-bold mb-3 text-white">Temas Recorrentes</h1>
          <p className="text-orange-100 max-w-2xl leading-relaxed">
            Consolidação dos temas mais frequentes observados nas contribuições recebidas,
            organizados como uma biblioteca temática de referência.
          </p>
        </div>
      </section>
      <section className="py-10 bg-section-alt border-b border-border">
        <div className="container">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Buscar temas..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-white" />
          </div>
        </div>
      </section>
      <section className="py-12 bg-white">
        <div className="container">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(9)].map((_, i) => <div key={i} className="h-32 bg-section-alt rounded-xl animate-pulse" />)}
            </div>
          ) : data && data.items.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.items.map((t) => (
                <Link key={t.id} href={`/temas/${t.slug}`}>
                  <Card className="h-full card-hover cursor-pointer border-border">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base font-semibold leading-snug">{t.title}</CardTitle>
                        {t.occurrenceCount > 0 && (
                          <span className="bg-primary/10 text-primary text-xs rounded-full px-2 py-0.5 font-semibold shrink-0 ml-2">
                            {t.occurrenceCount}
                          </span>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">{t.description}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Nenhum tema publicado ainda</h3>
              <p className="text-muted-foreground text-sm">Os temas serão consolidados à medida que as contribuições forem recebidas.</p>
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}

export function TemaDetalhe({ params }: { params: { slug: string } }) {
  const { data: t, isLoading } = trpc.recurringThemes.getBySlug.useQuery({ slug: params.slug });
  if (isLoading) return <PublicLayout><div className="container py-16"><div className="h-8 bg-section-alt rounded animate-pulse w-1/2" /></div></PublicLayout>;
  if (!t) return <PublicLayout><div className="container py-16 text-center"><h1 className="text-2xl font-bold mb-4">Não encontrado</h1><Link href="/temas"><Button variant="outline">Voltar</Button></Link></div></PublicLayout>;
  return (
    <PublicLayout>
      <section className="gradient-institutional text-white py-12">
        <div className="container max-w-4xl">
          <Link href="/temas" className="inline-flex items-center gap-1 text-orange-200 hover:text-white text-sm mb-4 transition-colors"><ArrowLeft className="w-3.5 h-3.5" /> Temas Recorrentes</Link>
          <h1 className="text-3xl font-bold text-white">{t.title}</h1>
        </div>
      </section>
      <section className="py-12 bg-white">
        <div className="container max-w-4xl">
          <p className="text-muted-foreground leading-relaxed whitespace-pre-line text-lg">{t.description}</p>
          <div className="mt-10 pt-8 border-t border-border flex items-center justify-between">
            <Link href="/temas"><Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white"><ArrowLeft className="w-4 h-4 mr-2" /> Voltar</Button></Link>
            <Link href="/contribuicao"><Button className="bg-primary text-white">Enviar contribuição</Button></Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

// ─── Relatórios ───────────────────────────────────────────────────────────────
const REPORT_TYPE_LABELS: Record<string, string> = {
  periodico: "Relatório Periódico",
  tematico: "Síntese Temática",
  analitico: "Leitura Analítica",
  consolidado: "Consolidado",
  panorama: "Panorama",
};

export function RelatoriosPage() {
  const [reportType, setReportType] = useState("");
  const { data, isLoading } = trpc.reports.list.useQuery({ reportType: reportType || undefined, limit: 20 });

  return (
    <PublicLayout>
      <section className="gradient-institutional text-white py-12">
        <div className="container">
          <div className="text-xs font-semibold uppercase tracking-widest text-orange-200 mb-3">Publicações</div>
          <h1 className="text-3xl font-bold mb-3 text-white">Relatórios e Análises</h1>
          <p className="text-orange-100 max-w-2xl leading-relaxed">
            Relatórios periódicos, sínteses temáticas, leituras analíticas e panoramas das contribuições recebidas.
          </p>
        </div>
      </section>
      <section className="py-8 bg-section-alt border-b border-border">
        <div className="container">
          <Select value={reportType} onValueChange={v => setReportType(v === "all" ? "" : v)}>
            <SelectTrigger className="w-full sm:w-52 bg-white">
              <SelectValue placeholder="Tipo de publicação" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os tipos</SelectItem>
              {Object.entries(REPORT_TYPE_LABELS).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </section>
      <section className="py-12 bg-white">
        <div className="container">
          {isLoading ? (
            <div className="space-y-4">{[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-section-alt rounded-xl animate-pulse" />)}</div>
          ) : data && data.items.length > 0 ? (
            <div className="space-y-4">
              {data.items.map((r) => (
                <Link key={r.id} href={`/relatorios/${r.slug}`}>
                  <Card className="card-hover cursor-pointer border-border">
                    <CardContent className="p-5 flex items-start gap-4">
                      <FileText className="w-8 h-8 text-primary shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                            {REPORT_TYPE_LABELS[r.reportType] ?? r.reportType}
                          </span>
                          {r.period && <span className="text-xs text-muted-foreground">{r.period}</span>}
                        </div>
                        <h3 className="font-semibold text-foreground mb-1 leading-snug">{r.title}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-2">{r.summary}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 mt-1" />
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Nenhum relatório publicado ainda</h3>
              <p className="text-muted-foreground text-sm">Os primeiros relatórios serão publicados em breve.</p>
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}

export function RelatorioDetalhe({ params }: { params: { slug: string } }) {
  const { data: r, isLoading } = trpc.reports.getBySlug.useQuery({ slug: params.slug });
  if (isLoading) return <PublicLayout><div className="container py-16"><div className="h-8 bg-section-alt rounded animate-pulse w-1/2" /></div></PublicLayout>;
  if (!r) return <PublicLayout><div className="container py-16 text-center"><h1 className="text-2xl font-bold mb-4">Não encontrado</h1><Link href="/relatorios"><Button variant="outline">Voltar</Button></Link></div></PublicLayout>;
  return (
    <PublicLayout>
      <section className="gradient-institutional text-white py-12">
        <div className="container max-w-4xl">
          <Link href="/relatorios" className="inline-flex items-center gap-1 text-orange-200 hover:text-white text-sm mb-4 transition-colors"><ArrowLeft className="w-3.5 h-3.5" /> Relatórios</Link>
          <span className="text-xs font-medium bg-white/15 px-2.5 py-1 rounded-full text-orange-100 mb-4 inline-block">{REPORT_TYPE_LABELS[r.reportType]}</span>
          <h1 className="text-3xl font-bold text-white">{r.title}</h1>
          {r.period && <p className="text-orange-200 mt-2 text-sm">{r.period}</p>}
        </div>
      </section>
      <section className="py-12 bg-white">
        <div className="container max-w-4xl">
          <div className="bg-section-alt border border-border rounded-xl p-6 mb-8">
            <h2 className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">Resumo</h2>
            <p className="text-foreground leading-relaxed">{r.summary}</p>
          </div>
          <div className="prose prose-slate max-w-none">
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{r.content}</p>
          </div>
          {r.fileUrl && (
            <div className="mt-8 p-5 bg-section-alt border border-border rounded-xl flex items-center gap-4">
              <FileText className="w-8 h-8 text-primary shrink-0" />
              <div className="flex-1">
                <p className="font-medium text-foreground text-sm">Arquivo do relatório disponível</p>
                <p className="text-xs text-muted-foreground">Clique para baixar o documento completo</p>
              </div>
              <a href={r.fileUrl} target="_blank" rel="noopener noreferrer">
                <Button size="sm" className="bg-primary text-white"><ExternalLink className="w-3.5 h-3.5 mr-1.5" /> Baixar</Button>
              </a>
            </div>
          )}
          <div className="mt-10 pt-8 border-t border-border flex items-center justify-between">
            <Link href="/relatorios"><Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white"><ArrowLeft className="w-4 h-4 mr-2" /> Voltar</Button></Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

// ─── Diretrizes ───────────────────────────────────────────────────────────────
export function DiretrizesPage() {
  return (
    <PublicLayout>
      <section className="gradient-institutional text-white py-12">
        <div className="container max-w-4xl">
          <div className="text-xs font-semibold uppercase tracking-widest text-orange-200 mb-3">Participação</div>
          <h1 className="text-3xl font-bold mb-3 text-white">Diretrizes de Participação</h1>
          <p className="text-orange-100 max-w-2xl leading-relaxed">
            Regras, critérios e termos que regem o envio e o tratamento editorial das contribuições no Observatório.
          </p>
        </div>
      </section>
      <section className="py-12 bg-white">
        <div className="container max-w-4xl space-y-10">
          {[
            {
              title: "1. Regras de Envio",
              items: [
                "As contribuições devem ser enviadas exclusivamente por meio do formulário estruturado disponível no portal.",
                "O contribuinte deve preencher todos os campos obrigatórios com informações precisas e tecnicamente fundamentadas.",
                "O envio implica a aceitação integral das presentes diretrizes.",
                "Cada contribuição deve tratar de um caso ou experiência específica e identificável.",
              ],
            },
            {
              title: "2. Critérios de Curadoria",
              items: [
                "Toda contribuição recebida será analisada pela equipe editorial do Observatório quanto à relevância técnica, adequação ao escopo e conformidade com estas diretrizes.",
                "A análise editorial poderá resultar em aprovação, solicitação de complementação ou rejeição fundamentada.",
                "O contribuinte poderá ser contatado para esclarecimentos adicionais, se necessário.",
                "A decisão editorial é definitiva e não está sujeita a recurso formal.",
              ],
            },
            {
              title: "3. Anonimização e Tratamento",
              items: [
                "Todo conteúdo aprovado será reescrito em formato técnico, impessoal e padronizado.",
                "Dados que permitam identificação individual de agentes públicos ou privados serão suprimidos.",
                "A publicação ocorrerá sempre em formato anonimizado, salvo autorização expressa em contrário.",
                "O contribuinte poderá solicitar, a qualquer tempo, a exclusão de sua contribuição antes da publicação.",
              ],
            },
            {
              title: "4. Vedações",
              items: [
                "É vedado o envio de conteúdo ofensivo, difamatório ou que vise à exposição individual de agentes públicos ou privados.",
                "É vedada a inserção de dados pessoais sensíveis, informações sigilosas ou protegidas por sigilo legal.",
                "É vedado o envio de contribuições com finalidade política, eleitoral ou de confronto institucional.",
                "É vedada a reprodução integral de documentos sigilosos ou de acesso restrito.",
              ],
            },
            {
              title: "5. Termos de Uso e Tratamento Editorial",
              items: [
                "O envio de contribuição não implica publicação automática.",
                "O Observatório reserva-se o direito de editar, resumir ou adaptar o conteúdo recebido para adequação ao formato padronizado de publicação.",
                "O contribuinte declara, ao enviar, que as informações prestadas são verídicas e de sua responsabilidade.",
                "O Observatório não se responsabiliza por eventuais imprecisões nas informações prestadas pelos contribuintes.",
                "O portal não substitui canais formais de manifestação, recurso, peticionamento ou denúncia junto a órgãos competentes.",
              ],
            },
          ].map((section) => (
            <div key={section.title}>
              <h2 className="text-lg font-bold text-foreground border-b border-border pb-3 mb-5">{section.title}</h2>
              <ul className="space-y-3">
                {section.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-muted-foreground leading-relaxed">
                    <Shield className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="bg-orange-50 border border-orange-200 rounded-xl p-6">
            <p className="text-sm text-blue-800 leading-relaxed">
              <strong>Dúvidas sobre as diretrizes?</strong> Entre em contato com a equipe do Observatório pelo formulário de contato ou pelo e-mail institucional. Estamos disponíveis para esclarecer qualquer questão sobre o processo de participação.
            </p>
          </div>
          <div className="flex justify-center">
            <Link href="/contribuicao">
              <Button size="lg" className="bg-primary text-white">Enviar Contribuição</Button>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

// ─── Contato ──────────────────────────────────────────────────────────────────
export function ContatoPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) { toast.error("Preencha todos os campos obrigatórios."); return; }
    toast.success("Mensagem enviada com sucesso. Retornaremos em breve.");
    setSent(true);
  };

  return (
    <PublicLayout>
      <section className="gradient-institutional text-white py-12">
        <div className="container max-w-4xl">
          <div className="text-xs font-semibold uppercase tracking-widest text-orange-200 mb-3">Fale Conosco</div>
          <h1 className="text-3xl font-bold mb-3 text-white">Contato</h1>
          <p className="text-orange-100 max-w-2xl leading-relaxed">
            Entre em contato com a equipe do Observatório para dúvidas, sugestões ou informações institucionais.
          </p>
        </div>
      </section>
      <section className="py-12 bg-section-alt">
        <div className="container max-w-4xl">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="space-y-5">
              <div className="bg-white rounded-xl p-5 border border-border">
                <Mail className="w-6 h-6 text-primary mb-3" />
                <h3 className="font-semibold text-foreground text-sm mb-1">E-mail institucional</h3>
                <a href="mailto:observatorio@aabap.com.br" className="text-sm text-primary hover:underline">observatorio@aabap.com.br</a>
              </div>
              <div className="bg-white rounded-xl p-5 border border-border">
                <ExternalLink className="w-6 h-6 text-primary mb-3" />
                <h3 className="font-semibold text-foreground text-sm mb-1">Site da ABAP</h3>
                <a href="https://aabap.com.br" target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">aabap.com.br</a>
              </div>
              <div className="bg-orange-50 border border-orange-200 rounded-xl p-5">
                <p className="text-xs text-blue-800 leading-relaxed">
                  Este canal é destinado a dúvidas institucionais e informações sobre o Observatório. Para enviar contribuições técnicas, utilize o formulário específico.
                </p>
              </div>
            </div>
            <div className="lg:col-span-2">
              {sent ? (
                <div className="bg-white rounded-xl p-8 border border-border text-center">
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Mail className="w-6 h-6 text-emerald-600" />
                  </div>
                  <h3 className="font-bold text-foreground mb-2">Mensagem enviada</h3>
                  <p className="text-muted-foreground text-sm">Retornaremos em breve pelo e-mail informado.</p>
                  <Button variant="outline" className="mt-4 border-primary text-primary" onClick={() => setSent(false)}>Enviar outra mensagem</Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 border border-border space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm">Nome *</Label>
                      <Input value={name} onChange={e => setName(e.target.value)} className="mt-1" />
                    </div>
                    <div>
                      <Label className="text-sm">E-mail *</Label>
                      <Input type="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-1" />
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm">Assunto</Label>
                    <Input value={subject} onChange={e => setSubject(e.target.value)} className="mt-1" />
                  </div>
                  <div>
                    <Label className="text-sm">Mensagem *</Label>
                    <Textarea value={message} onChange={e => setMessage(e.target.value)} rows={5} className="mt-1" />
                  </div>
                  <Button type="submit" className="bg-primary text-white w-full">Enviar mensagem</Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

// ─── Estatísticas ─────────────────────────────────────────────────────────────
const NATURE_LABELS: Record<string, string> = {
  divergencia_interpretativa: "Divergência Interpretativa",
  exigencia_incompativel: "Exigência Incompatível",
  duvida_recorrente: "Dúvida Recorrente",
  boa_pratica: "Boa Prática",
  fluxo_eficiente: "Fluxo Eficiente",
  sugestao_uniformizacao: "Sugestão de Uniformização",
  outro: "Outro",
};

const CLASSIFICATION_LABELS: Record<string, string> = {
  desafio_interpretativo: "Desafio Interpretativo",
  boa_pratica: "Boa Prática",
  demanda_uniformizacao: "Demanda Uniformização",
};

const CHART_COLORS = ["#1e3a8a", "#1d4ed8", "#3b82f6", "#60a5fa", "#93c5fd", "#bfdbfe", "#dbeafe"];

export function EstatisticasPage() {
  const { data: stats, isLoading } = trpc.stats.get.useQuery();

  return (
    <PublicLayout>
      <section className="gradient-institutional text-white py-12">
        <div className="container">
          <div className="text-xs font-semibold uppercase tracking-widest text-orange-200 mb-3">Dados</div>
          <h1 className="text-3xl font-bold mb-3 text-white">Estatísticas do Observatório</h1>
          <p className="text-orange-100 max-w-2xl leading-relaxed">
            Visualização de dados sobre as contribuições recebidas, casos publicados e distribuição temática e regional.
          </p>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="container">
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
              {[...Array(4)].map((_, i) => <div key={i} className="h-28 bg-section-alt rounded-xl animate-pulse" />)}
            </div>
          ) : stats ? (
            <>
              {/* Cards de resumo */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-12">
                {[
                  { label: "Contribuições", value: stats.totalContributions },
                  { label: "Pendentes", value: stats.pendingContributions },
                  { label: "Casos Publicados", value: stats.publishedCases },
                  { label: "Boas Práticas", value: stats.publishedGoodPractices },
                  { label: "Temas", value: stats.publishedThemes },
                  { label: "Relatórios", value: stats.publishedReports },
                ].map((item) => (
                  <div key={item.label} className="bg-section-alt rounded-xl p-4 border border-border text-center">
                    <div className="text-2xl font-bold text-primary mb-1">{item.value}</div>
                    <div className="text-xs text-muted-foreground font-medium">{item.label}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Contribuições por natureza */}
                {stats.byNature.length > 0 && (
                  <Card className="border-border">
                    <CardHeader>
                      <CardTitle className="text-base">Contribuições por Natureza</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={stats.byNature.map(d => ({ ...d, label: NATURE_LABELS[d.label] ?? d.label }))}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis dataKey="label" tick={{ fontSize: 10 }} angle={-20} textAnchor="end" height={60} />
                          <YAxis tick={{ fontSize: 11 }} />
                          <Tooltip />
                          <Bar dataKey="value" fill="#1d4ed8" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                )}

                {/* Casos por classificação */}
                {stats.byClassification.length > 0 && (
                  <Card className="border-border">
                    <CardHeader>
                      <CardTitle className="text-base">Casos por Classificação</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={280}>
                        <PieChart>
                          <Pie
                            data={stats.byClassification.map(d => ({ ...d, name: CLASSIFICATION_LABELS[d.label] ?? d.label }))}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={100}
                            label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                            labelLine={false}
                          >
                            {stats.byClassification.map((_, i) => (
                              <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                )}

                {/* Distribuição por estado */}
                {stats.byState.length > 0 && (
                  <Card className="border-border lg:col-span-2">
                    <CardHeader>
                      <CardTitle className="text-base">Distribuição por Estado</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={stats.byState}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                          <YAxis tick={{ fontSize: 11 }} />
                          <Tooltip />
                          <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                )}
              </div>

              {stats.totalContributions === 0 && (
                <div className="text-center py-16">
                  <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Dados ainda não disponíveis</h3>
                  <p className="text-muted-foreground text-sm">As estatísticas serão exibidas à medida que as contribuições forem recebidas.</p>
                </div>
              )}
            </>
          ) : null}
        </div>
      </section>
    </PublicLayout>
  );
}
