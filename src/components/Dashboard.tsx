import { useEffect, useState } from 'react';
import { Users, TrendingUp, TrendingDown, Coins, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Database } from '../lib/database.types';

type Client = Database['public']['Tables']['clients']['Row'];
type Finance = Database['public']['Tables']['finance']['Row'];

interface Stats {
  totalClients: number;
  monthlyIncome: number;
  monthlyExpense: number;
  netProfit: number;
}

export function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats>({
    totalClients: 0,
    monthlyIncome: 0,
    monthlyExpense: 0,
    netProfit: 0,
  });
  const [recentClients, setRecentClients] = useState<Client[]>([]);

  useEffect(() => {
    if (user) {
      loadStats();
      loadRecentClients();
    }
  }, [user]);

  const loadStats = async () => {
    if (!user) return;

    const { data: clients } = await supabase
      .from('clients')
      .select('*')
      .eq('user_id', user.id);

    const { data: finance } = await supabase
      .from('finance')
      .select('*')
      .eq('user_id', user.id);

    const currentMonth = new Date().toISOString().slice(0, 7);

    const monthlyIncome = finance
      ?.filter((f) => f.category === 'IN' && f.date.startsWith(currentMonth))
      .reduce((sum, f) => sum + Number(f.amount), 0) || 0;

    const monthlyExpense = finance
      ?.filter((f) => f.category === 'OUT' && f.date.startsWith(currentMonth))
      .reduce((sum, f) => sum + Number(f.amount), 0) || 0;

    const totalIncome = finance
      ?.filter((f) => f.category === 'IN')
      .reduce((sum, f) => sum + Number(f.amount), 0) || 0;

    const totalExpense = finance
      ?.filter((f) => f.category === 'OUT')
      .reduce((sum, f) => sum + Number(f.amount), 0) || 0;

    setStats({
      totalClients: clients?.length || 0,
      monthlyIncome,
      monthlyExpense,
      netProfit: totalIncome - totalExpense,
    });
  };

  const loadRecentClients = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('clients')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5);

    setRecentClients(data || []);
  };

  const formatCurrency = (amount: number) => {
    return `RM ${amount.toLocaleString('en-MY', { minimumFractionDigits: 2 })}`;
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-amber-500">Gambaran Keseluruhan</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gray-800 p-6 rounded-lg border-l-4 border-amber-500 shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-gray-400 text-sm uppercase tracking-wider mb-2">Jumlah Klien</h3>
              <p className="text-3xl font-bold text-white">{stats.totalClients}</p>
            </div>
            <Users className="w-10 h-10 text-amber-500/20" />
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-lg border-l-4 border-green-500 shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-gray-400 text-sm uppercase tracking-wider mb-2">Pendapatan (Bulan Ini)</h3>
              <p className="text-3xl font-bold text-green-400">{formatCurrency(stats.monthlyIncome)}</p>
            </div>
            <TrendingUp className="w-10 h-10 text-green-500/20" />
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-lg border-l-4 border-red-500 shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-gray-400 text-sm uppercase tracking-wider mb-2">Perbelanjaan (Bulan Ini)</h3>
              <p className="text-3xl font-bold text-red-400">{formatCurrency(stats.monthlyExpense)}</p>
            </div>
            <TrendingDown className="w-10 h-10 text-red-500/20" />
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-lg border-l-4 border-amber-500 shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-gray-400 text-sm uppercase tracking-wider mb-2">Keuntungan Bersih</h3>
              <p className="text-3xl font-bold text-amber-500">{formatCurrency(stats.netProfit)}</p>
            </div>
            <Coins className="w-10 h-10 text-amber-500/20" />
          </div>
        </div>
      </div>

      <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden">
        <div className="px-6 py-4 bg-gray-900/50 border-b border-gray-700">
          <h3 className="text-lg font-semibold text-amber-500 flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Aktiviti Klien Terkini
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-900/20 text-amber-500 text-sm uppercase">
                <th className="px-6 py-3 text-left">Nama Klien</th>
                <th className="px-6 py-3 text-left">Kategori Kes</th>
                <th className="px-6 py-3 text-left">Nilai Kes</th>
                <th className="px-6 py-3 text-left">Tarikh Daftar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {recentClients.map((client) => (
                <tr key={client.id} className="hover:bg-gray-900/20 transition">
                  <td className="px-6 py-4 text-white">{client.name}</td>
                  <td className="px-6 py-4 text-gray-300">{client.category}</td>
                  <td className="px-6 py-4 text-gray-300">{formatCurrency(Number(client.amount))}</td>
                  <td className="px-6 py-4 text-gray-400">{new Date(client.created_at).toLocaleDateString('ms-MY')}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {recentClients.length === 0 && (
            <div className="text-center py-8 text-gray-500">Tiada rekod klien terkini</div>
          )}
        </div>
      </div>
    </div>
  );
}
