"use client";
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { PlusCircle, TrendingUp, DollarSign } from 'lucide-react';

export default function Dashboard() {
  const [formData, setFormData] = useState({ ticker: '', shares: '', price: '', type: 'BUY' });
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  // 1. Fetch History on Load (We will build this endpoint next)
  useEffect(() => {
    // Placeholder for when we connect the chart to real data
    // fetchHistory(); 
  }, []);

  // 2. Handle Form Submit
  const handleTrade = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Connects to your Backend API
      await axios.post('https://portfolio-tracker-ox44.onrender.com', {
        userId: 1, // Hardcoded for MVP
        ticker: formData.ticker.toUpperCase(),
        shares: parseFloat(formData.shares),
        price: parseFloat(formData.price),
        type: formData.type
      });
      alert('Trade Executed Successfully!');
      setFormData({ ticker: '', shares: '', price: '', type: 'BUY' }); // Reset form
    } catch (err) {
      alert('Trade Failed. Is the backend server running?');
      console.error(err);
    }
    setLoading(false);
  };

  // Dummy data so you can see the chart immediately
  const dummyData = [
    { date: 'Jan 1', portfolio: 10000, benchmark: 10000 },
    { date: 'Jan 2', portfolio: 10500, benchmark: 10100 },
    { date: 'Jan 3', portfolio: 10300, benchmark: 10200 },
    { date: 'Jan 4', portfolio: 11000, benchmark: 10300 },
  ];

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      {/* HEADER */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-green-400">AlphaTracker</h1>
          <p className="text-gray-400">Am I beating the market?</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-400">Net Worth</p>
          <p className="text-2xl font-bold">$11,000.00</p>
        </div>
      </div>

      {/* ZONE B: THE ALPHA CHART */}
      <div className="bg-gray-800 p-6 rounded-lg shadow-lg mb-8 border border-gray-700">
        <h2 className="text-xl font-semibold mb-4 flex items-center">
          <TrendingUp className="mr-2 text-blue-400" /> Performance vs S&P 500
        </h2>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={dummyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="date" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none' }} />
              <Legend />
              <Line type="monotone" dataKey="portfolio" stroke="#34D399" strokeWidth={2} name="My Portfolio" />
              <Line type="monotone" dataKey="benchmark" stroke="#60A5FA" strokeWidth={2} name="S&P 500 (Hypothetical)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ZONE C: TRANSACTION FORM */}
      <div className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-lg border border-gray-700">
        <h2 className="text-xl font-semibold mb-4 flex items-center">
          <PlusCircle className="mr-2 text-green-400" /> Add Transaction
        </h2>
        <form onSubmit={handleTrade} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Ticker</label>
              <input
                type="text"
                placeholder="e.g. NVDA"
                className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600 focus:border-green-400 outline-none"
                value={formData.ticker}
                onChange={(e) => setFormData({ ...formData, ticker: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Type</label>
              <select
                className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              >
                <option value="BUY">Buy</option>
                <option value="SELL">Sell</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Shares</label>
              <input
                type="number"
                placeholder="0"
                className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600 outline-none"
                value={formData.shares}
                onChange={(e) => setFormData({ ...formData, shares: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Price ($)</label>
              <input
                type="number"
                placeholder="0.00"
                className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600 outline-none"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded transition duration-200 flex justify-center items-center"
          >
            {loading ? 'Processing...' : 'Execute Trade'}
          </button>
        </form>
      </div>
    </div>
  );
}