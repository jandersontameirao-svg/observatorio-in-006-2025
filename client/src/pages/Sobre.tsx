import { Link } from "wouter";
import { Scale, Target, Users, BookOpen, Shield, ChevronRight, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import PublicLayout from "@/components/PublicLayout";

export default function Sobre() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="gradient-institutional text-white py-16">
        <div className="container">
          <div className="max-w-3xl">
            <div className="text-xs font-semibold uppercase tracking-widest text-blue-200 mb-3">
              Sobre o Observatório
            </div>
            <h1 className="text-4xl font-bold mb-5 text-white">
              Uma iniciativa técnica para o setor de arqueologia preventiva
            </h1>
            <p className="text-blue-100 text-lg leading-relaxed">
              O Observatório de Direito Processual da ABAP é um espaço técnico de escuta, sistematização
              e aprendizado coletivo sobre a aplicação prática da normativa.
            </p>
          </div>
        </div>
      </section>

      {/* Finalidade */}
      <section className="py-16 bg-white">
        <div className="container max-w-4xl">
          <div className="text-xs font-semibold text-primary uppercase tracking-widest mb-3">Finalidade</div>
          <h2 className="text-2xl font-bold text-foreground mb-6">Por que o Observatório foi criado?</h2>
          <div className="prose prose-slate max-w-none">
            <p className="text-muted-foreground leading-relaxed mb-4">
              A aplicação prática de normativas regulatórias complexas gera, inevitavelmente, divergências
              interpretativas, dúvidas recorrentes e assimetrias de entendimento entre os diferentes agentes
              envolvidos. Essas experiências, quando dispersas e não sistematizadas, representam uma perda
              significativa de conhecimento institucional.
            </p>
            <p className="text-muted-foreground leading-relaxed mb-4">
              O Observatório foi concebido para transformar essas experiências dispersas em conhecimento
              estruturado, útil e responsável. A proposta é reunir contribuições do setor de forma qualificada,
              identificar padrões, desafios e boas práticas, e gerar inteligência institucional que contribua
              para maior uniformidade interpretativa, previsibilidade e qualidade na aplicação da normativa.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              O projeto é uma iniciativa da Associação Brasileira de Arqueologia Preventiva (ABAP), entidade
              civil sem fins lucrativos que atua em defesa dos interesses coletivos do setor e da valorização
              do patrimônio arqueológico brasileiro.
            </p>
          </div>
        </div>
      </section>

      {/* Objetivos */}
      <section className="py-16 bg-section-alt border-y border-border">
        <div className="container">
          <div className="text-xs font-semibold text-primary uppercase tracking-widest mb-3">Objetivos</div>
          <h2 className="text-2xl font-bold text-foreground mb-8">O que o Observatório busca alcançar</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Target,
                title: "Sistematizar experiências práticas",
                desc: "Reunir e organizar relatos sobre a aplicação prática da normativa, transformando experiências individuais em conhecimento coletivo.",
              },
              {
                icon: Scale,
                title: "Identificar desafios interpretativos",
                desc: "Mapear divergências de entendimento, assimetrias interpretativas e pontos que demandam maior uniformização.",
              },
              {
                icon: CheckCircle,
                title: "Compartilhar boas práticas",
                desc: "Disseminar experiências bem-sucedidas, soluções adequadas e fluxos eficientes que contribuam para maior previsibilidade.",
              },
              {
                icon: Users,
                title: "Reunir contribuições qualificadas",
                desc: "Coletar e curar contribuições do setor de forma organizada, impessoal e tecnicamente fundamentada.",
              },
              {
                icon: BookOpen,
                title: "Gerar inteligência institucional",
                desc: "Produzir análises, relatórios e sínteses temáticas que apoiem a tomada de decisão e o aprimoramento regulatório.",
              },
              {
                icon: Shield,
                title: "Promover segurança jurídica",
                desc: "Contribuir para maior previsibilidade, segurança jurídica e qualidade institucional na aplicação da normativa.",
              },
            ].map((item) => (
              <div key={item.title} className="bg-white rounded-xl p-6 border border-border">
                <item.icon className="w-7 h-7 text-primary mb-4" />
                <h3 className="text-base font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Posicionamento */}
      <section className="py-16 bg-white">
        <div className="container max-w-4xl">
          <div className="text-xs font-semibold text-primary uppercase tracking-widest mb-3">Posicionamento</div>
          <h2 className="text-2xl font-bold text-foreground mb-6">O que o Observatório é — e o que não é</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6">
              <h3 className="text-sm font-semibold text-emerald-800 mb-4 flex items-center gap-2">
                <CheckCircle className="w-4 h-4" /> O Observatório É
              </h3>
              <ul className="space-y-2.5">
                {[
                  "Um espaço técnico e impessoal",
                  "Uma plataforma colaborativa e institucional",
                  "Um repositório de boas práticas e aprendizados",
                  "Um instrumento de sistematização de conhecimento",
                  "Um canal para contribuições qualificadas do setor",
                  "Comprometido com boa-fé institucional",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-emerald-800">
                    <CheckCircle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-emerald-600" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-xl p-6">
              <h3 className="text-sm font-semibold text-red-800 mb-4 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" /> O Observatório NÃO É
              </h3>
              <ul className="space-y-2.5">
                {[
                  "Um portal de denúncias ou reclamações",
                  "Uma plataforma de ataque a instituições",
                  "Um espaço de exposição de servidores",
                  "Um canal de manifestação emocional ou política",
                  "Um substituto de canais formais de peticionamento",
                  "Um ambiente militante ou de confronto",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-red-800">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-red-500" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Metodologia */}
      <section className="py-16 bg-section-alt border-t border-border">
        <div className="container max-w-4xl">
          <div className="text-xs font-semibold text-primary uppercase tracking-widest mb-3">Metodologia</div>
          <h2 className="text-2xl font-bold text-foreground mb-6">Como funciona a curadoria</h2>
          <div className="space-y-4">
            {[
              {
                step: "01",
                title: "Recebimento da contribuição",
                desc: "O contribuinte preenche o formulário estruturado, descrevendo o caso, o contexto, o ponto normativo relacionado e os impactos práticos observados.",
              },
              {
                step: "02",
                title: "Análise editorial",
                desc: "A equipe do Observatório analisa a contribuição quanto à relevância técnica, adequação ao escopo, ausência de conteúdo sensível e conformidade com as diretrizes de participação.",
              },
              {
                step: "03",
                title: "Tratamento e anonimização",
                desc: "O conteúdo aprovado é reescrito em formato técnico, impessoal e padronizado, com supressão de dados que permitam identificação individual de agentes públicos ou privados.",
              },
              {
                step: "04",
                title: "Publicação estruturada",
                desc: "O caso é publicado no formato padronizado do Observatório, com título, resumo, tema, contexto, ponto interpretativo, impactos, lição aprendida e classificação final.",
              },
            ].map((item) => (
              <div key={item.step} className="flex gap-5 bg-white rounded-xl p-6 border border-border">
                <div className="text-2xl font-bold text-primary/20 shrink-0 w-10">{item.step}</div>
                <div>
                  <h3 className="text-base font-semibold text-foreground mb-1.5">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Público-alvo */}
      <section className="py-16 bg-white border-t border-border">
        <div className="container max-w-4xl">
          <div className="text-xs font-semibold text-primary uppercase tracking-widest mb-3">Público-alvo</div>
          <h2 className="text-2xl font-bold text-foreground mb-6">Para quem é o Observatório?</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              "Empresas de arqueologia preventiva",
              "Consultores e assessores técnicos",
              "Coordenadores técnicos de projetos",
              "Arqueólogos em processos regulatórios",
              "Entidades setoriais",
              "Pesquisadores e acadêmicos",
              "Profissionais do licenciamento ambiental",
              "Gestores de patrimônio arqueológico",
              "Operadores do direito ambiental",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2 bg-section-alt rounded-lg px-4 py-3 border border-border text-sm text-foreground">
                <Users className="w-3.5 h-3.5 text-primary shrink-0" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 gradient-institutional text-white">
        <div className="container text-center">
          <h2 className="text-2xl font-bold mb-4 text-white">Pronto para contribuir?</h2>
          <p className="text-blue-100 mb-6 max-w-xl mx-auto">
            Leia as diretrizes de participação e envie sua contribuição. Juntos, construímos
            conhecimento mais sólido e previsível para o setor.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/contribuicao">
              <Button size="lg" className="bg-white text-primary hover:bg-blue-50 font-semibold">
                Enviar Contribuição
              </Button>
            </Link>
            <Link href="/diretrizes">
              <Button size="lg" variant="outline" className="border-white/50 text-white hover:bg-white/10 bg-transparent">
                Ver Diretrizes <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
