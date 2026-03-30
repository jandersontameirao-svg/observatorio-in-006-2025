import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import {
  Send, Eye, Check, X, Clock, Search, Filter, Download, ChevronLeft, ChevronRight,
  ArrowLeft, User, Mail, Building2, Briefcase, Phone, MapPin, FileText,
  AlertCircle, CheckCircle2, Tag, Calendar, Paperclip, MessageSquare,
  BarChart3, TrendingUp, Users, RefreshCw, ExternalLink, Plus, Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

// ─── Labels ──────────────────────────────────────────────────────────────────
const NATURE_LABELS: Record<string, string> = {
  divergencia_interpretativa: "Divergência Interpretativa",
  exigencia_incompativel: "Exigência Incompatível",
  duvida_recorrente: "Dúvida Recorrente",
  boa_pratica: "Boa Prática",
  fluxo_eficiente: "Fluxo Eficiente",
  sugestao_uniformizacao: "Sugestão de Uniformização",
  outro: "Outro",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendente",
  under_review: "Em Análise",
  approved: "Aprovada",
  rejected: "Rejeitada",
  published: "Publicada",
};

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800 border-amber-300",
  under_review: "bg-orange-100 text-blue-800 border-blue-300",
  approved: "bg-emerald-100 text-emerald-800 border-emerald-300",
  rejected: "bg-red-100 text-red-800 border-red-300",
  published: "bg-purple-100 text-purple-800 border-purple-300",
};

const NATURE_COLORS: Record<string, string> = {
  divergencia_interpretativa: "bg-orange-100 text-orange-800 border-orange-300",
  exigencia_incompativel: "bg-red-100 text-red-800 border-red-300",
  duvida_recorrente: "bg-yellow-100 text-yellow-800 border-yellow-300",
  boa_pratica: "bg-emerald-100 text-emerald-800 border-emerald-300",
  fluxo_eficiente: "bg-teal-100 text-teal-800 border-teal-300",
  sugestao_uniformizacao: "bg-orange-100 text-blue-800 border-blue-300",
  outro: "bg-gray-100 text-gray-800 border-gray-300",
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${STATUS_COLORS[status] ?? "bg-gray-100 text-gray-800"}`}>
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}

function NatureBadge({ nature }: { nature: string }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${NATURE_COLORS[nature] ?? "bg-gray-100 text-gray-800"}`}>
      {NATURE_LABELS[nature] ?? nature}
    </span>
  );
}

function ModeBadge({ mode }: { mode: string }) {
  return mode === "identified" ? (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-600 text-white">
      <User className="w-3 h-3" /> Identificada
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-500 text-white">
      <User className="w-3 h-3" /> Anônima
    </span>
  );
}

function formatDate(d: Date | string | null | undefined) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

// ─── Layout de Admin ──────────────────────────────────────────────────────────
function AdminLayout({ children, title }: { children: React.ReactNode; title: string }) {
  const { user, isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();
  const logoutMutation = trpc.auth.logout.useMutation({ onSuccess: () => navigate("/") });

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">Verificando autenticação...</p>
      </div>
    </div>
  );

  if (!isAuthenticated) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center max-w-sm">
        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <Users className="w-6 h-6 text-primary" />
        </div>
        <h1 className="text-xl font-bold mb-2">Acesso Restrito</h1>
        <p className="text-muted-foreground text-sm mb-6">Faça login para acessar o painel administrativo.</p>
        <a href={getLoginUrl()}><Button className="bg-primary text-white">Fazer Login</Button></a>
      </div>
    </div>
  );

  if (user?.role !== "admin") return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center max-w-sm">
        <h1 className="text-xl font-bold mb-2">Acesso não autorizado</h1>
        <p className="text-muted-foreground text-sm mb-6">Você não tem permissão para acessar esta área.</p>
        <Link href="/"><Button variant="outline">Voltar ao site</Button></Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top bar */}
      <div className="bg-[oklch(0.22_0.06_38)] text-white px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded gradient-institutional flex items-center justify-center">
            <span className="text-white font-bold text-xs">OB</span>
          </div>
          <span className="text-sm font-semibold">Observatório Normativo da ABAP</span>
          <span className="text-orange-300 text-xs hidden sm:block">/ Painel Administrativo</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/" className="text-xs text-orange-300 hover:text-white transition-colors flex items-center gap-1">
            <ExternalLink className="w-3 h-3" /> Ver site
          </Link>
          <Link href="/admin" className="text-xs text-orange-300 hover:text-white transition-colors">
            Dashboard
          </Link>
          <span className="text-xs text-orange-200 hidden sm:block">{user?.name}</span>
          <button
            onClick={() => logoutMutation.mutate()}
            className="text-xs text-orange-300 hover:text-red-300 transition-colors"
          >
            Sair
          </button>
        </div>
      </div>

      {/* Breadcrumb + title */}
      <div className="bg-white border-b border-border px-6 py-4">
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
          <Link href="/admin" className="hover:text-primary transition-colors">Dashboard</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-foreground font-medium">Contribuições</span>
        </div>
        <h1 className="text-xl font-bold text-foreground">{title}</h1>
      </div>

      <main className="p-6 max-w-screen-xl mx-auto">{children}</main>
    </div>
  );
}

