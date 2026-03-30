import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, FileText, CheckCircle, BookOpen, BarChart3, Tag, LogOut,
  ChevronRight, Eye, Check, X, Edit, Plus, Send, Users, Menu, ArrowLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";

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

const CLASSIFICATION_LABELS: Record<string, string> = {
  desafio_interpretativo: "Desafio Interpretativo",
  boa_pratica: "Boa Prática",
  demanda_uniformizacao: "Demanda Uniformização",
};

function StatusBadge({ status }: { status: string }) {
  const cls = {
    pending: "badge-pending",
    under_review: "badge-under-review",
    approved: "badge-approved",
    rejected: "badge-rejected",
    published: "badge-published",
  }[status] ?? "badge-pending";
  return <span className={cls}>{STATUS_LABELS[status] ?? status}</span>;
}

function AdminSidebar({ active, onClose }: { active: string; onClose?: () => void }) {
  const { logout } = useAuth();
  const [, navigate] = useLocation();
  const logoutMutation = trpc.auth.logout.useMutation({ onSuccess: () => navigate("/") });

  const items = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, href: "/admin" },
    { id: "contributions", label: "Contribuições", icon: Send, href: "/admin/contribuicoes" },
    { id: "cases", label: "Casos", icon: BookOpen, href: "/admin/casos" },
    { id: "good-practices", label: "Boas Práticas", icon: CheckCircle, href: "/admin/boas-praticas" },
    { id: "themes", label: "Temas Recorrentes", icon: Tag, href: "/admin/temas" },
    { id: "reports", label: "Relatórios", icon: FileText, href: "/admin/relatorios" },
    { id: "stats", label: "Estatísticas", icon: BarChart3, href: "/admin/estatisticas" },
  ];

  return (
    <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground">
      <div className="p-5 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded gradient-institutional flex items-center justify-center">
            <span className="text-white font-bold text-xs">OB</span>
          </div>
          <div>
            <div className="text-sm font-bold text-white leading-tight">Observatório</div>
            <div className="text-xs text-orange-300 leading-tight">Painel Administrativo</div>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {items.map((item) => (
          <Link key={item.id} href={item.href} onClick={onClose}>
            <div className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              active === item.id
                ? "bg-sidebar-accent text-white"
                : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-white"
            }`}>
              <item.icon className="w-4 h-4 shrink-0" />
              {item.label}
            </div>
          </Link>
        ))}
      </nav>
      <div className="p-3 border-t border-sidebar-border space-y-1">
        <Link href="/" onClick={onClose}>
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-white transition-colors cursor-pointer">
            <Eye className="w-4 h-4" /> Ver site público
          </div>
        </Link>
        <button
          onClick={() => logoutMutation.mutate()}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-sidebar-foreground hover:bg-red-900/40 hover:text-red-200 transition-colors"
        >
          <LogOut className="w-4 h-4" /> Sair
        </button>
      </div>
    </div>
  );
}

function AdminLayout({ children, active, title }: { children: React.ReactNode; active: string; title: string }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, isAuthenticated, loading } = useAuth();
  void sidebarOpen;

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-section-alt">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">Verificando autenticação...</p>
      </div>
    </div>
  );

  if (!isAuthenticated) return (
    <div className="min-h-screen flex items-center justify-center bg-section-alt">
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
    <div className="min-h-screen flex items-center justify-center bg-section-alt">
      <div className="text-center max-w-sm">
        <h1 className="text-xl font-bold mb-2">Acesso não autorizado</h1>
        <p className="text-muted-foreground text-sm mb-6">Você não tem permissão para acessar esta área.</p>
        <Link href="/"><Button variant="outline">Voltar ao site</Button></Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-section-alt">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex w-60 shrink-0 flex-col">
        <div className="fixed h-full w-60">
          <AdminSidebar active={active} />
        </div>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-60 shrink-0"><AdminSidebar active={active} onClose={() => setSidebarOpen(false)} /></div>
          <div className="flex-1 bg-black/50" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-border px-6 py-4 flex items-center gap-4 sticky top-0 z-10">
          <button className="lg:hidden p-1.5 rounded-md hover:bg-accent" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-bold text-foreground">{title}</h1>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-muted-foreground hidden sm:block">{user?.name}</span>
            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-xs font-semibold text-primary">{user?.name?.[0]?.toUpperCase()}</span>
            </div>
          </div>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export function AdminDashboard() {
  const { data: stats } = trpc.stats.get.useQuery();
  const { data: contributions } = trpc.contributions.list.useQuery({ limit: 5, offset: 0, status: "pending" });

  return (
    <AdminLayout active="dashboard" title="Dashboard">
      <div className="space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Contribuições", value: stats?.totalContributions ?? 0, sub: "total recebidas" },
            { label: "Pendentes", value: stats?.pendingContributions ?? 0, sub: "aguardando análise", highlight: true },
            { label: "Casos Publicados", value: stats?.publishedCases ?? 0, sub: "no portal" },
            { label: "Boas Práticas", value: stats?.publishedGoodPractices ?? 0, sub: "publicadas" },
          ].map((item) => (
            <Card key={item.label} className={`border-border ${item.highlight && (item.value ?? 0) > 0 ? "border-amber-300 bg-amber-50" : ""}`}>
              <CardContent className="p-5">
                <div className={`text-3xl font-bold mb-1 ${item.highlight && (item.value ?? 0) > 0 ? "text-amber-700" : "text-primary"}`}>
                  {item.value}
                </div>
                <div className="text-sm font-semibold text-foreground">{item.label}</div>
                <div className="text-xs text-muted-foreground">{item.sub}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Contribuições recentes */}
        <Card className="border-border">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base">Contribuições Pendentes</CardTitle>
            <Link href="/admin/contribuicoes">
              <Button variant="ghost" size="sm" className="text-primary gap-1 text-xs">
                Ver todas <ChevronRight className="w-3 h-3" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {contributions && contributions.items.length > 0 ? (
              <div className="space-y-3">
                {contributions.items.map((c) => (
                  <div key={c.id} className="flex items-start gap-3 p-3 rounded-lg bg-section-alt border border-border">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <StatusBadge status={c.status} />
                        <span className="text-xs text-muted-foreground">{NATURE_LABELS[c.natureType] ?? c.natureType}</span>
                      </div>
                      <p className="text-sm font-medium text-foreground truncate">{c.contributorName}</p>
                      <p className="text-xs text-muted-foreground truncate">{c.description?.substring(0, 80)}...</p>
                    </div>
                    <Link href={`/admin/contribuicoes/${c.id}`}>
                      <Button size="sm" variant="outline" className="text-xs shrink-0">Revisar</Button>
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-6">Nenhuma contribuição pendente.</p>
            )}
          </CardContent>
        </Card>

        {/* Atalhos */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: "Novo Caso", href: "/admin/casos/novo", icon: BookOpen },
            { label: "Nova Boa Prática", href: "/admin/boas-praticas/novo", icon: CheckCircle },
            { label: "Novo Relatório", href: "/admin/relatorios/novo", icon: FileText },
          ].map((item) => (
            <Link key={item.href} href={item.href}>
              <Card className="border-border card-hover cursor-pointer">
                <CardContent className="p-5 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                  <span className="text-sm font-medium text-foreground">{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}

// ─── Contribuições ────────────────────────────────────────────────────────────
export function AdminContribuicoes() {
  const [status, setStatus] = useState("");
  const [offset, setOffset] = useState(0);
  const LIMIT = 15;
  const utils = trpc.useUtils();

  const { data, isLoading } = trpc.contributions.list.useQuery({ status: status || undefined, limit: LIMIT, offset });
  const updateStatus = trpc.contributions.updateStatus.useMutation({
    onSuccess: () => { utils.contributions.list.invalidate(); utils.stats.get.invalidate(); toast.success("Status atualizado."); },
  });

  return (
    <AdminLayout active="contributions" title="Contribuições">
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <Select value={status} onValueChange={v => { setStatus(v === "all" ? "" : v); setOffset(0); }}>
            <SelectTrigger className="w-full sm:w-48 bg-white">
              <SelectValue placeholder="Filtrar por status" />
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
        </div>

        {isLoading ? (
          <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-20 bg-white rounded-xl animate-pulse border border-border" />)}</div>
        ) : data && data.items.length > 0 ? (
          <div className="space-y-3">
            {data.items.map((c) => (
              <Card key={c.id} className="border-border">
                <CardContent className="p-4 flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <StatusBadge status={c.status} />
                      <span className="text-xs text-muted-foreground">{NATURE_LABELS[c.natureType] ?? c.natureType}</span>
                      {c.state && <span className="text-xs text-muted-foreground">{c.state}</span>}
                    </div>
                    <p className="text-sm font-semibold text-foreground">{c.contributorName}</p>
                    <p className="text-xs text-muted-foreground">{c.contributorEmail}</p>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{c.description}</p>
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <Link href={`/admin/contribuicoes/${c.id}`}>
                      <Button size="sm" variant="outline" className="text-xs w-full">
                        <Eye className="w-3 h-3 mr-1" /> Revisar
                      </Button>
                    </Link>
                    {c.status === "pending" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs text-blue-700 border-blue-300 hover:bg-orange-50"
                        onClick={() => updateStatus.mutate({ id: c.id, status: "under_review" })}
                      >
                        Iniciar análise
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
            {data.total > LIMIT && (
              <div className="flex justify-center gap-3 pt-2">
                <Button variant="outline" size="sm" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - LIMIT))}>Anterior</Button>
                <span className="text-sm text-muted-foreground self-center">{Math.floor(offset / LIMIT) + 1} / {Math.ceil(data.total / LIMIT)}</span>
                <Button variant="outline" size="sm" disabled={offset + LIMIT >= data.total} onClick={() => setOffset(offset + LIMIT)}>Próxima</Button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-xl border border-border">
            <Send className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">Nenhuma contribuição encontrada.</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export function AdminContribuicaoDetalhe({ params }: { params: { id: string } }) {
  const id = parseInt(params.id);
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const { data: c, isLoading } = trpc.contributions.getById.useQuery({ id });
  const updateStatus = trpc.contributions.updateStatus.useMutation({
    onSuccess: () => { utils.contributions.getById.invalidate({ id }); utils.stats.get.invalidate(); toast.success("Status atualizado."); },
  });

  if (isLoading) return <AdminLayout active="contributions" title="Contribuição"><div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-white rounded-xl animate-pulse border border-border" />)}</div></AdminLayout>;
  if (!c) return <AdminLayout active="contributions" title="Contribuição"><p className="text-muted-foreground">Não encontrado.</p></AdminLayout>;

  return (
    <AdminLayout active="contributions" title="Revisar Contribuição">
      <div className="max-w-4xl space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => navigate("/admin/contribuicoes")}>
            <ArrowLeft className="w-4 h-4 mr-1" /> Voltar
          </Button>
          <StatusBadge status={c.status} />
        </div>

        <Card className="border-border">
          <CardHeader><CardTitle className="text-base">Identificação do Contribuinte</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div><span className="text-muted-foreground">Nome:</span> <span className="font-medium ml-1">{c.contributorName}</span></div>
            <div><span className="text-muted-foreground">E-mail:</span> <span className="font-medium ml-1">{c.contributorEmail}</span></div>
            {c.contributorOrg && <div><span className="text-muted-foreground">Organização:</span> <span className="font-medium ml-1">{c.contributorOrg}</span></div>}
            {c.contributorRole && <div><span className="text-muted-foreground">Função:</span> <span className="font-medium ml-1">{c.contributorRole}</span></div>}
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader><CardTitle className="text-base">Contexto</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            <div><span className="text-muted-foreground">Natureza:</span> <span className="font-medium ml-1">{NATURE_LABELS[c.natureType]}</span></div>
            {c.state && <div><span className="text-muted-foreground">Estado:</span> <span className="font-medium ml-1">{c.state}</span></div>}
            {c.processType && <div><span className="text-muted-foreground">Tipo de processo:</span> <span className="font-medium ml-1">{c.processType}</span></div>}
            {c.mainTheme && <div><span className="text-muted-foreground">Tema:</span> <span className="font-medium ml-1">{c.mainTheme}</span></div>}
            {c.unitInvolved && <div><span className="text-muted-foreground">Unidade:</span> <span className="font-medium ml-1">{c.unitInvolved}</span></div>}
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader><CardTitle className="text-base">Conteúdo</CardTitle></CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div><h4 className="font-semibold text-foreground mb-1">Descrição</h4><p className="text-muted-foreground leading-relaxed whitespace-pre-line">{c.description}</p></div>
            {c.interpretationAdopted && <div><h4 className="font-semibold text-foreground mb-1">Interpretação Adotada</h4><p className="text-muted-foreground leading-relaxed whitespace-pre-line">{c.interpretationAdopted}</p></div>}
            {c.normativePoint && <div><h4 className="font-semibold text-foreground mb-1">Ponto Normativo</h4><p className="text-muted-foreground leading-relaxed whitespace-pre-line">{c.normativePoint}</p></div>}
            {c.practicalImpacts && <div><h4 className="font-semibold text-foreground mb-1">Impactos Práticos</h4><p className="text-muted-foreground leading-relaxed whitespace-pre-line">{c.practicalImpacts}</p></div>}
            {c.solutionFound && <div><h4 className="font-semibold text-foreground mb-1">Solução Encontrada</h4><p className="text-muted-foreground leading-relaxed whitespace-pre-line">{c.solutionFound}</p></div>}
          </CardContent>
        </Card>

        {/* Ações */}
        <Card className="border-border">
          <CardHeader><CardTitle className="text-base">Ações Editoriais</CardTitle></CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            {c.status === "pending" && (
              <Button onClick={() => updateStatus.mutate({ id, status: "under_review" })} variant="outline" className="border-blue-300 text-blue-700 hover:bg-orange-50">
                Iniciar análise
              </Button>
            )}
            {(c.status === "pending" || c.status === "under_review") && (
              <>
                <Button onClick={() => updateStatus.mutate({ id, status: "approved" })} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  <Check className="w-4 h-4 mr-1" /> Aprovar
                </Button>
                <Button onClick={() => updateStatus.mutate({ id, status: "rejected" })} variant="outline" className="border-red-300 text-red-700 hover:bg-red-50">
                  <X className="w-4 h-4 mr-1" /> Rejeitar
                </Button>
              </>
            )}
            {c.status === "approved" && (
              <div className="flex items-center gap-3">
                <p className="text-sm text-muted-foreground">Contribuição aprovada. Publique como caso ou boa prática:</p>
                <Link href="/admin/casos/novo">
                  <Button size="sm" className="bg-primary text-white"><Plus className="w-3.5 h-3.5 mr-1" /> Criar Caso</Button>
                </Link>
                <Link href="/admin/boas-praticas/novo">
                  <Button size="sm" variant="outline" className="border-primary text-primary"><Plus className="w-3.5 h-3.5 mr-1" /> Criar Boa Prática</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

// ─── Casos Admin ──────────────────────────────────────────────────────────────
function CasoForm({ initial, onSave, onCancel }: {
  initial?: Partial<{title:string;slug:string;summary:string;context:string;interpretativePoint:string;normativeRelation:string;practicalImpacts:string;lessonLearned:string;classification:string;theme:string;state:string;processType:string;featured:boolean}>;
  onSave: (data: any) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    slug: initial?.slug ?? "",
    summary: initial?.summary ?? "",
    context: initial?.context ?? "",
    interpretativePoint: initial?.interpretativePoint ?? "",
    normativeRelation: initial?.normativeRelation ?? "",
    practicalImpacts: initial?.practicalImpacts ?? "",
    lessonLearned: initial?.lessonLearned ?? "",
    classification: initial?.classification ?? "desafio_interpretativo",
    theme: initial?.theme ?? "",
    state: initial?.state ?? "",
    processType: initial?.processType ?? "",
    featured: initial?.featured ?? false,
  });

  const autoSlug = (title: string) => title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").substring(0, 80);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <Label className="text-sm">Título *</Label>
          <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value, slug: autoSlug(e.target.value) }))} className="mt-1" />
        </div>
        <div>
          <Label className="text-sm">Slug (URL)</Label>
          <Input value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} className="mt-1" />
        </div>
        <div>
          <Label className="text-sm">Classificação *</Label>
          <Select value={form.classification} onValueChange={v => setForm(f => ({ ...f, classification: v }))}>
            <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="desafio_interpretativo">Desafio Interpretativo</SelectItem>
              <SelectItem value="boa_pratica">Boa Prática</SelectItem>
              <SelectItem value="demanda_uniformizacao">Demanda Uniformização</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-sm">Estado</Label>
          <Input value={form.state} onChange={e => setForm(f => ({ ...f, state: e.target.value }))} className="mt-1" placeholder="Ex: SP" />
        </div>
        <div>
          <Label className="text-sm">Tema</Label>
          <Input value={form.theme} onChange={e => setForm(f => ({ ...f, theme: e.target.value }))} className="mt-1" />
        </div>
        <div>
          <Label className="text-sm">Tipo de processo</Label>
          <Input value={form.processType} onChange={e => setForm(f => ({ ...f, processType: e.target.value }))} className="mt-1" />
        </div>
      </div>
      {[
        { key: "summary", label: "Resumo *", rows: 3 },
        { key: "context", label: "Contexto", rows: 4 },
        { key: "interpretativePoint", label: "Ponto Interpretativo", rows: 4 },
        { key: "normativeRelation", label: "Relação com a Normativa", rows: 3 },
        { key: "practicalImpacts", label: "Impactos Práticos", rows: 3 },
        { key: "lessonLearned", label: "Lição Aprendida", rows: 3 },
      ].map(({ key, label, rows }) => (
        <div key={key}>
          <Label className="text-sm">{label}</Label>
          <Textarea value={(form as any)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} rows={rows} className="mt-1" />
        </div>
      ))}
      <div className="flex items-center gap-2">
        <input type="checkbox" id="featured" checked={form.featured} onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))} />
        <Label htmlFor="featured" className="text-sm cursor-pointer">Destacar na Home</Label>
      </div>
      <div className="flex gap-3 pt-2">
        <Button onClick={() => onSave(form)} className="bg-primary text-white">Salvar</Button>
        <Button variant="outline" onClick={onCancel}>Cancelar</Button>
      </div>
    </div>
  );
}

export function AdminCasos() {
  const utils = trpc.useUtils();
  const { data, isLoading } = trpc.cases.adminList.useQuery({ limit: 20, offset: 0 });
  const deleteMutation = trpc.cases.delete.useMutation({ onSuccess: () => { utils.cases.adminList.invalidate(); toast.success("Caso excluído."); } });

  return (
    <AdminLayout active="cases" title="Casos e Experiências">
      <div className="space-y-4">
        <div className="flex justify-end">
          <Link href="/admin/casos/novo">
            <Button className="bg-primary text-white"><Plus className="w-4 h-4 mr-1.5" /> Novo Caso</Button>
          </Link>
        </div>
        {isLoading ? (
          <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-white rounded-xl animate-pulse border border-border" />)}</div>
        ) : data && data.items.length > 0 ? (
          <div className="space-y-3">
            {data.items.map((c) => (
              <Card key={c.id} className="border-border">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${c.classification === "desafio_interpretativo" ? "badge-desafio" : c.classification === "boa_pratica" ? "badge-boa-pratica" : "badge-uniformizacao"}`}>
                        {CLASSIFICATION_LABELS[c.classification]}
                      </span>
                      {c.featured && <span className="badge-published">Destaque</span>}
                    </div>
                    <p className="text-sm font-semibold text-foreground truncate">{c.title}</p>
                    <p className="text-xs text-muted-foreground">/casos/{c.slug}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Link href={`/admin/casos/${c.id}/editar`}>
                      <Button size="sm" variant="outline"><Edit className="w-3.5 h-3.5" /></Button>
                    </Link>
                    <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => { if (confirm("Excluir este caso?")) deleteMutation.mutate({ id: c.id }); }}>
                      <X className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-xl border border-border">
            <BookOpen className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">Nenhum caso criado ainda.</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export function AdminNovoCaso() {
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const createMutation = trpc.cases.create.useMutation({
    onSuccess: () => { utils.cases.adminList.invalidate(); toast.success("Caso criado com sucesso."); navigate("/admin/casos"); },
    onError: () => toast.error("Erro ao criar caso."),
  });

  return (
    <AdminLayout active="cases" title="Novo Caso">
      <div className="max-w-4xl">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="outline" size="sm" onClick={() => navigate("/admin/casos")}><ArrowLeft className="w-4 h-4 mr-1" /> Voltar</Button>
          <h2 className="text-base font-semibold text-foreground">Criar novo caso</h2>
        </div>
        <Card className="border-border">
          <CardContent className="p-6">
            <CasoForm onSave={(data) => createMutation.mutate(data)} onCancel={() => navigate("/admin/casos")} />
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

export function AdminEditarCaso({ params }: { params: { id: string } }) {
  const id = parseInt(params.id);
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const { data: c } = trpc.cases.adminList.useQuery({ limit: 1, offset: 0 });
  const caseData = c?.items?.find((item) => item.id === id);
  const updateMutation = trpc.cases.update.useMutation({
    onSuccess: () => { utils.cases.adminList.invalidate(); toast.success("Caso atualizado."); navigate("/admin/casos"); },
    onError: () => toast.error("Erro ao atualizar."),
  });

  if (!caseData) return <AdminLayout active="cases" title="Editar Caso"><div className="h-8 bg-section-alt rounded animate-pulse w-1/2" /></AdminLayout>;

  return (
    <AdminLayout active="cases" title="Editar Caso">
      <div className="max-w-4xl">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="outline" size="sm" onClick={() => navigate("/admin/casos")}><ArrowLeft className="w-4 h-4 mr-1" /> Voltar</Button>
        </div>
        <Card className="border-border">
          <CardContent className="p-6">
            <CasoForm initial={{ title: caseData.title, slug: caseData.slug, summary: caseData.summary, context: caseData.context, interpretativePoint: caseData.interpretativePoint, normativeRelation: caseData.normativeRelation, practicalImpacts: caseData.practicalImpacts, lessonLearned: caseData.lessonLearned, classification: caseData.classification, theme: caseData.theme, state: caseData.state ?? undefined, processType: caseData.processType ?? undefined, featured: caseData.featured }} onSave={(data) => updateMutation.mutate({ id, ...data })} onCancel={() => navigate("/admin/casos")} />
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

// ─── Boas Práticas Admin ──────────────────────────────────────────────────────
export function AdminBoasPraticas() {
  const utils = trpc.useUtils();
  const { data, isLoading } = trpc.goodPractices.adminList.useQuery({ limit: 20, offset: 0 });
  const deleteMutation = trpc.goodPractices.delete.useMutation({ onSuccess: () => { utils.goodPractices.adminList.invalidate(); toast.success("Excluído."); } });

  return (
    <AdminLayout active="good-practices" title="Boas Práticas">
      <div className="space-y-4">
        <div className="flex justify-end">
          <Link href="/admin/boas-praticas/novo">
            <Button className="bg-primary text-white"><Plus className="w-4 h-4 mr-1.5" /> Nova Boa Prática</Button>
          </Link>
        </div>
        {isLoading ? (
          <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-white rounded-xl animate-pulse border border-border" />)}</div>
        ) : data && data.items.length > 0 ? (
          <div className="space-y-3">
            {data.items.map((gp) => (
              <Card key={gp.id} className="border-border">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{gp.title}</p>
                    <p className="text-xs text-muted-foreground">/boas-praticas/{gp.slug}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Link href={`/admin/boas-praticas/${gp.id}/editar`}>
                      <Button size="sm" variant="outline"><Edit className="w-3.5 h-3.5" /></Button>
                    </Link>
                    <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => { if (confirm("Excluir?")) deleteMutation.mutate({ id: gp.id }); }}>
                      <X className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-xl border border-border">
            <CheckCircle className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">Nenhuma boa prática criada ainda.</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export function AdminNovaBoaPratica() {
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const [form, setForm] = useState({ title: "", slug: "", summary: "", description: "", context: "", results: "", applicability: "", theme: "", state: "", featured: false });
  const autoSlug = (t: string) => t.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").substring(0, 80);
  const createMutation = trpc.goodPractices.create.useMutation({
    onSuccess: () => { utils.goodPractices.adminList.invalidate(); toast.success("Criado."); navigate("/admin/boas-praticas"); },
    onError: () => toast.error("Erro ao criar."),
  });

  return (
    <AdminLayout active="good-practices" title="Nova Boa Prática">
      <div className="max-w-4xl">
        <Button variant="outline" size="sm" onClick={() => navigate("/admin/boas-praticas")} className="mb-6"><ArrowLeft className="w-4 h-4 mr-1" /> Voltar</Button>
        <Card className="border-border">
          <CardContent className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2"><Label className="text-sm">Título *</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value, slug: autoSlug(e.target.value) }))} className="mt-1" /></div>
              <div><Label className="text-sm">Slug</Label><Input value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} className="mt-1" /></div>
              <div><Label className="text-sm">Estado</Label><Input value={form.state} onChange={e => setForm(f => ({ ...f, state: e.target.value }))} className="mt-1" /></div>
              <div className="sm:col-span-2"><Label className="text-sm">Tema</Label><Input value={form.theme} onChange={e => setForm(f => ({ ...f, theme: e.target.value }))} className="mt-1" /></div>
            </div>
            {[{ k: "summary", l: "Resumo *", r: 3 }, { k: "description", l: "Descrição *", r: 5 }, { k: "context", l: "Contexto", r: 3 }, { k: "results", l: "Resultados Observados", r: 3 }, { k: "applicability", l: "Aplicabilidade", r: 3 }].map(({ k, l, r }) => (
              <div key={k}><Label className="text-sm">{l}</Label><Textarea value={(form as any)[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} rows={r} className="mt-1" /></div>
            ))}
            <div className="flex items-center gap-2"><input type="checkbox" id="feat" checked={form.featured} onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))} /><Label htmlFor="feat" className="text-sm cursor-pointer">Destacar na Home</Label></div>
            <div className="flex gap-3"><Button onClick={() => createMutation.mutate(form)} className="bg-primary text-white">Salvar</Button><Button variant="outline" onClick={() => navigate("/admin/boas-praticas")}>Cancelar</Button></div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

export function AdminEditarBoaPratica({ params }: { params: { id: string } }) {
  const id = parseInt(params.id);
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const { data: gpList } = trpc.goodPractices.adminList.useQuery({ limit: 100 });
  const gp = gpList?.items?.find((item) => item.id === id);
  const [form, setForm] = useState<any>(null);
  const updateMutation = trpc.goodPractices.update.useMutation({
    onSuccess: () => { utils.goodPractices.adminList.invalidate(); toast.success("Atualizado."); navigate("/admin/boas-praticas"); },
  });

  if (gp && !form) setForm({ ...gp });
  if (!form) return <AdminLayout active="good-practices" title="Editar"><div className="h-8 bg-section-alt rounded animate-pulse w-1/2" /></AdminLayout>;

  return (
    <AdminLayout active="good-practices" title="Editar Boa Prática">
      <div className="max-w-4xl">
        <Button variant="outline" size="sm" onClick={() => navigate("/admin/boas-praticas")} className="mb-6"><ArrowLeft className="w-4 h-4 mr-1" /> Voltar</Button>
        <Card className="border-border">
          <CardContent className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2"><Label className="text-sm">Título *</Label><Input value={form.title} onChange={e => setForm((f: any) => ({ ...f, title: e.target.value }))} className="mt-1" /></div>
              <div><Label className="text-sm">Slug</Label><Input value={form.slug} onChange={e => setForm((f: any) => ({ ...f, slug: e.target.value }))} className="mt-1" /></div>
              <div><Label className="text-sm">Estado</Label><Input value={form.state ?? ""} onChange={e => setForm((f: any) => ({ ...f, state: e.target.value }))} className="mt-1" /></div>
            </div>
            {[{ k: "summary", l: "Resumo", r: 3 }, { k: "description", l: "Descrição", r: 5 }, { k: "context", l: "Contexto", r: 3 }, { k: "results", l: "Resultados", r: 3 }, { k: "applicability", l: "Aplicabilidade", r: 3 }].map(({ k, l, r }) => (
              <div key={k}><Label className="text-sm">{l}</Label><Textarea value={form[k] ?? ""} onChange={e => setForm((f: any) => ({ ...f, [k]: e.target.value }))} rows={r} className="mt-1" /></div>
            ))}
            <div className="flex gap-3"><Button onClick={() => updateMutation.mutate({ id, ...form })} className="bg-primary text-white">Salvar</Button><Button variant="outline" onClick={() => navigate("/admin/boas-praticas")}>Cancelar</Button></div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

// ─── Temas Admin ──────────────────────────────────────────────────────────────
export function AdminTemas() {
  const utils = trpc.useUtils();
  const { data, isLoading } = trpc.recurringThemes.adminList.useQuery();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", slug: "", description: "" });
  const autoSlug = (t: string) => t.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").substring(0, 80);
  const createMutation = trpc.recurringThemes.create.useMutation({
    onSuccess: () => { utils.recurringThemes.adminList.invalidate(); toast.success("Tema criado."); setShowForm(false); setForm({ title: "", slug: "", description: "" }); },
  });
  const deleteMutation = trpc.recurringThemes.delete.useMutation({ onSuccess: () => { utils.recurringThemes.adminList.invalidate(); toast.success("Excluído."); } });

  return (
    <AdminLayout active="themes" title="Temas Recorrentes">
      <div className="space-y-4">
        <div className="flex justify-end">
          <Button className="bg-primary text-white" onClick={() => setShowForm(true)}><Plus className="w-4 h-4 mr-1.5" /> Novo Tema</Button>
        </div>

        {showForm && (
          <Card className="border-border">
            <CardContent className="p-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><Label className="text-sm">Título *</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value, slug: autoSlug(e.target.value) }))} className="mt-1" /></div>
                <div><Label className="text-sm">Slug</Label><Input value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} className="mt-1" /></div>
              </div>
              <div><Label className="text-sm">Descrição</Label><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} className="mt-1" /></div>
              <div className="flex gap-3"><Button onClick={() => createMutation.mutate(form)} className="bg-primary text-white">Salvar</Button><Button variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button></div>
            </CardContent>
          </Card>
        )}

        {isLoading ? (
          <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="h-14 bg-white rounded-xl animate-pulse border border-border" />)}</div>
        ) : data && data.items.length > 0 ? (
          <div className="space-y-2">
            {data.items.map((t) => (
              <Card key={t.id} className="border-border">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground">{t.title}</p>
                    <p className="text-xs text-muted-foreground">{t.occurrenceCount} ocorrências</p>
                  </div>
                  <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 shrink-0" onClick={() => { if (confirm("Excluir?")) deleteMutation.mutate({ id: t.id }); }}>
                    <X className="w-3.5 h-3.5" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-xl border border-border">
            <Tag className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">Nenhum tema criado ainda.</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

// ─── Relatórios Admin ─────────────────────────────────────────────────────────
export function AdminRelatorios() {
  const utils = trpc.useUtils();
  const { data, isLoading } = trpc.reports.adminList.useQuery();
  const deleteMutation = trpc.reports.delete.useMutation({ onSuccess: () => { utils.reports.adminList.invalidate(); toast.success("Excluído."); } });

  return (
    <AdminLayout active="reports" title="Relatórios e Análises">
      <div className="space-y-4">
        <div className="flex justify-end">
          <Link href="/admin/relatorios/novo">
            <Button className="bg-primary text-white"><Plus className="w-4 h-4 mr-1.5" /> Novo Relatório</Button>
          </Link>
        </div>
        {isLoading ? (
          <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-16 bg-white rounded-xl animate-pulse border border-border" />)}</div>
        ) : data && data.items.length > 0 ? (
          <div className="space-y-3">
            {data.items.map((r) => (
              <Card key={r.id} className="border-border">
                <CardContent className="p-4 flex items-center gap-4">
                  <FileText className="w-6 h-6 text-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{r.title}</p>
                    <p className="text-xs text-muted-foreground">{r.reportType} · {r.period}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Link href={`/admin/relatorios/${r.id}/editar`}>
                      <Button size="sm" variant="outline"><Edit className="w-3.5 h-3.5" /></Button>
                    </Link>
                    <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => { if (confirm("Excluir?")) deleteMutation.mutate({ id: r.id }); }}>
                      <X className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-xl border border-border">
            <FileText className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">Nenhum relatório criado ainda.</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export function AdminNovoRelatorio() {
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const [form, setForm] = useState<{ title: string; slug: string; summary: string; content: string; reportType: "periodico" | "tematico" | "analitico" | "consolidado" | "panorama"; period: string }>({ title: "", slug: "", summary: "", content: "", reportType: "periodico", period: "" });
  const autoSlug = (t: string) => t.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").substring(0, 80);
  const createMutation = trpc.reports.create.useMutation({
    onSuccess: () => { utils.reports.adminList.invalidate(); toast.success("Relatório criado."); navigate("/admin/relatorios"); },
    onError: () => toast.error("Erro ao criar."),
  });

  return (
    <AdminLayout active="reports" title="Novo Relatório">
      <div className="max-w-4xl">
        <Button variant="outline" size="sm" onClick={() => navigate("/admin/relatorios")} className="mb-6"><ArrowLeft className="w-4 h-4 mr-1" /> Voltar</Button>
        <Card className="border-border">
          <CardContent className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2"><Label className="text-sm">Título *</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value, slug: autoSlug(e.target.value) }))} className="mt-1" /></div>
              <div><Label className="text-sm">Slug</Label><Input value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} className="mt-1" /></div>
              <div>
                <Label className="text-sm">Tipo</Label>
                <Select value={form.reportType} onValueChange={v => setForm(f => ({ ...f, reportType: v as any }))}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="periodico">Relatório Periódico</SelectItem>
                    <SelectItem value="tematico">Síntese Temática</SelectItem>
                    <SelectItem value="analitico">Leitura Analítica</SelectItem>
                    <SelectItem value="consolidado">Consolidado</SelectItem>
                    <SelectItem value="panorama">Panorama</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label className="text-sm">Período</Label><Input value={form.period} onChange={e => setForm(f => ({ ...f, period: e.target.value }))} placeholder="Ex: 1º semestre 2025" className="mt-1" /></div>
            </div>
            <div><Label className="text-sm">Resumo *</Label><Textarea value={form.summary} onChange={e => setForm(f => ({ ...f, summary: e.target.value }))} rows={3} className="mt-1" /></div>
            <div><Label className="text-sm">Conteúdo</Label><Textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} rows={10} className="mt-1" /></div>
            <div className="flex gap-3"><Button onClick={() => createMutation.mutate(form)} className="bg-primary text-white">Salvar</Button><Button variant="outline" onClick={() => navigate("/admin/relatorios")}>Cancelar</Button></div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

export function AdminEstatisticas() {
  return (
    <AdminLayout active="stats" title="Estatísticas">
      <div className="bg-white rounded-xl border border-border p-6 text-center py-16">
        <BarChart3 className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
        <p className="text-muted-foreground text-sm">Veja as estatísticas completas na página pública.</p>
        <Link href="/estatisticas">
          <Button variant="outline" className="mt-4 border-primary text-primary">Ver Estatísticas Públicas</Button>
        </Link>
      </div>
    </AdminLayout>
  );
}
