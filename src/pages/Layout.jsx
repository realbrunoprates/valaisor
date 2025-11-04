

import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import {
  LayoutDashboard,
  TrendingUp,
  TrendingDown,
  PieChart,
  Target,
  Settings,
  DollarSign,
  Menu,
  X,
  Moon,
  Sun,
  Landmark,
  Download,
  Wallet,
  LogOut,
  LogIn,
  Wifi,
  WifiOff,
  Shield
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { ThemeProvider, useTheme } from "@/components/ui/theme-provider";
import { SettingsProvider } from "@/components/settings/SettingsProvider";
import { AuthProvider, useAuth } from "@/components/auth/AuthProvider";
import { DataSyncProvider, useDataSync } from "@/components/sync/DataSyncProvider";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

const navigationItems = [
  {
    title: "Painel",
    url: createPageUrl("Dashboard"),
    icon: LayoutDashboard,
  },
  {
    title: "Receitas",
    url: createPageUrl("Income"),
    icon: TrendingUp,
  },
  {
    title: "Despesas",
    url: createPageUrl("Expenses"),
    icon: TrendingDown,
  },
  {
    title: "Contas",
    url: createPageUrl("Accounts"),
    icon: Landmark
  },
  {
    title: "Investimentos",
    url: createPageUrl("Investments"),
    icon: Wallet
  },
  {
    title: "Importar",
    url: createPageUrl("Import"),
    icon: Download
  },
  {
    title: "Análises",
    url: createPageUrl("Analytics"),
    icon: PieChart,
  },
  {
    title: "Metas",
    url: createPageUrl("Goals"),
    icon: Target,
  },
  {
    title: "Configurações",
    url: createPageUrl("Settings"),
    icon: Settings,
  },
];

function SyncStatus() {
  const { syncStatus, lastSyncTime, offlineMode } = useDataSync();
  
  if (offlineMode) {
    return (
      <Badge variant="outline" className="gap-1 text-orange-600 border-orange-300 dark:text-orange-400 dark:border-orange-600">
        <WifiOff className="w-3 h-3" />
        Offline
      </Badge>
    );
  }

  if (syncStatus === 'syncing') {
    return (
      <Badge variant="outline" className="gap-1 text-blue-600 border-blue-300 dark:text-blue-400 dark:border-blue-600">
        <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
        Sincronizando
      </Badge>
    );
  }

  return (
    <Badge variant="outline" className="gap-1 text-green-600 border-green-300 dark:text-green-400 dark:border-green-600">
      <Wifi className="w-3 h-3" />
      Sincronizado
    </Badge>
  );
}

function UserProfileButton({ user, onLogout }) {
  const { theme, toggleTheme } = useTheme();

  if (!user) {
    return (
      <Button onClick={() => base44.auth.redirectToLogin()}>
        <LogIn className="w-4 h-4 mr-2" />
        Entrar
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="flex items-center gap-3 p-3 rounded-xl bg-white/10 dark:bg-gray-800/50 backdrop-blur-sm w-full text-left">
            <Avatar className="w-8 h-8">
              <AvatarImage src={user.picture} alt={user.full_name} />
              <AvatarFallback>{user.full_name?.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white dark:text-gray-200 truncate">{user.full_name}</p>
              <p className="text-xs text-slate-400 dark:text-gray-400 truncate">{user.email}</p>
            </div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>Minha Conta</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={toggleTheme}>
            {theme === 'dark' ? <Sun className="w-4 h-4 mr-2" /> : <Moon className="w-4 h-4 mr-2" />}
            <span>Modo {theme === 'dark' ? 'Claro' : 'Escuro'}</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={onLogout} className="text-red-500 focus:text-red-500">
            <LogOut className="w-4 h-4 mr-2" />
            <span>Sair</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function LayoutContent({ children, currentPageName }) {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { user, logout, isLoading } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  // Check if user is admin
  const isAdmin = user?.role === 'admin';

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300 font-sans">
        <style>
          {`
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

            body {
              font-family: 'Inter', sans-serif;
            }

            :root {
              --primary-navy: #050a30;
              --primary-sage: #059669;
              --accent-blue: #3b82f6;
              --warning-amber: #f59e0b;
              --danger-red: #ef4444;
              --success-green: #10b981;
              --neutral-100: #f8fafc;
              --neutral-200: #e2e8f0;
              --neutral-300: #cbd5e1;
              --neutral-600: #64748b;
              --neutral-800: #050a30;
              --neutral-900: #050a30;
            }

            .dark {
              --primary-navy: #e2e8f0;
              --neutral-100: #050a30;
              --neutral-200: #0a1454;
              --neutral-300: #1a2875;
              --neutral-600: #cbd5e1;
              --neutral-800: #f1f5f9;
              --neutral-900: #ffffff;
            }

            .sidebar-gradient {
              background: linear-gradient(180deg, #050a30 0%, #0a1454 100%);
              transition: background 0.3s ease;
            }

            .dark .sidebar-gradient {
              background: linear-gradient(180deg, #050a30 0%, #0a1454 100%);
            }

            .card-hover {
              transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            }

            .card-hover:hover {
              transform: translateY(-2px);
              box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
            }

            .text-primary-navy { color: var(--primary-navy); }
            .text-primary-sage { color: var(--primary-sage); }
            .bg-primary-navy { background-color: var(--primary-navy); }
            .bg-primary-sage { background-color: var(--primary-sage); }
            .border-primary-sage { border-color: var(--primary-sage); }

            * {
              transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease;
            }

            .dark .bg-white { background-color: #0a1454; }
            .dark .text-gray-900 { color: #f1f5f9; }
            .dark .text-gray-800 { color: #e2e8f0; }
            .dark .text-gray-700 { color: #cbd5e1; }
            .dark .text-gray-600 { color: #94a3b8; }
            .dark .text-gray-500 { color: #64748b; }
            .dark .border-gray-200 { border-color: #1a2875; }
            .dark .border-gray-300 { border-color: #2a3885; }
          `}
        </style>

        <div className="flex">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:flex lg:w-64 lg:flex-col">
            <div className="flex flex-col flex-1 min-h-0 sidebar-gradient">
              <div className="flex items-center justify-center h-24 px-6 py-6 border-b border-white/10">
                <img 
                  src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6909110eb09430448d8aec73/3be044222_VALAISOR.png" 
                  alt="Valaisor Logo" 
                  className="h-16 w-auto object-contain"
                />
              </div>

              <nav className="flex-1 px-4 py-6 space-y-2">
                {navigationItems.map((item) => {
                  const isActive = location.pathname.startsWith(item.url);
                  return (
                    <Link key={item.title} to={item.url}>
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                          isActive
                            ? 'bg-emerald-500/20 text-white shadow-lg border border-emerald-400/30 backdrop-blur-sm'
                            : 'text-white/70 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <item.icon className="w-5 h-5" />
                        <span>{item.title}</span>
                      </motion.div>
                    </Link>
                  );
                })}

                {/* Admin Link - Only visible to admins */}
                {isAdmin && (
                  <>
                    <div className="my-4 border-t border-white/10" />
                    <Link to={createPageUrl("Admin")}>
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                          location.pathname.startsWith(createPageUrl("Admin"))
                            ? 'bg-purple-500/20 text-white shadow-lg border border-purple-400/30 backdrop-blur-sm'
                            : 'text-white/70 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <Shield className="w-5 h-5" />
                        <span>Admin</span>
                        <Badge className="ml-auto bg-purple-500 text-white text-xs">SU</Badge>
                      </motion.div>
                    </Link>
                  </>
                )}
              </nav>

              <div className="p-4 space-y-3 border-t border-white/10">
                <SyncStatus />
                {!isLoading && <UserProfileButton user={user} onLogout={handleLogout} />}
              </div>
            </div>
          </aside>

          {/* Mobile Header */}
          <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white/95 dark:bg-[#050a30]/95 backdrop-blur-sm border-b border-neutral-200 dark:border-white/10">
            <div className="flex items-center justify-between h-16 px-4">
              <div className="flex items-center gap-3">
                <img 
                  src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6909110eb09430448d8aec73/3be044222_VALAISOR.png" 
                  alt="Valaisor Logo" 
                  className="h-10 w-auto object-contain"
                />
              </div>
              <div className="flex items-center gap-2">
                <SyncStatus />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleTheme}
                  className="w-8 h-8 text-gray-700 dark:text-gray-300"
                >
                  {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="text-gray-700 dark:text-gray-300"
                >
                  {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </Button>
              </div>
            </div>
          </div>

          {/* Mobile Menu */}
          <AnimatePresence>
            {isMobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, x: -300 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -300 }}
                className="lg:hidden fixed inset-0 z-40"
                style={{ background: 'linear-gradient(180deg, #050a30 0%, #0a1454 100%)' }}
              >
                <div className="flex flex-col h-full pt-20">
                  <nav className="flex-1 px-4 py-6 space-y-2">
                    {navigationItems.map((item) => {
                      const isActive = location.pathname.startsWith(item.url);
                      return (
                        <Link
                          key={item.title}
                          to={item.url}
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          <motion.div
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className={`flex items-center gap-3 px-4 py-4 rounded-xl font-medium transition-all duration-200 ${
                              isActive
                                ? 'bg-emerald-500/20 text-white shadow-lg border border-emerald-400/30'
                                : 'text-white/70 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            <item.icon className="w-6 h-6" />
                            <span className="text-lg">{item.title}</span>
                          </motion.div>
                        </Link>
                      );
                    })}

                    {/* Admin Link Mobile - Only visible to admins */}
                    {isAdmin && (
                      <>
                        <div className="my-4 border-t border-white/10" />
                        <Link
                          to={createPageUrl("Admin")}
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          <motion.div
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className={`flex items-center gap-3 px-4 py-4 rounded-xl font-medium transition-all duration-200 ${
                              location.pathname.startsWith(createPageUrl("Admin"))
                                ? 'bg-purple-500/20 text-white shadow-lg border border-purple-400/30'
                                : 'text-white/70 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            <Shield className="w-6 h-6" />
                            <span className="text-lg">Admin</span>
                            <Badge className="ml-auto bg-purple-500 text-white">SU</Badge>
                          </motion.div>
                        </Link>
                      </>
                    )}
                  </nav>
                  <div className="p-4 border-t border-white/10">
                    {!isLoading && (
                      user ? (
                         <Button onClick={handleLogout} variant="outline" className="w-full text-white border-white/20 hover:bg-white/10 hover:text-white">
                           <LogOut className="w-4 h-4 mr-2" />
                           Sair
                         </Button>
                      ) : (
                        <Button onClick={() => base44.auth.redirectToLogin()} className="w-full bg-primary-sage hover:bg-primary-sage/90">
                          <LogIn className="w-4 h-4 mr-2" />
                          Entrar
                        </Button>
                      )
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Content */}
          <main className="flex-1 flex flex-col lg:ml-0">
            <div className="flex-1 pt-16 lg:pt-0">
              {children}
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}

export default function Layout({ children, currentPageName }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SettingsProvider>
          <DataSyncProvider>
            <LayoutContent children={children} currentPageName={currentPageName} />
          </DataSyncProvider>
        </SettingsProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

