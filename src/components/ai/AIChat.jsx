import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  MessageCircle, 
  Send, 
  X, 
  Bot,
  User as UserIcon,
  Loader2
} from "lucide-react";
import { agentSDK } from "@/agents";
import MessageBubble from "@/components/ui/message-bubble";

export default function AIChat({ isOpen, onClose }) {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversation, setConversation] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen && !conversation) {
      initializeConversation();
    }
  }, [isOpen, conversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const initializeConversation = async () => {
    try {
      const newConversation = await agentSDK.createConversation({
        agent_name: "financial_insights_agent",
        metadata: {
          name: "Chat de Insights Financeiros",
          description: "Conversa com consultor financeiro IA"
        }
      });
      setConversation(newConversation);
      
      setMessages([{
        id: 'welcome',
        role: 'assistant',
        content: "👋 Olá! Sou seu consultor financeiro IA. Posso ajudá-lo a analisar seus gastos, identificar oportunidades de economia e responder perguntas sobre suas finanças. Como posso ajudá-lo hoje?",
        timestamp: new Date().toISOString()
      }]);
    } catch (error) {
      console.error("Erro ao inicializar conversa:", error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || !conversation || isLoading) return;

    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      await agentSDK.addMessage(conversation, {
        role: 'user',
        content: inputMessage
      });

      const unsubscribe = agentSDK.subscribeToConversation(conversation.id, (data) => {
        const newAssistantMessage = data.messages.find(
          msg => msg.role === 'assistant' && !messages.some(existingMsg => existingMsg.id === msg.id)
        );
        
        if (newAssistantMessage) {
          setMessages(prev => [...prev, {
            id: newAssistantMessage.id || Date.now().toString(),
            role: 'assistant',
            content: newAssistantMessage.content,
            timestamp: new Date().toISOString(),
            tool_calls: newAssistantMessage.tool_calls
          }]);
          setIsLoading(false);
          unsubscribe();
        }
      });
    } catch (error) {
      console.error("Erro ao enviar mensagem:", error);
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const quickQuestions = [
    "Quanto gastei com alimentação este mês?",
    "Quais são minhas principais categorias de gastos?",
    "Estou no caminho certo com minhas metas de economia?",
    "Mostre transações incomuns",
    "Como posso economizar mais dinheiro?"
  ];

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
    >
      <Card className="w-full max-w-2xl h-[80vh] bg-white dark:bg-gray-800 flex flex-col">
        <CardHeader className="shrink-0">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-primary-navy dark:text-white">
              <Bot className="w-5 h-5" />
              Coach Financeiro IA
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col min-h-0">
          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-4 pb-4">
              {messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
              ))}
              
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <div className="bg-gray-100 dark:bg-gray-700 rounded-lg px-4 py-2 flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm text-gray-600 dark:text-gray-300">IA está pensando...</span>
                  </div>
                </motion.div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {messages.length === 1 && (
            <div className="mt-4 mb-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Perguntas rápidas:</p>
              <div className="flex flex-wrap gap-2">
                {quickQuestions.map((question, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => setInputMessage(question)}
                    className="text-xs"
                  >
                    {question}
                  </Button>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-2 mt-4">
            <Input
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Pergunte sobre suas finanças..."
              disabled={isLoading}
              className="flex-1"
            />
            <Button
              onClick={sendMessage}
              disabled={!inputMessage.trim() || isLoading}
              size="icon"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}