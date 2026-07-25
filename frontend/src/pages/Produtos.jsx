import { useState, useEffect } from 'react';
import { productAPI } from '../services/api';
import Loading from '../components/Loading';
import { useToast } from '../components/Toast';

export default function Produtos() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', category: '', brand: '', supplier: '', cost_price: 0, sale_price: 0, quantity: 0, min_stock: 5 });
  const [showLowStock, setShowLowStock] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const { addToast } = useToast();

  useEffect(() => { loadProducts(); }, [showLowStock]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const response = showLowStock ? await productAPI.lowStock() : await productAPI.list();
      setProducts(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openNew = () => {
    setEditing(null);
    setForm({ name: '', description: '', category: '', brand: '', supplier: '', cost_price: 0, sale_price: 0, quantity: 0, min_stock: 5 });
    setShowModal(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setForm({ ...product });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name) { addToast('Nome é obrigatório.', 'error'); return; }
    if (submitting) return;
    setSubmitting(true);
    try {
      if (editing) {
        await productAPI.update(editing.id, form);
        addToast('Produto atualizado!');
      } else {
        await productAPI.create(form);
        addToast('Produto criado!');
      }
      setShowModal(false);
      loadProducts();
    } catch (err) {
      addToast(err.response?.data?.error || 'Erro ao salvar.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remover produto?')) return;
    if (deleting) return;
    setDeleting(id);
    try {
      await productAPI.delete(id);
      addToast('Produto removido.');
      loadProducts();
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
          <h1>📦 Estoque</h1>
          <p>Gerenciamento de produtos</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className={`btn btn-${showLowStock ? 'warning' : 'outline'}`} onClick={() => setShowLowStock(!showLowStock)}>
            ⚠️ Estoque Baixo
          </button>
          <button className="btn btn-primary" onClick={openNew}>➕ Novo Produto</button>
        </div>
      </div>

      <div className="card">
        {products.length === 0 ? (
          <div className="empty-state">
            <h3>{showLowStock ? 'Nenhum produto com estoque baixo' : 'Nenhum produto cadastrado'}</h3>
            <p>Clique em "Novo Produto" para cadastrar</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Categoria</th>
                  <th>Qtd</th>
                  <th>Mínimo</th>
                  <th>Preço Custo</th>
                  <th>Preço Venda</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id} style={p.quantity <= p.min_stock ? { background: '#fef2f2' } : {}}>
                    <td><strong>{p.name}</strong></td>
                    <td>{p.category || '-'}</td>
                    <td>
                      <span className={`badge ${p.quantity <= p.min_stock ? 'badge-danger' : 'badge-success'}`}>
                        {p.quantity}
                      </span>
                    </td>
                    <td>{p.min_stock}</td>
                    <td>R$ {Number(p.cost_price).toFixed(2)}</td>
                    <td><strong>R$ {Number(p.sale_price).toFixed(2)}</strong></td>
                    <td>
                      <button className="btn btn-sm btn-outline" onClick={() => openEdit(p)}>✏️</button>
                      <button className="btn btn-sm btn-danger" style={{ marginLeft: 4 }} onClick={() => handleDelete(p.id)} disabled={deleting === p.id}>{deleting === p.id ? '...' : '🗑️'}</button>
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
              <h3 className="modal-title">{editing ? '✏️ Editar Produto' : '➕ Novo Produto'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nome *</label>
                <input className="form-control" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Categoria</label>
                  <input className="form-control" value={form.category} onChange={e => setForm({...form, category: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Marca</label>
                  <input className="form-control" value={form.brand} onChange={e => setForm({...form, brand: e.target.value})} />
                </div>
              </div>
              <div className="form-group">
                <label>Descrição</label>
                <textarea className="form-control" value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={2} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Preço de Custo (R$)</label>
                  <input type="number" step="0.01" className="form-control" value={form.cost_price} onChange={e => setForm({...form, cost_price: parseFloat(e.target.value) || 0})} />
                </div>
                <div className="form-group">
                  <label>Preço de Venda (R$)</label>
                  <input type="number" step="0.01" className="form-control" value={form.sale_price} onChange={e => setForm({...form, sale_price: parseFloat(e.target.value) || 0})} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Quantidade</label>
                  <input type="number" className="form-control" value={form.quantity} onChange={e => setForm({...form, quantity: parseInt(e.target.value) || 0})} />
                </div>
                <div className="form-group">
                  <label>Estoque Mínimo</label>
                  <input type="number" className="form-control" value={form.min_stock} onChange={e => setForm({...form, min_stock: parseInt(e.target.value) || 0})} />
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