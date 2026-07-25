import { useState, useEffect } from 'react';
import { saleAPI } from '../services/api';
import Loading from '../components/Loading';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await saleAPI.dashboard();
      setData(response.data);
      localStorage.setItem('workshop_type', response.data.workshopType);
    } catch (err) {
      console.error('Erro ao carregar dashboard:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  if (loading) return <Loading />;

  const typeLabel = data?.workshopType === 'motorcycle' ? 'Motos' : 'Carros';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>📊 Dashboard</h1>
          <p>Resumo do dia - Oficina de {typeLabel}</p>
        </div>
        <button className="btn btn-outline" onClick={() => { setRefreshing(true); loadDashboard(); }} disabled={refreshing}>{refreshing ? 'Atualizando...' : '🔄 Atualizar'}</button>
      </div>


      <div className="grid grid-3" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card">
          <div className="stat-icon green">💰</div>
          <div className="stat-info">
            <h3>{data?.quantidadeVendas || 0}</h3>
            <p>Vendas hoje</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">R$</div>
          <div className="stat-info">
            <h3>{Number(data?.totalFaturado || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h3>
            <p>Faturado hoje</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon yellow">📦</div>
          <div className="stat-info">
            <h3>{data?.lowStock?.length || 0}</h3>
            <p>Estoque baixo</p>
          </div>
        </div>
      </div>

      <div className="grid grid-2">

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Últimas Vendas</h3>
          </div>
          {data?.recentSales?.length > 0 ? (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Valor</th>
                    <th>Cliente</th>
                    <th>Pagamento</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentSales.map(sale => (
                    <tr key={sale.id}>
                      <td><strong>{sale.sale_id}</strong></td>
                      <td>R$ {Number(sale.total).toFixed(2)}</td>
                      <td>{sale.client_name || '-'}</td>
                      <td>
                        <span className={`badge badge-${sale.payment_status === 'paid' ? 'success' : 'warning'}`}>
                          {sale.payment_method === 'pix' ? 'PIX' : sale.payment_method}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <h3>Nenhuma venda hoje</h3>
              <p>As vendas do dia aparecerão aqui</p>
            </div>
          )}
        </div>


        <div className="card">
          <div className="card-header">
            <h3 className="card-title">⚠️ Estoque Baixo</h3>
          </div>
          {data?.lowStock?.length > 0 ? (
            <div className="table-container">
              <table>
                <thead>
                  <tr><th>Produto</th><th>Qtd</th><th>Mínimo</th></tr>
                </thead>
                <tbody>
                  {data.lowStock.map(p => (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td><span className="badge badge-danger">{p.quantity}</span></td>
                      <td>{p.min_stock}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <h3>✅ Estoque OK</h3>
              <p>Nenhum produto com estoque baixo</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}