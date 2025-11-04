import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  TrendingUp, 
  TrendingDown, 
  Download,
  Calendar,
  PieChart,
  BarChart3
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSettings } from "@/components/settings/SettingsProvider";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

export default function AnalyticsPage() {
  const { formatCurrency } = useSettings();
  const [activeTab, setActiveTab] = useState("overview");
  const [dateRange, setDateRange] = useState("6months");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [income, setIncome] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [investments, setInvestments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [incomeData, expensesData, investmentsData] = await Promise.all([
        base44.entities.Income.list("-created_date"),
        base44.entities.Expense.list("-created_date"),
        base44.entities.Investment.list("-created_date")
      ]);
      setIncome(incomeData);
      setExpenses(expensesData);
      setInvestments(investmentsData);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const totalIncome = income.reduce((sum, inc) => {
    if (!inc.is_active) return sum;
    const amount = inc.amount || 0;
    switch (inc.frequency) {
      case 'weekly': return sum + (amount * 4.33);
      case 'bi-weekly': return sum + (amount * 2.17);
      case 'annual': return sum + (amount / 12);
      default: return sum + amount;
    }
  }, 0);

  const totalExpenses = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);
  const netSavings = totalIncome - totalExpenses;
  const avgMonthlyIncome = totalIncome;
  const avgMonthlyExpenses = totalExpenses / (expenses.length > 0 ? 1 : 1);
  const avgMonthlySavings = netSavings;

  const categoryExpenses = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + (exp.amount || 0);
    return acc;
  }, {});

  const categoryLabels = {
    needs: "Necessidades",
    wants: "Desejos",
    savings: "Poupança"
  };

  const categoryColors = {
    needs: "#3b82f6",
    wants: "#8b5cf6",
    savings: "#10b981"
  };

  const pieData = Object.entries(categoryExpenses).map(([category, amount]) => ({
    name: categoryLabels[category] || category,
    value: amount,
    color: categoryColors[category]
  }));

  const trendData = [
    { month: "Mai 25", income: 0, expenses: 0, savings: 0 },
    { month: "Jun 25", income: 0, expenses: 0, savings: 0 },
    { month: "Jul 25", income: 0, expenses: 0, savings: 0 },
    { month: "Ago 25", income: 0, expenses: 0, savings: 0 },
    { month: "Set 25", income: 0, expenses: 0, savings: 0 },
    { month: "Out 25", income: totalIncome, expenses: totalExpenses, savings: netSavings }
  ];

  const handleExport = () => {
    alert("Funcionalidade de exportação será implementada em breve");
  };

  return (
    <div className="p-4 lg:p-8 bg-gradient-to-br from-slate-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4"
        >
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-primary-navy dark:text-white mb-2">
              Análises e Relatórios
            </h1>
            <p className="text-neutral-600 dark:text-neutral-400">
              Insights em tempo real sobre seu desempenho financeiro
            </p>
          </div>
          <div className="flex gap-3 items-center flex-wrap">
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-40"
            />
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-40"
            />
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1month">1 Mês</SelectItem>
                <SelectItem value="3months">3 Meses</SelectItem>
                <SelectItem value="6months">6 Meses</SelectItem>
                <SelectItem value="1year">1 Ano</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={loadData} className="gap-2">
              <Calendar className="w-4 h-4" />
              Atualizar
            </Button>
            <Button onClick={handleExport} className="gap-2 bg-primary-sage hover:bg-primary-sage/90">
              <Download className="w-4 h-4" />
              Exportar
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Visão Geral</TabsTrigger>
              <TabsTrigger value="expenses">Despesas</TabsTrigger>
              <TabsTrigger value="income">Receitas</TabsTrigger>
              <TabsTrigger value="investments">Investimentos</TabsTrigger>
            </TabsList>
          </Tabs>
        </motion.div>

        {activeTab === "overview" && (
          <>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mb-8"
            >
              <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-primary-navy dark:text-white">
                    <TrendingUp className="w-5 h-5" />
                    Tendência de Receitas vs Despesas
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip 
                        formatter={(value) => formatCurrency(value)}
                        contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid #e5e7eb' }}
                      />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="income" 
                        stroke="#10b981" 
                        strokeWidth={2}
                        name="Receitas"
                        dot={{ r: 4 }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="expenses" 
                        stroke="#ef4444" 
                        strokeWidth={2}
                        name="Despesas"
                        dot={{ r: 4 }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="savings" 
                        stroke="#3b82f6" 
                        strokeWidth={2}
                        name="Economia Líquida"
                        dot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white border-0 shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-emerald-100 text-sm font-medium mb-1">Receita Mensal Média</p>
                        <p className="text-3xl font-bold">{formatCurrency(avgMonthlyIncome)}</p>
                      </div>
                      <TrendingUp className="w-12 h-12 text-emerald-200" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Card className="bg-gradient-to-r from-red-500 to-red-600 text-white border-0 shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-red-100 text-sm font-medium mb-1">Despesas Mensais Médias</p>
                        <p className="text-3xl font-bold">{formatCurrency(avgMonthlyExpenses)}</p>
                      </div>
                      <TrendingDown className="w-12 h-12 text-red-200" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0 shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-100 text-sm font-medium mb-1">Poupança Mensal Média</p>
                        <p className="text-3xl font-bold">{formatCurrency(avgMonthlySavings)}</p>
                      </div>
                      <PieChart className="w-12 h-12 text-blue-200" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {pieData.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-primary-navy dark:text-white">
                      <BarChart3 className="w-5 h-5" />
                      Detalhamento de Despesas por Categoria
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <RechartsPieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => formatCurrency(value)} />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </>
        )}

        {activeTab === "expenses" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-primary-navy dark:text-white">Análise de Despesas</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-neutral-500 dark:text-neutral-400">
                  Análise detalhada de despesas será exibida aqui.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {activeTab === "income" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-primary-navy dark:text-white">Análise de Receitas</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-neutral-500 dark:text-neutral-400">
                  Análise detalhada de receitas será exibida aqui.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {activeTab === "investments" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-primary-navy dark:text-white">Análise de Investimentos</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-neutral-500 dark:text-neutral-400">
                  Análise detalhada de investimentos será exibida aqui.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}