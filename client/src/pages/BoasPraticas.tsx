import { useState } from "react";
import { Link } from "wouter";
import { CheckCircle, Search, ChevronRight, ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import PublicLayout from "@/components/PublicLayout";
import { trpc } from "@/lib/trpc";
import { useDebounce } from "@/hooks/useDebounce";

const STATES = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];

export function BoasPraticasPage() {
  const [search, setSearch] = useState("");
  const [state, setState] = useState("");
  const [offset, setOffset] = useState(0);
  const LIMIT = 12;
  const debouncedSearch = useDebounce(search, 400);

  const { data, isLoading } = trpc.goodPractices.list.useQuery({
    search: debouncedSearch || undefined,
    state: state || undefined,
    limit: LIMIT,
    offset,
  });

  return (
    <PublicLayout>
      <section className="gradient-institutional text-white py-12">
        <div className="container">
          <div className="text-xs font-semibold uppercase tracking-widest text-orange-200 mb-3">Conteúdo</div>
          <h1 className="text-3xl font-bold mb-3 text-white">Boas Práticas</h1>
          <p className="text-orange-100 max-w-2xl leading-relaxed">
            Experiências bem-sucedidas, soluções adequadas e práticas administrativas que contribuem
            para maior previsibilidade e segurança jurídica.
          </p>
        </div>
      </section>

      <section className="py-8 bg-section-alt border-b border-border">
        <div className="container">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Buscar boas práticas..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-white" />
            </div>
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
              {[...Array(6)].map((_, i) => <div key={i} className="h-48 bg-section-alt rounded-xl animate-pulse" />)}
            </div>
          ) : data && data.items.length > 0 ? (
            <>
              <p className="text-sm text-muted-foreground mb-6">{data.total} boa{data.total !== 1 ? "s" : ""} prática{data.total !== 1 ? "s" : ""} encontrada{data.total !== 1 ? "s" : ""}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.items.map((gp) => (
                  <Link key={gp.id} href={`/boas-praticas/${gp.slug}`}>
                    <Card className="h-full card-hover cursor-pointer border-border">
                      <CardHeader className="pb-3">
                        <span className="badge-boa-pratica w-fit mb-2">Boa Prática</span>
                        <CardTitle className="text-base font-semibold leading-snug line-clamp-2">{gp.title}</CardTitle>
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
            </>
          ) : (
            <div className="text-center py-16">
              <CheckCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Nenhuma boa prática publicada ainda</h3>
              <p className="text-muted-foreground text-sm mb-6">Contribua com uma boa prática que você observou.</p>
              <Link href="/contribuicao"><Button className="bg-primary text-white">Enviar contribuição</Button></Link>
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}

export function BoaPraticaDetalhe({ params }: { params: { slug: string } }) {
  const { data: gp, isLoading } = trpc.goodPractices.getBySlug.useQuery({ slug: params.slug });

  if (isLoading) return <PublicLayout><div className="container py-16 max-w-4xl"><div className="h-8 bg-section-alt rounded animate-pulse mb-4 w-1/2" /></div></PublicLayout>;
  if (!gp) return <PublicLayout><div className="container py-16 text-center"><h1 className="text-2xl font-bold mb-4">Não encontrado</h1><Link href="/boas-praticas"><Button variant="outline">Voltar</Button></Link></div></PublicLayout>;

  return (
    <PublicLayout>
      <section className="gradient-institutional text-white py-12">
        <div className="container max-w-4xl">
          <Link href="/boas-praticas" className="inline-flex items-center gap-1 text-orange-200 hover:text-white text-sm mb-4 transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" /> Boas Práticas
          </Link>
          <span className="badge-boa-pratica mb-4 inline-block">Boa Prática</span>
          <h1 className="text-3xl font-bold text-white leading-tight">{gp.title}</h1>
        </div>
      </section>
      <section className="py-12 bg-white">
        <div className="container max-w-4xl">
          <div className="bg-section-alt border border-border rounded-xl p-6 mb-8">
            <h2 className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">Resumo</h2>
            <p className="text-foreground leading-relaxed">{gp.summary}</p>
          </div>
          <div className="space-y-8">
            <div>
              <h2 className="text-base font-semibold text-foreground border-b border-border pb-2 mb-4">Descrição</h2>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{gp.description}</p>
            </div>
            {gp.context && <div><h2 className="text-base font-semibold text-foreground border-b border-border pb-2 mb-4">Contexto</h2><p className="text-muted-foreground leading-relaxed whitespace-pre-line">{gp.context}</p></div>}
            {gp.results && <div><h2 className="text-base font-semibold text-foreground border-b border-border pb-2 mb-4">Resultados Observados</h2><p className="text-muted-foreground leading-relaxed whitespace-pre-line">{gp.results}</p></div>}
            {gp.applicability && <div><h2 className="text-base font-semibold text-foreground border-b border-border pb-2 mb-4">Aplicabilidade</h2><p className="text-muted-foreground leading-relaxed whitespace-pre-line">{gp.applicability}</p></div>}
          </div>
          <div className="mt-10 pt-8 border-t border-border flex items-center justify-between">
            <Link href="/boas-praticas"><Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white"><ArrowLeft className="w-4 h-4 mr-2" /> Voltar</Button></Link>
            <Link href="/contribuicao"><Button className="bg-primary text-white">Enviar contribuição</Button></Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
