import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Pages.css';

function Dashboard({ user }) {
  const [userData, setUserData] = useState(null);
  const [portfolio, setPortfolio] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const userResponse = await axios.get(`/api/users/${user.id}`);
      setUserData(userResponse.data);

      if (user.role !== 'Viewer') {
        const portfolioResponse = await axios.get('/api/portfolio');
        setPortfolio(portfolioResponse.data);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">{error}</div>;

  const totalPortfolioValue = portfolio.reduce((sum, item) => sum + (item.current_value || 0), 0);

  return (
    <div className="dashboard">
      <div className="card">
        <h2>Welcome, {userData?.username}!</h2>
        <div className="stats">
          <div className="stat-item">
            <label>Role</label>
            <p>{userData?.role}</p>
          </div>
          <div className="stat-item">
            <label>Account Balance</label>
            <p className="balance">${userData?.balance?.toFixed(2)}</p>
          </div>
          {user.role !== 'Viewer' && (
            <div className="stat-item">
              <label>Portfolio Value</label>
              <p className="balance">${totalPortfolioValue?.toFixed(2)}</p>
            </div>
          )}
          <div className="stat-item">
            <label>Member Since</label>
            <p>{new Date(userData?.created_at).toLocaleDateString()}</p>
          </div>
        </div>
      </div>

      {user.role !== 'Viewer' && portfolio.length > 0 && (
        <div className="card">
          <h3>Your Holdings</h3>
          <table>
            <thead>
              <tr>
                <th>Crypto</th>
                <th>Quantity</th>
                <th>Current Price</th>
                <th>Current Value</th>
                <th>Cost Basis</th>
                <th>Gain/Loss</th>
              </tr>
            </thead>
            <tbody>
              {portfolio.map((item) => {
                const gainLoss = item.current_value - (item.quantity * item.bought_at);
                const gainLossPercent = ((gainLoss) / (item.quantity * item.bought_at) * 100).toFixed(2);
                return (
                  <tr key={item.id}>
                    <td>{item.symbol} - {item.name}</td>
                    <td>{item.quantity.toFixed(4)}</td>
                    <td>${item.price.toFixed(2)}</td>
                    <td>${item.current_value.toFixed(2)}</td>
                    <td>${(item.quantity * item.bought_at).toFixed(2)}</td>
                    <td className={gainLoss >= 0 ? 'positive' : 'negative'}>
                      ${gainLoss.toFixed(2)} ({gainLossPercent}%)
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
