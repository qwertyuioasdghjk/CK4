# 🪙 Crypto Planet - Trading Platform

A simple full-stack web application for cryptocurrency trading with role-based access control.

## Overview

Crypto Planet is a trading platform that allows users to:
- **Traders**: Buy and sell cryptocurrencies, manage portfolio
- **Viewers**: View market data and trends (read-only access)
- **Admins**: Manage cryptocurrency prices and system

## Project Structure

```
Ck4/
├── backend/              # Node.js/Express API
│   ├── server.js        # Main server file
│   ├── db.js            # SQLite database setup
│   └── package.json
├── frontend/            # React web application
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── App.js       # Main app component
│   │   └── index.js
│   └── package.json
├── README.md
└── .gitignore
```

## Features

### Authentication
- User registration and login
- JWT-based authentication
- Role-based access control (Admin, Trader, Viewer)

### Cryptocurrency Market
- View live cryptocurrency prices
- Real-time exchange rates
- 24-hour change statistics
- Market cap information

### Trading
- Buy cryptocurrencies (Traders only)
- Sell cryptocurrencies (Traders only)
- Real-time balance updates
- Transaction history

### Portfolio Management
- View current holdings
- Track gains and losses
- Historical cost basis
- Performance metrics

### Admin Panel
- Update cryptocurrency prices
- Monitor system health
- Manage market data

## Technologies Used

### Backend
- **Node.js & Express** - Server framework
- **SQLite3** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

### Frontend
- **React 18** - UI framework
- **React Router** - Navigation
- **Axios** - HTTP client
- **CSS3** - Styling

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## Demo Accounts

You can test the application with these demo accounts:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@example.com | admin123 |
| Trader | trader@example.com | trader123 |
| Viewer | viewer@example.com | viewer123 |

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Cryptocurrencies
- `GET /api/cryptos` - Get all cryptocurrencies
- `GET /api/cryptos/:id` - Get specific cryptocurrency
- `PUT /api/cryptos/:id` - Update crypto price (Admin only)

### Transactions
- `POST /api/transactions/buy` - Buy cryptocurrency
- `POST /api/transactions/sell` - Sell cryptocurrency
- `GET /api/transactions` - Get transaction history

### Portfolio
- `GET /api/portfolio` - Get user portfolio

### Users
- `GET /api/users/:id` - Get user information

## User Roles

### Admin
- Access to admin panel
- Update cryptocurrency prices
- Full system overview
- Manage market data

### Trader
- Buy and sell cryptocurrencies
- View portfolio and holdings
- Track transaction history
- View market data

### Viewer
- View market data
- View trends and prices
- No trading capabilities
- Read-only access

## Features by Role

| Feature | Admin | Trader | Viewer |
|---------|-------|--------|--------|
| View Market | ✅ | ✅ | ✅ |
| Buy/Sell | ❌ | ✅ | ❌ |
| Portfolio | ✅ | ✅ | ❌ |
| Admin Panel | ✅ | ❌ | ❌ |
| Update Prices | ✅ | ❌ | ❌ |

## Database Schema

### Users Table
- id, username, email, password, role, balance, created_at

### Cryptocurrencies Table
- id, symbol, name, price, change_24h, market_cap, updated_at

### Transactions Table
- id, user_id, crypto_id, type, amount, price_per_unit, total_cost, created_at

### Portfolio Table
- id, user_id, crypto_id, quantity, bought_at

## Getting Started

1. **Start Backend**: Open terminal in `backend` folder and run `npm start`
2. **Start Frontend**: Open another terminal in `frontend` folder and run `npm start`
3. **Access Application**: Open http://localhost:3000 in your browser
4. **Login**: Use one of the demo accounts or register a new account

## Development Tips

- Backend runs on port 5000
- Frontend runs on port 3000
- Database file: `backend/trading.db`
- JWT token valid for 24 hours
- Initial balance for new traders: $10,000

## Future Enhancements

- Real-time cryptocurrency price updates (WebSocket)
- Advanced charting and analytics
- Multi-currency support
- User profile customization
- Email notifications
- Two-factor authentication
- Withdrawal requests
- Deposit methods
- Tax reporting
- Advanced portfolio analytics

## License

This project is open source and available for educational and commercial use.

## Support

For issues, questions, or suggestions, please open an issue in the repository.

---

**Built with ❤️ for cryptocurrency enthusiasts**
