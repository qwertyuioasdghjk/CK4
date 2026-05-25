import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Pages.css';

function Market({ user }) {
  const [cryptos, setCryptos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [tradingAmount, setTradingAmount] = useState({});

  useEffect(() => {
    fetchCryptos();
    const interval = setInterval(fetchCryptos, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchCryptos = async () => {
    try {
      const response = await axios.get('/api/cryptos');
      setCryptos(response.data);
    } catch (err) {
      setError('Failed to fetch cryptocurrencies');
    } finally {
      setLoading(false);
    }
  };

  const handleTrade = async (cryptoId, type) => {
    const amount = parseFloat(tradingAmount[`${cryptoId}-${type}`]);
    
    if (!amount || amount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    if (user.role === 'Viewer') {
      setError('Viewers cannot make trades');
      return;
    }

    try {
      const endpoint = type === 'buy' ? '/api/transactions/buy' : '/api/transactions/sell';
      await axios.post(endpoint, { crypto_id: cryptoId, amount });
      setMessage(`${type === 'buy' ? 'Purchase' : 'Sale'} successful!`);
      setTradingAmount({ ...tradingAmount, [`${cryptoId}-${type}`]: '' });
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || `${type} failed`);
    }
  };

  if (loading) return <div className="loading">Loading market data...</div>;

  return (
    <div className="market">
      <div className="card">
        <h2>Cryptocurrency Market</h2>
        {error && <div className="error">{error}</div>}
        {message && <div className="message success">{message}</div>}
      </div>

      <div className="crypto-grid">
        {cryptos.map((crypto) => (
          <div key={crypto.id} className="crypto-card">
            <div className="crypto-header">
              <div>
                <div className="crypto-symbol">{crypto.symbol}</div>
                <div className="crypto-name">{crypto.name}</div>
              </div>
            </div>
            <div className="crypto-price">${crypto.price.toFixed(2)}</div>
            <div className={`crypto-change ${crypto.change_24h >= 0 ? 'positive' : 'negative'}`}>
              24h: {crypto.change_24h > 0 ? '+' : ''}{crypto.change_24h.toFixed(2)}%
            </div>
            <div className="crypto-name">Market Cap: ${(crypto.market_cap / 1e9).toFixed(2)}B</div>

            {user.role !== 'Viewer' && (
              <div className="trade-form">
                <div className="trade-inputs">
                  <input
                    type="number"
                    placeholder="Amount"
                    min="0"
                    step="0.01"
                    value={tradingAmount[`${crypto.id}-buy`] || ''}
                    onChange={(e) => setTradingAmount({ ...tradingAmount, [`${crypto.id}-buy`]: e.target.value })}
                  />
                  <button
                    className="buy"
                    onClick={() => handleTrade(crypto.id, 'buy')}
                  >
                    Buy
                  </button>
                </div>
                <div className="trade-inputs">
                  <input
                    type="number"
                    placeholder="Amount"
                    min="0"
                    step="0.01"
                    value={tradingAmount[`${crypto.id}-sell`] || ''}
                    onChange={(e) => setTradingAmount({ ...tradingAmount, [`${crypto.id}-sell`]: e.target.value })}
                  />
                  <button
                    className="sell"
                    onClick={() => handleTrade(crypto.id, 'sell')}
                  >
                    Sell
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Market;
