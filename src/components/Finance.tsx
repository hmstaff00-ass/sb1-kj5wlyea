import { useEffect, useState } from 'react';
import { Plus, Trash2, Upload, Download } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Database } from '../lib/database.types';

type Finance = Database['public']['Tables']['finance']['Row'];
type FinanceInsert = Database['public']['Tables']['finance']['Insert'];

export function Finance() {
  const { user } = useAuth();
  const [finances, setFinances] = useState<Finance[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    category: 'IN' as 'IN' | 'OUT',
    description: '',
    amount: 0,
  });

  useEffect(() => {
    if (user) {
      loadFinances();
    }
  }, [user]);

  const loadFinances = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('finance')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false });

    setFinances(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const insertData: FinanceInsert = {
      ...formData,
      user_id: user.id,
    };

    await supabase.from('finance').insert([insertData]);

    resetForm();
    loadFinances();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Adakah anda pasti mahu memadam rekod ini?')) {
      await supabase.from('finance').delete().eq('id', id);
      loadFinances();
    }
  };

  const resetForm = () => {
    setFormData({
      date: new Date().toISOString().split('T')[0],
      category: 'IN',
      description: '',
      amount: 0,
    });
    setShowModal(false);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      const rows = text.split('\n').filter((row) => row.trim());

      const imports: FinanceInsert[] = [];
      for (let i = 1; i < rows.length; i++) {
        const cols = rows[i].split(',').map((col) => col.trim().replace(/"/g, ''));
        if (cols.length >= 3) {
          imports.push({
            user_id: user.id,
            date: cols[0] || new Date().toISOString().split('T')[0],
            category: (cols[1]?.toUpperCase() === 'IN' ? 'IN' : 'OUT') as 'IN' | 'OUT',
            description: cols[2] || '',
            amount: Number(cols[3]) || 0,
          });
        }
      }

      if (imports.length > 0) {
        await supabase.from('finance').insert(imports);
        loadFinances();
        alert(`${imports.length} rekod berjaya diimport!`);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExport = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'Tarikh,Jenis,Keterangan,Jumlah\n';

    finances.forEach((row) => {
      csvContent += `${row.date},${row.category},"${row.description}",${row.amount}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'Laporan_Kewangan.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatCurrency = (amount: number) => {
    return `RM ${amount.toLocaleString('en-MY', { minimumFractionDigits: 2 })}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h2 className="text-2xl font-bold text-amber-500">Rekod Kewangan</h2>

        <div className="flex flex-col sm:flex-row gap-3">
          <label className="inline-flex items-center gap-2 px-4 py-2 border border-amber-500 text-amber-500 rounded-lg hover:bg-amber-500/10 transition cursor-pointer">
            <Upload className="w-4 h-4" />
            Import CSV
            <input type="file" accept=".csv" onChange={handleImport} className="hidden" />
          </label>

          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 border border-amber-500 text-amber-500 rounded-lg hover:bg-amber-500/10 transition"
          >
            <Download className="w-4 h-4" />
            Eksport Excel
          </button>

          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-gray-900 font-bold rounded-lg transition"
          >
            <Plus className="w-4 h-4" />
            Transaksi Baru
          </button>
        </div>
      </div>

      <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-900/20 text-amber-500 text-sm uppercase">
                <th className="px-6 py-3 text-left">Tarikh</th>
                <th className="px-6 py-3 text-left">Jenis</th>
                <th className="px-6 py-3 text-left">Keterangan</th>
                <th className="px-6 py-3 text-left">Jumlah (RM)</th>
                <th className="px-6 py-3 text-left">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {finances.map((finance) => (
                <tr key={finance.id} className="hover:bg-gray-900/20 transition">
                  <td className="px-6 py-4 text-gray-300">{new Date(finance.date).toLocaleDateString('ms-MY')}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded text-sm font-semibold ${
                        finance.category === 'IN'
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}
                    >
                      {finance.category === 'IN' ? 'Pendapatan' : 'Perbelanjaan'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-300">{finance.description}</td>
                  <td
                    className={`px-6 py-4 font-bold ${
                      finance.category === 'IN' ? 'text-green-400' : 'text-red-400'
                    }`}
                  >
                    {finance.category === 'IN' ? '+' : '-'} {formatCurrency(Number(finance.amount))}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleDelete(finance.id)}
                      className="p-2 border border-red-500 text-red-500 rounded hover:bg-red-500/10 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {finances.length === 0 && (
            <div className="text-center py-8 text-gray-500">Tiada rekod kewangan dijumpai</div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md border border-amber-500">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-amber-500">Tambah Transaksi Kewangan</h3>
              <button onClick={resetForm} className="text-gray-400 hover:text-white text-2xl">
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-amber-500 text-sm mb-2">Tarikh</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-amber-500 text-sm mb-2">Jenis Transaksi</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as 'IN' | 'OUT' })}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:border-amber-500 focus:outline-none"
                >
                  <option value="IN">Duit Masuk (Pendapatan)</option>
                  <option value="OUT">Duit Keluar (Perbelanjaan)</option>
                </select>
              </div>

              <div>
                <label className="block text-amber-500 text-sm mb-2">Keterangan</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  placeholder="Contoh: Bayaran Klien X"
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-amber-500 text-sm mb-2">Jumlah (RM)</label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                  required
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 border border-gray-600 text-gray-300 rounded hover:bg-gray-700 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-gray-900 font-bold rounded transition"
                >
                  Simpan Rekod
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
