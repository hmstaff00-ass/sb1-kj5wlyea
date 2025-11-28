import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Search, Upload } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Database } from '../lib/database.types';

type Client = Database['public']['Tables']['clients']['Row'];
type ClientInsert = Database['public']['Tables']['clients']['Insert'];

export function Clients() {
  const { user } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [filteredClients, setFilteredClients] = useState<Client[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    category: 'Sivil',
    amount: 0,
    notes: '',
  });

  useEffect(() => {
    if (user) {
      loadClients();
    }
  }, [user]);

  useEffect(() => {
    const filtered = clients.filter(
      (c) =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.notes.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredClients(filtered);
  }, [searchTerm, clients]);

  const loadClients = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('clients')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    setClients(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (editingClient) {
      await supabase
        .from('clients')
        .update(formData)
        .eq('id', editingClient.id);
    } else {
      const insertData: ClientInsert = {
        ...formData,
        user_id: user.id,
      };
      await supabase.from('clients').insert([insertData]);
    }

    resetForm();
    loadClients();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Adakah anda pasti mahu memadam rekod ini?')) {
      await supabase.from('clients').delete().eq('id', id);
      loadClients();
    }
  };

  const handleEdit = (client: Client) => {
    setEditingClient(client);
    setFormData({
      name: client.name,
      phone: client.phone,
      category: client.category,
      amount: Number(client.amount),
      notes: client.notes,
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({ name: '', phone: '', category: 'Sivil', amount: 0, notes: '' });
    setEditingClient(null);
    setShowModal(false);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      const rows = text.split('\n').filter((row) => row.trim());

      const imports: ClientInsert[] = [];
      for (let i = 1; i < rows.length; i++) {
        const cols = rows[i].split(',').map((col) => col.trim());
        if (cols.length >= 2) {
          imports.push({
            user_id: user.id,
            name: cols[0] || 'Tanpa Nama',
            phone: cols[1] || '',
            category: cols[2] || 'Sivil',
            amount: Number(cols[3]) || 0,
            notes: cols[4] || '',
          });
        }
      }

      if (imports.length > 0) {
        await supabase.from('clients').insert(imports);
        loadClients();
        alert(`${imports.length} rekod berjaya diimport!`);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const formatCurrency = (amount: number) => {
    return `RM ${amount.toLocaleString('en-MY', { minimumFractionDigits: 2 })}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h2 className="text-2xl font-bold text-amber-500">Direktori Klien</h2>

        <div className="flex flex-col sm:flex-row gap-3">
          <label className="inline-flex items-center gap-2 px-4 py-2 border border-amber-500 text-amber-500 rounded-lg hover:bg-amber-500/10 transition cursor-pointer">
            <Upload className="w-4 h-4" />
            Import CSV
            <input type="file" accept=".csv" onChange={handleImport} className="hidden" />
          </label>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama atau kes..."
              className="pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-gray-900 font-bold rounded-lg transition"
          >
            <Plus className="w-4 h-4" />
            Klien Baru
          </button>
        </div>
      </div>

      <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-900/20 text-amber-500 text-sm uppercase">
                <th className="px-6 py-3 text-left">Nama</th>
                <th className="px-6 py-3 text-left hidden md:table-cell">Telefon</th>
                <th className="px-6 py-3 text-left">Kategori Kes</th>
                <th className="px-6 py-3 text-left">Nilai</th>
                <th className="px-6 py-3 text-left">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {filteredClients.map((client) => (
                <tr key={client.id} className="hover:bg-gray-900/20 transition">
                  <td className="px-6 py-4">
                    <div className="text-white font-semibold">{client.name}</div>
                    {client.notes && <div className="text-gray-400 text-sm">{client.notes}</div>}
                  </td>
                  <td className="px-6 py-4 text-gray-300 hidden md:table-cell">{client.phone}</td>
                  <td className="px-6 py-4 text-gray-300">{client.category}</td>
                  <td className="px-6 py-4 text-gray-300">{formatCurrency(Number(client.amount))}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(client)}
                        className="p-2 border border-amber-500 text-amber-500 rounded hover:bg-amber-500/10 transition"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(client.id)}
                        className="p-2 border border-red-500 text-red-500 rounded hover:bg-red-500/10 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredClients.length === 0 && (
            <div className="text-center py-8 text-gray-500">Tiada rekod klien dijumpai</div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md border border-amber-500">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-amber-500">
                {editingClient ? 'Kemaskini Klien' : 'Tambah Klien Baru'}
              </h3>
              <button onClick={resetForm} className="text-gray-400 hover:text-white text-2xl">
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-amber-500 text-sm mb-2">Nama Penuh / Syarikat</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-amber-500 text-sm mb-2">No. Telefon</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-amber-500 text-sm mb-2">Kategori Kes</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:border-amber-500 focus:outline-none"
                >
                  <option value="Sivil">Sivil</option>
                  <option value="Jenayah">Jenayah</option>
                  <option value="Korporat">Korporat</option>
                  <option value="Hartanah">Hartanah</option>
                </select>
              </div>

              <div>
                <label className="block text-amber-500 text-sm mb-2">Nilai Yuran (RM)</label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-amber-500 text-sm mb-2">Catatan</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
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
