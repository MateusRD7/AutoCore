import { useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import Loading from '../components/Loading';
import { useToast } from '../components/Toast';
import { useAuth } from '../hooks/useAuth';

export default function Usuarios() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'employee' });
  const [passwordChange, setPasswordChange] = useState({ userId: null, newPassword: '' });
  const [submitting, setSubmitting] = useState(false);
  const [toggling, setToggling] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const { addToast } = useToast();
  const { user: currentUser } = useAuth();

  useEffect(() => { loadUsers(); }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const response = await authAPI.listUsers();
      setUsers(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openNew = () => {
    setEditing(null);
    setForm({ name: '', email: '', password: '', role: 'employee' });
    setShowModal(true);
  };

  const openEdit = (u) => {
    setEditing(u);
    setForm({ name: u.name, email: u.email, password: '', role: u.role });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      if (editing) {
        await authAPI.updateUser(editing.id, { name: form.name, email: form.email, role: form.role });
        if (form.password) {
          await authAPI.changePassword(editing.id, { newPassword: form.password });
        }
        addToast('Usuário atualizado!');
      } else {
        if (!form.password) { addToast('Senha é obrigatória para novo usuário.', 'error'); setSubmitting(false); return; }
        await authAPI.register(form);
        addToast('Usuário criado!');
      }
      setShowModal(false);
      loadUsers();
    } catch (err) {
      addToast(err.response?.data?.error || 'Erro ao salvar.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (u) => {
    if (toggling) return;
    setToggling(u.id);
    try {
      await authAPI.updateUser(u.id, { active: u.active ? 0 : 1 });
      addToast(u.active ? 'Usuário desativado.' : 'Usuário ativado.');
      loadUsers();
    } catch (err) {
      addToast('Erro ao alterar status.', 'error');
    } finally {
      setToggling(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remover usuário permanentemente?')) return;
    if (deleting) return;
    setDeleting(id);
    try {
      await authAPI.deleteUser(id);
      addToast('Usuário removido.');
      loadUsers();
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
          <h1>👥 Usuários</h1>
          <p>Gerenciamento de funcionários e administradores</p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>➕ Novo Usuário</button>
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Email</th>
                <th>Cargo</th>
                <th>Status</th>
                <th>Cadastro</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.email}</td>
                  <td>
                    <span className={`badge ${u.role === 'admin' ? 'badge-warning' : 'badge-info'}`}>
                      {u.role === 'admin' ? 'Admin' : 'Funcionário'}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${u.active ? 'badge-success' : 'badge-danger'}`}>
                      {u.active ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td>{new Date(u.created_at).toLocaleDateString('pt-BR')}</td>
                  <td>
                    <button className="btn btn-sm btn-outline" onClick={() => openEdit(u)}>✏️</button>
                    <button className="btn btn-sm btn-outline" style={{ marginLeft: 4 }} onClick={() => handleToggleActive(u)} disabled={toggling === u.id}>
                      {toggling === u.id ? '...' : (u.active ? '🔴' : '🟢')}
                    </button>
                    {u.id !== currentUser?.id && (
                      <button className="btn btn-sm btn-danger" style={{ marginLeft: 4 }} onClick={() => handleDelete(u.id)} disabled={deleting === u.id}>{deleting === u.id ? '...' : '🗑️'}</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editing ? '✏️ Editar Usuário' : '➕ Novo Usuário'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nome *</label>
                <input className="form-control" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input type="email" className="form-control" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>{editing ? 'Nova Senha (deixe em branco para manter)' : 'Senha *'}</label>
                <input type="password" className="form-control" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required={!editing} />
              </div>
              <div className="form-group">
                <label>Cargo</label>
                <select className="form-control" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                  <option value="employee">Funcionário</option>
                  <option value="admin">Administrador</option>
                </select>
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