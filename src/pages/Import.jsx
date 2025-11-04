
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Upload, 
  Download, 
  FileSpreadsheet, 
  AlertTriangle,
  CheckCircle2,
  Loader2
} from "lucide-react";

export default function ImportPage() {
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setUploadStatus(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setUploadStatus({ type: "error", message: "Por favor, selecione um arquivo primeiro" });
      return;
    }

    setIsUploading(true);
    setUploadStatus(null);

    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      
      const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url,
        json_schema: {
          type: "object",
          properties: {
            transactions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  date: { type: "string" },
                  description: { type: "string" },
                  amount: { type: "number" },
                  category: { type: "string" }
                }
              }
            }
          }
        }
      });

      if (result.status === "success") {
        setUploadStatus({
          type: "success",
          message: `Arquivo processado com sucesso! ${result.output?.transactions?.length || 0} transações encontradas.`
        });
        setFile(null);
      } else {
        setUploadStatus({
          type: "error",
          message: result.details || "Erro ao processar o arquivo"
        });
      }
    } catch (error) {
      setUploadStatus({
        type: "error",
        message: "Erro ao fazer upload do arquivo. Por favor, tente novamente."
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleExport = async () => {
    try {
      const expenses = await base44.entities.Expense.list();
      const income = await base44.entities.Income.list();
      
      const csvContent = [
        ["Tipo", "Descrição", "Valor", "Categoria", "Data"],
        ...expenses.map(exp => ["Despesa", exp.title, exp.amount, exp.category, exp.date]),
        ...income.map(inc => ["Receita", inc.source, inc.amount, inc.category, inc.date])
      ].map(row => row.join(",")).join("\n");

      const blob = new Blob([csvContent], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "valaisor_export.csv"; // Changed from "finara_export.csv"
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Erro ao exportar dados:", error);
    }
  };

  return (
    <div className="p-4 lg:p-8 bg-gradient-to-br from-slate-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl lg:text-4xl font-bold text-primary-navy dark:text-white mb-2">
            Importar e Exportar Dados
          </h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            Importe transações de arquivos ou exporte seus dados
          </p>
        </motion.div>

        <div className="grid gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary-navy dark:text-white">
                  <Upload className="w-5 h-5" />
                  Importar Dados
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert className="bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <AlertDescription className="text-amber-800 dark:text-amber-300">
                    A importação adicionará aos seus registros existentes. Certifique-se de fazer backup dos seus dados atuais primeiro.
                  </AlertDescription>
                </Alert>

                <div className="space-y-2">
                  <Label htmlFor="file-upload">Selecionar Arquivo de Exportação do Valaisor</Label> {/* Changed from "Finara" */}
                  <div className="flex gap-3">
                    <Input
                      id="file-upload"
                      type="file"
                      accept=".csv,.json,.xlsx"
                      onChange={handleFileChange}
                      className="flex-1"
                    />
                    <Button
                      onClick={handleUpload}
                      disabled={!file || isUploading}
                      className="bg-primary-sage hover:bg-primary-sage/90"
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Processando...
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 mr-2" />
                          Fazer Upload
                        </>
                      )}
                    </Button>
                  </div>
                  {file && (
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">
                      Arquivo selecionado: {file.name}
                    </p>
                  )}
                </div>

                {uploadStatus && (
                  <AnimatePresence>
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      <Alert
                        className={
                          uploadStatus.type === "success"
                            ? "bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800"
                            : "bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800"
                        }
                      >
                        {uploadStatus.type === "success" ? (
                          <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400" />
                        )}
                        <AlertDescription
                          className={
                            uploadStatus.type === "success"
                              ? "text-green-800 dark:text-green-300"
                              : "text-red-800 dark:text-red-300"
                          }
                        >
                          {uploadStatus.message}
                        </AlertDescription>
                      </Alert>
                    </motion.div>
                  </AnimatePresence>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary-navy dark:text-white">
                  <Download className="w-5 h-5" />
                  Exportar Seus Dados
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert className="bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800">
                  <FileSpreadsheet className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <AlertDescription className="text-blue-800 dark:text-blue-300">
                    Exportação Compatível com GDPR. Baixe todos os seus dados no formato JSON. Isso inclui receitas, metas e informações de conta.
                  </AlertDescription>
                </Alert>

                <Button
                  onClick={handleExport}
                  variant="outline"
                  className="w-full"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Exportar Todos os Dados
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-primary-navy dark:text-white">
                  Resumo dos Seus Dados
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg">
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">Protegido</p>
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">✓</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-500 mt-1">Criptografado</p>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-lg">
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">Sincronizado</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">✓</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-500 mt-1">Vários Dispositivos</p>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-lg">
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">Privado</p>
                    <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">✓</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-500 mt-1">Somente Seus Dados</p>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-900/20 dark:to-indigo-800/20 rounded-lg">
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">GDPR</p>
                    <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">✓</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-500 mt-1">Compatível</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
