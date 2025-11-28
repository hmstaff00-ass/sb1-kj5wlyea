import { useState } from 'react';
import { Scale, LayoutDashboard, Users, DollarSign, Settings as SettingsIcon, LogOut } from 'lucide-react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import { Clients } from './components/Clients';
import { Finance } from './components/Finance';
import { Settings } from './components/Settings';

type Tab = 'dashboard' | 'clients' | 'finance' | 'settings';

function AppContent() {
  const { user, loading, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-amber-500 text-xl">Memuatkan...</div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const navItems = [
    { id: 'dashboard' as Tab, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'clients' as Tab, label: 'Klien', icon: Users },
    { id: 'finance' as Tab, label: 'Kewangan', icon: DollarSign },
    { id: 'settings' as Tab, label: 'Tetapan', icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen bg-gray-900">
      <nav className="bg-gray-800 border-b-2 border-amber-500 shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between py-4 gap-4">
            <div className="flex items-center gap-3">
              <Scale className="w-8 h-8 text-amber-500" />
              <h1 className="text-xl md:text-2xl font-bold text-amber-500">TETUAN HAIRI & CO.</h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition ${
                      activeTab === item.id
                        ? 'bg-amber-600 text-gray-900'
                        : 'text-gray-300 hover:text-amber-500 hover:bg-gray-700'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{item.label}</span>
                  </button>
                );
              })}

              <button
                onClick={() => signOut()}
                className="flex items-center gap-2 px-4 py-2 text-red-400 hover:text-red-300 hover:bg-gray-700 rounded-lg transition"
                title="Log Keluar"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'clients' && <Clients />}
        {activeTab === 'finance' && <Finance />}
        {activeTab === 'settings' && <Settings />}
      </main>

      <footer className="mt-12 py-6 text-center text-gray-500 text-sm border-t border-gray-800">
        <p>&copy; 2025 Tetuan Hairi & Co. Hak Cipta Terpelihara.</p>
        <p className="mt-1">Sistem dilindungi dengan keselamatan peringkat enterprise</p>
      </footer>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
