import { useState, useEffect } from 'react';
import { saleAPI } from '../services/api';
import Loading from '../components/Loading';

export default function Historico() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedSale, setSelectedSale] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(null);

  useEffect(() => { loadSales(); }, []);

  const loadSales = async (params = {}) => {
    setLoading(true);
    try {
      const response = await saleAPI.list({ ...params, limit: 100 });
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

  const handleView = async (id) => {
    if (loadingDetail) return;
    setLoadingDetail(id);
    try {
      const response = await saleAPI.get(id);
      setSelectedSale(response.data);
      setShowDetail(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDetail(null);
    }
  };

  if (loading && sales.length === 0) return <Loading />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>📋 Histórico de Vendas</h1>
          <p>Consulte vendas por período ou ID</p>
        </div>
      </div>

      <div className="card">
        <form className="search-bar" onSubmit={handleSearch}>
          <input
            type="text"
            className="form-control"
            placeholder="Buscar por ID da venda..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <input
            type="date"
            className="form-control"
            style={{ maxWidth: 180 }}
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
          />
          <input
            type="date"
            className="form-control"
            style={{ maxWidth: 180 }}
            value={endDate}
            onChange={e => setEndDate(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">🔍 Buscar</button>
          <button type="button" className="btn btn-outline" onClick={() => {
            setSearch(''); setStartDate(''); setEndDate(''); loadSales();
          }}>Limpar</button>
        </form>
      </div>

      <div className="card">
        {sales.length === 0 ? (
          <div className="empty-state">
            <h3>Nenhuma venda encontrada</h3>
            <p>Tente alterar os filtros de busca</p>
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
                  <th>Status</th>
                  <th>Valor</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {sales.map(sale => (
                  <tr key={sale.id}>
                    <td><strong>{sale.sale_id}</strong></td>
                    <td>{new Date(sale.created_at).toLocaleString('pt-BR')}</td>
                    <td>
                      <span className="badge badge-info">
                        {sale.type === 'product' ? 'Produto' : sale.type === 'service' ? 'Serviço' : 'Misto'}
                      </span>
                    </td>
                    <td>{sale.client_name || '-'}</td>
                    <td>{sale.payment_method.toUpperCase()}</td>
                    <td>
                      <span className={`badge ${sale.payment_status === 'paid' ? 'badge-success' : 'badge-danger'}`}>
                        {sale.payment_status === 'paid' ? 'Pago' : 'Cancelado'}
                      </span>
                    </td>
                    <td><strong>R$ {Number(sale.total).toFixed(2)}</strong></td>
                    <td>
                      <button className="btn btn-sm btn-outline" onClick={() => handleView(sale.id)} disabled={loadingDetail === sale.id}>
                        {loadingDetail === sale.id ? 'Carregando...' : '👁️ Detalhes'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>


      {showDetail && selectedSale && (
        <div className="modal-overlay" onClick={() => setShowDetail(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Detalhes - {selectedSale.sale_id}</h3>
              <button className="modal-close" onClick={() => setShowDetail(false)}>×</button>
            </div>
            <div className="receipt">
              <div className="receipt-header">
                <h2>{localStorage.getItem('workshop_name') || 'Oficina Mecânica'}</h2>
                <p>{new Date(selectedSale.created_at).toLocaleString('pt-BR')}</p>
              </div>
              <p><strong>Vendedor:</strong> {selectedSale.user_name}</p>
              {selectedSale.client_name && <p><strong>Cliente:</strong> {selectedSale.client_name}</p>}
              {selectedSale.client_phone && <p><strong>Telefone:</strong> {selectedSale.client_phone}</p>}
              {selectedSale.notes && <p><strong>Obs:</strong> {selectedSale.notes}</p>}

              <div className="receipt-items" style={{ marginTop: '1rem' }}>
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

              <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
                <span className={`badge badge-info`}>{selectedSale.payment_method.toUpperCase()}</span>
                <span className={`badge ${selectedSale.payment_status === 'paid' ? 'badge-success' : 'badge-danger'}`}>
                  {selectedSale.payment_status === 'paid' ? 'Pago' : 'Cancelado'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}