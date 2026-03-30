# Observatório de Direito Processual da ABAP — TODO

## Banco de Dados
- [x] Schema: tabela `contributions` (formulário de contribuições)
- [x] Schema: tabela `cases` (casos publicados)
- [x] Schema: tabela `good_practices` (boas práticas)
- [x] Schema: tabela `recurring_themes` (temas recorrentes)
- [x] Schema: tabela `reports` (relatórios e análises)
- [x] Schema: tabela `attachments` (arquivos enviados)
- [x] Migração do banco de dados (pnpm db:push)

## Backend (tRPC)
- [x] Router: contribuições (submit, list, get, update status)
- [x] Router: casos publicados (list, get, create, update, delete)
- [x] Router: boas práticas (list, get, create, update, delete)
- [x] Router: temas recorrentes (list, get, create, update, delete)
- [x] Router: relatórios (list, get, create, update, delete)
- [x] Router: estatísticas/dashboard (contagens, gráficos)
- [x] Router: busca interna (full-text search)
- [x] Upload de arquivos via S3
- [x] Notificação ao admin ao receber nova contribuição

## Design System
- [x] Paleta de cores ABAP (azul, branco, cinza)
- [x] Tipografia institucional (Inter/Source Sans)
- [x] Componente Header com navegação completa
- [x] Componente Footer com disclaimer estratégico
- [x] Componente de busca global

## Páginas Públicas
- [x] Home (banner, blocos institucionais, destaques, CTAs)
- [x] Sobre o Observatório
- [x] Enviar Contribuição (formulário estruturado com 6 blocos + upload)
- [x] Casos e Experiências (listagem com filtros)
- [x] Detalhe de Caso
- [x] Boas Práticas (listagem com filtros)
- [x] Detalhe de Boa Prática
- [x] Temas Recorrentes (biblioteca temática)
- [x] Relatórios e Análises
- [x] Diretrizes de Participação
- [x] Contato
- [x] Página de Estatísticas públicas

## Painel Administrativo
- [x] Layout do painel admin (sidebar)
- [x] Dashboard admin com métricas
- [x] Gestão de contribuições recebidas (listar, revisar, aprovar/rejeitar)
- [x] Curadoria: converter contribuição em caso publicado
- [x] Gestão de casos publicados (CRUD)
- [x] Gestão de boas práticas (CRUD)
- [x] Gestão de temas recorrentes (CRUD)
- [x] Gestão de relatórios (CRUD)
- [x] Visualização de gráficos/estatísticas no admin

## Funcionalidades Transversais
- [x] Sistema de filtros (tema, estado/região, tipo, classificação)
- [x] Busca interna funcional
- [x] Disclaimers estratégicos (Home, formulário, rodapé)
- [x] Design responsivo (mobile-first)
- [x] SEO básico (meta tags, títulos)

## Testes
- [x] Testes vitest para routers principais (14 testes passando)
- [x] Checkpoint final

## Atualização: Dois Modelos de Contribuição
- [x] Formulário com seleção inicial: Anônima vs. Identificada (fluxos separados e independentes)
- [x] Modelo Anônimo: sem campos de identificação, disclaimer claro sobre ausência de resposta
- [x] Modelo Identificado: campos de nome, e-mail, OAB/instituição, com destaque garantindo resposta
- [x] Destaque visual (badge/banner) diferenciando os dois modelos na página de contribuição
- [x] Atualizar schema/backend para armazenar o tipo de contribuição (anonymous | identified) e dados de contato opcionais
- [x] Atualizar painel admin para exibir o tipo de contribuição e dados de contato quando identificada

## Atualização: Nome do Portal
- [x] Atualizar nome para "Observatório Normativo da ABAP" em todos os componentes, páginas e metadados

## Atualização: Notificação por E-mail
- [x] Enviar e-mail automático para contato@aabap.com.br e presidencia@aabap.com.br a cada nova contribuição recebida

## Seção de Administração de Contribuições
- [x] Página dedicada /admin/contribuicoes com listagem completa e paginação
- [x] Filtros por status (pendente, em análise, aprovada, rejeitada), modo (anônima/identificada), natureza, estado e tema
- [x] Busca textual nas contribuições
- [x] Visualização detalhada de cada contribuição com todos os campos
- [x] Ações de curadoria: aprovar, rejeitar, marcar como em análise, adicionar nota interna
- [x] Indicador visual de contribuições identificadas que aguardam resposta
- [x] Exportação de dados (CSV)
- [x] Dashboard de estatísticas de contribuições no painel admin

## Atualização: Identidade Visual ABAP
- [x] Upload da logo oficial da ABAP para CDN
- [x] Atualizar paleta de cores para laranja/terracota ABAP (#C0522A e variantes)
- [x] Substituir ícone "OB" pela logo oficial no Header
- [x] Substituir ícone "OB" pela logo oficial no Footer
- [x] Ajustar gradientes, botões e elementos de destaque para a nova paleta
