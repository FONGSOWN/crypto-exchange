import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Activity, Wallet, ArrowUpRight, ArrowDownRight, RefreshCw } from 'lucide-react';

const TradingPlatform = () => {
  const [balance, setBalance] = useState(10000);
  const [crypto, setCrypto] = useState(0);
  const [selectedCoin, setSelectedCoin] = useState('BTC');
  const [amount, setAmount] = useState('');
  const [orderType, setOrderType] = useState('buy');
  const [orders, setOrders] = useState([]);
  const [priceHistory, setPriceHistory] = useState([]);

  const [coins, setCoins] = useState({
    BTC: { name: 'Bitcoin', price: 45230.50, change: 2.5 },
    ETH: { name: 'Ethereum', price: 2890.30, change: -1.2 },
    BNB: { name: 'Binance Coin', price: 385.20, change: 3.8 },
    SOL: { name: 'Solana', price: 98.50, change: 5.2 },
    ADA: { name: 'Cardano', price: 0.52, change: -0.8 }
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setCoins(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(key => {
          const changePercent = (Math.random() - 0.5) * 2;
          updated[key].price = updated[key].price * (1 + changePercent / 100);
          updated[key].change = changePercent;
        });
        return updated;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setPriceHistory(prev => {
      const newHistory = [...prev, coins[selectedCoin].price];
      return newHistory.slice(-20);
    });
  }, [coins, selectedCoin]);

  const handleTrade = () => {
    const tradeAmount = parseFloat(amount);
    if (!tradeAmount || tradeAmount <= 0) return;

    const currentPrice = coins[selectedCoin].price;
    const totalCost = tradeAmount * currentPrice;

    if (orderType === 'buy') {
      if (balance >= totalCost) {
        setBalance(prev => prev - totalCost);
        setCrypto(prev => prev + tradeAmount);
        addOrder('Mua', tradeAmount, currentPrice);
        setAmount('');
      } else {
        alert('Số dư không đủ!');
      }
    } else {
      if (crypto >= tradeAmount) {
        setBalance(prev => prev + totalCost);
        setCrypto(prev => prev - tradeAmount);
        addOrder('Bán', tradeAmount, currentPrice);
        setAmount('');
      } else {
        alert('Số lượng coin không đủ!');
      }
    }
  };

  const addOrder = (type, amount, price) => {
    const newOrder = {
      id: Date.now(),
      type,
      coin: selectedCoin,
      amount,
      price,
      total: amount * price,
      time: new Date().toLocaleTimeString('vi-VN')
    };
    setOrders(prev => [newOrder, ...prev].slice(0, 10));
  };

  const currentCoin = coins[selectedCoin];
  const maxHeight = Math.max(...priceHistory);
  const minHeight = Math.min(...priceHistory);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Activity className="w-8 h-8 text-blue-400" />
            <h1 className="text-3xl font-bold">CryptoEx</h1>
          </div>
          <div className="flex items-center gap-4 bg-slate-800/50 px-6 py-3 rounded-lg backdrop-blur">
            <Wallet className="w-5 h-5 text-green-400" />
            <div>
              <p className="text-sm text-gray-400">Số dư khả dụng</p>
              <p className="text-xl font-bold">${balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Market Overview */}
          <div className="lg:col-span-2 space-y-6">
            {/* Coin List */}
            <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Thị trường
              </h2>
              <div className="space-y-3">
                {Object.entries(coins).map(([symbol, coin]) => (
                  <div
                    key={symbol}
                    onClick={() => setSelectedCoin(symbol)}
                    className={`flex items-center justify-between p-4 rounded-lg cursor-pointer transition-all ${
                      selectedCoin === symbol
                        ? 'bg-blue-600/30 border-2 border-blue-500'
                        : 'bg-slate-700/30 hover:bg-slate-700/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold">
                        {symbol[0]}
                      </div>
                      <div>
                        <p className="font-bold">{symbol}</p>
                        <p className="text-sm text-gray-400">{coin.name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">${coin.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                      <p className={`text-sm flex items-center gap-1 ${coin.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {coin.change >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                        {Math.abs(coin.change).toFixed(2)}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Price Chart */}
            <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Biểu đồ giá {selectedCoin}</h2>
                <RefreshCw className="w-5 h-5 text-gray-400 animate-spin" style={{ animationDuration: '3s' }} />
              </div>
              <div className="h-48 flex items-end gap-1">
                {priceHistory.map((price, i) => {
                  const height = ((price - minHeight) / (maxHeight - minHeight)) * 100;
                  return (
                    <div
                      key={i}
                      className="flex-1 bg-gradient-to-t from-blue-600 to-purple-500 rounded-t transition-all duration-300"
                      style={{ height: `${height}%`, minHeight: '10%' }}
                    />
                  );
                })}
              </div>
              <p className="text-center text-gray-400 mt-4">Cập nhật mỗi 3 giây</p>
            </div>
          </div>

          {/* Trading Panel */}
          <div className="space-y-6">
            {/* Order Form */}
            <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6">
              <h2 className="text-xl font-bold mb-4">Giao dịch {selectedCoin}</h2>
              
              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setOrderType('buy')}
                  className={`flex-1 py-3 rounded-lg font-bold transition-all ${
                    orderType === 'buy'
                      ? 'bg-green-600 hover:bg-green-700'
                      : 'bg-slate-700 hover:bg-slate-600'
                  }`}
                >
                  Mua
                </button>
                <button
                  onClick={() => setOrderType('sell')}
                  className={`flex-1 py-3 rounded-lg font-bold transition-all ${
                    orderType === 'sell'
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-slate-700 hover:bg-slate-600'
                  }`}
                >
                  Bán
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Giá hiện tại</label>
                  <div className="bg-slate-700/50 p-3 rounded-lg">
                    <p className="text-xl font-bold">${currentCoin.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Số lượng {selectedCoin}</label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-slate-700/50 border border-slate-600 rounded-lg p-3 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="bg-slate-700/30 p-3 rounded-lg">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Tổng tiền:</span>
                    <span className="font-bold">${(parseFloat(amount || 0) * currentCoin.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Sở hữu {selectedCoin}:</span>
                    <span className="font-bold">{crypto.toFixed(4)}</span>
                  </div>
                </div>

                <button
                  onClick={handleTrade}
                  className={`w-full py-4 rounded-lg font-bold text-lg transition-all ${
                    orderType === 'buy'
                      ? 'bg-green-600 hover:bg-green-700'
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {orderType === 'buy' ? 'Mua' : 'Bán'} {selectedCoin}
                </button>
              </div>
            </div>

            {/* Order History */}
            <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6">
              <h2 className="text-xl font-bold mb-4">Lịch sử giao dịch</h2>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {orders.length === 0 ? (
                  <p className="text-center text-gray-400 py-8">Chưa có giao dịch nào</p>
                ) : (
                  orders.map(order => (
                    <div key={order.id} className="bg-slate-700/30 p-3 rounded-lg">
                      <div className="flex justify-between items-center mb-1">
                        <span className={`font-bold ${order.type === 'Mua' ? 'text-green-400' : 'text-red-400'}`}>
                          {order.type} {order.coin}
                        </span>
                        <span className="text-sm text-gray-400">{order.time}</span>
                      </div>
                      <div className="text-sm text-gray-400">
                        {order.amount.toFixed(4)} × ${order.price.toFixed(2)} = ${order.total.toFixed(2)}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TradingPlatform;