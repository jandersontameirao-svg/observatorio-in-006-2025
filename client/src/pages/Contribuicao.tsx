import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  CheckCircle, Upload, AlertCircle, X, FileText,
  UserX, UserCheck, ArrowLeft, Shield, Mail,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import PublicLayout from "@/components/PublicLayout";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const STATES = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];

// ─── Schema para contribuição ANÔNIMA ────────────────────────────────────────
const anonymousSchema = z.object({
  natureType: z.enum(["divergencia_interpretativa","exigencia_incompativel","duvida_recorrente","boa_pratica","fluxo_eficiente","sugestao_uniformizacao","outro"]),
  state: z.string().optional(),
  region: z.string().optional(),
  processType: z.string().optional(),
  processStage: z.string().optional(),
  mainTheme: z.string().optional(),
  approximateDate: z.string().optional(),
  unitInvolved: z.string().optional(),
  description: z.string().min(20, "Descrição deve ter ao menos 20 caracteres"),
  interpretationAdopted: z.string().optional(),
  normativePoint: z.string().optional(),
  practicalImpacts: z.string().optional(),
  solutionFound: z.string().optional(),
  authorizesEditorial: z.boolean().refine(v => v, "Autorização obrigatória"),
  authorizesAnonymized: z.boolean().refine(v => v, "Autorização obrigatória"),
  declaresNoSensitiveData: z.boolean().refine(v => v, "Declaração obrigatória"),
  awarePendingReview: z.boolean().refine(v => v, "Ciência obrigatória"),
});

// ─── Schema para contribuição IDENTIFICADA ───────────────────────────────────
const identifiedSchema = z.object({
  contributorName: z.string().min(2, "Nome obrigatório"),
  contributorEmail: z.string().email("E-mail inválido"),
  contributorOrg: z.string().optional(),
  contributorRole: z.string().optional(),
  contributorPhone: z.string().optional(),
  natureType: z.enum(["divergencia_interpretativa","exigencia_incompativel","duvida_recorrente","boa_pratica","fluxo_eficiente","sugestao_uniformizacao","outro"]),
  state: z.string().optional(),
  region: z.string().optional(),
  processType: z.string().optional(),
  processStage: z.string().optional(),
  mainTheme: z.string().optional(),
  approximateDate: z.string().optional(),
  unitInvolved: z.string().optional(),
  description: z.string().min(20, "Descrição deve ter ao menos 20 caracteres"),
  interpretationAdopted: z.string().optional(),
  normativePoint: z.string().optional(),
  practicalImpacts: z.string().optional(),
  solutionFound: z.string().optional(),
  authorizesEditorial: z.boolean().refine(v => v, "Autorização obrigatória"),
  authorizesAnonymized: z.boolean().refine(v => v, "Autorização obrigatória"),
  declaresNoSensitiveData: z.boolean().refine(v => v, "Declaração obrigatória"),
  awarePendingReview: z.boolean().refine(v => v, "Ciência obrigatória"),
});

type AnonymousFormData = z.infer<typeof anonymousSchema>;
type IdentifiedFormData = z.infer<typeof identifiedSchema>;

