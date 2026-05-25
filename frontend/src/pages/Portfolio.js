import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Pages.css';

function Portfolio({ user }) {
  const [portfolio, setPortfolio] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('holdings');

  useEffect(() => {
    fetchPortfolioData();
  }, []);

  const fetchPortfolioData = async () => {
    try {
      setLoading(true);
      const portfolioResponse = await axios.get('/api/portfolio');
      setPortfolio(portfolioResponse.data);

      const transactionsResponse = await axios.get('/api/transactions');
      setTransactions(transactionsResponse.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load portfolio');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading portfolio...</div>;
  if (error) return <div className="error">{error}</div>;

  const totalValue = portfolio.reduce((sum, item) => sum + (item.current_value || 0), 0);
  const totalCost = portfolio.reduce((sum, item) => sum + (item.quantity * item.bought_at) || 0, 0);
  const totalGainLoss = totalValue - totalCost;
  const totalGainLossPercent = totalCost > 0 ? ((totalGainLoss / totalCost) * 100).toFixed(2) : 0;

  return (
    <div className="portfolio">
      <div className="card">
        <h2>Your Portfolio</h2>
        {user.role !== 'Viewer' && (
          <div className="stats">
            <div className="stat-item">
              <label>Total Investment</label>
              <p>${totalCost.toFixed(2)}</p>
            </div>
            <div className="stat-item">
              <label>Current Value</label>
              <p className="balance">${totalValue.toFixed(2)}</p>
            </div>
            <div className="stat-item">
              <label>Total Gain/Loss</label>
              <p className={totalGainLoss >= 0 ? 'positive' : 'negative'}>
                ${totalGainLoss.toFixed(2)} ({totalGainLossPercent}%)
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <button
            style={{
              background: activeTab === 'holdings' ? '#667eea' : '#ccc',
              color: activeTab === 'holdings' ? 'white' : '#333',
            }}
            onClick={() => setActiveTab('holdings')}
          >
            Holdings
          </button>
          <button
            style={{
              background: activeTab === 'transactions' ? '#667eea' : '#ccc',
              color: activeTab === 'transactions' ? 'white' : '#333',
            }}
            onClick={() => setActiveTab('transactions')}
          >
            Transaction History
          </button>
        </div>

        {activeTab === 'holdings' && (
          <>
            <h3>Your Holdings</h3>
            {portfolio.length === 0 ? (
              <p>You have no cryptocurrency holdings yet.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Crypto</th>
                    <th>Quantity</th>
                    <th>Avg. Cost</th>
                    <th>Current Price</th>
                    <th>Current Value</th>
                    <th>Gain/Loss</th>
                    <th>Return %</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolio.map((item) => {
                    const gainLoss = item.current_value - (item.quantity * item.bought_at);
                    const gainLossPercent = ((gainLoss) / (item.quantity * item.bought_at) * 100).toFixed(2);
                    return (
                      <tr key={item.id}>
                        <td><strong>{item.symbol}</strong> - {item.name}</td>
                        <td>{item.quantity.toFixed(4)}</td>
                        <td>${item.bought_at.toFixed(2)}</td>
                        <td>${item.price.toFixed(2)}</td>
                        <td>${item.current_value.toFixed(2)}</td>
                        <td className={gainLoss >= 0 ? 'positive' : 'negative'}>
                          ${gainLoss.toFixed(2)}
                        </td>
                        <td className={gainLoss >= 0 ? 'positive' : 'negative'}>
                          {gainLossPercent}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </>
        )}

        {activeTab === 'transactions' && (
          <>
            <h3>Transaction History</h3>
            {transactions.length === 0 ? (
              <p>No transactions yet.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Crypto</th>
                    <th>Amount</th>
                    <th>Price</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td>{new Date(tx.created_at).toLocaleString()}</td>
                      <td>
                        <span style={{ fontWeight: 'bold', color: tx.type === 'BUY' ? '#27ae60' : '#e74c3c' }}>
                          {tx.type}
                        </span>
                      </td>
                      <td>{tx.symbol} - {tx.name}</td>
                      <td>{tx.amount.toFixed(4)}</td>
                      <td>${tx.price_per_unit.toFixed(2)}</td>
                      <td>${tx.total_cost.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Portfolio;
