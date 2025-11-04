import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Users,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Activity,
  Shield,
  Ticket,
  Plus,
  Edit2,
  Trash2,
  X,
  CheckCircle,
  AlertCircle,
  RefreshCw
} from "lucide-react";
import { useSettings } from "@/components/settings/SettingsProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { AnimatePresence } from "framer-motion";

export default function AdminPage() {
  const { formatCurrency, formatDate } = useSettings();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [tenants, setTenants] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCouponForm, setShowCouponForm] = useState(false);
  const [showTenantForm, setShowTenantForm] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [editingTenant, setEditingTenant] = useState(null);

  const [couponForm, setCouponForm] = useState({
    code: "",
    description: "",
    coupon_type: "trial_extension",
    discount_type: "none",
    discount_value: 0,
    access_days: 30,
    max_uses: null,
    valid_from: "",
    valid_until: "",
    applicable_plans: ["basic", "professional"]
  });

  const [tenantForm, setTenantForm] = useState({
    company_name: "",
    admin_email: "",
    admin_name: "",
    plan_type: "free",
    subscription_status: "trial"
  });

  useEffect(() => {
    if (user?.role !== 'admin') {
      alert("Acesso negado. Apenas superusuários podem acessar esta área.");
      return;
    }
    loadAdminData();
  }, [user]);

  const loadAdminData = async () => {
    setIsLoading(true);
    try {
      const [tenantsData, subscriptionsData, couponsData] = await Promise.all([
        base44.entities.Tenant.list("-created_date").catch(() => []),
        base44.entities.Subscription.list("-created_date").catch(() => []),
        base44.entities.AccessCoupon.list("-created_date").catch(() => [])
      ]);

      setTenants(tenantsData || []);
      setSubscriptions(subscriptionsData || []);
      setCoupons(couponsData || []);
    } catch (error) {
      console.error("Erro ao carregar dados administrativos:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      if (editingCoupon) {
        await base44.entities.AccessCoupon.update(editingCoupon.id, {
          ...couponForm,
          is_active: true,
          created_by: user.email
        });
      } else {
        await base44.entities.AccessCoupon.create({
          ...couponForm,
          is_active: true,
          current_uses: 0,
          created_by: user.email
        });
      }
      loadAdminData();
      resetCouponForm();
    } catch (error) {
      console.error("Erro ao salvar cupom:", error);
      alert("Erro ao salvar cupom. Tente novamente.");
    }
  };

  const handleCreateTenant = async (e) => {
    e.preventDefault();
    try {
      const now = new Date();
      const trialEnd = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      
      if (editingTenant) {
        await base44.entities.Tenant.update(editingTenant.id, tenantForm);
      } else {
        await base44.entities.Tenant.create({
          ...tenantForm,
          is_active: true,
          subscription_start_date: now.toISOString(),
          trial_end_date: trialEnd.toISOString(),
          max_users: tenantForm.plan_type === 'enterprise' ? 50 : tenantForm.plan_type === 'professional' ? 10 : 5,
          settings: {
            currency: "BRL",
            timezone: "America/Sao_Paulo",
            language: "pt-BR"
          }
        });
      }
      loadAdminData();
      resetTenantForm();
    } catch (error) {
      console.error("Erro ao salvar tenant:", error);
      alert("Erro ao salvar tenant. Tente novamente.");
    }
  };

  const handleDeleteCoupon = async (couponId) => {
    if (!confirm("Tem certeza que deseja excluir este cupom?")) return;
    try {
      await base44.entities.AccessCoupon.delete(couponId);
      loadAdminData();
    } catch (error) {
      console.error("Erro ao excluir cupom:", error);
    }
  };

  const handleToggleTenantStatus = async (tenant) => {
    try {
      await base44.entities.Tenant.update(tenant.id, {
        is_active: !tenant.is_active
      });
      loadAdminData();
    } catch (error) {
      console.error("Erro ao alterar status do tenant:", error);
    }
  };

  const resetCouponForm = () => {
    setCouponForm({
      code: "",
      description: "",
      coupon_type: "trial_extension",
      discount_type: "none",
      discount_value: 0,
      access_days: 30,
      max_uses: null,
      valid_from: "",
      valid_until: "",
      applicable_plans: ["basic", "professional"]
    });
    setShowCouponForm(false);
    setEditingCoupon(null);
  };

  const resetTenantForm = () => {
    setTenantForm({
      company_name: "",
      admin_email: "",
      admin_name: "",
      plan_type: "free",
      subscription_status: "trial"
    });
    setShowTenantForm(false);
    setEditingTenant(null);
  };

  const activeTenants = tenants.filter(t => t.subscription_status === 'active' || t.subscription_status === 'trial').length;
  const trialTenants = tenants.filter(t => t.subscription_status === 'trial').length;
  const expiredTenants = tenants.filter(t => t.subscription_status === 'expired' || t.subscription_status === 'cancelled').length;

  const mrr = subscriptions
    .filter(s => s.status === 'active' && s.billing_cycle === 'monthly')
    .reduce((sum, s) => sum + (s.amount || 0), 0);

  const arr = mrr * 12;
  const churnRate = tenants.length > 0 ? (expiredTenants / tenants.length * 100) : 0;
  const activeCoupons = coupons.filter(c => c.is_active).length;

  const subscriptionStatusData = [
    { name: 'Ativo', value: tenants.filter(t => t.subscription_status === 'active').length, color: '#10b981' },
    { name: 'Trial', value: trialTenants, color: '#3b82f6' },
    { name: 'Expirado', value: expiredTenants, color: '#ef4444' }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 text-primary-sage animate-spin mx-auto mb-4" />
          <p className="text-lg text-neutral-600 dark:text-neutral-400">Carregando Dashboard Administrativo...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8 bg-gradient-to-br from-slate-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8 text-primary-sage" />
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold text-primary-navy dark:text-white">
                  Dashboard Administrativo
                </h1>
                <p className="text-neutral-600 dark:text-neutral-400">
                  Visão global do SaaS - Métricas, Assinaturas e Usuários
                </p>
              </div>
            </div>
            <Button onClick={loadAdminData} variant="outline" className="gap-2">
              <RefreshCw className="w-4 h-4" />
              Atualizar
            </Button>
          </div>
        </motion.div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="tenants">Tenants</TabsTrigger>
            <TabsTrigger value="coupons">Cupons</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-emerald-100 text-sm font-medium mb-1">Clientes Ativos</p>
                      <p className="text-3xl font-bold">{activeTenants}</p>
                      <p className="text-emerald-100 text-sm mt-1">{trialTenants} em trial</p>
                    </div>
                    <Users className="w-12 h-12 text-emerald-200" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100 text-sm font-medium mb-1">MRR</p>
                      <p className="text-3xl font-bold">{formatCurrency(mrr)}</p>
                      <p className="text-blue-100 text-sm mt-1">Receita Mensal</p>
                    </div>
                    <DollarSign className="w-12 h-12 text-blue-200" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-100 text-sm font-medium mb-1">ARR</p>
                      <p className="text-3xl font-bold">{formatCurrency(arr)}</p>
                      <p className="text-purple-100 text-sm mt-1">Receita Anual</p>
                    </div>
                    <TrendingUp className="w-12 h-12 text-purple-200" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-r from-red-500 to-red-600 text-white border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-red-100 text-sm font-medium mb-1">Churn Rate</p>
                      <p className="text-3xl font-bold">{churnRate.toFixed(1)}%</p>
                      <p className="text-red-100 text-sm mt-1">{expiredTenants} cancelados</p>
                    </div>
                    <TrendingDown className="w-12 h-12 text-red-200" />
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-primary-navy dark:text-white">Status de Assinaturas</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={subscriptionStatusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      dataKey="value"
                    >
                      {subscriptionStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tenants" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-primary-navy dark:text-white">Gerenciar Tenants</h2>
              <Button onClick={() => setShowTenantForm(true)} className="bg-primary-sage hover:bg-primary-sage/90">
                <Plus className="w-4 h-4 mr-2" />
                Novo Tenant
              </Button>
            </div>

            <div className="grid gap-4">
              {tenants.map((tenant, index) => (
                <motion.div
                  key={tenant.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-1">
                            {tenant.company_name}
                          </h3>
                          <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-2">
                            {tenant.admin_email} - {tenant.admin_name}
                          </p>
                          <div className="flex gap-2 flex-wrap">
                            <Badge className={
                              tenant.subscription_status === 'active' ? 'bg-green-100 text-green-800' :
                              tenant.subscription_status === 'trial' ? 'bg-blue-100 text-blue-800' :
                              'bg-red-100 text-red-800'
                            }>
                              {tenant.subscription_status}
                            </Badge>
                            <Badge variant="outline">{tenant.plan_type}</Badge>
                            <Badge variant="outline">
                              {tenant.is_active ? '✓ Ativo' : '✗ Inativo'}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleTenantStatus(tenant)}
                          >
                            {tenant.is_active ? 'Desativar' : 'Ativar'}
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => {
                              setEditingTenant(tenant);
                              setTenantForm(tenant);
                              setShowTenantForm(true);
                            }}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="coupons" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-primary-navy dark:text-white">Gerenciar Cupons</h2>
              <Button onClick={() => setShowCouponForm(true)} className="bg-primary-sage hover:bg-primary-sage/90">
                <Plus className="w-4 h-4 mr-2" />
                Novo Cupom
              </Button>
            </div>

            <div className="grid gap-4">
              {coupons.map((coupon, index) => (
                <motion.div
                  key={coupon.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
                              {coupon.code}
                            </h3>
                            <Badge className={coupon.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                              {coupon.is_active ? 'Ativo' : 'Inativo'}
                            </Badge>
                          </div>
                          <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-2">
                            {coupon.description}
                          </p>
                          <div className="flex gap-2 flex-wrap text-sm">
                            <span className="text-neutral-500">Tipo: {coupon.coupon_type}</span>
                            <span className="text-neutral-500">•</span>
                            <span className="text-neutral-500">Dias: {coupon.access_days}</span>
                            <span className="text-neutral-500">•</span>
                            <span className="text-neutral-500">Usos: {coupon.current_uses}/{coupon.max_uses || '∞'}</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => {
                              setEditingCoupon(coupon);
                              setCouponForm(coupon);
                              setShowCouponForm(true);
                            }}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleDeleteCoupon(coupon.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Coupon Form Modal */}
        <AnimatePresence>
          {showCouponForm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
              onClick={(e) => e.target === e.currentTarget && resetCouponForm()}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-primary-navy dark:text-white">
                      {editingCoupon ? 'Editar Cupom' : 'Novo Cupom'}
                    </h2>
                    <Button variant="ghost" size="icon" onClick={resetCouponForm}>
                      <X className="w-5 h-5" />
                    </Button>
                  </div>

                  <form onSubmit={handleCreateCoupon} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Código do Cupom</Label>
                        <Input
                          value={couponForm.code}
                          onChange={(e) => setCouponForm({...couponForm, code: e.target.value.toUpperCase()})}
                          placeholder="PROMO2024"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Tipo de Cupom</Label>
                        <Select
                          value={couponForm.coupon_type}
                          onValueChange={(value) => setCouponForm({...couponForm, coupon_type: value})}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="trial_extension">Extensão de Trial</SelectItem>
                            <SelectItem value="free_access">Acesso Gratuito</SelectItem>
                            <SelectItem value="discount">Desconto</SelectItem>
                            <SelectItem value="lifetime">Vitalício</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Descrição</Label>
                      <Input
                        value={couponForm.description}
                        onChange={(e) => setCouponForm({...couponForm, description: e.target.value})}
                        placeholder="Promoção de lançamento"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Dias de Acesso</Label>
                        <Input
                          type="number"
                          value={couponForm.access_days}
                          onChange={(e) => setCouponForm({...couponForm, access_days: parseInt(e.target.value)})}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Máximo de Usos</Label>
                        <Input
                          type="number"
                          value={couponForm.max_uses || ''}
                          onChange={(e) => setCouponForm({...couponForm, max_uses: e.target.value ? parseInt(e.target.value) : null})}
                          placeholder="Ilimitado"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Válido de</Label>
                        <Input
                          type="date"
                          value={couponForm.valid_from}
                          onChange={(e) => setCouponForm({...couponForm, valid_from: e.target.value})}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Válido até</Label>
                        <Input
                          type="date"
                          value={couponForm.valid_until}
                          onChange={(e) => setCouponForm({...couponForm, valid_until: e.target.value})}
                        />
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button type="button" variant="outline" onClick={resetCouponForm} className="flex-1">
                        Cancelar
                      </Button>
                      <Button type="submit" className="flex-1 bg-primary-sage hover:bg-primary-sage/90">
                        {editingCoupon ? 'Atualizar' : 'Criar'} Cupom
                      </Button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tenant Form Modal */}
        <AnimatePresence>
          {showTenantForm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
              onClick={(e) => e.target === e.currentTarget && resetTenantForm()}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-primary-navy dark:text-white">
                      {editingTenant ? 'Editar Tenant' : 'Novo Tenant'}
                    </h2>
                    <Button variant="ghost" size="icon" onClick={resetTenantForm}>
                      <X className="w-5 h-5" />
                    </Button>
                  </div>

                  <form onSubmit={handleCreateTenant} className="space-y-4">
                    <div className="space-y-2">
                      <Label>Nome da Empresa</Label>
                      <Input
                        value={tenantForm.company_name}
                        onChange={(e) => setTenantForm({...tenantForm, company_name: e.target.value})}
                        placeholder="Minha Empresa Ltda"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Email do Admin</Label>
                        <Input
                          type="email"
                          value={tenantForm.admin_email}
                          onChange={(e) => setTenantForm({...tenantForm, admin_email: e.target.value})}
                          placeholder="admin@empresa.com"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Nome do Admin</Label>
                        <Input
                          value={tenantForm.admin_name}
                          onChange={(e) => setTenantForm({...tenantForm, admin_name: e.target.value})}
                          placeholder="João Silva"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Tipo de Plano</Label>
                        <Select
                          value={tenantForm.plan_type}
                          onValueChange={(value) => setTenantForm({...tenantForm, plan_type: value})}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="free">Gratuito</SelectItem>
                            <SelectItem value="basic">Básico</SelectItem>
                            <SelectItem value="professional">Profissional</SelectItem>
                            <SelectItem value="enterprise">Enterprise</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>Status</Label>
                        <Select
                          value={tenantForm.subscription_status}
                          onValueChange={(value) => setTenantForm({...tenantForm, subscription_status: value})}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="trial">Trial</SelectItem>
                            <SelectItem value="active">Ativo</SelectItem>
                            <SelectItem value="expired">Expirado</SelectItem>
                            <SelectItem value="cancelled">Cancelado</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button type="button" variant="outline" onClick={resetTenantForm} className="flex-1">
                        Cancelar
                      </Button>
                      <Button type="submit" className="flex-1 bg-primary-sage hover:bg-primary-sage/90">
                        {editingTenant ? 'Atualizar' : 'Criar'} Tenant
                      </Button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}