// ─── Seleção do Modelo ────────────────────────────────────────────────────────
function ModeSelector({ onSelect }: { onSelect: (mode: "anonymous" | "identified") => void }) {
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="gradient-institutional text-white py-12">
        <div className="container max-w-4xl">
          <div className="text-xs font-semibold uppercase tracking-widest text-orange-200 mb-3">Participação</div>
          <h1 className="text-3xl font-bold mb-3 text-white">Enviar Contribuição</h1>
          <p className="text-orange-100 leading-relaxed max-w-2xl">
            Compartilhe sua experiência prática com a aplicação da normativa. Escolha abaixo
            o modelo de contribuição mais adequado ao seu caso.
          </p>
        </div>
      </section>

      {/* Disclaimer geral */}
      <div className="bg-amber-50 border-b border-amber-200">
        <div className="container py-4 max-w-4xl">
          <div className="flex gap-3 items-start">
            <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
            <p className="text-xs text-amber-800 leading-relaxed">
              <strong>Importante:</strong> As contribuições recebidas passam por análise editorial e técnica
              antes de eventual publicação. O Observatório adota tratamento impessoal, anonimizado e orientado
              à sistematização de práticas. O envio não implica publicação automática. Não insira dados sensíveis,
              sigilosos ou que permitam identificação individual de agentes públicos ou privados.
            </p>
          </div>
        </div>
      </div>

      {/* Seleção de modelo */}
      <section className="py-16 bg-section-alt">
        <div className="container max-w-4xl">
          <div className="text-center mb-10">
            <h2 className="text-xl font-bold text-foreground mb-2">Escolha o modelo de contribuição</h2>
            <p className="text-muted-foreground text-sm max-w-xl mx-auto">
              Ambos os modelos são válidos e contribuem igualmente para o acervo do Observatório.
              A diferença está na possibilidade de retorno individualizado.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Card — Anônima */}
            <div
              onClick={() => onSelect("anonymous")}
              className="group text-left w-full cursor-pointer"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && onSelect("anonymous")}
            >
              <Card className="border-2 border-border hover:border-primary/40 transition-all duration-200 hover:shadow-md h-full">
                <CardContent className="p-7">
                  <div className="flex items-start gap-4 mb-5">
                    <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 group-hover:bg-primary/10 transition-colors">
                      <UserX className="w-6 h-6 text-slate-500 group-hover:text-primary transition-colors" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-base font-bold text-foreground">Contribuição Anônima</h3>
                        <Badge variant="secondary" className="text-xs">Sem identificação</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">Nenhum dado pessoal é coletado</p>
                    </div>
                  </div>

                  <ul className="space-y-2.5 mb-6">
                    {[
                      "Nenhum dado pessoal é solicitado",
                      "Contribuição totalmente anônima",
                      "Análise editorial e publicação possível",
                      "Sem possibilidade de retorno individualizado",
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                        <CheckCircle className={`w-4 h-4 mt-0.5 shrink-0 ${i === 3 ? "text-slate-300" : "text-emerald-500"}`} />
                        <span className={i === 3 ? "text-muted-foreground" : ""}>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
                    <p className="text-xs text-slate-600 leading-relaxed flex items-start gap-2">
                      <Shield className="w-3.5 h-3.5 mt-0.5 shrink-0 text-slate-400" />
                      Sua contribuição será tratada com total confidencialidade e publicada de forma impessoal.
                    </p>
                  </div>

                  <div className="w-full mt-5 rounded-md border border-primary text-primary hover:bg-primary hover:text-white transition-colors text-sm font-medium h-10 flex items-center justify-center px-4">
                    Contribuir Anonimamente
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Card — Identificada */}
            <div
              onClick={() => onSelect("identified")}
              className="group text-left w-full cursor-pointer"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && onSelect("identified")}
            >
              <Card className="border-2 border-primary/30 hover:border-primary transition-all duration-200 hover:shadow-lg h-full relative overflow-hidden">
                {/* Destaque */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-blue-400" />
                <CardContent className="p-7">
                  <div className="flex items-start gap-4 mb-5">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                      <UserCheck className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-base font-bold text-foreground">Contribuição Identificada</h3>
                        <Badge className="text-xs bg-primary text-white">Recomendado</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">Com dados de contato para retorno</p>
                    </div>
                  </div>

                  <ul className="space-y-2.5 mb-6">
                    {[
                      "Dados de contato tratados com sigilo",
                      "Análise editorial e publicação possível",
                      "Contribuição publicada de forma anonimizada",
                      "Garante resposta individualizada à sua questão",
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                        <CheckCircle className={`w-4 h-4 mt-0.5 shrink-0 ${i === 3 ? "text-primary" : "text-emerald-500"}`} />
                        <span className={i === 3 ? "font-semibold text-primary" : ""}>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Destaque principal */}
                  <div className="bg-primary/5 rounded-lg p-3 border border-primary/20">
                    <p className="text-xs text-primary leading-relaxed flex items-start gap-2 font-medium">
                      <Mail className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                      Ao se identificar, você garante que a equipe do Observatório poderá responder
                      diretamente à sua questão com análise técnica individualizada.
                    </p>
                  </div>

                  <div className="w-full mt-5 rounded-md bg-primary text-white hover:bg-primary/90 transition-colors text-sm font-medium h-10 flex items-center justify-center px-4">
                    Contribuir com Identificação
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-8">
            Em ambos os modelos, os dados são tratados com rigor ético e editorial.
            Nenhuma contribuição implica publicação automática.
          </p>
        </div>
      </section>
    </PublicLayout>
  );
}

