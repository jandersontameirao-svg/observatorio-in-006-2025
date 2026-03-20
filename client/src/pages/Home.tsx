import { Link } from "wouter";
import { ArrowRight, BookOpen, CheckCircle, FileText, Scale, Send, TrendingUp, Users, ChevronRight, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import PublicLayout from "@/components/PublicLayout";
import { trpc } from "@/lib/trpc";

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

export default function Home() {
  const { data: stats } = trpc.stats.get.useQuery();
  const { data: featuredCases } = trpc.cases.list.useQuery({ limit: 3, featured: true } as any);
  const { data: featuredPractices } = trpc.goodPractices.list.useQuery({ limit: 3, featured: true } as any);
  const { data: themes } = trpc.recurringThemes.list.useQuery({ limit: 6 });

  return (
    <PublicLayout>
      {/* ── Hero Banner ─────────────────────────────────────────────────────── */}
      <section className="gradient-institutional text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 right-10 w-64 h-64 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute bottom-0 left-20 w-80 h-80 rounded-full bg-white/10 blur-3xl" />
        </div>
        <div className="container relative py-20 md:py-28">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/15 rounded-full px-4 py-1.5 text-xs font-medium mb-6 backdrop-blur-sm">
              <Scale className="w-3.5 h-3.5" />
              Observatório Técnico e Institucional
            </div>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-5 text-white">
              Observatório de Direito Processual da ABAP
            </h1>
            <p className="text-lg md:text-xl text-blue-100 leading-relaxed mb-8 max-w-2xl">
              Plataforma colaborativa para acompanhar a aplicação prática da normativa,
              identificar desafios interpretativos e compartilhar boas práticas no setor.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/contribuicao">
                <Button size="lg" className="bg-white text-primary hover:bg-blue-50 font-semibold shadow-md">
                  <Send className="w-4 h-4 mr-2" />
                  Enviar Contribuição
                </Button>
              </Link>
              <Link href="/sobre">
                <Button size="lg" variant="outline" className="border-white/50 text-white hover:bg-white/10 bg-transparent">
                  Conhecer o Observatório
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Sobre o Observatório ─────────────────────────────────────────────── */}
      <section className="py-16 bg-white">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="text-xs font-semibold text-primary uppercase tracking-widest mb-3">
                Sobre o Observatório
              </div>
              <h2 className="text-3xl font-bold text-foreground mb-5">
                Um espaço técnico de escuta, sistematização e aprendizado coletivo
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-5">
                O Observatório de Direito Processual da ABAP foi concebido como uma plataforma técnica, colaborativa
                e institucional voltada ao acompanhamento da aplicação prática da normativa. A iniciativa busca reunir
                contribuições sobre a aplicação prática da normativa, permitindo identificar pontos de convergência,
                desafios interpretativos e experiências bem-sucedidas.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-7">
                O objetivo do portal não é expor pessoas ou instituições, mas organizar informações relevantes de
                forma responsável, qualificada e impessoal, transformando a experiência concreta do setor em
                inteligência útil para a promoção de boas práticas.
              </p>
              <Link href="/sobre">
                <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white">
                  Saiba mais sobre o Observatório
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Scale, title: "Técnico e Impessoal", desc: "Tratamento objetivo e equilibrado de todas as contribuições recebidas." },
                { icon: Users, title: "Colaborativo", desc: "Construído a partir das experiências práticas do setor de arqueologia preventiva." },
                { icon: CheckCircle, title: "Curadoria Editorial", desc: "Todo conteúdo passa por análise antes de eventual publicação." },
                { icon: TrendingUp, title: "Orientado à Melhoria", desc: "Foco em previsibilidade, segurança jurídica e qualidade institucional." },
              ].map((item) => (
                <div key={item.title} className="bg-section-alt rounded-xl p-5 border border-border">
                  <item.icon className="w-6 h-6 text-primary mb-3" />
                  <h4 className="text-sm font-semibold text-foreground mb-1.5">{item.title}</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Estatísticas ─────────────────────────────────────────────────────── */}
      {stats && (
        <section className="py-12 bg-section-alt border-y border-border">
          <div className="container">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              {[
                { label: "Contribuições Recebidas", value: stats.totalContributions, icon: Send },
                { label: "Casos Publicados", value: stats.publishedCases, icon: BookOpen },
                { label: "Boas Práticas", value: stats.publishedGoodPractices, icon: CheckCircle },
                { label: "Relatórios", value: stats.publishedReports, icon: FileText },
              ].map((item) => (
                <div key={item.label} className="bg-white rounded-xl p-6 border border-border shadow-sm">
                  <item.icon className="w-6 h-6 text-primary mx-auto mb-2" />
                  <div className="text-3xl font-bold text-primary mb-1">{item.value}</div>
                  <div className="text-xs text-muted-foreground font-medium">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Casos e Experiências ─────────────────────────────────────────────── */}
      <section className="py-16 bg-white">
        <div className="container">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="text-xs font-semibold text-primary uppercase tracking-widest mb-2">
                Casos e Experiências
              </div>
              <h2 className="text-2xl font-bold text-foreground">Casos em Destaque</h2>
            </div>
            <Link href="/casos">
              <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80 gap-1">
                Ver todos <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>

          {featuredCases && featuredCases.items.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredCases.items.map((c) => (
                <Link key={c.id} href={`/casos/${c.slug}`}>
                  <Card className="h-full card-hover cursor-pointer border-border">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${
                          c.classification === "desafio_interpretativo" ? "badge-desafio" :
                          c.classification === "boa_pratica" ? "badge-boa-pratica" : "badge-uniformizacao"
                        }`}>
                          {CLASSIFICATION_LABELS[c.classification] ?? c.classification}
                        </span>
                        {c.state && (
                          <span className="text-xs text-muted-foreground">{c.state}</span>
                        )}
                      </div>
                      <CardTitle className="text-base font-semibold text-foreground leading-snug line-clamp-2">
                        {c.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">{c.summary}</p>
                      <div className="mt-3 flex items-center gap-1 text-xs text-primary font-medium">
                        Ler caso completo <ChevronRight className="w-3 h-3" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-section-alt rounded-xl border border-border">
              <BookOpen className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">Os primeiros casos serão publicados em breve.</p>
              <Link href="/contribuicao">
                <Button variant="link" className="text-primary mt-2 text-sm">
                  Contribua com um caso →
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ── Boas Práticas ────────────────────────────────────────────────────── */}
      <section className="py-16 bg-section-alt">
        <div className="container">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="text-xs font-semibold text-primary uppercase tracking-widest mb-2">
                Boas Práticas
              </div>
              <h2 className="text-2xl font-bold text-foreground">Práticas em Evidência</h2>
            </div>
            <Link href="/boas-praticas">
              <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80 gap-1">
                Ver todas <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>

          {featuredPractices && featuredPractices.items.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredPractices.items.map((gp) => (
                <Link key={gp.id} href={`/boas-praticas/${gp.slug}`}>
                  <Card className="h-full card-hover cursor-pointer bg-white border-border">
                    <CardHeader className="pb-3">
                      <Badge variant="outline" className="w-fit text-xs badge-boa-pratica mb-2">
                        Boa Prática
                      </Badge>
                      <CardTitle className="text-base font-semibold text-foreground leading-snug line-clamp-2">
                        {gp.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">{gp.summary}</p>
                      <div className="mt-3 flex items-center gap-1 text-xs text-primary font-medium">
                        Ver detalhes <ChevronRight className="w-3 h-3" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-xl border border-border">
              <CheckCircle className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">As primeiras boas práticas serão publicadas em breve.</p>
              <Link href="/contribuicao">
                <Button variant="link" className="text-primary mt-2 text-sm">
                  Compartilhe uma boa prática →
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ── Temas Recorrentes ────────────────────────────────────────────────── */}
      {themes && themes.items.length > 0 && (
        <section className="py-16 bg-white">
          <div className="container">
            <div className="flex items-end justify-between mb-8">
              <div>
                <div className="text-xs font-semibold text-primary uppercase tracking-widest mb-2">
                  Temas Recorrentes
                </div>
                <h2 className="text-2xl font-bold text-foreground">Temas Mais Frequentes</h2>
              </div>
              <Link href="/temas">
                <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80 gap-1">
                  Biblioteca temática <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>
            <div className="flex flex-wrap gap-3">
              {themes.items.map((theme) => (
                <Link key={theme.id} href={`/temas/${theme.slug}`}>
                  <div className="inline-flex items-center gap-2 bg-section-alt border border-border rounded-full px-4 py-2 text-sm font-medium text-foreground hover:border-primary hover:text-primary hover:bg-accent transition-all cursor-pointer">
                    {theme.title}
                    {theme.occurrenceCount > 0 && (
                      <span className="bg-primary/10 text-primary text-xs rounded-full px-1.5 py-0.5 font-semibold">
                        {theme.occurrenceCount}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA Enviar Contribuição ──────────────────────────────────────────── */}
      <section className="py-16 gradient-institutional text-white">
        <div className="container text-center">
          <div className="max-w-2xl mx-auto">
            <Send className="w-10 h-10 mx-auto mb-5 opacity-80" />
            <h2 className="text-3xl font-bold mb-4 text-white">Contribua com o Observatório</h2>
            <p className="text-blue-100 leading-relaxed mb-8">
              Compartilhe sua experiência prática com a aplicação da normativa. Sua contribuição,
              tratada de forma impessoal e anonimizada, ajuda a construir conhecimento coletivo
              e a promover maior previsibilidade e segurança jurídica no setor.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link href="/contribuicao">
                <Button size="lg" className="bg-white text-primary hover:bg-blue-50 font-semibold shadow-md">
                  <Send className="w-4 h-4 mr-2" />
                  Enviar Contribuição
                </Button>
              </Link>
              <Link href="/diretrizes">
                <Button size="lg" variant="outline" className="border-white/50 text-white hover:bg-white/10 bg-transparent">
                  Ver Diretrizes de Participação
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Relatórios e Análises ────────────────────────────────────────────── */}
      <section className="py-16 bg-section-alt border-t border-border">
        <div className="container">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="text-xs font-semibold text-primary uppercase tracking-widest mb-2">
                Relatórios e Análises
              </div>
              <h2 className="text-2xl font-bold text-foreground">Publicações Recentes</h2>
            </div>
            <Link href="/relatorios">
              <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80 gap-1">
                Ver todos <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
          <div className="text-center py-12 bg-white rounded-xl border border-border">
            <BarChart3 className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">Os primeiros relatórios serão publicados em breve.</p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
