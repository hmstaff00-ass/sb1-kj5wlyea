import { Database, Download, Upload, Info } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export function Settings() {
  const { user } = useAuth();

  const handleBackup = async () => {
    if (!user) return;

    const { data: clients } = await supabase
      .from('clients')
      .select('*')
      .eq('user_id', user.id);

    const { data: finance } = await supabase
      .from('finance')
      .select('*')
      .eq('user_id', user.id);

    const backup = {
      clients: clients || [],
      finance: finance || [],
      timestamp: new Date().toISOString(),
    };

    const dataStr = JSON.stringify(backup, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = `Backup_FirmaGuaman_${new Date().toISOString().split('T')[0]}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();

    alert('Fail backup berjaya dimuat turun');
  };

  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const backup = JSON.parse(event.target?.result as string);

        if (backup.clients && backup.finance) {
          const clientsToInsert = backup.clients.map((c: any) => ({
            ...c,
            user_id: user.id,
            id: undefined,
          }));

          const financeToInsert = backup.finance.map((f: any) => ({
            ...f,
            user_id: user.id,
            id: undefined,
          }));

          if (clientsToInsert.length > 0) {
            await supabase.from('clients').insert(clientsToInsert);
          }

          if (financeToInsert.length > 0) {
            await supabase.from('finance').insert(financeToInsert);
          }

          alert('Data berjaya dipulihkan sepenuhnya');
          window.location.reload();
        } else {
          alert('Format fail tidak sah!');
        }
      } catch (err) {
        alert('Ralat membaca fail backup.');
        console.error(err);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-amber-500">Tetapan Sistem</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700">
          <div className="flex items-center gap-3 mb-4">
            <Database className="w-6 h-6 text-amber-500" />
            <h3 className="text-xl font-semibold text-amber-500">Pengurusan Data</h3>
          </div>
          <p className="text-gray-400 mb-6">
            Simpan salinan data tempatan atau muat naik fail backup untuk memulihkan data anda.
          </p>
          <div className="flex flex-col gap-3">
            <button
              onClick={handleBackup}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-amber-600 hover:bg-amber-700 text-gray-900 font-bold rounded-lg transition"
            >
              <Download className="w-4 h-4" />
              Backup Data
            </button>

            <label className="flex items-center justify-center gap-2 px-4 py-3 border border-amber-500 text-amber-500 rounded-lg hover:bg-amber-500/10 transition cursor-pointer">
              <Upload className="w-4 h-4" />
              Restore Data
              <input type="file" accept=".json" onChange={handleRestore} className="hidden" />
            </label>
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700">
          <div className="flex items-center gap-3 mb-4">
            <Info className="w-6 h-6 text-amber-500" />
            <h3 className="text-xl font-semibold text-amber-500">Info Sistem</h3>
          </div>
          <ul className="space-y-3 text-gray-400">
            <li className="flex justify-between">
              <span>Versi:</span>
              <span className="text-white font-semibold">2.1.0 (Premium Build)</span>
            </li>
            <li className="flex justify-between">
              <span>Database:</span>
              <span className="text-white font-semibold">Supabase Cloud</span>
            </li>
            <li className="flex justify-between">
              <span>Framework:</span>
              <span className="text-white font-semibold">React + TypeScript</span>
            </li>
            <li className="border-t border-gray-700 pt-3 mt-3">
              <span className="block mb-1">Dilesenkan kepada:</span>
              <span className="text-white font-semibold">Tetuan Hairi & Co.</span>
            </li>
            <li>
              <span className="block mb-1">Sokongan:</span>
              <a href="mailto:admin@tetuanhairi.com" className="text-amber-500 hover:text-amber-400">
                admin@tetuanhairi.com
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700">
        <h3 className="text-lg font-semibold text-amber-500 mb-4">Nota Keselamatan</h3>
        <ul className="space-y-2 text-gray-400 list-disc list-inside">
          <li>Semua data disimpan dengan selamat di Supabase Cloud Platform</li>
          <li>Data anda dilindungi dengan Row Level Security (RLS)</li>
          <li>Fail backup mengandungi semua maklumat klien dan kewangan anda</li>
          <li>Simpan fail backup di lokasi yang selamat dan jangan kongsikan dengan pihak ketiga</li>
          <li>Pengesahan pengguna menggunakan enkripsi standard industri</li>
        </ul>
      </div>
    </div>
  );
}