// ─── Painel de Estatísticas ───────────────────────────────────────────────────
function ContribuicoesStats() {
  const { data: stats } = trpc.stats.get.useQuery();

  const statCards = [
    { label: "Total Recebidas", value: stats?.totalContributions ?? 0, icon: Send, color: "text-slate-700", bg: "bg-slate-100" },
    { label: "Pendentes", value: stats?.pendingContributions ?? 0, icon: Clock, color: "text-amber-700", bg: "bg-amber-50", highlight: (stats?.pendingContributions ?? 0) > 0 },
    { label: "Em Análise", value: stats?.underReviewContributions ?? 0, icon: RefreshCw, color: "text-blue-700", bg: "bg-orange-50" },
    { label: "Aprovadas", value: stats?.approvedContributions ?? 0, icon: CheckCircle2, color: "text-emerald-700", bg: "bg-emerald-50" },
    { label: "Rejeitadas", value: stats?.rejectedContributions ?? 0, icon: X, color: "text-red-700", bg: "bg-red-50" },
    { label: "Publicadas", value: stats?.publishedContributions ?? 0, icon: BarChart3, color: "text-purple-700", bg: "bg-purple-50" },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
      {statCards.map((s) => (
        <Card key={s.label} className={`border-border ${s.highlight ? "border-amber-300 ring-1 ring-amber-200" : ""}`}>
          <CardContent className="p-4">
            <div className={`w-8 h-8 rounded-lg ${s.bg} flex items-center justify-center mb-2`}>
              <s.icon className={`w-4 h-4 ${s.color}`} />
            </div>
            <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-muted-foreground leading-tight mt-0.5">{s.label}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ─── Listagem de Contribuições ────────────────────────────────────────────────
const LIMIT = 15;

export function AdminContribuicoesPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [mode, setMode] = useState("");
  const [nature, setNature] = useState("");
  const [state, setState] = useState("");
  const [offset, setOffset] = useState(0);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const utils = trpc.useUtils();

  const { data, isLoading, refetch } = trpc.contributions.list.useQuery({
    status: status || undefined,
    natureType: nature || undefined,
    state: state || undefined,
    search: search || undefined,
    limit: LIMIT,
    offset,
  });

  const updateStatus = trpc.contributions.updateStatus.useMutation({
    onSuccess: () => {
      utils.contributions.list.invalidate();
      utils.stats.get.invalidate();
      toast.success("Status atualizado com sucesso.");
    },
    onError: () => toast.error("Erro ao atualizar status."),
  });

  // Filtro por modo no cliente (o backend não tem esse filtro ainda)
  const filteredItems = useMemo(() => {
    if (!data?.items) return [];
    if (!mode) return data.items;
    return data.items.filter((c) => c.contributionMode === mode);
  }, [data?.items, mode]);

  const totalPages = Math.ceil((data?.total ?? 0) / LIMIT);
  const currentPage = Math.floor(offset / LIMIT) + 1;

  const hasActiveFilters = status || mode || nature || state || search;

  function clearFilters() {
    setSearch(""); setStatus(""); setMode(""); setNature(""); setState(""); setOffset(0);
  }

  function exportCSV() {
    if (!data?.items) return;
    const headers = ["ID", "Modo", "Status", "Natureza", "Nome", "E-mail", "Organização", "Estado", "Tema", "Data"];
    const rows = data.items.map((c) => [
      c.id,
      c.contributionMode === "identified" ? "Identificada" : "Anônima",
      STATUS_LABELS[c.status] ?? c.status,
      NATURE_LABELS[c.natureType] ?? c.natureType,
      c.contributorName ?? "—",
      c.contributorEmail ?? "—",
      c.contributorOrg ?? "—",
      c.state ?? "—",
      c.mainTheme ?? "—",
      formatDate(c.createdAt),
    ]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `contribuicoes-${new Date().toISOString().split("T")[0]}.csv`;
    a.click(); URL.revokeObjectURL(url);
    toast.success("CSV exportado com sucesso.");
  }

  return (
    <AdminLayout title="Gestão de Contribuições">
      {/* Estatísticas */}
      <ContribuicoesStats />

      {/* Filtros e ações */}
      <Card className="border-border mb-4">
        <CardContent className="p-4">
          <div className="flex flex-col gap-3">
            {/* Busca */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por descrição, organização, tema..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setOffset(0); }}
                className="pl-9 bg-white"
              />
            </div>

            {/* Filtros */}
            <div className="flex flex-wrap gap-2 items-center">
              <Filter className="w-4 h-4 text-muted-foreground shrink-0" />

              <Select value={status} onValueChange={(v) => { setStatus(v === "all" ? "" : v); setOffset(0); }}>
                <SelectTrigger className="w-40 bg-white text-sm h-8">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os status</SelectItem>
                  <SelectItem value="pending">Pendente</SelectItem>
                  <SelectItem value="under_review">Em Análise</SelectItem>
                  <SelectItem value="approved">Aprovada</SelectItem>
                  <SelectItem value="rejected">Rejeitada</SelectItem>
                  <SelectItem value="published">Publicada</SelectItem>
                </SelectContent>
              </Select>

              <Select value={mode} onValueChange={(v) => { setMode(v === "all" ? "" : v); setOffset(0); }}>
                <SelectTrigger className="w-40 bg-white text-sm h-8">
                  <SelectValue placeholder="Modo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os modos</SelectItem>
                  <SelectItem value="identified">Identificada</SelectItem>
                  <SelectItem value="anonymous">Anônima</SelectItem>
                </SelectContent>
              </Select>

              <Select value={nature} onValueChange={(v) => { setNature(v === "all" ? "" : v); setOffset(0); }}>
                <SelectTrigger className="w-52 bg-white text-sm h-8">
                  <SelectValue placeholder="Natureza" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as naturezas</SelectItem>
                  {Object.entries(NATURE_LABELS).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={state} onValueChange={(v) => { setState(v === "all" ? "" : v); setOffset(0); }}>
                <SelectTrigger className="w-32 bg-white text-sm h-8">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os estados</SelectItem>
                  {["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"].map((uf) => (
                    <SelectItem key={uf} value={uf}>{uf}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="h-8 text-xs text-muted-foreground hover:text-foreground gap-1">
                  <X className="w-3 h-3" /> Limpar filtros
                </Button>
              )}

              <div className="ml-auto flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => refetch()} className="h-8 gap-1 text-xs">
                  <RefreshCw className="w-3 h-3" /> Atualizar
                </Button>
                <Button variant="outline" size="sm" onClick={exportCSV} className="h-8 gap-1 text-xs">
                  <Download className="w-3 h-3" /> Exportar CSV
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Resultado */}
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-muted-foreground">
          {isLoading ? "Carregando..." : `${data?.total ?? 0} contribuição(ões) encontrada(s)`}
          {hasActiveFilters && " com os filtros aplicados"}
        </p>
        {data && data.total > 0 && (
          <p className="text-xs text-muted-foreground">Página {currentPage} de {totalPages}</p>
        )}
      </div>

      {/* Listagem */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-24 bg-white rounded-xl animate-pulse border border-border" />
          ))}
        </div>
      ) : filteredItems.length > 0 ? (
        <div className="space-y-2">
          {filteredItems.map((c) => (
            <Card
              key={c.id}
              className={`border-border hover:border-primary/40 transition-colors cursor-pointer ${
                c.contributionMode === "identified" && c.status === "pending"
                  ? "border-l-4 border-l-blue-500"
                  : ""
              }`}
              onClick={() => setSelectedId(c.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  {/* Número e modo */}
                  <div className="shrink-0 text-center">
                    <div className="text-xs font-mono text-muted-foreground">#{c.id}</div>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center mt-1 ${
                      c.contributionMode === "identified" ? "bg-orange-100" : "bg-gray-100"
                    }`}>
                      <User className={`w-4 h-4 ${c.contributionMode === "identified" ? "text-blue-600" : "text-gray-500"}`} />
                    </div>
                  </div>

                  {/* Conteúdo principal */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <StatusBadge status={c.status} />
                      <NatureBadge nature={c.natureType} />
                      <ModeBadge mode={c.contributionMode} />
                      {c.state && (
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="w-3 h-3" /> {c.state}
                        </span>
                      )}
                      {c.mainTheme && (
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Tag className="w-3 h-3" /> {c.mainTheme}
                        </span>
                      )}
                    </div>

                    {c.contributionMode === "identified" && c.contributorName ? (
                      <p className="text-sm font-semibold text-foreground mb-1">
                        {c.contributorName}
                        {c.contributorOrg && <span className="text-muted-foreground font-normal"> — {c.contributorOrg}</span>}
                      </p>
                    ) : (
                      <p className="text-sm font-semibold text-muted-foreground mb-1 italic">Contribuinte anônimo</p>
                    )}

                    <p className="text-sm text-muted-foreground line-clamp-2">{c.description}</p>

                    {c.contributionMode === "identified" && c.status === "pending" && (
                      <div className="mt-2 flex items-center gap-1 text-xs text-blue-600 font-medium">
                        <AlertCircle className="w-3 h-3" /> Aguarda resposta técnica individualizada
                      </div>
                    )}
                  </div>

                  {/* Data e ações rápidas */}
                  <div className="shrink-0 text-right">
                    <p className="text-xs text-muted-foreground mb-3">
                      <Calendar className="w-3 h-3 inline mr-1" />
                      {new Date(c.createdAt).toLocaleDateString("pt-BR")}
                    </p>
                    <div className="flex flex-col gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs h-7 gap-1"
                        onClick={(e) => { e.stopPropagation(); setSelectedId(c.id); }}
                      >
                        <Eye className="w-3 h-3" /> Revisar
                      </Button>
                      {c.status === "pending" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-xs h-7 gap-1 text-blue-700 border-blue-300 hover:bg-orange-50"
                          onClick={(e) => { e.stopPropagation(); updateStatus.mutate({ id: c.id, status: "under_review" }); }}
                        >
                          <Clock className="w-3 h-3" /> Iniciar análise
                        </Button>
                      )}
                      {(c.status === "pending" || c.status === "under_review") && (
                        <>
                          <Button
                            size="sm"
                            className="text-xs h-7 gap-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                            onClick={(e) => { e.stopPropagation(); updateStatus.mutate({ id: c.id, status: "approved" }); }}
                          >
                            <Check className="w-3 h-3" /> Aprovar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-xs h-7 gap-1 text-red-700 border-red-300 hover:bg-red-50"
                            onClick={(e) => { e.stopPropagation(); updateStatus.mutate({ id: c.id, status: "rejected" }); }}
                          >
                            <X className="w-3 h-3" /> Rejeitar
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-xl border border-border">
          <Send className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-40" />
          <p className="text-base font-medium text-foreground mb-1">Nenhuma contribuição encontrada</p>
          <p className="text-sm text-muted-foreground">
            {hasActiveFilters ? "Tente ajustar os filtros de busca." : "As contribuições enviadas pelo formulário aparecerão aqui."}
          </p>
          {hasActiveFilters && (
            <Button variant="outline" size="sm" onClick={clearFilters} className="mt-4">
              Limpar filtros
            </Button>
          )}
        </div>
      )}

      {/* Paginação */}
      {data && data.total > LIMIT && (
        <div className="flex items-center justify-center gap-3 mt-6">
          <Button
            variant="outline"
            size="sm"
            disabled={offset === 0}
            onClick={() => setOffset(Math.max(0, offset - LIMIT))}
            className="gap-1"
          >
            <ChevronLeft className="w-4 h-4" /> Anterior
          </Button>
          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
              const page = i + 1;
              return (
                <button
                  key={page}
                  onClick={() => setOffset((page - 1) * LIMIT)}
                  className={`w-8 h-8 rounded text-sm font-medium transition-colors ${
                    page === currentPage
                      ? "bg-primary text-white"
                      : "text-muted-foreground hover:bg-accent"
                  }`}
                >
                  {page}
                </button>
              );
            })}
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={offset + LIMIT >= (data?.total ?? 0)}
            onClick={() => setOffset(offset + LIMIT)}
            className="gap-1"
          >
            Próxima <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Modal de detalhe */}
      {selectedId !== null && (
        <ContribuicaoDetalheModal
          id={selectedId}
          onClose={() => setSelectedId(null)}
          onStatusChange={() => {
            utils.contributions.list.invalidate();
            utils.stats.get.invalidate();
          }}
        />
      )}
    </AdminLayout>
  );
}

// ─── Modal de Detalhe ─────────────────────────────────────────────────────────
function ContribuicaoDetalheModal({
  id,
  onClose,
  onStatusChange,
}: {
  id: number;
  onClose: () => void;
  onStatusChange: () => void;
}) {
  const [adminNote, setAdminNote] = useState("");
  const [showNoteField, setShowNoteField] = useState(false);

  const { data: c, isLoading } = trpc.contributions.getById.useQuery({ id });
  const attachs = c?.attachments;

  const updateStatus = trpc.contributions.updateStatus.useMutation({
    onSuccess: () => {
      onStatusChange();
      toast.success("Status atualizado com sucesso.");
    },
    onError: () => toast.error("Erro ao atualizar status."),
  });

  function handleStatusChange(newStatus: "pending" | "under_review" | "approved" | "rejected" | "published") {
    updateStatus.mutate({ id, status: newStatus, adminNotes: adminNote || undefined });
    setShowNoteField(false);
    setAdminNote("");
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        {isLoading ? (
          <div className="py-10 text-center">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : !c ? (
          <div className="py-10 text-center text-muted-foreground">Contribuição não encontrada.</div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3 flex-wrap">
                <span>Contribuição #{c.id}</span>
                <StatusBadge status={c.status} />
                <ModeBadge mode={c.contributionMode} />
              </DialogTitle>
            </DialogHeader>

            <Tabs defaultValue="conteudo">
              <TabsList className="w-full">
                <TabsTrigger value="conteudo" className="flex-1">Conteúdo</TabsTrigger>
                <TabsTrigger value="identificacao" className="flex-1">
                  Identificação
                  {c.contributionMode === "identified" && (
                    <span className="ml-1 w-2 h-2 rounded-full bg-orange-500 inline-block" />
                  )}
                </TabsTrigger>
                <TabsTrigger value="contexto" className="flex-1">Contexto</TabsTrigger>
                <TabsTrigger value="curadoria" className="flex-1">Curadoria</TabsTrigger>
              </TabsList>

              {/* Aba: Conteúdo */}
              <TabsContent value="conteudo" className="space-y-4 mt-4">
                <div>
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Natureza da Contribuição</Label>
                  <div className="mt-1"><NatureBadge nature={c.natureType} /></div>
                </div>
                <Separator />
                <div>
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Descrição</Label>
                  <p className="mt-2 text-sm text-foreground leading-relaxed whitespace-pre-line bg-slate-50 rounded-lg p-4 border border-border">{c.description}</p>
                </div>
                {c.interpretationAdopted && (
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Interpretação Adotada</Label>
                    <p className="mt-2 text-sm text-foreground leading-relaxed whitespace-pre-line bg-slate-50 rounded-lg p-4 border border-border">{c.interpretationAdopted}</p>
                  </div>
                )}
                {c.normativePoint && (
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Ponto Normativo</Label>
                    <p className="mt-2 text-sm text-foreground leading-relaxed whitespace-pre-line bg-slate-50 rounded-lg p-4 border border-border">{c.normativePoint}</p>
                  </div>
                )}
                {c.practicalImpacts && (
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Impactos Práticos</Label>
                    <p className="mt-2 text-sm text-foreground leading-relaxed whitespace-pre-line bg-slate-50 rounded-lg p-4 border border-border">{c.practicalImpacts}</p>
                  </div>
                )}
                {c.solutionFound && (
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Solução Encontrada</Label>
                    <p className="mt-2 text-sm text-foreground leading-relaxed whitespace-pre-line bg-slate-50 rounded-lg p-4 border border-border">{c.solutionFound}</p>
                  </div>
                )}
                {/* Anexos */}
                {attachs && attachs.length > 0 && (
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Anexos ({attachs.length})</Label>
                    <div className="mt-2 space-y-2">
                      {attachs.map((a) => (
                        <a
                          key={a.id}
                          href={a.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 p-3 rounded-lg border border-border hover:bg-accent transition-colors text-sm"
                        >
                          <Paperclip className="w-4 h-4 text-muted-foreground shrink-0" />
                          <span className="flex-1 truncate">{a.fileName}</span>
                          <ExternalLink className="w-3 h-3 text-muted-foreground shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>

              {/* Aba: Identificação */}
              <TabsContent value="identificacao" className="mt-4">
                {c.contributionMode === "identified" ? (
                  <div className="space-y-4">
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-blue-800">Contribuição Identificada</p>
                        <p className="text-xs text-blue-700 mt-1">Esta contribuição exige resposta técnica individualizada ao contribuinte. Os dados abaixo são confidenciais e não devem ser publicados.</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        { icon: User, label: "Nome completo", value: c.contributorName },
                        { icon: Mail, label: "E-mail", value: c.contributorEmail },
                        { icon: Building2, label: "Organização", value: c.contributorOrg },
                        { icon: Briefcase, label: "Cargo/Função", value: c.contributorRole },
                        { icon: Phone, label: "Telefone", value: c.contributorPhone },
                      ].filter((f) => f.value).map((field) => (
                        <div key={field.label} className="flex items-start gap-3 p-3 bg-white rounded-lg border border-border">
                          <field.icon className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                          <div>
                            <p className="text-xs text-muted-foreground">{field.label}</p>
                            <p className="text-sm font-medium text-foreground">{field.value}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    {c.contributorEmail && (
                      <a
                        href={`mailto:${c.contributorEmail}?subject=Observatório Normativo ABAP — Resposta à sua contribuição #${c.id}`}
                        className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                      >
                        <Mail className="w-4 h-4" /> Responder por e-mail
                      </a>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <User className="w-6 h-6 text-gray-400" />
                    </div>
                    <p className="text-sm font-medium text-foreground">Contribuição Anônima</p>
                    <p className="text-xs text-muted-foreground mt-1">Nenhum dado de identificação foi fornecido pelo contribuinte.</p>
                  </div>
                )}
              </TabsContent>

              {/* Aba: Contexto */}
              <TabsContent value="contexto" className="mt-4">
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { icon: MapPin, label: "Estado/UF", value: c.state },
                    { icon: Tag, label: "Tema Principal", value: c.mainTheme },
                    { icon: FileText, label: "Tipo de Processo", value: c.processType },
                    { icon: Info, label: "Fase do Processo", value: c.processStage },
                    { icon: Calendar, label: "Data Aproximada", value: c.approximateDate },
                    { icon: Building2, label: "Unidade Envolvida", value: c.unitInvolved },
                  ].filter((f) => f.value).map((field) => (
                    <div key={field.label} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg border border-border">
                      <field.icon className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs text-muted-foreground">{field.label}</p>
                        <p className="text-sm font-medium text-foreground">{field.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <Separator className="my-4" />
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Autorizações declaradas</p>
                  {[
                    { label: "Autoriza análise editorial", value: c.authorizesEditorial },
                    { label: "Autoriza publicação anonimizada", value: c.authorizesAnonymized },
                    { label: "Declara ausência de dados sensíveis", value: c.declaresNoSensitiveData },
                    { label: "Ciente da análise prévia", value: c.awarePendingReview },
                  ].map((a) => (
                    <div key={a.label} className="flex items-center gap-2 text-sm">
                      {a.value
                        ? <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        : <X className="w-4 h-4 text-red-500" />}
                      <span className={a.value ? "text-foreground" : "text-muted-foreground"}>{a.label}</span>
                    </div>
                  ))}
                </div>
                <Separator className="my-4" />
                <div className="text-xs text-muted-foreground space-y-1">
                  <p><span className="font-medium">Recebida em:</span> {formatDate(c.createdAt)}</p>
                  <p><span className="font-medium">Última atualização:</span> {formatDate(c.updatedAt)}</p>
                </div>
              </TabsContent>

              {/* Aba: Curadoria */}
              <TabsContent value="curadoria" className="mt-4 space-y-4">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Status atual</p>
                  <StatusBadge status={c.status} />
                </div>

                {c.adminNotes && (
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Notas internas</Label>
                    <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-900 whitespace-pre-line">
                      <MessageSquare className="w-4 h-4 inline mr-1 text-amber-600" />
                      {c.adminNotes}
                    </div>
                  </div>
                )}

                {/* Campo de nota interna */}
                {showNoteField && (
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Adicionar nota interna (opcional)</Label>
                    <Textarea
                      value={adminNote}
                      onChange={(e) => setAdminNote(e.target.value)}
                      placeholder="Registre observações editoriais, motivo da decisão, pendências..."
                      rows={4}
                      className="mt-2"
                    />
                  </div>
                )}

                <Separator />

                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Ações editoriais</p>
                  <div className="flex flex-wrap gap-2">
                    {c.status === "pending" && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1 border-blue-300 text-blue-700 hover:bg-orange-50"
                        onClick={() => handleStatusChange("under_review")}
                        disabled={updateStatus.isPending}
                      >
                        <Clock className="w-3.5 h-3.5" /> Iniciar análise
                      </Button>
                    )}
                    {(c.status === "pending" || c.status === "under_review") && (
                      <>
                        <Button
                          size="sm"
                          className="gap-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                          onClick={() => { setShowNoteField(true); }}
                          disabled={updateStatus.isPending}
                        >
                          <Check className="w-3.5 h-3.5" /> Aprovar
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1 border-red-300 text-red-700 hover:bg-red-50"
                          onClick={() => { setShowNoteField(true); }}
                          disabled={updateStatus.isPending}
                        >
                          <X className="w-3.5 h-3.5" /> Rejeitar
                        </Button>
                      </>
                    )}
                    {!showNoteField && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-1 text-muted-foreground"
                        onClick={() => setShowNoteField(!showNoteField)}
                      >
                        <MessageSquare className="w-3.5 h-3.5" /> Adicionar nota
                      </Button>
                    )}
                    {showNoteField && (
                      <div className="w-full flex gap-2 mt-2">
                        <Button
                          size="sm"
                          className="gap-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                          onClick={() => handleStatusChange("approved")}
                          disabled={updateStatus.isPending}
                        >
                          <Check className="w-3.5 h-3.5" /> Confirmar aprovação
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1 border-red-300 text-red-700 hover:bg-red-50"
                          onClick={() => handleStatusChange("rejected")}
                          disabled={updateStatus.isPending}
                        >
                          <X className="w-3.5 h-3.5" /> Confirmar rejeição
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => { setShowNoteField(false); setAdminNote(""); }}
                        >
                          Cancelar
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                {c.status === "approved" && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                    <p className="text-sm font-semibold text-emerald-800 mb-2">Contribuição aprovada — próximos passos</p>
                    <p className="text-xs text-emerald-700 mb-3">Publique o conteúdo desta contribuição como um caso ou boa prática no portal.</p>
                    <div className="flex gap-2">
                      <Link href="/admin/casos/novo">
                        <Button size="sm" className="bg-primary text-white gap-1">
                          <Plus className="w-3.5 h-3.5" /> Criar Caso
                        </Button>
                      </Link>
                      <Link href="/admin/boas-praticas/novo">
                        <Button size="sm" variant="outline" className="border-primary text-primary gap-1">
                          <Plus className="w-3.5 h-3.5" /> Criar Boa Prática
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
              </TabsContent>
            </Tabs>

            <DialogFooter>
              <Button variant="outline" onClick={onClose}>Fechar</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ─── Página de detalhe standalone (rota /admin/contribuicoes/:id) ──────────────
export function AdminContribuicaoDetalhePage({ params }: { params: { id: string } }) {
  const id = parseInt(params.id);
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();

  const { data: c, isLoading } = trpc.contributions.getById.useQuery({ id });
  const attachs = c?.attachments;
  const [adminNote, setAdminNote] = useState("");

  const updateStatus = trpc.contributions.updateStatus.useMutation({
    onSuccess: () => {
      utils.contributions.getById.invalidate({ id });
      utils.stats.get.invalidate();
      toast.success("Status atualizado.");
    },
  });

  if (isLoading) return (
    <AdminLayout title="Contribuição">
      <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-white rounded-xl animate-pulse border border-border" />)}</div>
    </AdminLayout>
  );

  if (!c) return (
    <AdminLayout title="Contribuição">
      <p className="text-muted-foreground">Contribuição não encontrada.</p>
    </AdminLayout>
  );

  return (
    <AdminLayout title={`Contribuição #${c.id}`}>
      <div className="max-w-4xl space-y-6">
        <div className="flex items-center gap-3 flex-wrap">
          <Button variant="outline" size="sm" onClick={() => navigate("/admin/contribuicoes")} className="gap-1">
            <ArrowLeft className="w-4 h-4" /> Voltar à listagem
          </Button>
          <StatusBadge status={c.status} />
          <ModeBadge mode={c.contributionMode} />
          {c.contributionMode === "identified" && c.status === "pending" && (
            <span className="inline-flex items-center gap-1 text-xs text-blue-600 font-medium bg-orange-50 border border-orange-200 px-2 py-1 rounded-full">
              <AlertCircle className="w-3 h-3" /> Aguarda resposta técnica
            </span>
          )}
        </div>

        {/* Identificação */}
        {c.contributionMode === "identified" && (
          <Card className="border-orange-200 bg-orange-50/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <User className="w-4 h-4 text-blue-600" /> Dados do Contribuinte (Confidencial)
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              {[
                { icon: User, label: "Nome", value: c.contributorName },
                { icon: Mail, label: "E-mail", value: c.contributorEmail },
                { icon: Building2, label: "Organização", value: c.contributorOrg },
                { icon: Briefcase, label: "Cargo/Função", value: c.contributorRole },
                { icon: Phone, label: "Telefone", value: c.contributorPhone },
              ].filter((f) => f.value).map((field) => (
                <div key={field.label} className="flex items-center gap-2">
                  <field.icon className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  <span className="text-muted-foreground">{field.label}:</span>
                  <span className="font-medium text-foreground">{field.value}</span>
                </div>
              ))}
              {c.contributorEmail && (
                <div className="sm:col-span-2">
                  <a
                    href={`mailto:${c.contributorEmail}?subject=Observatório Normativo ABAP — Resposta à sua contribuição #${c.id}`}
                    className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                  >
                    <Mail className="w-3.5 h-3.5" /> Responder por e-mail
                  </a>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Contexto */}
        <Card className="border-border">
          <CardHeader className="pb-3"><CardTitle className="text-base">Contexto</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            <div><span className="text-muted-foreground">Natureza:</span> <span className="ml-1"><NatureBadge nature={c.natureType} /></span></div>
            {c.state && <div><span className="text-muted-foreground">Estado:</span> <span className="font-medium ml-1">{c.state}</span></div>}
            {c.mainTheme && <div><span className="text-muted-foreground">Tema:</span> <span className="font-medium ml-1">{c.mainTheme}</span></div>}
            {c.processType && <div><span className="text-muted-foreground">Tipo de processo:</span> <span className="font-medium ml-1">{c.processType}</span></div>}
            {c.processStage && <div><span className="text-muted-foreground">Fase:</span> <span className="font-medium ml-1">{c.processStage}</span></div>}
            {c.unitInvolved && <div><span className="text-muted-foreground">Unidade:</span> <span className="font-medium ml-1">{c.unitInvolved}</span></div>}
          </CardContent>
        </Card>

        {/* Conteúdo */}
        <Card className="border-border">
          <CardHeader className="pb-3"><CardTitle className="text-base">Conteúdo da Contribuição</CardTitle></CardHeader>
          <CardContent className="space-y-5 text-sm">
            {[
              { label: "Descrição", value: c.description },
              { label: "Interpretação Adotada", value: c.interpretationAdopted },
              { label: "Ponto Normativo", value: c.normativePoint },
              { label: "Impactos Práticos", value: c.practicalImpacts },
              { label: "Solução Encontrada", value: c.solutionFound },
            ].filter((f) => f.value).map((field) => (
              <div key={field.label}>
                <h4 className="font-semibold text-foreground mb-2">{field.label}</h4>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-line bg-slate-50 rounded-lg p-4 border border-border">{field.value}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Anexos */}
        {attachs && attachs.length > 0 && (
          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Anexos ({attachs.length})</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {attachs.map((a) => (
                <a
                  key={a.id}
                  href={a.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 p-3 rounded-lg border border-border hover:bg-accent transition-colors text-sm"
                >
                  <Paperclip className="w-4 h-4 text-muted-foreground" />
                  <span className="flex-1 truncate">{a.fileName}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" />
                </a>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Curadoria */}
        <Card className="border-border">
          <CardHeader className="pb-3"><CardTitle className="text-base">Ações Editoriais</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {c.adminNotes && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-900">
                <MessageSquare className="w-4 h-4 inline mr-1 text-amber-600" />
                <strong>Nota interna:</strong> {c.adminNotes}
              </div>
            )}
            <div>
              <Label className="text-sm">Nota interna (opcional)</Label>
              <Textarea
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                placeholder="Registre observações editoriais, motivo da decisão, pendências..."
                rows={3}
                className="mt-1"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {c.status === "pending" && (
                <Button
                  variant="outline"
                  className="gap-1 border-blue-300 text-blue-700 hover:bg-orange-50"
                  onClick={() => updateStatus.mutate({ id, status: "under_review", adminNotes: adminNote || undefined })}
                  disabled={updateStatus.isPending}
                >
                  <Clock className="w-4 h-4" /> Iniciar análise
                </Button>
              )}
              {(c.status === "pending" || c.status === "under_review") && (
                <>
                  <Button
                    className="gap-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                    onClick={() => updateStatus.mutate({ id, status: "approved", adminNotes: adminNote || undefined })}
                    disabled={updateStatus.isPending}
                  >
                    <Check className="w-4 h-4" /> Aprovar
                  </Button>
                  <Button
                    variant="outline"
                    className="gap-1 border-red-300 text-red-700 hover:bg-red-50"
                    onClick={() => updateStatus.mutate({ id, status: "rejected", adminNotes: adminNote || undefined })}
                    disabled={updateStatus.isPending}
                  >
                    <X className="w-4 h-4" /> Rejeitar
                  </Button>
                </>
              )}
              {c.status === "approved" && (
                <div className="flex items-center gap-3 flex-wrap">
                  <p className="text-sm text-muted-foreground">Contribuição aprovada. Publique como:</p>
                  <Link href="/admin/casos/novo">
                    <Button size="sm" className="bg-primary text-white gap-1"><Plus className="w-3.5 h-3.5" /> Caso</Button>
                  </Link>
                  <Link href="/admin/boas-praticas/novo">
                    <Button size="sm" variant="outline" className="border-primary text-primary gap-1"><Plus className="w-3.5 h-3.5" /> Boa Prática</Button>
                  </Link>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Metadados */}
        <div className="text-xs text-muted-foreground flex gap-6">
          <span><Calendar className="w-3 h-3 inline mr-1" />Recebida: {formatDate(c.createdAt)}</span>
          <span><RefreshCw className="w-3 h-3 inline mr-1" />Atualizada: {formatDate(c.updatedAt)}</span>
        </div>
      </div>
    </AdminLayout>
  );
}
