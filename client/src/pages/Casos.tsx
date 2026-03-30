import { useState } from "react";
import { Link } from "wouter";
import { BookOpen, Search, Filter, ChevronRight, ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import PublicLayout from "@/components/PublicLayout";
import { trpc } from "@/lib/trpc";
import { useDebounce } from "@/hooks/useDebounce";

const STATES = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];

const CLASSIFICATION_LABELS: Record<string, string> = {
  desafio_interpretativo: "Desafio Interpretativo",
  boa_pratica: "Boa Prática",
  demanda_uniformizacao: "Demanda Uniformização",
};

export function CasosPage() {
  const [search, setSearch] = useState("");
  const [classification, setClassification] = useState<string>("");
  const [state, setState] = useState<string>("");
  const [offset, setOffset] = useState(0);
  const LIMIT = 12;

  const debouncedSearch = useDebounce(search, 400);

  const { data, isLoading } = trpc.cases.list.useQuery({
    search: debouncedSearch || undefined,
    classification: classification || undefined,
    state: state || undefined,
    limit: LIMIT,
    offset,
  });

  return (
    <PublicLayout>
      <section className="gradient-institutional text-white py-12">
        <div className="container">
          <div className="text-xs font-semibold uppercase tracking-widest text-orange-200 mb-3">Conteúdo</div>
          <h1 className="text-3xl font-bold mb-3 text-white">Casos e Experiências</h1>
          <p className="text-orange-100 max-w-2xl leading-relaxed">
            Relatos tratados editorialmente sobre a aplicação prática da normativa, publicados em formato
            técnico, padronizado e impessoal.
          </p>
        </div>
      </section>

      <section className="py-10 bg-section-alt border-b border-border">
        <div className="container">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Buscar casos..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-white" />
            </div>
            <Select value={classification} onValueChange={v => { setClassification(v === "all" ? "" : v); setOffset(0); }}>
              <SelectTrigger className="w-full sm:w-52 bg-white">
                <SelectValue placeholder="Classificação" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as classificações</SelectItem>
                <SelectItem value="desafio_interpretativo">Desafio Interpretativo</SelectItem>
                <SelectItem value="boa_pratica">Boa Prática</SelectItem>
                <SelectItem value="demanda_uniformizacao">Demanda Uniformização</SelectItem>
              </SelectContent>
            </Select>
            <Select value={state} onValueChange={v => { setState(v === "all" ? "" : v); setOffset(0); }}>
              <SelectTrigger className="w-full sm:w-36 bg-white">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os estados</SelectItem>
                {STATES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="container">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-48 bg-section-alt rounded-xl animate-pulse" />
              ))}
            </div>
          ) : data && data.items.length > 0 ? (
            <>
              <p className="text-sm text-muted-foreground mb-6">{data.total} caso{data.total !== 1 ? "s" : ""} encontrado{data.total !== 1 ? "s" : ""}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.items.map((c) => (
                  <Link key={c.id} href={`/casos/${c.slug}`}>
                    <Card className="h-full card-hover cursor-pointer border-border">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${
                            c.classification === "desafio_interpretativo" ? "badge-desafio" :
                            c.classification === "boa_pratica" ? "badge-boa-pratica" : "badge-uniformizacao"
                          }`}>
                            {CLASSIFICATION_LABELS[c.classification]}
                          </span>
                          {c.state && <span className="text-xs text-muted-foreground">{c.state}</span>}
                        </div>
                        <CardTitle className="text-base font-semibold leading-snug line-clamp-2">{c.title}</CardTitle>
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
              {data.total > LIMIT && (
                <div className="flex justify-center gap-3 mt-8">
                  <Button variant="outline" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - LIMIT))}>
                    <ArrowLeft className="w-4 h-4 mr-1" /> Anterior
                  </Button>
                  <span className="text-sm text-muted-foreground self-center">
                    {Math.floor(offset / LIMIT) + 1} / {Math.ceil(data.total / LIMIT)}
                  </span>
                  <Button variant="outline" disabled={offset + LIMIT >= data.total} onClick={() => setOffset(offset + LIMIT)}>
                    Próxima <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16">
              <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Nenhum caso encontrado</h3>
              <p className="text-muted-foreground text-sm mb-6">Os primeiros casos serão publicados em breve.</p>
              <Link href="/contribuicao">
                <Button className="bg-primary text-white">Enviar uma contribuição</Button>
              </Link>
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}

export function CasoDetalhe({ params }: { params: { slug: string } }) {
  const { data: c, isLoading } = trpc.cases.getBySlug.useQuery({ slug: params.slug });

  if (isLoading) return (
    <PublicLayout>
      <div className="container py-16 max-w-4xl">
        <div className="h-8 bg-section-alt rounded animate-pulse mb-4 w-1/2" />
        <div className="space-y-3">
          {[...Array(6)].map((_, i) => <div key={i} className="h-4 bg-section-alt rounded animate-pulse" />)}
        </div>
      </div>
    </PublicLayout>
  );

  if (!c) return (
    <PublicLayout>
      <div className="container py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Caso não encontrado</h1>
        <Link href="/casos"><Button variant="outline">Voltar aos casos</Button></Link>
      </div>
    </PublicLayout>
  );

  return (
    <PublicLayout>
      <section className="gradient-institutional text-white py-12">
        <div className="container max-w-4xl">
          <Link href="/casos" className="inline-flex items-center gap-1 text-orange-200 hover:text-white text-sm mb-4 transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" /> Casos e Experiências
          </Link>
          <div className="flex flex-wrap gap-2 mb-4">
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full border bg-white/10 border-white/20 text-white`}>
              {CLASSIFICATION_LABELS[c.classification] ?? c.classification}
            </span>
            {c.theme && <span className="text-xs px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-orange-100">{c.theme}</span>}
            {c.state && <span className="text-xs px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-orange-100">{c.state}</span>}
          </div>
          <h1 className="text-3xl font-bold text-white leading-tight">{c.title}</h1>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="container max-w-4xl">
          {/* Resumo */}
          <div className="bg-section-alt border border-border rounded-xl p-6 mb-8">
            <h2 className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">Resumo</h2>
            <p className="text-foreground leading-relaxed">{c.summary}</p>
          </div>

          <div className="space-y-8">
            {[
              { label: "Contexto", content: c.context },
              { label: "Ponto Interpretativo em Discussão", content: c.interpretativePoint },
              { label: "Relação com a Normativa", content: c.normativeRelation },
              { label: "Impactos Práticos", content: c.practicalImpacts },
              { label: "Lição Aprendida", content: c.lessonLearned },
            ].map(({ label, content }) => (
              <div key={label}>
                <h2 className="text-base font-semibold text-foreground border-b border-border pb-2 mb-4">{label}</h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{content}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 pt-8 border-t border-border">
            <div className="flex items-center justify-between">
              <Link href="/casos">
                <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white">
                  <ArrowLeft className="w-4 h-4 mr-2" /> Voltar aos casos
                </Button>
              </Link>
              <Link href="/contribuicao">
                <Button className="bg-primary text-white">Enviar contribuição</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
