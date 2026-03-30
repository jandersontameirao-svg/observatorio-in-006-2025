import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Sobre from "./pages/Sobre";
import Contribuicao from "./pages/Contribuicao";
import { CasosPage, CasoDetalhe } from "./pages/Casos";
import { BoasPraticasPage, BoaPraticaDetalhe } from "./pages/BoasPraticas";
import {
  TemasPage,
  RelatoriosPage,
  DiretrizesPage,
  ContatoPage,
  EstatisticasPage,
} from "./pages/OutrasPages";
import {
  AdminContribuicoesPage,
  AdminContribuicaoDetalhePage,
} from "./pages/AdminContribuicoes";
import {
  AdminDashboard,
  AdminCasos,
  AdminNovoCaso,
  AdminEditarCaso,
  AdminBoasPraticas,
  AdminNovaBoaPratica,
  AdminEditarBoaPratica,
  AdminTemas,
  AdminRelatorios,
  AdminNovoRelatorio,
  AdminEstatisticas,
} from "./pages/Admin";

// Página de busca inline
import { useState } from "react";
import { useLocation } from "wouter";
import PublicLayout from "./components/PublicLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Search, BookOpen, CheckCircle, Tag, FileText } from "lucide-react";
import { Link } from "wouter";

function BuscaPage() {
  const [, navigate] = useLocation();
  const params = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [submitted, setSubmitted] = useState(!!params.get("q"));
  const [searchQuery, setSearchQuery] = useState(params.get("q") ?? "");

  const { data, isLoading } = trpc.search.global.useQuery(
    { query: searchQuery },
    { enabled: submitted && searchQuery.length >= 2 }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length >= 2) {
      setSearchQuery(query.trim());
      setSubmitted(true);
      navigate(`/busca?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const total = (data?.cases?.length ?? 0) + (data?.goodPractices?.length ?? 0) + (data?.themes?.length ?? 0) + (data?.reports?.length ?? 0);

  return (
    <PublicLayout>
      <section className="gradient-institutional text-white py-12">
        <div className="container">
          <h1 className="text-3xl font-bold mb-4 text-white">Busca</h1>
          <form onSubmit={handleSearch} className="flex gap-3 max-w-xl">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar casos, boas práticas, temas..." className="pl-9 bg-white text-foreground" />
            </div>
            <Button type="submit" className="bg-accent-gold text-white hover:bg-accent-gold/90">Buscar</Button>
          </form>
        </div>
      </section>
      <section className="py-12 bg-white">
        <div className="container max-w-4xl">
          {isLoading ? (
            <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-20 bg-section-alt rounded-xl animate-pulse" />)}</div>
          ) : submitted && data ? (
            <>
              <p className="text-sm text-muted-foreground mb-6">{total} resultado(s) para "<strong>{searchQuery}</strong>"</p>
              {data.cases && data.cases.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-base font-bold text-foreground mb-3 flex items-center gap-2"><BookOpen className="w-4 h-4 text-primary" /> Casos e Experiências</h2>
                  <div className="space-y-2">
                    {data.cases.map((c: any) => (
                      <Link key={c.id} href={`/casos/${c.slug}`}>
                        <Card className="border-border card-hover cursor-pointer"><CardContent className="p-4"><p className="text-sm font-semibold text-foreground">{c.title}</p><p className="text-xs text-muted-foreground mt-1 line-clamp-2">{c.summary}</p></CardContent></Card>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {data.goodPractices && data.goodPractices.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-base font-bold text-foreground mb-3 flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-600" /> Boas Práticas</h2>
                  <div className="space-y-2">
                    {data.goodPractices.map((gp: any) => (
                      <Link key={gp.id} href={`/boas-praticas/${gp.slug}`}>
                        <Card className="border-border card-hover cursor-pointer"><CardContent className="p-4"><p className="text-sm font-semibold text-foreground">{gp.title}</p><p className="text-xs text-muted-foreground mt-1 line-clamp-2">{gp.summary}</p></CardContent></Card>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {data.themes && data.themes.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-base font-bold text-foreground mb-3 flex items-center gap-2"><Tag className="w-4 h-4 text-primary" /> Temas Recorrentes</h2>
                  <div className="space-y-2">
                    {data.themes.map((t: any) => (
                      <Link key={t.id} href={`/temas`}>
                        <Card className="border-border card-hover cursor-pointer"><CardContent className="p-4"><p className="text-sm font-semibold text-foreground">{t.title}</p><p className="text-xs text-muted-foreground mt-1 line-clamp-2">{t.description}</p></CardContent></Card>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {data.reports && data.reports.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-base font-bold text-foreground mb-3 flex items-center gap-2"><FileText className="w-4 h-4 text-primary" /> Relatórios</h2>
                  <div className="space-y-2">
                    {data.reports.map((r: any) => (
                      <Link key={r.id} href={`/relatorios`}>
                        <Card className="border-border card-hover cursor-pointer"><CardContent className="p-4"><p className="text-sm font-semibold text-foreground">{r.title}</p><p className="text-xs text-muted-foreground mt-1 line-clamp-2">{r.summary}</p></CardContent></Card>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {total === 0 && (
                <div className="text-center py-16">
                  <Search className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">Nenhum resultado encontrado para "<strong>{searchQuery}</strong>".</p>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16">
              <Search className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">Digite um termo para buscar no acervo.</p>
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}

function Router() {
  return (
    <Switch>
      {/* Páginas públicas */}
      <Route path="/" component={Home} />
      <Route path="/sobre" component={Sobre} />
      <Route path="/contribuicao" component={Contribuicao} />
      <Route path="/casos" component={CasosPage} />
      <Route path="/casos/:slug" component={CasoDetalhe} />
      <Route path="/boas-praticas" component={BoasPraticasPage} />
      <Route path="/boas-praticas/:slug" component={BoaPraticaDetalhe} />
      <Route path="/temas" component={TemasPage} />
      <Route path="/relatorios" component={RelatoriosPage} />
      <Route path="/diretrizes" component={DiretrizesPage} />
      <Route path="/contato" component={ContatoPage} />
      <Route path="/estatisticas" component={EstatisticasPage} />
      <Route path="/busca" component={BuscaPage} />

      {/* Painel administrativo */}
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/contribuicoes" component={AdminContribuicoesPage} />
      <Route path="/admin/contribuicoes/:id" component={AdminContribuicaoDetalhePage} />
      <Route path="/admin/casos" component={AdminCasos} />
      <Route path="/admin/casos/novo" component={AdminNovoCaso} />
      <Route path="/admin/casos/:id/editar" component={AdminEditarCaso} />
      <Route path="/admin/boas-praticas" component={AdminBoasPraticas} />
      <Route path="/admin/boas-praticas/novo" component={AdminNovaBoaPratica} />
      <Route path="/admin/boas-praticas/:id/editar" component={AdminEditarBoaPratica} />
      <Route path="/admin/temas" component={AdminTemas} />
      <Route path="/admin/relatorios" component={AdminRelatorios} />
      <Route path="/admin/relatorios/novo" component={AdminNovoRelatorio} />
      <Route path="/admin/estatisticas" component={AdminEstatisticas} />

      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster richColors position="top-right" />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