// ─── Campos de Contexto e Descrição (compartilhados pelos dois formulários) ───
function SharedFormFields({
  register,
  setValue,
  watch,
  errors,
  files,
  setFiles,
  blockStart,
}: {
  register: any;
  setValue: any;
  watch: any;
  errors: any;
  files: File[];
  setFiles: React.Dispatch<React.SetStateAction<File[]>>;
  blockStart: number;
}) {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    const valid = selected.filter(f => f.size <= 10 * 1024 * 1024);
    if (valid.length < selected.length) toast.warning("Alguns arquivos foram ignorados por exceder 10MB.");
    setFiles(prev => [...prev, ...valid].slice(0, 5));
  };

  return (
    <>
      {/* Natureza */}
      <Card className="border-border">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">{blockStart}</div>
            <CardTitle className="text-base">Natureza da Contribuição</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <Label className="text-sm">Tipo de contribuição *</Label>
          <Select onValueChange={(v) => setValue("natureType", v as any)}>
            <SelectTrigger className="mt-1">
              <SelectValue placeholder="Selecione o tipo de contribuição" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="divergencia_interpretativa">Divergência interpretativa</SelectItem>
              <SelectItem value="exigencia_incompativel">Exigência aparentemente incompatível com a normativa</SelectItem>
              <SelectItem value="duvida_recorrente">Dúvida recorrente</SelectItem>
              <SelectItem value="boa_pratica">Boa prática observada</SelectItem>
              <SelectItem value="fluxo_eficiente">Caso de fluxo eficiente</SelectItem>
              <SelectItem value="sugestao_uniformizacao">Sugestão de uniformização</SelectItem>
              <SelectItem value="outro">Outro</SelectItem>
            </SelectContent>
          </Select>
          {errors.natureType && <p className="text-xs text-destructive mt-1">Selecione o tipo de contribuição</p>}
        </CardContent>
      </Card>

      {/* Contexto */}
      <Card className="border-border">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">{blockStart + 1}</div>
            <CardTitle className="text-base">Contexto do Caso</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-sm">Estado / UF</Label>
            <Select onValueChange={(v) => setValue("state", v)}>
              <SelectTrigger className="mt-1"><SelectValue placeholder="Selecione o estado" /></SelectTrigger>
              <SelectContent>{STATES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="region" className="text-sm">Região</Label>
            <Input id="region" {...register("region")} placeholder="Ex: Norte, Nordeste, Sudeste..." className="mt-1" />
          </div>
          <div>
            <Label htmlFor="processType" className="text-sm">Tipo de processo</Label>
            <Input id="processType" {...register("processType")} placeholder="Ex: Licenciamento, EIA/RIMA..." className="mt-1" />
          </div>
          <div>
            <Label htmlFor="processStage" className="text-sm">Etapa em que ocorreu</Label>
            <Input id="processStage" {...register("processStage")} placeholder="Ex: Análise técnica, Vistoria..." className="mt-1" />
          </div>
          <div>
            <Label htmlFor="mainTheme" className="text-sm">Tema principal</Label>
            <Input id="mainTheme" {...register("mainTheme")} placeholder="Ex: Exigências documentais, Prazos..." className="mt-1" />
          </div>
          <div>
            <Label htmlFor="approximateDate" className="text-sm">Data aproximada</Label>
            <Input id="approximateDate" {...register("approximateDate")} placeholder="Ex: Março/2025, 1º semestre 2025..." className="mt-1" />
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="unitInvolved" className="text-sm">Unidade envolvida (sem individualização pessoal)</Label>
            <Input id="unitInvolved" {...register("unitInvolved")} placeholder="Ex: Superintendência Regional, Escritório Técnico..." className="mt-1" />
          </div>
        </CardContent>
      </Card>

      {/* Descrição */}
      <Card className="border-border">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">{blockStart + 2}</div>
            <CardTitle className="text-base">Descrição Objetiva</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="description" className="text-sm">Descrição do ocorrido *</Label>
            <Textarea id="description" {...register("description")} rows={5} placeholder="Descreva objetivamente o que ocorreu, sem identificar pessoas individualmente..." className="mt-1" />
            {errors.description && <p className="text-xs text-destructive mt-1">{errors.description.message}</p>}
          </div>
          <div>
            <Label htmlFor="interpretationAdopted" className="text-sm">Interpretação adotada no caso</Label>
            <Textarea id="interpretationAdopted" {...register("interpretationAdopted")} rows={3} placeholder="Qual foi o entendimento adotado pela autoridade ou pelo setor privado?" className="mt-1" />
          </div>
          <div>
            <Label htmlFor="normativePoint" className="text-sm">Ponto da normativa relacionado</Label>
            <Textarea id="normativePoint" {...register("normativePoint")} rows={3} placeholder="Indique o artigo, parágrafo ou dispositivo da normativa relacionado ao caso..." className="mt-1" />
          </div>
          <div>
            <Label htmlFor="practicalImpacts" className="text-sm">Impactos práticos</Label>
            <Textarea id="practicalImpacts" {...register("practicalImpacts")} rows={3} placeholder="Quais foram os impactos práticos observados? (prazos, custos, paralisações, etc.)" className="mt-1" />
          </div>
          <div>
            <Label htmlFor="solutionFound" className="text-sm">Solução encontrada (se houver)</Label>
            <Textarea id="solutionFound" {...register("solutionFound")} rows={3} placeholder="Como o caso foi resolvido ou encaminhado?" className="mt-1" />
          </div>
        </CardContent>
      </Card>

      {/* Documentação */}
      <Card className="border-border">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">{blockStart + 3}</div>
            <CardTitle className="text-base">Documentação Complementar</CardTitle>
          </div>
          <p className="text-xs text-muted-foreground mt-1 ml-10">Você pode anexar documentos, prints ou trechos relevantes. Limite: 5 arquivos, 10MB cada.</p>
        </CardHeader>
        <CardContent>
          <div className="border-2 border-dashed border-border rounded-xl p-6 text-center bg-section-alt">
            <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground mb-3">Arraste arquivos ou clique para selecionar</p>
            <label className="cursor-pointer">
              <Button type="button" variant="outline" size="sm" asChild><span>Selecionar arquivos</span></Button>
              <input type="file" multiple accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt" onChange={handleFileChange} className="hidden" />
            </label>
            <p className="text-xs text-muted-foreground mt-3">PDF, Word, imagens ou texto. Não insira dados sensíveis ou sigilosos.</p>
          </div>
          {files.length > 0 && (
            <div className="mt-3 space-y-2">
              {files.map((file, i) => (
                <div key={i} className="flex items-center gap-3 bg-white rounded-lg px-4 py-2.5 border border-border">
                  <FileText className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-sm text-foreground flex-1 truncate">{file.name}</span>
                  <span className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(0)} KB</span>
                  <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-destructive transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Autorizações */}
      <Card className="border-border">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">{blockStart + 4}</div>
            <CardTitle className="text-base">Autorizações e Ciência</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { field: "authorizesEditorial" as const, label: "Autorizo a análise editorial do conteúdo enviado pela equipe do Observatório." },
            { field: "authorizesAnonymized" as const, label: "Autorizo a publicação do conteúdo em formato anonimizado e impessoal, caso aprovado." },
            { field: "declaresNoSensitiveData" as const, label: "Declaro que não inseri conteúdo ofensivo, dados pessoais sensíveis ou informações sigilosas indevidas." },
            { field: "awarePendingReview" as const, label: "Estou ciente de que o envio desta contribuição não implica publicação automática." },
          ].map(({ field, label }) => (
            <div key={field} className="flex items-start gap-3">
              <Checkbox id={field} checked={watch(field)} onCheckedChange={(checked) => setValue(field, !!checked)} className="mt-0.5" />
              <Label htmlFor={field} className="text-sm text-foreground leading-relaxed cursor-pointer">{label}</Label>
            </div>
          ))}
          {(errors.authorizesEditorial || errors.authorizesAnonymized || errors.declaresNoSensitiveData || errors.awarePendingReview) && (
            <p className="text-xs text-destructive">Todas as autorizações são obrigatórias para envio.</p>
          )}
        </CardContent>
      </Card>
    </>
  );
}

// ─── Tela de Sucesso ──────────────────────────────────────────────────────────
function SuccessScreen({ mode, onReset }: { mode: "anonymous" | "identified"; onReset: () => void }) {
  return (
    <PublicLayout>
      <div className="container py-24 text-center max-w-2xl mx-auto">
        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-8 h-8 text-emerald-600" />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-4">Contribuição recebida com sucesso</h1>
        <p className="text-muted-foreground leading-relaxed mb-6">
          {mode === "identified"
            ? "Sua contribuição foi registrada com seus dados de contato. A equipe do Observatório analisará sua questão e poderá enviar uma resposta técnica individualizada ao e-mail informado."
            : "Sua contribuição anônima foi registrada e será analisada pela equipe editorial do Observatório. Após análise, poderá ser publicada em formato impessoal e anonimizado."}
        </p>

        {mode === "identified" ? (
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-5 text-left mb-8">
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-primary mb-1">Resposta garantida</p>
                <p className="text-sm text-foreground leading-relaxed">
                  Como você optou pela contribuição identificada, a equipe do Observatório
                  se compromete a responder à sua questão com análise técnica individualizada.
                  Verifique sua caixa de entrada nos próximos dias úteis.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-orange-50 border border-orange-200 rounded-xl p-5 text-left mb-8">
            <p className="text-sm text-blue-800 leading-relaxed">
              <strong>Lembre-se:</strong> O envio não implica publicação automática. As contribuições passam
              por análise editorial e técnica antes de eventual publicação em formato anonimizado e impessoal.
            </p>
          </div>
        )}

        <Button onClick={onReset} variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white">
          Enviar outra contribuição
        </Button>
      </div>
    </PublicLayout>
  );
}

// ─── Formulário Anônimo ───────────────────────────────────────────────────────
function AnonymousForm({ onBack, onSuccess }: { onBack: () => void; onSuccess: () => void }) {
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<AnonymousFormData>({
    resolver: zodResolver(anonymousSchema),
    defaultValues: { authorizesEditorial: false, authorizesAnonymized: false, declaresNoSensitiveData: false, awarePendingReview: false },
  });

  const submitMutation = trpc.contributions.submit.useMutation();
  const uploadMutation = trpc.contributions.uploadAttachment.useMutation();

  const onSubmit = async (data: AnonymousFormData) => {
    try {
      const result = await submitMutation.mutateAsync({ ...data, contributionMode: "anonymous" });
      const insertId = (result as any)?.insertId;
      if (files.length > 0 && insertId) {
        setUploading(true);
        for (const file of files) {
          const reader = new FileReader();
          const base64 = await new Promise<string>((resolve) => {
            reader.onload = (e) => resolve((e.target?.result as string).split(",")[1]);
            reader.readAsDataURL(file);
          });
          await uploadMutation.mutateAsync({ contributionId: insertId, fileName: file.name, fileBase64: base64, mimeType: file.type });
        }
        setUploading(false);
      }
      onSuccess();
    } catch {
      toast.error("Erro ao enviar contribuição. Tente novamente.");
    }
  };

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="gradient-institutional text-white py-10">
        <div className="container max-w-4xl">
          <button onClick={onBack} className="flex items-center gap-2 text-orange-200 hover:text-white text-sm mb-4 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Voltar à seleção
          </button>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
              <UserX className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Contribuição Anônima</h1>
              <p className="text-orange-200 text-xs">Nenhum dado pessoal será coletado</p>
            </div>
          </div>
        </div>
      </section>

      {/* Disclaimer anônimo */}
      <div className="bg-slate-50 border-b border-slate-200">
        <div className="container py-3 max-w-4xl">
          <div className="flex gap-3 items-center">
            <Shield className="w-4 h-4 text-slate-500 shrink-0" />
            <p className="text-xs text-slate-600">
              Este formulário <strong>não coleta nenhum dado de identificação pessoal</strong>.
              Sua contribuição será tratada de forma totalmente anônima. Não será possível
              enviar resposta individualizada.
            </p>
          </div>
        </div>
      </div>

      <section className="py-12 bg-section-alt">
        <div className="container max-w-4xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <SharedFormFields
              register={register}
              setValue={setValue}
              watch={watch}
              errors={errors}
              files={files}
              setFiles={setFiles}
              blockStart={1}
            />
            <div className="flex justify-end">
              <Button type="submit" size="lg" disabled={isSubmitting || uploading} className="bg-primary hover:bg-primary/90 text-white px-8">
                {isSubmitting || uploading ? "Enviando..." : "Enviar Contribuição Anônima"}
              </Button>
            </div>
          </form>
        </div>
      </section>
    </PublicLayout>
  );
}

