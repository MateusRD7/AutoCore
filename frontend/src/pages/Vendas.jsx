import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { saleAPI } from '../services/api';
import Loading from '../components/Loading';
import { useToast } from '../components/Toast';

export default function Vendas() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedSale, setSelectedSale] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const { addToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    loadSales();
  }, []);

  const loadSales = async (params = {}) => {
    setLoading(true);
    try {
      const response = await saleAPI.list(params);
      setSales(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadSales({ search, startDate, endDate });
  };

  const handleViewDetail = async (id) => {
    try {
      const response = await saleAPI.get(id);
      setSelectedSale(response.data);
      setShowDetail(true);
    } catch (err) {
      addToast('Erro ao carregar detalhes da venda', 'error');
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Tem certeza que deseja cancelar esta venda?')) return;
    if (cancelling) return;
    setCancelling(true);
    try {
      await saleAPI.cancel(id);
      addToast('Venda cancelada com sucesso!');
      loadSales();
      setShowDetail(false);
    } catch (err) {
      addToast(err.response?.data?.error || 'Erro ao cancelar venda', 'error');
    } finally {
      setCancelling(false);
    }
  };

  if (loading && sales.length === 0) return <Loading />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>💰 Vendas</h1>
          <p>Listagem de vendas realizadas</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/vendas/nova')}>
          ➕ Nova Venda
        </button>
      </div>

      {/* Filtros */}
      <div className="card">
        <form className="search-bar" onSubmit={handleSearch}>
          <input
            type="text"
            className="form-control"
            placeholder="Buscar por ID, cliente ou telefone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <input
            type="date"
            className="form-control"
            style={{ maxWidth: 180 }}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <input
            type="date"
            className="form-control"
            style={{ maxWidth: 180 }}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">🔍 Buscar</button>
          <button type="button" className="btn btn-outline" onClick={() => {
            setSearch(''); setStartDate(''); setEndDate(''); loadSales();
          }}>Limpar</button>
        </form>
      </div>

      {/* Tabela */}
      <div className="card">
        {sales.length === 0 ? (
          <div className="empty-state">
            <h3>Nenhuma venda encontrada</h3>
            <p>Clique em "Nova Venda" para registrar a primeira</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Data</th>
                  <th>Tipo</th>
                  <th>Cliente</th>
                  <th>Pagamento</th>
                  <th>Valor</th>
                  <th>Vendedor</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {sales.map(sale => (
                  <tr key={sale.id}>
                    <td><strong>{sale.sale_id}</strong></td>
                    <td>{new Date(sale.created_at).toLocaleString('pt-BR')}</td>
                    <td>
                      <span className={`badge badge-info`}>
                        {sale.type === 'product' ? 'Produto' : sale.type === 'service' ? 'Serviço' : 'Misto'}
                      </span>
                    </td>
                    <td>{sale.client_name || '-'}</td>
                    <td>
                      <span className={`badge badge-${sale.payment_status === 'paid' ? 'success' : 'danger'}`}>
                        {sale.payment_method.toUpperCase()}
                      </span>
                    </td>
                    <td><strong>R$ {Number(sale.total).toFixed(2)}</strong></td>
                    <td>{sale.user_name}</td>
                    <td>
                      <button className="btn btn-sm btn-outline" onClick={() => handleViewDetail(sale.id)}>
                        👁️ Ver
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal de Detalhes */}
      {showDetail && selectedSale && (
        <div className="modal-overlay" onClick={() => setShowDetail(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Venda {selectedSale.sale_id}</h3>
              <button className="modal-close" onClick={() => setShowDetail(false)}>×</button>
            </div>

            <div className="receipt">
              <div className="receipt-header">
                <h2>{localStorage.getItem('workshop_name') || 'Oficina Mecânica'}</h2>
                <p>{new Date(selectedSale.created_at).toLocaleString('pt-BR')}</p>
                <p>ID: {selectedSale.sale_id}</p>
              </div>

              {selectedSale.client_name && (
                <p><strong>Cliente:</strong> {selectedSale.client_name} {selectedSale.client_phone && `- ${selectedSale.client_phone}`}</p>
              )}
              {selectedSale.vehicle_id && <p><strong>Veículo vinculado</strong></p>}

              <div className="receipt-items">
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, padding: '0.25rem 0', borderBottom: '1px solid var(--gray-300)' }}>
                  <span>Item</span>
                  <span>Qtd</span>
                  <span>Valor</span>
                </div>
                {selectedSale.items?.map(item => (
                  <div key={item.id} className="receipt-item">
                    <span>{item.item_name}</span>
                    <span>{item.quantity}x</span>
                    <span>R$ {Number(item.total_price).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              {selectedSale.discount > 0 && (
                <div className="receipt-item">
                  <span>Desconto</span>
                  <span>-R$ {Number(selectedSale.discount).toFixed(2)}</span>
                </div>
              )}

              <div className="receipt-total">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>TOTAL</span>
                  <span>R$ {Number(selectedSale.total).toFixed(2)}</span>
                </div>
              </div>

              <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between' }}>
                <span className={`badge badge-${selectedSale.payment_status === 'paid' ? 'success' : 'danger'}`}>
                  {selectedSale.payment_method.toUpperCase()} • {selectedSale.payment_status === 'paid' ? 'Pago' : 'Cancelado'}
                </span>
              </div>

              {selectedSale.payment_status !== 'cancelled' && (
                <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                  <button className="btn btn-danger" onClick={() => handleCancel(selectedSale.id)} disabled={cancelling}>
                    {cancelling ? 'Cancelando...' : '❌ Cancelar Venda'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}