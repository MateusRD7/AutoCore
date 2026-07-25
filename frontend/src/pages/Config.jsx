import { useState, useEffect } from 'react';
import { settingsAPI, reportAPI } from '../services/api';
import Loading from '../components/Loading';
import { useToast } from '../components/Toast';

export default function Config() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ workshop_name: '', workshop_type: 'car' });
  const [exportingDB, setExportingDB] = useState(false);
  const [exportingJSON, setExportingJSON] = useState(false);
  const { addToast } = useToast();

  useEffect(() => { loadSettings(); }, []);

  const loadSettings = async () => {
    try {
      const response = await settingsAPI.getAll();
      setSettings(response.data);
      setForm({
        workshop_name: response.data.workshop_name || 'Oficina Mecânica',
        workshop_type: response.data.workshop_type || 'car'
      });
      localStorage.setItem('workshop_type', response.data.workshop_type || 'car');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsAPI.update(form);
      addToast('Configurações salvas!');
      localStorage.setItem('workshop_name', form.workshop_name);
      localStorage.setItem('workshop_type', form.workshop_type);
      document.title = form.workshop_name || 'Oficina Mecânica';
      loadSettings();
    } catch (err) {
      addToast('Erro ao salvar.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExportDB = async () => {
    if (exportingDB) return;
    setExportingDB(true);
    try {
      const response = await reportAPI.exportDB();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `backup-oficina-${new Date().toISOString().split('T')[0]}.db`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      addToast('Backup do banco baixado!');
    } catch (err) {
      addToast('Erro ao exportar.', 'error');
    } finally {
      setExportingDB(false);
    }
  };

  const handleExportJSON = async () => {
    if (exportingJSON) return;
    setExportingJSON(true);
    try {
      const response = await reportAPI.exportJSON();
      const dataStr = JSON.stringify(response.data, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `dados-oficina-${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      addToast('Dados exportados em JSON!');
    } catch (err) {
      addToast('Erro ao exportar.', 'error');
    } finally {
      setExportingJSON(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>⚙️ Configurações</h1>
          <p>Personalize sua oficina</p>
        </div>
      </div>

      <div className="grid grid-2">

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">🏪 Dados da Oficina</h3>
          </div>
          <form onSubmit={handleSave}>
            <div className="form-group">
              <label>Nome da Oficina</label>
              <input
                className="form-control"
                value={form.workshop_name}
                onChange={e => setForm({...form, workshop_name: e.target.value})}
                placeholder="Minha Oficina"
              />
            </div>
            <div className="form-group">
              <label>Tipo de Oficina</label>
              <select
                className="form-control"
                value={form.workshop_type}
                onChange={e => setForm({...form, workshop_type: e.target.value})}
              >
                <option value="car">🚗 Carros</option>
                <option value="motorcycle">🏍️ Motos</option>
              </select>
              <small style={{ color: 'var(--gray-500)', marginTop: '0.25rem', display: 'block' }}>
                {form.workshop_type === 'motorcycle'
                  ? 'Textos e interfaces adaptados para oficina de motos'
                  : 'Textos e interfaces adaptados para oficina de carros'}
              </small>
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Salvando...' : '💾 Salvar Configurações'}
            </button>
          </form>
        </div>


        <div className="card">
          <div className="card-header">
            <h3 className="card-title">💾 Backup</h3>
          </div>
          <p style={{ color: 'var(--gray-500)', marginBottom: '1rem' }}>
            Exporte seus dados para garantir a segurança das informações.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <button className="btn btn-primary" onClick={handleExportDB} disabled={exportingDB}>
              {exportingDB ? 'Exportando...' : '📦 Exportar Banco SQLite'}
            </button>
            <button className="btn btn-outline" onClick={handleExportJSON} disabled={exportingJSON}>
              {exportingJSON ? 'Exportando...' : '📄 Exportar Dados (JSON)'}
            </button>
          </div>
        </div>
      </div>


      <div className="card">
        <div className="card-header">
          <h3 className="card-title">ℹ️ Informações do Sistema</h3>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
          <div><strong>Nome:</strong> {settings.workshop_name || 'Oficina Mecânica'}</div>
          <div><strong>Tipo:</strong> {settings.workshop_type === 'motorcycle' ? 'Motos' : 'Carros'}</div>
          <div><strong>Versão:</strong> 1.0.0</div>
          <div><strong>Stack:</strong> Node.js + Express + SQLite + React</div>
        </div>
      </div>
    </div>
  );
}