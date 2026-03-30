import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X, Search, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { useDebounce } from "@/hooks/useDebounce";

const navItems = [
  { label: "Início", href: "/" },
  { label: "Sobre", href: "/sobre" },
  { label: "Enviar Contribuição", href: "/contribuicao" },
  {
    label: "Conteúdo",
    children: [
      { label: "Casos e Experiências", href: "/casos" },
      { label: "Boas Práticas", href: "/boas-praticas" },
      { label: "Temas Recorrentes", href: "/temas" },
      { label: "Relatórios e Análises", href: "/relatorios" },
    ],
  },
  { label: "Diretrizes", href: "/diretrizes" },
  { label: "Contato", href: "/contato" },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [location] = useLocation();
  const { user, isAuthenticated } = useAuth();

  const debouncedQuery = useDebounce(searchQuery, 400);
  const { data: searchResults } = trpc.search.global.useQuery(
    { query: debouncedQuery },
    { enabled: debouncedQuery.length >= 2 }
  );

  const totalResults = searchResults
    ? (searchResults.cases?.length ?? 0) +
      (searchResults.goodPractices?.length ?? 0) +
      (searchResults.themes?.length ?? 0) +
      (searchResults.reports?.length ?? 0)
    : 0;

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-border shadow-sm">
      {/* Top bar */}
      <div className="bg-[oklch(0.20_0.07_38)] text-white py-1.5">
        <div className="container flex items-center justify-between text-xs">
          <span className="opacity-80">Observatório Normativo da Associação Brasileira de Arqueologia Preventiva — ABAP</span>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <Link href="/admin" className="opacity-80 hover:opacity-100 transition-opacity">
                Painel Administrativo
              </Link>
            ) : (
              <a href={getLoginUrl()} className="opacity-80 hover:opacity-100 transition-opacity">
                Acesso Restrito
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Main nav */}
      <div className="container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <img
              src="https://d2xsxph8kpxj0f.cloudfront.net/310419663028979380/AgMpjhTuzWDgFv5nCDRzHb/abap-logo_fd54d7a7.webp"
              alt="ABAP — Associação Brasileira de Arqueologia Preventiva"
              className="h-10 w-auto object-contain"
            />
            <div className="hidden sm:block">
              <div className="text-sm font-bold text-primary leading-tight">Observatório Normativo</div>
              <div className="text-xs text-muted-foreground leading-tight">ABAP — Arqueologia Preventiva</div>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) =>
              item.children ? (
                <div key={item.label} className="relative">
                  <button
                    onMouseEnter={() => setDropdownOpen(true)}
                    onMouseLeave={() => setDropdownOpen(false)}
                    className={`flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                      dropdownOpen
                        ? "text-primary bg-accent"
                        : "text-foreground hover:text-primary hover:bg-accent"
                    }`}
                  >
                    {item.label}
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                  {dropdownOpen && (
                    <div
                      onMouseEnter={() => setDropdownOpen(true)}
                      onMouseLeave={() => setDropdownOpen(false)}
                      className="absolute top-full left-0 mt-1 w-52 bg-white rounded-lg shadow-lg border border-border py-1 z-50"
                    >
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className={`block px-4 py-2.5 text-sm transition-colors ${
                            location === child.href
                              ? "text-primary bg-accent font-medium"
                              : "text-foreground hover:text-primary hover:bg-accent"
                          }`}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={item.href}
                  href={item.href!}
                  className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    location === item.href
                      ? "text-primary bg-accent"
                      : "text-foreground hover:text-primary hover:bg-accent"
                  }`}
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Search */}
            <div className="relative">
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 rounded-md text-muted-foreground hover:text-primary hover:bg-accent transition-colors"
                aria-label="Buscar"
              >
                <Search className="w-4 h-4" />
              </button>
              {searchOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-lg shadow-lg border border-border p-3 z-50">
                  <Input
                    autoFocus
                    placeholder="Buscar casos, boas práticas, temas..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="text-sm"
                  />
                  {debouncedQuery.length >= 2 && (
                    <div className="mt-2 max-h-64 overflow-y-auto">
                      {totalResults === 0 ? (
                        <p className="text-sm text-muted-foreground py-2 text-center">Nenhum resultado encontrado.</p>
                      ) : (
                        <>
                          {searchResults?.cases?.map((c) => (
                            <Link
                              key={c.id}
                              href={`/casos/${c.slug}`}
                              onClick={() => { setSearchOpen(false); setSearchQuery(""); }}
                              className="block px-3 py-2 rounded hover:bg-accent text-sm"
                            >
                              <span className="text-xs text-muted-foreground block">Caso</span>
                              <span className="font-medium text-foreground">{c.title}</span>
                            </Link>
                          ))}
                          {searchResults?.goodPractices?.map((gp) => (
                            <Link
                              key={gp.id}
                              href={`/boas-praticas/${gp.slug}`}
                              onClick={() => { setSearchOpen(false); setSearchQuery(""); }}
                              className="block px-3 py-2 rounded hover:bg-accent text-sm"
                            >
                              <span className="text-xs text-muted-foreground block">Boa Prática</span>
                              <span className="font-medium text-foreground">{gp.title}</span>
                            </Link>
                          ))}
                          {searchResults?.themes?.map((t) => (
                            <Link
                              key={t.id}
                              href={`/temas/${t.slug}`}
                              onClick={() => { setSearchOpen(false); setSearchQuery(""); }}
                              className="block px-3 py-2 rounded hover:bg-accent text-sm"
                            >
                              <span className="text-xs text-muted-foreground block">Tema</span>
                              <span className="font-medium text-foreground">{t.title}</span>
                            </Link>
                          ))}
                          {searchResults?.reports?.map((r) => (
                            <Link
                              key={r.id}
                              href={`/relatorios/${r.slug}`}
                              onClick={() => { setSearchOpen(false); setSearchQuery(""); }}
                              className="block px-3 py-2 rounded hover:bg-accent text-sm"
                            >
                              <span className="text-xs text-muted-foreground block">Relatório</span>
                              <span className="font-medium text-foreground">{r.title}</span>
                            </Link>
                          ))}
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <Link href="/contribuicao">
              <Button size="sm" className="hidden sm:flex bg-primary hover:bg-primary/90 text-white text-xs px-3">
                Enviar Contribuição
              </Button>
            </Link>

            {/* Mobile menu button */}
            <button
              className="lg:hidden p-2 rounded-md text-muted-foreground hover:text-primary hover:bg-accent transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-border bg-white">
          <nav className="container py-3 flex flex-col gap-1">
            {navItems.map((item) =>
              item.children ? (
                <div key={item.label}>
                  <div className="px-3 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {item.label}
                  </div>
                  {item.children.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      onClick={() => setMobileOpen(false)}
                      className="block px-5 py-2 text-sm text-foreground hover:text-primary hover:bg-accent rounded-md transition-colors"
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              ) : (
                <Link
                  key={item.href}
                  href={item.href!}
                  onClick={() => setMobileOpen(false)}
                  className={`block px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    location === item.href
                      ? "text-primary bg-accent"
                      : "text-foreground hover:text-primary hover:bg-accent"
                  }`}
                >
                  {item.label}
                </Link>
              )
            )}
            <Link href="/contribuicao" onClick={() => setMobileOpen(false)}>
              <Button size="sm" className="mt-2 w-full bg-primary text-white">
                Enviar Contribuição
              </Button>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
