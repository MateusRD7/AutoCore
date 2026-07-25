import { useState, useEffect } from 'react';
import { serviceAPI } from '../services/api';
import Loading from '../components/Loading';
import { useToast } from '../components/Toast';

export default function Servicos() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', estimated_hours: 0, labor_cost: 0 });
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const { addToast } = useToast();

  useEffect(() => { loadServices(); }, []);

  const loadServices = async () => {
    setLoading(true);
    try {
      const response = await serviceAPI.list();
      setServices(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openNew = () => {
    setEditing(null);
    setForm({ name: '', description: '', estimated_hours: 0, labor_cost: 0 });
    setShowModal(true);
  };

  const openEdit = (service) => {
    setEditing(service);
    setForm({ ...service });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name) { addToast('Nome é obrigatório.', 'error'); return; }
    if (submitting) return;
    setSubmitting(true);
    try {
      if (editing) {
        await serviceAPI.update(editing.id, form);
        addToast('Serviço atualizado!');
      } else {
        await serviceAPI.create(form);
        addToast('Serviço criado!');
      }
      setShowModal(false);
      loadServices();
    } catch (err) {
      addToast(err.response?.data?.error || 'Erro ao salvar.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remover serviço?')) return;
    if (deleting) return;
    setDeleting(id);
    try {
      await serviceAPI.delete(id);
      addToast('Serviço removido.');
      loadServices();
    } catch (err) {
      addToast('Erro ao remover.', 'error');
    } finally {
      setDeleting(null);
    }
  };

  if (loading) return <Loading />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>🔧 Serviços</h1>
          <p>Catálogo de serviços da oficina</p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>➕ Novo Serviço</button>
      </div>

      <div className="card">
        {services.length === 0 ? (
          <div className="empty-state">
            <h3>Nenhum serviço cadastrado</h3>
            <p>Clique em "Novo Serviço" para cadastrar</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Descrição</th>
                  <th>Horas Est.</th>
                  <th>Mão de Obra</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {services.map(s => (
                  <tr key={s.id}>
                    <td><strong>{s.name}</strong></td>
                    <td>{s.description || '-'}</td>
                    <td>{s.estimated_hours}h</td>
                    <td><strong>R$ {Number(s.labor_cost).toFixed(2)}</strong></td>
                    <td>
                      <button className="btn btn-sm btn-outline" onClick={() => openEdit(s)}>✏️</button>
                      <button className="btn btn-sm btn-danger" style={{ marginLeft: 4 }} onClick={() => handleDelete(s.id)} disabled={deleting === s.id}>{deleting === s.id ? '...' : '🗑️'}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editing ? '✏️ Editar Serviço' : '➕ Novo Serviço'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nome *</label>
                <input className="form-control" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Descrição</label>
                <textarea className="form-control" value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={2} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Horas Estimadas</label>
                  <input type="number" step="0.5" className="form-control" value={form.estimated_hours} onChange={e => setForm({...form, estimated_hours: parseFloat(e.target.value) || 0})} />
                </div>
                <div className="form-group">
                  <label>Mão de Obra (R$)</label>
                  <input type="number" step="0.01" className="form-control" value={form.labor_cost} onChange={e => setForm({...form, labor_cost: parseFloat(e.target.value) || 0})} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? 'Salvando...' : 'Salvar'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}