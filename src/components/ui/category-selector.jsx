import React from "react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function CategorySelector({ type = "expense", selectedCategory, onSelect }) {
  const expenseCategories = [
    { id: "rent", label: "Aluguel/Hipoteca", icon: "🏠", category: "needs", subcategory: "rent" },
    { id: "groceries", label: "Supermercado", icon: "🛒", category: "needs", subcategory: "groceries" },
    { id: "utilities", label: "Contas Básicas", icon: "⚡", category: "needs", subcategory: "utilities" },
    { id: "transportation", label: "Transporte", icon: "🚗", category: "needs", subcategory: "transportation" },
    { id: "healthcare", label: "Saúde", icon: "🏥", category: "needs", subcategory: "healthcare" },
    { id: "dining", label: "Restaurantes", icon: "🍽️", category: "wants", subcategory: "dining" },
    { id: "entertainment", label: "Entretenimento", icon: "🎬", category: "wants", subcategory: "entertainment" },
    { id: "shopping", label: "Compras", icon: "🛍️", category: "wants", subcategory: "shopping" },
    { id: "subscriptions", label: "Assinaturas", icon: "📱", category: "wants", subcategory: "subscriptions" },
    { id: "emergency", label: "Fundo de Emergência", icon: "🛡️", category: "savings", subcategory: "emergency_fund" },
    { id: "investments", label: "Investimentos", icon: "📈", category: "savings", subcategory: "investments" },
    { id: "retirement", label: "Aposentadoria", icon: "🏖️", category: "savings", subcategory: "retirement" },
  ];

  const incomeCategories = [
    { id: "salary", label: "Salário", icon: "💼", category: "primary" },
    { id: "freelance", label: "Freelance", icon: "💻", category: "secondary" },
    { id: "business", label: "Negócio", icon: "🏢", category: "secondary" },
    { id: "investments", label: "Investimentos", icon: "📈", category: "passive" },
    { id: "rental", label: "Aluguel", icon: "🏠", category: "passive" },
    { id: "other", label: "Outro", icon: "💰", category: "other" },
  ];

  const categories = type === "expense" ? expenseCategories : incomeCategories;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {categories.map((cat, index) => (
        <motion.div
          key={cat.id}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.05 }}
        >
          <Button
            type="button"
            variant="outline"
            onClick={() => onSelect({
              title: cat.label,
              category: cat.category,
              subcategory: cat.subcategory || "other"
            })}
            className={`w-full h-20 flex flex-col gap-2 hover:bg-primary-sage/10 hover:border-primary-sage transition-all ${
              selectedCategory === cat.id ? 'bg-primary-sage/20 border-primary-sage' : ''
            }`}
          >
            <span className="text-2xl">{cat.icon}</span>
            <span className="text-xs font-medium text-center">{cat.label}</span>
          </Button>
        </motion.div>
      ))}
    </div>
  );
}