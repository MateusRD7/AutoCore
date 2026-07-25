import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { vehicleAPI } from '../services/api';
import Loading from '../components/Loading';
import { useToast } from '../components/Toast';

export default function Veiculos() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showMovement, setShowMovement] = useState(null);
  const [showHistory, setShowHistory] = useState(null);
  const [showServices, setShowServices] = useState(null);
  const [vehicleServices, setVehicleServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(false);
  const [serviceForm, setServiceForm] = useState({ description: '', quantity: 1, unit_price: 0 });
  const [serviceSubmitting, setServiceSubmitting] = useState(false);
  const [serviceDeleting, setServiceDeleting] = useState(null);
  const [finalizing, setFinalizing] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ plate: '', model: '', brand: '', year: '', color: '', owner_name: '', owner_phone: '', owner_email: '', notes: '' });
  const [movementForm, setMovementForm] = useState({ type: 'entry', description: '', service_order: '', mileage: '' });
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [movementSubmitting, setMovementSubmitting] = useState(false);
  const { addToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => { loadVehicles(); }, []);

  const loadVehicles = async () => {
    setLoading(true);
    try {
      const response = await vehicleAPI.list(search);
      setVehicles(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openNew = () => {
    setEditing(null);
    setForm({ plate: '', model: '', brand: '', year: '', color: '', owner_name: '', owner_phone: '', owner_email: '', notes: '' });
    setShowModal(true);
  };

  const openEdit = (v) => {
    setEditing(v);
    setForm({ ...v });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      if (editing) {
        await vehicleAPI.update(editing.id, form);
        addToast('Veículo atualizado!');
      } else {
        await vehicleAPI.create(form);
        addToast('Veículo cadastrado!');
      }
      setShowModal(false);
      loadVehicles();
    } catch (err) {
      addToast(err.response?.data?.error || 'Erro ao salvar.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remover veículo?')) return;
    if (deleting) return;
    setDeleting(id);
    try {
      await vehicleAPI.delete(id);
      addToast('Veículo removido.');
      loadVehicles();
    } catch (err) {
      addToast('Erro ao remover.', 'error');
    } finally {
      setDeleting(null);
    }
  };

  const handleAddMovement = async (e) => {
    e.preventDefault();
    if (movementSubmitting) return;
    setMovementSubmitting(true);
    try {
      await vehicleAPI.addMovement(showMovement.id, movementForm);
      addToast('Movimentação registrada!');
      setMovementForm({ type: 'entry', description: '', service_order: '', mileage: '' });
      const res = await vehicleAPI.getMovements(showMovement.id);
      setShowMovement({ ...showMovement, movements: res.data });
    } catch (err) {
      addToast(err.response?.data?.error || 'Erro ao registrar.', 'error');
    } finally {
      setMovementSubmitting(false);
    }
  };

  const handleViewMovement = async (v) => {
    try {
      const res = await vehicleAPI.getMovements(v.id);
      setShowMovement({ ...v, movements: res.data });
    } catch (err) {
      addToast('Erro ao carregar movimentações.', 'error');
    }
  };

  const handleViewHistory = async (v) => {
    try {
      const res = await vehicleAPI.getHistory(v.id);
      setShowHistory({ ...v, history: res.data });
    } catch (err) {
      addToast('Erro ao carregar histórico.', 'error');
    }
  };

  const handleOpenServices = async (v) => {
    setShowServices(v);
    setServicesLoading(true);
    try {
      const res = await vehicleAPI.listServices(v.id);
      setVehicleServices(res.data);
    } catch (err) {
      addToast('Erro ao carregar serviços.', 'error');
    } finally {
      setServicesLoading(false);
    }
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    if (!serviceForm.description) { addToast('Descrição é obrigatória.', 'error'); return; }
    if (serviceSubmitting) return;
    setServiceSubmitting(true);
    try {
      await vehicleAPI.addService(showServices.id, serviceForm);
      addToast('Serviço adicionado!');
      setServiceForm({ description: '', quantity: 1, unit_price: 0 });
      const res = await vehicleAPI.listServices(showServices.id);
      setVehicleServices(res.data);
    } catch (err) {
      addToast(err.response?.data?.error || 'Erro ao adicionar serviço.', 'error');
    } finally {
      setServiceSubmitting(false);
    }
  };

  const handleDeleteService = async (serviceId) => {
    if (!window.confirm('Remover este serviço?')) return;
    if (serviceDeleting) return;
    setServiceDeleting(serviceId);
    try {
      await vehicleAPI.deleteService(showServices.id, serviceId);
      addToast('Serviço removido.');
      setVehicleServices(vehicleServices.filter(s => s.id !== serviceId));
    } catch (err) {
      addToast('Erro ao remover serviço.', 'error');
    } finally {
      setServiceDeleting(null);
    }
  };

  const handleFinalizeServices = async () => {
    if (!window.confirm('Finalizar serviços pendentes e criar venda?')) return;
    setFinalizing(true);
    try {
      const pendingServices = vehicleServices.filter(s => s.status === 'pending');
      sessionStorage.setItem('prefilledItems', JSON.stringify(
        pendingServices.map(s => ({
          item_type: 'service',
          description: s.description,
          quantity: s.quantity,
          unit_price: s.unit_price,
          total_price: s.total_price
        }))
      ));
      sessionStorage.setItem('prefilledVehicleId', showServices.id);
      sessionStorage.setItem('prefilledClientName', showServices.owner_name);
      navigate('/vendas/nova');
    } catch (err) {
      addToast('Erro ao finalizar.', 'error');
    } finally {
      setFinalizing(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>🚗 Veículos</h1>
          <p>Cadastro e movimentação de veículos</p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>➕ Novo Veículo</button>
      </div>

      <div className="card">
        <div className="search-bar">
          <input
            type="text"
            className="form-control"
            placeholder="Buscar por placa, modelo, proprietário..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button className="btn btn-primary" onClick={loadVehicles}>🔍 Buscar</button>
        </div>

        {vehicles.length === 0 ? (
          <div className="empty-state">
            <h3>Nenhum veículo encontrado</h3>
            <p>Clique em "Novo Veículo" para cadastrar</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Placa</th>
                  <th>Modelo</th>
                  <th>Marca</th>
                  <th>Ano</th>
                  <th>Proprietário</th>
                  <th>Telefone</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {vehicles.map(v => (
                  <tr key={v.id}>
                    <td><strong>{v.plate}</strong></td>
                    <td>{v.model}</td>
                    <td>{v.brand}</td>
                    <td>{v.year || '-'}</td>
                    <td>{v.owner_name}</td>
                    <td>{v.owner_phone || '-'}</td>
                    <td>
                      <button className="btn btn-sm btn-outline" onClick={() => openEdit(v)}>✏️</button>
                      <button className="btn btn-sm btn-outline" style={{ marginLeft: 4 }} onClick={() => handleViewMovement(v)}>🚗 Mov.</button>
                      <button className="btn btn-sm btn-outline" style={{ marginLeft: 4 }} onClick={() => handleViewHistory(v)}>📋 Hist.</button>
                      <button className="btn btn-sm btn-primary" style={{ marginLeft: 4 }} onClick={() => handleOpenServices(v)}>🔧 Serv.</button>
                      <button className="btn btn-sm btn-danger" style={{ marginLeft: 4 }} onClick={() => handleDelete(v.id)} disabled={deleting === v.id}>{deleting === v.id ? '...' : '🗑️'}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Veículo */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editing ? '✏️ Editar Veículo' : '➕ Novo Veículo'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Placa *</label>
                  <input className="form-control" value={form.plate} onChange={e => setForm({...form, plate: e.target.value})} required placeholder="ABC1234" />
                </div>
                <div className="form-group">
                  <label>Modelo *</label>
                  <input className="form-control" value={form.model} onChange={e => setForm({...form, model: e.target.value})} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Marca *</label>
                  <input className="form-control" value={form.brand} onChange={e => setForm({...form, brand: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label>Ano</label>
                  <input type="number" className="form-control" value={form.year} onChange={e => setForm({...form, year: e.target.value})} />
                </div>
              </div>
              <div className="form-group">
                <label>Cor</label>
                <input className="form-control" value={form.color} onChange={e => setForm({...form, color: e.target.value})} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Proprietário *</label>
                  <input className="form-control" value={form.owner_name} onChange={e => setForm({...form, owner_name: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label>Telefone</label>
                  <input className="form-control" value={form.owner_phone} onChange={e => setForm({...form, owner_phone: e.target.value})} />
                </div>
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" className="form-control" value={form.owner_email} onChange={e => setForm({...form, owner_email: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Observações</label>
                <textarea className="form-control" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows={2} />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? 'Salvando...' : 'Salvar'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Movimentações */}
      {showMovement && (
        <div className="modal-overlay" onClick={() => setShowMovement(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">🚗 Movimentações - {showMovement.plate}</h3>
              <button className="modal-close" onClick={() => setShowMovement(null)}>×</button>
            </div>

            <form onSubmit={handleAddMovement} style={{ marginBottom: '1rem', padding: '1rem', background: 'var(--gray-50)', borderRadius: 'var(--radius)' }}>
              <h4 style={{ marginBottom: '0.75rem' }}>Nova Movimentação</h4>
              <div className="form-row">
                <div className="form-group">
                  <label>Tipo</label>
                  <select className="form-control" value={movementForm.type} onChange={e => setMovementForm({...movementForm, type: e.target.value})}>
                    <option value="entry">Entrada</option>
                    <option value="exit">Saída</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Ordem de Serviço</label>
                  <input className="form-control" value={movementForm.service_order} onChange={e => setMovementForm({...movementForm, service_order: e.target.value})} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Descrição</label>
                  <input className="form-control" value={movementForm.description} onChange={e => setMovementForm({...movementForm, description: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Quilometragem</label>
                  <input type="number" className="form-control" value={movementForm.mileage} onChange={e => setMovementForm({...movementForm, mileage: e.target.value})} />
                </div>
              </div>
              <button type="submit" className="btn btn-success" disabled={movementSubmitting}>{movementSubmitting ? 'Registrando...' : 'Registrar'}</button>
            </form>

            {showMovement.movements?.length > 0 ? (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Data</th>
                      <th>Tipo</th>
                      <th>Descrição</th>
                      <th>OS</th>
                      <th>KM</th>
                    </tr>
                  </thead>
                  <tbody>
                    {showMovement.movements.map(m => (
                      <tr key={m.id}>
                        <td>{new Date(m.created_at).toLocaleString('pt-BR')}</td>
                        <td><span className={`badge ${m.type === 'entry' ? 'badge-success' : 'badge-warning'}`}>{m.type === 'entry' ? 'Entrada' : 'Saída'}</span></td>
                        <td>{m.description || '-'}</td>
                        <td>{m.service_order || '-'}</td>
                        <td>{m.mileage ? `${m.mileage} km` : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ textAlign: 'center', color: 'var(--gray-400)' }}>Nenhuma movimentação registrada</p>
            )}
          </div>
        </div>
      )}

      {/* Modal Serviços do Veículo */}
      {showServices && (
        <div className="modal-overlay" onClick={() => setShowServices(null)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">🔧 Serviços - {showServices.plate} ({showServices.model})</h3>
              <button className="modal-close" onClick={() => setShowServices(null)}>×</button>
            </div>

            {/* Formulário para adicionar serviço */}
            <form onSubmit={handleAddService} style={{ marginBottom: '1rem', padding: '1rem', background: 'var(--gray-50)', borderRadius: 'var(--radius)' }}>
              <h4 style={{ marginBottom: '0.75rem' }}>Adicionar Serviço</h4>
              <div className="form-row">
                <div className="form-group" style={{ flex: 2 }}>
                  <label>Descrição *</label>
                  <input className="form-control" value={serviceForm.description} onChange={e => setServiceForm({...serviceForm, description: e.target.value})} placeholder="Ex: Troca de óleo" required />
                </div>
                <div className="form-group">
                  <label>Qtd</label>
                  <input type="number" min="1" className="form-control" value={serviceForm.quantity} onChange={e => setServiceForm({...serviceForm, quantity: parseInt(e.target.value) || 1})} />
                </div>
                <div className="form-group">
                  <label>Valor Unit. (R$)</label>
                  <input type="number" step="0.01" min="0" className="form-control" value={serviceForm.unit_price} onChange={e => setServiceForm({...serviceForm, unit_price: parseFloat(e.target.value) || 0})} />
                </div>
                <div className="form-group" style={{ alignSelf: 'flex-end' }}>
                  <button type="submit" className="btn btn-success" disabled={serviceSubmitting} style={{ whiteSpace: 'nowrap' }}>
                    {serviceSubmitting ? '...' : '➕ Adicionar'}
                  </button>
                </div>
              </div>
            </form>

            {/* Lista de serviços */}
            {servicesLoading ? (
              <Loading />
            ) : vehicleServices.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--gray-400)', padding: '2rem' }}>
                Nenhum serviço cadastrado para este veículo.
              </p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Descrição</th>
                      <th>Qtd</th>
                      <th>Valor Un.</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vehicleServices.map(s => (
                      <tr key={s.id}>
                        <td><strong>{s.description}</strong></td>
                        <td>{s.quantity}</td>
                        <td>R$ {Number(s.unit_price).toFixed(2)}</td>
                        <td><strong>R$ {Number(s.total_price).toFixed(2)}</strong></td>
                        <td>
                          <span className={`badge ${s.status === 'completed' ? 'badge-success' : s.status === 'cancelled' ? 'badge-danger' : 'badge-warning'}`}>
                            {s.status === 'completed' ? 'Concluído' : s.status === 'cancelled' ? 'Cancelado' : 'Pendente'}
                          </span>
                        </td>
                        <td>
                          {s.status === 'pending' && (
                            <button className="btn btn-sm btn-danger" onClick={() => handleDeleteService(s.id)} disabled={serviceDeleting === s.id}>
                              {serviceDeleting === s.id ? '...' : '🗑️'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Total e botão finalizar */}
            {vehicleServices.filter(s => s.status === 'pending').length > 0 && (
              <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>
                    Total Pendente: R$ {vehicleServices
                      .filter(s => s.status === 'pending')
                      .reduce((sum, s) => sum + s.total_price, 0)
                      .toFixed(2)}
                  </strong>
                  <span style={{ color: 'var(--gray-500)', marginLeft: '0.5rem' }}>
                    ({vehicleServices.filter(s => s.status === 'pending').length} serviço(s))
                  </span>
                </div>
                <button className="btn btn-success" onClick={handleFinalizeServices} disabled={finalizing}>
                  {finalizing ? 'Redirecionando...' : '✅ Finalizar Serviços e Criar Venda'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Histórico */}
      {showHistory && (
        <div className="modal-overlay" onClick={() => setShowHistory(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">📋 Histórico - {showHistory.plate}</h3>
              <button className="modal-close" onClick={() => setShowHistory(null)}>×</button>
            </div>
            {showHistory.history?.length > 0 ? (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Venda</th>
                      <th>Tipo</th>
                      <th>Valor</th>
                      <th>Data</th>
                    </tr>
                  </thead>
                  <tbody>
                    {showHistory.history.map(h => (
                      <tr key={h.id}>
                        <td><strong>{h.sale_id}</strong></td>
                        <td><span className="badge badge-info">{h.type}</span></td>
                        <td>R$ {Number(h.total).toFixed(2)}</td>
                        <td>{new Date(h.created_at).toLocaleString('pt-BR')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ textAlign: 'center', color: 'var(--gray-400)' }}>Nenhuma venda associada a este veículo</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}