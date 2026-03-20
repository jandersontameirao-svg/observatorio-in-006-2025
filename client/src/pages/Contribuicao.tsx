import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle, Upload, AlertCircle, X, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import PublicLayout from "@/components/PublicLayout";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const STATES = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];

const schema = z.object({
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

type FormData = z.infer<typeof schema>;

export default function Contribuicao() {
  const [submitted, setSubmitted] = useState(false);
  const [submittedId, setSubmittedId] = useState<number | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      authorizesEditorial: false,
      authorizesAnonymized: false,
      declaresNoSensitiveData: false,
      awarePendingReview: false,
    },
  });

  const submitMutation = trpc.contributions.submit.useMutation();
  const uploadMutation = trpc.contributions.uploadAttachment.useMutation();

  const onSubmit = async (data: FormData) => {
    try {
      const result = await submitMutation.mutateAsync(data);
      const insertId = (result as any)?.insertId;

      // Upload files if any
      if (files.length > 0 && insertId) {
        setUploading(true);
        for (const file of files) {
          const reader = new FileReader();
          const base64 = await new Promise<string>((resolve) => {
            reader.onload = (e) => resolve((e.target?.result as string).split(",")[1]);
            reader.readAsDataURL(file);
          });
          await uploadMutation.mutateAsync({
            contributionId: insertId,
            fileName: file.name,
            fileBase64: base64,
            mimeType: file.type,
          });
        }
        setUploading(false);
      }

      setSubmittedId(insertId);
      setSubmitted(true);
    } catch (err) {
      toast.error("Erro ao enviar contribuição. Tente novamente.");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    const valid = selected.filter(f => f.size <= 10 * 1024 * 1024); // 10MB limit
    if (valid.length < selected.length) {
      toast.warning("Alguns arquivos foram ignorados por exceder 10MB.");
    }
    setFiles(prev => [...prev, ...valid].slice(0, 5));
  };

  if (submitted) {
    return (
      <PublicLayout>
        <div className="container py-24 text-center max-w-2xl mx-auto">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8 text-emerald-600" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-4">Contribuição recebida com sucesso</h1>
          <p className="text-muted-foreground leading-relaxed mb-6">
            Sua contribuição foi registrada e será analisada pela equipe editorial do Observatório.
            Após análise, você poderá ser contatado para esclarecimentos adicionais, se necessário.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 text-left mb-8">
            <p className="text-sm text-blue-800 leading-relaxed">
              <strong>Lembre-se:</strong> O envio não implica publicação automática. As contribuições passam
              por análise editorial e técnica antes de eventual publicação em formato anonimizado e impessoal.
            </p>
          </div>
          <Button onClick={() => setSubmitted(false)} variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white">
            Enviar outra contribuição
          </Button>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="gradient-institutional text-white py-12">
        <div className="container max-w-4xl">
          <div className="text-xs font-semibold uppercase tracking-widest text-blue-200 mb-3">Participação</div>
          <h1 className="text-3xl font-bold mb-3 text-white">Enviar Contribuição</h1>
          <p className="text-blue-100 leading-relaxed max-w-2xl">
            Compartilhe sua experiência prática com a aplicação da normativa. Preencha o formulário
            com o máximo de detalhes técnicos possível.
          </p>
        </div>
      </section>

      {/* Disclaimer */}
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

      {/* Formulário */}
      <section className="py-12 bg-section-alt">
        <div className="container max-w-4xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

            {/* Bloco 1 — Identificação */}
            <Card className="border-border">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">1</div>
                  <CardTitle className="text-base">Identificação do Contribuinte</CardTitle>
                </div>
                <p className="text-xs text-muted-foreground mt-1 ml-10">
                  Seus dados serão tratados com confidencialidade e não serão publicados.
                </p>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="contributorName" className="text-sm">Nome completo *</Label>
                  <Input id="contributorName" {...register("contributorName")} className="mt-1" />
                  {errors.contributorName && <p className="text-xs text-destructive mt-1">{errors.contributorName.message}</p>}
                </div>
                <div>
                  <Label htmlFor="contributorEmail" className="text-sm">E-mail *</Label>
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

            {/* Bloco 2 — Natureza */}
            <Card className="border-border">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">2</div>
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

            {/* Bloco 3 — Contexto */}
            <Card className="border-border">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">3</div>
                  <CardTitle className="text-base">Contexto do Caso</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm">Estado / UF</Label>
                  <Select onValueChange={(v) => setValue("state", v)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Selecione o estado" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="region" className="text-sm">Região</Label>
                  <Input id="region" {...register("region")} placeholder="Ex: Norte, Nordeste, Sudeste..." className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="processType" className="text-sm">Tipo de processo</Label>
                  <Input id="processType" {...register("processType")} placeholder="Ex: Licenciamento ambiental, EIA/RIMA..." className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="processStage" className="text-sm">Etapa em que ocorreu</Label>
                  <Input id="processStage" {...register("processStage")} placeholder="Ex: Análise técnica, Vistoria, Aprovação..." className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="mainTheme" className="text-sm">Tema principal</Label>
                  <Input id="mainTheme" {...register("mainTheme")} placeholder="Ex: Exigências documentais, Prazos, Escopo..." className="mt-1" />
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

            {/* Bloco 4 — Descrição */}
            <Card className="border-border">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">4</div>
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

            {/* Bloco 5 — Documentação */}
            <Card className="border-border">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">5</div>
                  <CardTitle className="text-base">Documentação Complementar</CardTitle>
                </div>
                <p className="text-xs text-muted-foreground mt-1 ml-10">
                  Você pode anexar documentos, prints ou trechos relevantes. Limite: 5 arquivos, 10MB cada.
                </p>
              </CardHeader>
              <CardContent>
                <div className="border-2 border-dashed border-border rounded-xl p-6 text-center bg-section-alt">
                  <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground mb-3">
                    Arraste arquivos ou clique para selecionar
                  </p>
                  <label className="cursor-pointer">
                    <Button type="button" variant="outline" size="sm" asChild>
                      <span>Selecionar arquivos</span>
                    </Button>
                    <input type="file" multiple accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt" onChange={handleFileChange} className="hidden" />
                  </label>
                  <p className="text-xs text-muted-foreground mt-3">
                    PDF, Word, imagens ou texto. Não insira dados sensíveis ou sigilosos.
                  </p>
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

            {/* Bloco 6 — Autorizações */}
            <Card className="border-border">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">6</div>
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
                    <Checkbox
                      id={field}
                      checked={watch(field)}
                      onCheckedChange={(checked) => setValue(field, !!checked)}
                      className="mt-0.5"
                    />
                    <Label htmlFor={field} className="text-sm text-foreground leading-relaxed cursor-pointer">
                      {label}
                    </Label>
                  </div>
                ))}
                {(errors.authorizesEditorial || errors.authorizesAnonymized || errors.declaresNoSensitiveData || errors.awarePendingReview) && (
                  <p className="text-xs text-destructive">Todas as autorizações são obrigatórias para envio.</p>
                )}
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting || uploading}
                className="bg-primary hover:bg-primary/90 text-white px-8"
              >
                {isSubmitting || uploading ? "Enviando..." : "Enviar Contribuição"}
              </Button>
            </div>
          </form>
        </div>
      </section>
    </PublicLayout>
  );
}
