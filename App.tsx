import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Onboarding } from './components/Onboarding';
import { KidsDashboard } from './components/KidsDashboard';
import { ParentDashboard } from './components/ParentDashboard';
import { CardsPage } from './components/CardsPage';
import { ParentControlPanel } from './components/ParentControlPanel';
import { AIAssistant } from './components/AIAssistant';
import { SupportPage } from './components/SupportPage';
import { SettingsPage } from './components/SettingsPage';
import { Navigation } from './components/Navigation';

export type UserType = 'kids' | 'parent' | null;

export interface Child {
  id: string;
  name: string;
  age: number;
  birthday: string;
  email: string;
  photo?: string;
  balance: number;
  treasureBalance: number;
}

export interface Card {
  id: string;
  childId: string;
  nickname: string;
  color: string;
  balance: number;
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  createdDate: string;
  isBlocked: boolean;
}

export interface Transaction {
  id: string;
  cardId: string;
  childId: string;
  amount: number;
  merchant: string;
  category: string;
  date: string;
  status: 'completed' | 'pending' | 'failed';
  cashback: number;
}

export interface Limit {
  childId: string;
  cardId?: string;
  type: 'daily' | 'weekly' | 'monthly' | 'category';
  category?: string;
  amount: number;
  spent: number;
}

export interface AppData {
  userType: UserType;
  currentChild: string | null;
  children: Child[];
  cards: Card[];
  transactions: Transaction[];
  limits: Limit[];
  blockedMerchants: string[];
  cardFeatures: {
    [cardId: string]: {
      onlinePayments: boolean;
      international: boolean;
      cashback: boolean;
      contactless: boolean;
      atmWithdrawal: boolean;
    };
  };
}

function App() {
  const [appData, setAppData] = useState<AppData>(() => {
    const saved = localStorage.getItem('kidsFinanceApp');
    if (saved) {
      return JSON.parse(saved);
    }
    return {
      userType: null,
      currentChild: null,
      children: [],
      cards: [],
      transactions: [],
      limits: [],
      blockedMerchants: [],
      cardFeatures: {},
    };
  });

  // Add sample data for demo purposes
  useEffect(() => {
    if (appData.userType && appData.children.length > 0 && appData.transactions.length === 0) {
      // Add some sample transactions
      const sampleTransactions: Transaction[] = [
        {
          id: '1',
          cardId: appData.cards[0]?.id || '',
          childId: appData.children[0].id,
          amount: 15.50,
          merchant: 'McDonald\'s',
          category: 'Food',
          date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'completed',
          cashback: 0.16,
        },
        {
          id: '2',
          cardId: appData.cards[0]?.id || '',
          childId: appData.children[0].id,
          amount: 45.00,
          merchant: 'PlayStation Store',
          category: 'Games',
          date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'completed',
          cashback: 0.45,
        },
        {
          id: '3',
          cardId: appData.cards[0]?.id || '',
          childId: appData.children[0].id,
          amount: 12.00,
          merchant: 'BakıKart',
          category: 'Travel',
          date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'completed',
          cashback: 0.12,
        },
      ];

      if (appData.cards.length > 0) {
        setAppData(prev => ({
          ...prev,
          transactions: sampleTransactions,
        }));
      }
    }
  }, [appData.userType, appData.children.length, appData.cards.length, appData.transactions.length]);

  useEffect(() => {
    localStorage.setItem('kidsFinanceApp', JSON.stringify(appData));
  }, [appData]);

  const updateAppData = (updates: Partial<AppData>) => {
    setAppData((prev) => ({ ...prev, ...updates }));
  };

  if (!appData.userType) {
    return <Onboarding onComplete={(userType, initialChild) => {
      const updates: Partial<AppData> = { userType };
      if (userType === 'parent' && initialChild) {
        updates.children = [initialChild];
        updates.currentChild = initialChild.id;
      }
      updateAppData(updates);
    }} />;
  }

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-blue-100">
        <Navigation userType={appData.userType} />
        <div className="pb-20">
          <Routes>
            <Route 
              path="/" 
              element={
                appData.userType === 'kids' ? (
                  <KidsDashboard appData={appData} updateAppData={updateAppData} />
                ) : (
                  <ParentDashboard appData={appData} updateAppData={updateAppData} />
                )
              } 
            />
            <Route 
              path="/cards" 
              element={<CardsPage appData={appData} updateAppData={updateAppData} />} 
            />
            {appData.userType === 'parent' && (
              <Route 
                path="/control" 
                element={<ParentControlPanel appData={appData} updateAppData={updateAppData} />} 
              />
            )}
            <Route path="/assistant" element={<AIAssistant userType={appData.userType} />} />
            <Route path="/support" element={<SupportPage />} />
            <Route 
              path="/settings" 
              element={<SettingsPage appData={appData} updateAppData={updateAppData} />} 
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;