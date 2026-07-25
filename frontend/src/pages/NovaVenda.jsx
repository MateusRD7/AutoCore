import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { saleAPI, productAPI, serviceAPI, vehicleAPI } from '../services/api';
import { useToast } from '../components/Toast';
import Loading from '../components/Loading';

export default function NovaVenda() {
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [items, setItems] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('pix');
  const [discount, setDiscount] = useState(0);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [notes, setNotes] = useState('');
  const [searchProduct, setSearchProduct] = useState('');
  const [searchService, setSearchService] = useState('');

  const { addToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {

    const prefilledItems = sessionStorage.getItem('prefilledItems');
    const prefilledVehicleId = sessionStorage.getItem('prefilledVehicleId');
    const prefilledClientName = sessionStorage.getItem('prefilledClientName');

    if (prefilledItems) {
      try {
        setItems(JSON.parse(prefilledItems));
      } catch (e) {
        console.error('Erro ao carregar itens pré-preenchidos', e);
      }
      sessionStorage.removeItem('prefilledItems');
    }

    if (prefilledVehicleId) {
      setVehicleId(prefilledVehicleId);
      sessionStorage.removeItem('prefilledVehicleId');
    }

    if (prefilledClientName) {
      setClientName(prefilledClientName);
      sessionStorage.removeItem('prefilledClientName');
    }

    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [prodRes, servRes, vehRes] = await Promise.all([
        productAPI.list(),
        serviceAPI.list(),
        vehicleAPI.list()
      ]);
      setProducts(prodRes.data);
      setServices(servRes.data);
      setVehicles(vehRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addProduct = (product) => {
    const existing = items.find(i => i.item_type === 'product' && i.product_id === product.id);
    if (existing) {
      setItems(items.map(i =>
        i === existing ? { ...i, quantity: i.quantity + 1, total_price: (i.quantity + 1) * i.unit_price } : i
      ));
    } else {
      setItems([...items, {
        item_type: 'product',
        product_id: product.id,
        name: product.name,
        quantity: 1,
        unit_price: product.sale_price,
        total_price: product.sale_price
      }]);
    }
  };

  const addService = (service) => {
    setItems([...items, {
      item_type: 'service',
      service_id: service.id,
      name: service.name,
      quantity: 1,
      unit_price: service.labor_cost,
      total_price: service.labor_cost
    }]);
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateQuantity = (index, qty) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], quantity: qty, total_price: qty * newItems[index].unit_price };
    setItems(newItems);
  };

  const subtotal = items.reduce((sum, i) => sum + i.total_price, 0);
  const total = subtotal - discount;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (items.length === 0) {
      addToast('Adicione pelo menos um item à venda.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await saleAPI.create({
        items,
        payment_method: paymentMethod,
        discount,
        client_name: clientName || null,
        client_phone: clientPhone || null,
        vehicle_id: vehicleId ? parseInt(vehicleId) : null,
        notes: notes || null
      });
      addToast('Venda registrada com sucesso!');
      navigate('/vendas');
    } catch (err) {
      addToast(err.response?.data?.error || 'Erro ao registrar venda.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading />;

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchProduct.toLowerCase()) && p.quantity > 0
  );

  const filteredServices = services.filter(s =>
    s.name.toLowerCase().includes(searchService.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>➕ Nova Venda</h1>
          <p>Registre uma nova venda de produtos ou serviços</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-2">
  
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">📦 Produtos</h3>
            </div>
            <input
              type="text"
              className="form-control"
              placeholder="Buscar produto..."
              value={searchProduct}
              onChange={e => setSearchProduct(e.target.value)}
              style={{ marginBottom: '0.75rem' }}
            />
            <div style={{ maxHeight: 300, overflowY: 'auto' }}>
              {filteredProducts.length === 0 ? (
                <p style={{ color: 'var(--gray-400)', textAlign: 'center', padding: '1rem' }}>
                  Nenhum produto disponível
                </p>
              ) : (
                filteredProducts.map(p => (
                  <div
                    key={p.id}
                    style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '0.5rem', borderBottom: '1px solid var(--gray-100)',
                      cursor: 'pointer'
                    }}
                    onClick={() => addProduct(p)}
                  >
                    <div>
                      <strong>{p.name}</strong>
                      <small style={{ color: 'var(--gray-500)', marginLeft: '0.5rem' }}>
                        Estoque: {p.quantity}
                      </small>
                    </div>
                    <span>R$ {Number(p.sale_price).toFixed(2)}</span>
                  </div>
                ))
              )}
            </div>
          </div>

  
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">🔧 Serviços</h3>
            </div>
            <input
              type="text"
              className="form-control"
              placeholder="Buscar serviço..."
              value={searchService}
              onChange={e => setSearchService(e.target.value)}
              style={{ marginBottom: '0.75rem' }}
            />
            <div style={{ maxHeight: 300, overflowY: 'auto' }}>
              {filteredServices.length === 0 ? (
                <p style={{ color: 'var(--gray-400)', textAlign: 'center', padding: '1rem' }}>
                  Nenhum serviço disponível
                </p>
              ) : (
                filteredServices.map(s => (
                  <div
                    key={s.id}
                    style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '0.5rem', borderBottom: '1px solid var(--gray-100)',
                      cursor: 'pointer'
                    }}
                    onClick={() => addService(s)}
                  >
                    <div>
                      <strong>{s.name}</strong>
                      {s.estimated_hours > 0 && (
                        <small style={{ color: 'var(--gray-500)', marginLeft: '0.5rem' }}>
                          ~{s.estimated_hours}h
                        </small>
                      )}
                    </div>
                    <span>R$ {Number(s.labor_cost).toFixed(2)}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>


        <div className="card">
          <div className="card-header">
            <h3 className="card-title">🛒 Itens da Venda</h3>
          </div>

          {items.length === 0 ? (
            <div className="empty-state">
              <h3>Nenhum item adicionado</h3>
              <p>Clique em produtos ou serviços acima para adicionar</p>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Tipo</th>
                    <th>Qtd</th>
                    <th>Valor Un.</th>
                    <th>Total</th>
                    <th>Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, idx) => (
                    <tr key={idx}>
                      <td>{item.name || item.description || 'Item'}</td>
                      <td>
                        <span className={`badge badge-${item.item_type === 'product' ? 'info' : 'warning'}`}>
                          {item.item_type === 'product' ? 'Produto' : 'Serviço'}
                        </span>
                      </td>
                      <td>
                        {item.item_type === 'product' ? (
                          <input
                            type="number"
                            min="1"
                            className="form-control"
                            style={{ width: 70 }}
                            value={item.quantity}
                            onChange={e => updateQuantity(idx, parseInt(e.target.value) || 1)}
                          />
                        ) : item.quantity}
                      </td>
                      <td>R$ {Number(item.unit_price).toFixed(2)}</td>
                      <td><strong>R$ {Number(item.total_price).toFixed(2)}</strong></td>
                      <td>
                        <button type="button" className="btn btn-sm btn-danger" onClick={() => removeItem(idx)}>
                          Remover
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div style={{ marginTop: '1rem', textAlign: 'right' }}>
            <p>Subtotal: <strong>R$ {subtotal.toFixed(2)}</strong></p>
            <p>Desconto: -R$ {Number(discount).toFixed(2)}</p>
            <h3>TOTAL: R$ {total.toFixed(2)}</h3>
          </div>
        </div>


        <div className="card">
          <div className="card-header">
            <h3 className="card-title">💳 Pagamento</h3>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Forma de Pagamento</label>
              <select className="form-control" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
                <option value="pix">PIX</option>
                <option value="cash">Dinheiro</option>
                <option value="credit_card">Cartão de Crédito</option>
                <option value="debit_card">Cartão de Débito</option>
              </select>
            </div>
            <div className="form-group">
              <label>Desconto (R$)</label>
              <input
                type="number"
                className="form-control"
                min="0"
                step="0.01"
                value={discount}
                onChange={e => setDiscount(parseFloat(e.target.value) || 0)}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Cliente (opcional)</label>
              <input
                type="text"
                className="form-control"
                value={clientName}
                onChange={e => setClientName(e.target.value)}
                placeholder="Nome do cliente"
              />
            </div>
            <div className="form-group">
              <label>Telefone (opcional)</label>
              <input
                type="text"
                className="form-control"
                value={clientPhone}
                onChange={e => setClientPhone(e.target.value)}
                placeholder="(11) 99999-9999"
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Veículo (opcional)</label>
              <select className="form-control" value={vehicleId} onChange={e => setVehicleId(e.target.value)}>
                <option value="">Sem veículo</option>
                {vehicles.map(v => (
                  <option key={v.id} value={v.id}>{v.plate} - {v.model} ({v.owner_name})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Observações</label>
              <input
                type="text"
                className="form-control"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Observações..."
              />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-outline" onClick={() => navigate('/vendas')}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-success" disabled={submitting || items.length === 0}>
            {submitting ? 'Salvando...' : '✅ Finalizar Venda'}
          </button>
        </div>
      </form>
    </div>
  );
}