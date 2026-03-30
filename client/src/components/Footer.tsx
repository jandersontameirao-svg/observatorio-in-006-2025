import { Link } from "wouter";
import { Scale, Mail, ExternalLink } from "lucide-react";

const ABAP_LOGO = "https://d2xsxph8kpxj0f.cloudfront.net/310419663028979380/AgMpjhTuzWDgFv5nCDRzHb/abap-logo_fd54d7a7.webp";

export default function Footer() {
  return (
    <footer className="bg-[oklch(0.17_0.05_38)] text-white">
      {/* Disclaimer estratégico */}
      <div className="bg-[oklch(0.22_0.06_38)] border-b border-white/10">
        <div className="container py-5">
          <div className="flex gap-3 items-start">
            <Scale className="w-5 h-5 text-orange-300 mt-0.5 shrink-0" />
            <p className="text-xs text-orange-100 leading-relaxed">
              <strong className="text-white font-semibold">Nota editorial:</strong>{" "}
              As contribuições recebidas passam por análise editorial e técnica antes de eventual publicação.
              O Observatório adota tratamento impessoal, anonimizado e orientado à sistematização de práticas,
              desafios e aprendizados relacionados à aplicação da normativa. O portal não se destina à exposição
              individual de agentes públicos ou privados, nem substitui canais formais de manifestação, recurso
              ou peticionamento.
            </p>
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <img
                src={ABAP_LOGO}
                alt="ABAP — Associação Brasileira de Arqueologia Preventiva"
                className="h-10 w-auto object-contain brightness-0 invert"
              />
            </div>
            <div className="text-sm font-bold leading-tight mb-1">Observatório Normativo</div>
            <div className="text-xs text-orange-300 leading-tight mb-3">ABAP — Arqueologia Preventiva</div>
            <p className="text-xs text-orange-200 leading-relaxed">
              Plataforma técnica e colaborativa para acompanhamento da aplicação prática da normativa,
              identificação de desafios interpretativos e compartilhamento de boas práticas.
            </p>
          </div>

          {/* Navegação */}
          <div>
            <h4 className="text-sm font-semibold mb-4 text-orange-100">Navegação</h4>
            <ul className="space-y-2">
              {[
                { label: "Início", href: "/" },
                { label: "Sobre o Observatório", href: "/sobre" },
                { label: "Enviar Contribuição", href: "/contribuicao" },
                { label: "Diretrizes de Participação", href: "/diretrizes" },
                { label: "Contato", href: "/contato" },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-xs text-orange-300 hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Conteúdo */}
          <div>
            <h4 className="text-sm font-semibold mb-4 text-orange-100">Conteúdo</h4>
            <ul className="space-y-2">
              {[
                { label: "Casos e Experiências", href: "/casos" },
                { label: "Boas Práticas", href: "/boas-praticas" },
                { label: "Temas Recorrentes", href: "/temas" },
                { label: "Relatórios e Análises", href: "/relatorios" },
                { label: "Estatísticas", href: "/estatisticas" },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-xs text-orange-300 hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contato */}
          <div>
            <h4 className="text-sm font-semibold mb-4 text-orange-100">Contato</h4>
            <div className="space-y-3">
              <a
                href="mailto:observatorio@aabap.com.br"
                className="flex items-center gap-2 text-xs text-orange-300 hover:text-white transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                observatorio@aabap.com.br
              </a>
              <a
                href="https://aabap.com.br"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs text-orange-300 hover:text-white transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                aabap.com.br
              </a>
            </div>
            <div className="mt-6">
              <p className="text-xs text-orange-400 leading-relaxed">
                Uma iniciativa da{" "}
                <a
                  href="https://aabap.com.br"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-orange-300 hover:text-white transition-colors"
                >
                  Associação Brasileira de Arqueologia Preventiva (ABAP)
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="container py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-orange-400">
            © {new Date().getFullYear()} Observatório Normativo da ABAP — Associação Brasileira de Arqueologia Preventiva. Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/diretrizes" className="text-xs text-orange-400 hover:text-orange-200 transition-colors">
              Diretrizes de Participação
            </Link>
            <Link href="/contato" className="text-xs text-orange-400 hover:text-orange-200 transition-colors">
              Contato
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
