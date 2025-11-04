import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Target,
  Plus,
  Edit2,
  Trash2,
  TrendingUp,
  Calendar,
  DollarSign,
  CheckCircle2,
  X
} from "lucide-react";
import { useSettings } from "@/components/settings/SettingsProvider";

export default function GoalsPage() {
  const { formatCurrency, formatDate } = useSettings();
  const [goals, setGoals] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    target_amount: "",
    current_amount: "",
    target_date: "",
    category: "other",
    priority: "medium"
  });

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = async () => {
    try {
      const data = await base44.entities.SavingsGoal.list("-created_date");
      setGoals(data);
    } catch (error) {
      console.error("Erro ao carregar metas:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const goalData = {
        ...formData,
        target_amount: parseFloat(formData.target_amount) || 0,
        current_amount: parseFloat(formData.current_amount) || 0,
        is_active: true
      };

      if (editingGoal) {
        await base44.entities.SavingsGoal.update(editingGoal.id, goalData);
      } else {
        await base44.entities.SavingsGoal.create(goalData);
      }

      loadGoals();
      resetForm();
    } catch (error) {
      console.error("Erro ao salvar meta:", error);
    }
  };

  const handleEdit = (goal) => {
    setEditingGoal(goal);
    setFormData({
      title: goal.title,
      target_amount: goal.target_amount?.toString() || "",
      current_amount: goal.current_amount?.toString() || "",
      target_date: goal.target_date || "",
      category: goal.category || "other",
      priority: goal.priority || "medium"
    });
    setShowForm(true);
  };

  const handleDelete = async (goal) => {
    if (confirm("Tem certeza que deseja excluir esta meta?")) {
      try {
        await base44.entities.SavingsGoal.delete(goal.id);
        loadGoals();
      } catch (error) {
        console.error("Erro ao excluir meta:", error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      target_amount: "",
      current_amount: "",
      target_date: "",
      category: "other",
      priority: "medium"
    });
    setShowForm(false);
    setEditingGoal(null);
  };

  const getCategoryLabel = (category) => {
    const labels = {
      emergency: "Emergência",
      vacation: "Férias",
      home: "Casa",
      car: "Carro",
      education: "Educação",
      retirement: "Aposentadoria",
      other: "Outro"
    };
    return labels[category] || category;
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300",
      medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300",
      low: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300"
    };
    return colors[priority] || colors.medium;
  };

  const getPriorityLabel = (priority) => {
    const labels = {
      high: "Alta",
      medium: "Média",
      low: "Baixa"
    };
    return labels[priority] || priority;
  };

  return (
    <div className="p-4 lg:p-8 bg-gradient-to-br from-slate-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4"
        >
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-primary-navy dark:text-white mb-2">
              Metas de Poupança
            </h1>
            <p className="text-neutral-600 dark:text-neutral-400">
              Defina e acompanhe seus objetivos financeiros
            </p>
          </div>
          <Button
            onClick={() => setShowForm(true)}
            className="bg-primary-sage hover:bg-primary-sage/90 text-white shadow-lg"
          >
            <Plus className="w-5 h-5 mr-2" />
            Nova Meta
          </Button>
        </motion.div>

        {goals.length === 0 && !showForm ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-2 border-dashed border-neutral-200 dark:border-neutral-700">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <Target className="w-16 h-16 text-neutral-400 mb-4" />
                <h3 className="text-xl font-semibold text-neutral-600 dark:text-neutral-300 mb-2">
                  Nenhuma Meta Definida Ainda
                </h3>
                <p className="text-neutral-500 dark:text-neutral-400 text-center mb-6 max-w-md">
                  Crie sua primeira meta de poupança para começar a acompanhar seus objetivos financeiros
                </p>
                <Button
                  onClick={() => setShowForm(true)}
                  className="bg-primary-sage hover:bg-primary-sage/90"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Criar Sua Primeira Meta
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <AnimatePresence>
              {goals.map((goal, index) => {
                const progress = goal.target_amount > 0 ? (goal.current_amount / goal.target_amount) * 100 : 0;
                const isComplete = progress >= 100;

                return (
                  <motion.div
                    key={goal.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="card-hover bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-bold text-lg text-neutral-900 dark:text-white">
                                {goal.title}
                              </h3>
                              {isComplete && (
                                <CheckCircle2 className="w-5 h-5 text-green-500" />
                              )}
                            </div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <Badge variant="secondary">{getCategoryLabel(goal.category)}</Badge>
                              <Badge className={getPriorityColor(goal.priority)}>
                                Prioridade {getPriorityLabel(goal.priority)}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(goal)}
                              className="w-8 h-8 text-neutral-400 hover:text-blue-600"
                            >
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(goal)}
                              className="w-8 h-8 text-neutral-400 hover:text-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <div className="flex justify-between text-sm mb-2">
                              <span className="text-neutral-600 dark:text-neutral-400">Progresso</span>
                              <span className="font-semibold text-neutral-900 dark:text-white">
                                {progress.toFixed(1)}%
                              </span>
                            </div>
                            <Progress value={progress} className="h-3" />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-1">Valor Atual</p>
                              <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                                {formatCurrency(goal.current_amount || 0)}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-1">Meta</p>
                              <p className="text-lg font-bold text-neutral-900 dark:text-white">
                                {formatCurrency(goal.target_amount || 0)}
                              </p>
                            </div>
                          </div>

                          {goal.target_date && (
                            <div className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
                              <Calendar className="w-4 h-4" />
                              <span>Meta até {formatDate(goal.target_date)}</span>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          >
            <Card className="w-full max-w-md bg-white dark:bg-gray-800">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-primary-navy dark:text-white">
                    <Target className="w-5 h-5" />
                    {editingGoal ? "Editar Meta" : "Criar Nova Meta"}
                  </CardTitle>
                  <Button variant="ghost" size="icon" onClick={resetForm}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Título da Meta</Label>
                    <Input
                      id="title"
                      placeholder="ex: Fundo de Emergência, Férias, Carro Novo"
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="target_amount">Valor Alvo</Label>
                    <Input
                      id="target_amount"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={formData.target_amount}
                      onChange={(e) => setFormData({...formData, target_amount: e.target.value})}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="target_date">Data Alvo</Label>
                    <Input
                      id="target_date"
                      type="date"
                      value={formData.target_date}
                      onChange={(e) => setFormData({...formData, target_date: e.target.value})}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="category">Categoria</Label>
                      <Select
                        value={formData.category}
                        onValueChange={(value) => setFormData({...formData, category: value})}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="emergency">Emergência</SelectItem>
                          <SelectItem value="vacation">Férias</SelectItem>
                          <SelectItem value="home">Casa</SelectItem>
                          <SelectItem value="car">Carro</SelectItem>
                          <SelectItem value="education">Educação</SelectItem>
                          <SelectItem value="retirement">Aposentadoria</SelectItem>
                          <SelectItem value="other">Outro</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="priority">Prioridade</Label>
                      <Select
                        value={formData.priority}
                        onValueChange={(value) => setFormData({...formData, priority: value})}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="high">Alta</SelectItem>
                          <SelectItem value="medium">Média</SelectItem>
                          <SelectItem value="low">Baixa</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button type="button" variant="outline" onClick={resetForm} className="flex-1">
                      Cancelar
                    </Button>
                    <Button type="submit" className="flex-1 bg-primary-sage hover:bg-primary-sage/90">
                      {editingGoal ? "Atualizar" : "Criar"} Meta
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}