// ─── Formulário Identificado ──────────────────────────────────────────────────
function IdentifiedForm({ onBack, onSuccess }: { onBack: () => void; onSuccess: () => void }) {
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<IdentifiedFormData>({
    resolver: zodResolver(identifiedSchema),
    defaultValues: { authorizesEditorial: false, authorizesAnonymized: false, declaresNoSensitiveData: false, awarePendingReview: false },
  });

  const submitMutation = trpc.contributions.submit.useMutation();
  const uploadMutation = trpc.contributions.uploadAttachment.useMutation();

  const onSubmit = async (data: IdentifiedFormData) => {
    try {
      const result = await submitMutation.mutateAsync({ ...data, contributionMode: "identified" });
      const insertId = (result as any)?.insertId;
      if (files.length > 0 && insertId) {
        setUploading(true);
        for (const file of files) {
          const reader = new FileReader();
          const base64 = await new Promise<string>((resolve) => {
            reader.onload = (e) => resolve((e.target?.result as string).split(",")[1]);
            reader.readAsDataURL(file);
          });
          await uploadMutation.mutateAsync({ contributionId: insertId, fileName: file.name, fileBase64: base64, mimeType: file.type });
        }
        setUploading(false);
      }
      onSuccess();
    } catch {
      toast.error("Erro ao enviar contribuição. Tente novamente.");
    }
  };

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="gradient-institutional text-white py-10">
        <div className="container max-w-4xl">
          <button onClick={onBack} className="flex items-center gap-2 text-orange-200 hover:text-white text-sm mb-4 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Voltar à seleção
          </button>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
              <UserCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Contribuição Identificada</h1>
              <p className="text-orange-200 text-xs">Com dados de contato — garante resposta individualizada</p>
            </div>
          </div>
        </div>
      </section>

      {/* Banner de destaque — resposta garantida */}
      <div className="bg-primary border-b border-primary/80">
        <div className="container py-3 max-w-4xl">
          <div className="flex gap-3 items-center">
            <Mail className="w-4 h-4 text-white shrink-0" />
            <p className="text-xs text-white font-medium">
              <strong>Resposta garantida:</strong> ao se identificar, você garante que a equipe do Observatório
              responderá diretamente à sua questão com análise técnica individualizada.
              Seus dados de contato são tratados com total sigilo e não serão publicados.
            </p>
          </div>
        </div>
      </div>

      <section className="py-12 bg-section-alt">
        <div className="container max-w-4xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

            {/* Bloco 1 — Identificação */}
            <Card className="border-2 border-primary/20">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">1</div>
                  <div>
                    <CardTitle className="text-base">Identificação do Contribuinte</CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Seus dados serão tratados com confidencialidade e <strong>não serão publicados</strong>.
                    </p>
                  </div>
                </div>
                {/* Banner interno */}
                <div className="ml-10 mt-2 bg-primary/5 border border-primary/15 rounded-lg px-3 py-2 flex items-start gap-2">
                  <Mail className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
                  <p className="text-xs text-primary leading-relaxed">
                    O preenchimento correto do e-mail é essencial para que possamos enviar a resposta técnica à sua questão.
                  </p>
                </div>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="contributorName" className="text-sm">Nome completo *</Label>
                  <Input id="contributorName" {...register("contributorName")} className="mt-1" />
                  {errors.contributorName && <p className="text-xs text-destructive mt-1">{errors.contributorName.message}</p>}
                </div>
                <div>
                  <Label htmlFor="contributorEmail" className="text-sm">E-mail para retorno *</Label>
                  <Input id="contributorEmail" type="email" {...register("contributorEmail")} className="mt-1" />
                  {errors.contributorEmail && <p className="text-xs text-destructive mt-1">{errors.contributorEmail.message}</p>}
                </div>
                <div>
                  <Label htmlFor="contributorOrg" className="text-sm">Organização / Empresa</Label>
                  <Input id="contributorOrg" {...register("contributorOrg")} className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="contributorRole" className="text-sm">Cargo ou função</Label>
                  <Input id="contributorRole" {...register("contributorRole")} className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="contributorPhone" className="text-sm">Telefone (opcional)</Label>
                  <Input id="contributorPhone" {...register("contributorPhone")} className="mt-1" />
                </div>
              </CardContent>
            </Card>

            <SharedFormFields
              register={register}
              setValue={setValue}
              watch={watch}
              errors={errors}
              files={files}
              setFiles={setFiles}
              blockStart={2}
            />

            <div className="flex justify-end">
              <Button type="submit" size="lg" disabled={isSubmitting || uploading} className="bg-primary hover:bg-primary/90 text-white px-8">
                {isSubmitting || uploading ? "Enviando..." : "Enviar Contribuição Identificada"}
              </Button>
            </div>
          </form>
        </div>
      </section>
    </PublicLayout>
  );
}

// ─── Componente Principal ─────────────────────────────────────────────────────
export default function Contribuicao() {
  const [mode, setMode] = useState<"select" | "anonymous" | "identified">("select");
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return <SuccessScreen mode={mode as "anonymous" | "identified"} onReset={() => { setMode("select"); setSubmitted(false); }} />;
  }

  if (mode === "anonymous") {
    return <AnonymousForm onBack={() => setMode("select")} onSuccess={() => setSubmitted(true)} />;
  }

  if (mode === "identified") {
    return <IdentifiedForm onBack={() => setMode("select")} onSuccess={() => setSubmitted(true)} />;
  }

  return <ModeSelector onSelect={setMode} />;
}
