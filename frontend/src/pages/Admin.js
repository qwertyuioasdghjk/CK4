import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Pages.css';

function Admin() {
  const [cryptos, setCryptos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [editingCryptos, setEditingCryptos] = useState({});

  useEffect(() => {
    fetchCryptos();
  }, []);

  const fetchCryptos = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/cryptos');
      setCryptos(response.data);
    } catch (err) {
      setError('Failed to fetch cryptocurrencies');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (cryptoId, field, value) => {
    setEditingCryptos({
      ...editingCryptos,
      [cryptoId]: {
        ...editingCryptos[cryptoId],
        [field]: value,
      },
    });
  };

  const handleUpdatePrice = async (cryptoId) => {
    const updateData = editingCryptos[cryptoId];
    if (!updateData) return;

    try {
      await axios.put(`/api/cryptos/${cryptoId}`, {
        price: parseFloat(updateData.price),
        change_24h: parseFloat(updateData.change_24h),
      });
      setMessage('Price updated successfully!');
      setTimeout(() => setMessage(''), 3000);
      fetchCryptos();
      setEditingCryptos({ ...editingCryptos, [cryptoId]: null });
    } catch (err) {
      setError(err.response?.data?.error || 'Update failed');
    }
  };

  if (loading) return <div className="loading">Loading admin panel...</div>;

  return (
    <div className="admin">
      <div className="card">
        <h2>Admin Panel</h2>
        {error && <div className="error">{error}</div>}
        {message && <div className="message success">{message}</div>}
      </div>

      <div className="card">
        <div className="admin-section">
          <h3>Manage Cryptocurrency Prices</h3>
          <p>Update cryptocurrency prices and 24h change percentages.</p>

          <table>
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Name</th>
                <th>Current Price</th>
                <th>24h Change</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {cryptos.map((crypto) => {
                const isEditing = editingCryptos[crypto.id];
                return (
                  <tr key={crypto.id}>
                    <td><strong>{crypto.symbol}</strong></td>
                    <td>{crypto.name}</td>
                    <td>
                      {isEditing ? (
                        <input
                          type="number"
                          step="0.01"
                          value={isEditing.price || ''}
                          onChange={(e) => handleInputChange(crypto.id, 'price', e.target.value)}
                          style={{ width: '100px' }}
                        />
                      ) : (
                        `$${crypto.price.toFixed(2)}`
                      )}
                    </td>
                    <td>
                      {isEditing ? (
                        <input
                          type="number"
                          step="0.01"
                          value={isEditing.change_24h || ''}
                          onChange={(e) => handleInputChange(crypto.id, 'change_24h', e.target.value)}
                          style={{ width: '100px' }}
                        />
                      ) : (
                        <span className={crypto.change_24h >= 0 ? 'positive' : 'negative'}>
                          {crypto.change_24h > 0 ? '+' : ''}{crypto.change_24h.toFixed(2)}%
                        </span>
                      )}
                    </td>
                    <td>
                      {isEditing ? (
                        <>
                          <button
                            style={{ marginRight: '5px', background: '#27ae60' }}
                            onClick={() => handleUpdatePrice(crypto.id)}
                          >
                            Save
                          </button>
                          <button
                            style={{ background: '#999' }}
                            onClick={() => setEditingCryptos({ ...editingCryptos, [crypto.id]: null })}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => setEditingCryptos({
                            ...editingCryptos,
                            [crypto.id]: {
                              price: crypto.price,
                              change_24h: crypto.change_24h,
                            },
                          })}
                        >
                          Edit
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="admin-section">
          <h3>System Information</h3>
          <p><strong>Total Cryptocurrencies:</strong> {cryptos.length}</p>
          <p><strong>Last Updated:</strong> {new Date().toLocaleString()}</p>
        </div>
      </div>
    </div>
  );
}

export default Admin;
