'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { AnalysisResult, HistoryItem } from '@/lib/types';
import { useLocalStorage } from '@/lib/hooks';

interface AppContextType {
  history: HistoryItem[];
  addAnalysisToHistory: (result: AnalysisResult) => void;
  getAnalysisById: (id: string) => HistoryItem | undefined;
  clearHistory: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useLocalStorage<HistoryItem[]>('gemini-learn-history', []);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const addAnalysisToHistory = (result: AnalysisResult) => {
    if (isMounted) {
      setHistory(prevHistory => {
        const existingIndex = prevHistory.findIndex(item => item.id === result.id);
        if (existingIndex > -1) {
          const updatedHistory = [...prevHistory];
          updatedHistory[existingIndex] = { ...updatedHistory[existingIndex], ...result };
          return updatedHistory;
        }
        return [result, ...prevHistory];
      });
    }
  };

  const getAnalysisById = (id: string): HistoryItem | undefined => {
    if (!isMounted) return undefined;
    return history.find(item => item.id === id);
  };

  const clearHistory = () => {
    if (isMounted) {
      setHistory([]);
    }
  };
  
  const value = {
    history,
    addAnalysisToHistory,
    getAnalysisById,
    clearHistory,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
