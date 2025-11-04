import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Landmark, 
  Edit2, 
  Trash2,
  CreditCard,
  Wallet,
  PiggyBank,
  TrendingUp
} from "lucide-react";
import { useSettings } from "@/components/settings/SettingsProvider";

export default function AccountsPage() {
  const { formatCurrency, formatDate } = useSettings();
  const [accounts, setAccounts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [formData, setFormData] = useState({
    account_name: "",
    bank_name: "",
    account_type: "checking",
    manual_balance: ""
  });

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    try {
      const data = await base44.entities.BankAccount.list("-created_date");
      setAccounts(data);
    } catch (error) {
      console.error("Erro ao carregar contas:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const accountData = {
        ...formData,
        manual_balance: parseFloat(formData.manual_balance) || 0,
        last_updated: new Date().toISOString()
      };

      if (editingAccount) {
        await base44.entities.BankAccount.update(editingAccount.id, accountData);
      } else {
        await base44.entities.BankAccount.create(accountData);
      }
      
      loadAccounts();
      resetForm();
    } catch (error) {
      console.error("Erro ao salvar conta:", error);
    }
  };

  const handleEdit = (account) => {
    setEditingAccount(account);
    setFormData({
      account_name: account.account_name,
      bank_name: account.bank_name || "",
      account_type: account.account_type,
      manual_balance: account.manual_balance?.toString() || ""
    });
    setShowForm(true);
  };

  const handleDelete = async (account) => {
    if (confirm("Tem certeza que deseja excluir esta conta?")) {
      try {
        await base44.entities.BankAccount.delete(account.id);
        loadAccounts();
      } catch (error) {
        console.error("Erro ao excluir conta:", error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      account_name: "",
      bank_name: "",
      account_type: "checking",
      manual_balance: ""
    });
    setShowForm(false);
    setEditingAccount(null);
  };

  const getAccountIcon = (type) => {
    switch (type) {
      case 'checking':
        return CreditCard;
      case 'savings':
        return PiggyBank;
      case 'credit_card':
        return CreditCard;
      case 'investment':
        return TrendingUp;
      default:
        return Wallet;
    }
  };

  const getAccountTypeLabel = (type) => {
    const labels = {
      checking: "Conta Corrente",
      savings: "Poupança",
      credit_card: "Cartão de Crédito",
      investment: "Investimento",
      other: "Outro"
    };
    return labels[type] || type;
  };

  const getAccountColor = (type) => {
    const colors = {
      checking: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300",
      savings: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300",
      credit_card: "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300",
      investment: "bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-300",
      other: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
    };
    return colors[type] || colors.other;
  };

  const totalBalance = accounts.reduce((sum, account) => sum + (account.manual_balance || 0), 0);

  return (
    <div className="p-4 lg:p-8 bg-gradient-to-br from-slate-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 min-h-screen">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4"
        >
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-primary-navy dark:text-white mb-2">
              Minhas Contas
            </h1>
            <p className="text-neutral-600 dark:text-neutral-400">
              Gerencie suas contas bancárias conectadas
            </p>
          </div>
          <Button 
            onClick={() => setShowForm(true)}
            className="bg-primary-sage hover:bg-primary-sage/90 text-white shadow-lg"
          >
            <Plus className="w-5 h-5 mr-2" />
            Adicionar Conta
          </Button>
        </motion.div>

        {/* Total Balance Card */}
        {accounts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-8"
          >
            <Card className="bg-gradient-to-r from-indigo-500 to-indigo-600 text-white border-0 shadow-xl">
              <CardContent className="p-8">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-indigo-100 text-lg font-medium mb-2">
                      Saldo Total
                    </p>
                    <p className="text-4xl font-bold">
                      {formatCurrency(totalBalance)}
                    </p>
                    <p className="text-indigo-100 text-sm mt-2">
                      Em {accounts.length} {accounts.length === 1 ? 'conta' : 'contas'}
                    </p>
                  </div>
                  <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
                    <Landmark className="w-10 h-10" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Accounts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {accounts.map((account, index) => {
              const Icon = getAccountIcon(account.account_type);
              return (
                <motion.div
                  key={account.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="card-hover bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                            <Icon className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h3 className="font-bold text-neutral-900 dark:text-white truncate">
                              {account.account_name}
                            </h3>
                            <p className="text-sm text-neutral-500 dark:text-neutral-400">
                              {account.bank_name || "Sem banco"}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(account)}
                            className="w-8 h-8 text-neutral-400 hover:text-blue-600"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(account)}
                            className="w-8 h-8 text-neutral-400 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-1">Saldo Atual</p>
                          <p className="text-2xl font-bold text-neutral-900 dark:text-white">
                            {formatCurrency(account.manual_balance || 0)}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t dark:border-gray-700">
                          <Badge className={getAccountColor(account.account_type)} variant="secondary">
                            {getAccountTypeLabel(account.account_type)}
                          </Badge>
                          {account.last_updated && (
                            <p className="text-xs text-neutral-400">
                              Atualizado {formatDate(account.last_updated)}
                            </p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {accounts.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="col-span-full"
            >
              <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-2 border-dashed border-neutral-200 dark:border-neutral-700">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <Landmark className="w-16 h-16 text-neutral-400 mb-4" />
                  <h3 className="text-xl font-semibold text-neutral-600 dark:text-neutral-300 mb-2">
                    Nenhuma conta ainda
                  </h3>
                  <p className="text-neutral-500 dark:text-neutral-400 text-center mb-6 max-w-md">
                    Adicione uma conta bancária para começar a acompanhar suas finanças.
                  </p>
                  <Button 
                    onClick={() => setShowForm(true)}
                    className="bg-primary-sage hover:bg-primary-sage/90"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Adicionar sua primeira conta
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      </div>

      {/* Account Form Modal */}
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
                <CardTitle className="flex items-center gap-2 text-primary-navy dark:text-white">
                  <Landmark className="w-5 h-5" />
                  {editingAccount ? "Editar Conta" : "Adicionar Conta"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="account_name">Nome da Conta</Label>
                    <Input
                      id="account_name"
                      placeholder="ex: Conta Corrente Principal"
                      value={formData.account_name}
                      onChange={(e) => setFormData({...formData, account_name: e.target.value})}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bank_name">Nome do Banco</Label>
                    <Input
                      id="bank_name"
                      placeholder="ex: Banco do Brasil, Itaú, Nubank"
                      value={formData.bank_name}
                      onChange={(e) => setFormData({...formData, bank_name: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="account_type">Tipo de Conta</Label>
                    <Select 
                      value={formData.account_type} 
                      onValueChange={(value) => setFormData({...formData, account_type: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="checking">Conta Corrente</SelectItem>
                        <SelectItem value="savings">Poupança</SelectItem>
                        <SelectItem value="credit_card">Cartão de Crédito</SelectItem>
                        <SelectItem value="investment">Investimento</SelectItem>
                        <SelectItem value="other">Outro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="manual_balance">Saldo Atual</Label>
                    <Input
                      id="manual_balance"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={formData.manual_balance}
                      onChange={(e) => setFormData({...formData, manual_balance: e.target.value})}
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button type="button" variant="outline" onClick={resetForm} className="flex-1">
                      Cancelar
                    </Button>
                    <Button type="submit" className="flex-1 bg-primary-sage hover:bg-primary-sage/90">
                      {editingAccount ? "Atualizar" : "Adicionar"} Conta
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