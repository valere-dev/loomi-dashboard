import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { RefreshCw, TrendingUp, Users, DollarSign, Target, Zap, Calendar, ChevronDown, ChevronUp } from 'lucide-react';

const API_BASE = 'https://loomi-api-tszs.vercel.app/api';

export default function App() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showConfig, setShowConfig] = useState(false);
  const [config, setConfig] = useState({
    ltv: 160.55,
    avgPrice: 40.24,
    retention: 78,
    cogs: 12
  });

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/metrics`);
      if (!response.ok) throw new Error('Failed to fetch metrics');
      const data = await response.json();
      setMetrics(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formatCurrency = (value) => {
    if (value === null || value === undefined) return '-';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  };

  const formatPercent = (value) => {
    if (value === null || value === undefined) return '-';
    return `${value.toFixed(1)}%`;
  };

  const getChartData = () => {
    if (!metrics?.daily) return [];
    return metrics.daily
      .filter(d => d.orders > 0)
      .slice(0, 14)
      .reverse()
      .map(d => ({
        date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        revenue: d.revenue,
        adSpend: d.adSpend || 0,
        newSubs: d.newSubs,
        m0: d.m0 || 0,
        m1: d.m1 || 0,
        m2: d.m2 || 0,
        m3: d.m3 || 0,
        m4: d.m4 || 0,
        m5: d.m5 || 0,
        ltvRevenue: d.ltvRevenue || 0
      }));
  };

  const KPICard = ({ title, value, subtitle, icon: Icon, color = 'blue' }) => {
    const colorClasses = {
      blue: 'bg-blue-50 text-blue-600 border-blue-200',
      green: 'bg-green-50 text-green-600 border-green-200',
      purple: 'bg-purple-50 text-purple-600 border-purple-200',
      orange: 'bg-orange-50 text-orange-600 border-orange-200',
      pink: 'bg-pink-50 text-pink-600 border-pink-200',
      indigo: 'bg-indigo-50 text-indigo-600 border-indigo-200'
    };
    
    return (
      <div className={`rounded-xl p-4 border ${colorClasses[color]}`}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium opacity-80">{title}</span>
          <Icon className="w-5 h-5 opacity-60" />
        </div>
        <div className="text-2xl font-bold">{value}</div>
        {subtitle && <div className="text-xs mt-1 opacity-70">{subtitle}</div>}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading Loomi metrics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-xl shadow-lg">
          <div className="text-red-500 text-xl mb-4">⚠️ Error</div>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={fetchData}
            className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const kpis = metrics?.kpis || {};
  const chartData = getChartData();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Loomi™ Dashboard</h1>
            <p className="text-gray-500">Real-time subscription analytics</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowConfig(!showConfig)}
              className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border hover:bg-gray-50"
            >
              {showConfig ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              Config
            </button>
            <button
              onClick={fetchData}
              className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
          </div>
        </div>

        {/* Config Panel */}
        {showConfig && (
          <div className="bg-white rounded-xl p-4 mb-6 border">
            <h3 className="font-semibold mb-3">Business Parameters</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="text-sm text-gray-600">LTV ($)</label>
                <input
                  type="number"
                  value={config.ltv}
                  onChange={(e) => setConfig({...config, ltv: parseFloat(e.target.value)})}
                  className="w-full mt-1 px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600">Avg Price ($)</label>
                <input
                  type="number"
                  value={config.avgPrice}
                  onChange={(e) => setConfig({...config, avgPrice: parseFloat(e.target.value)})}
                  className="w-full mt-1 px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600">Retention (%)</label>
                <input
                  type="number"
                  value={config.retention}
                  onChange={(e) => setConfig({...config, retention: parseFloat(e.target.value)})}
                  className="w-full mt-1 px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600">COGS ($)</label>
                <input
                  type="number"
                  value={config.cogs}
                  onChange={(e) => setConfig({...config, cogs: parseFloat(e.target.value)})}
                  className="w-full mt-1 px-3 py-2 border rounded-lg"
                />
              </div>
            </div>
          </div>
        )}

        {/* Connection Status */}
        <div className="flex gap-4 mb-6 flex-wrap">
          <div className="flex items-center gap-2 bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            Shopify Connected
          </div>
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
            kpis.totalAdSpend > 0 
              ? 'bg-green-100 text-green-700' 
              : 'bg-yellow-100 text-yellow-700'
          }`}>
            <div className={`w-2 h-2 rounded-full ${
              kpis.totalAdSpend > 0 ? 'bg-green-500' : 'bg-yellow-500'
            }`}></div>
            {kpis.totalAdSpend > 0 ? 'Google Sheets Connected' : 'Awaiting Ad Spend Data'}
          </div>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          <KPICard
            title="Total Revenue"
            value={formatCurrency(kpis.totalRevenue)}
            subtitle={`${kpis.days || 0} days`}
            icon={DollarSign}
            color="green"
          />
          <KPICard
            title="New Subscribers"
            value={kpis.totalNewSubs || 0}
            subtitle={`${kpis.totalOrders || 0} total orders`}
            icon={Users}
            color="blue"
          />
          <KPICard
            title="Ad Spend"
            value={formatCurrency(kpis.totalAdSpend || 0)}
            subtitle={kpis.totalAdSpend > 0 ? "From Google Sheets" : "Add data to Sheet"}
            icon={Target}
            color="orange"
          />
          <KPICard
            title="CAC"
            value={kpis.cac ? formatCurrency(kpis.cac) : '-'}
            subtitle={kpis.ltvCacRatio ? `LTV:CAC ${kpis.ltvCacRatio.toFixed(1)}x` : 'Need ad spend'}
            icon={TrendingUp}
            color="purple"
          />
          <KPICard
            title="LTV Revenue"
            value={formatCurrency(kpis.ltvRevenue)}
            subtitle={`LTV: ${formatCurrency(config.ltv)}`}
            icon={Zap}
            color="pink"
          />
          <KPICard
            title="Profit/Customer"
            value={kpis.profitPerCustomer ? formatCurrency(kpis.profitPerCustomer) : '-'}
            subtitle={`COGS: ${formatCurrency(config.cogs)}`}
            icon={Calendar}
            color="indigo"
          />
        </div>

        {/* ROAS Section */}
        {(kpis.roasDay1 || kpis.roasLtv) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-gradient-to-r from-orange-400 to-red-500 rounded-xl p-6 text-white">
              <div className="text-sm opacity-80 mb-1">ROAS Day 1</div>
              <div className="text-4xl font-bold">{kpis.roasDay1?.toFixed(2) || '-'}x</div>
              <div className="text-sm opacity-80 mt-2">Revenue / Ad Spend (first purchase)</div>
            </div>
            <div className="bg-gradient-to-r from-green-400 to-emerald-500 rounded-xl p-6 text-white">
              <div className="text-sm opacity-80 mb-1">ROAS LTV</div>
              <div className="text-4xl font-bold">{kpis.roasLtv?.toFixed(2) || '-'}x</div>
              <div className="text-sm opacity-80 mt-2">Projected LTV Revenue / Ad Spend</div>
            </div>
          </div>
        )}

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Revenue Chart */}
          <div className="bg-white rounded-xl p-6 border">
            <h3 className="font-semibold mb-4">Revenue & Ad Spend (14 days)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Legend />
                <Area type="monotone" dataKey="revenue" name="Revenue" fill="#10b981" stroke="#10b981" fillOpacity={0.3} />
                <Area type="monotone" dataKey="adSpend" name="Ad Spend" fill="#f97316" stroke="#f97316" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* LTV Breakdown Chart */}
          <div className="bg-white rounded-xl p-6 border">
            <h3 className="font-semibold mb-4">LTV Revenue by Month (M0-M5)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Legend />
                <Bar dataKey="m0" name="M0" stackId="a" fill="#3b82f6" />
                <Bar dataKey="m1" name="M1" stackId="a" fill="#8b5cf6" />
                <Bar dataKey="m2" name="M2" stackId="a" fill="#ec4899" />
                <Bar dataKey="m3" name="M3" stackId="a" fill="#f97316" />
                <Bar dataKey="m4" name="M4" stackId="a" fill="#eab308" />
                <Bar dataKey="m5" name="M5" stackId="a" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Daily Breakdown Table */}
        <div className="bg-white rounded-xl border overflow-hidden">
          <div className="p-4 border-b">
            <h3 className="font-semibold">Daily Breakdown</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Date</th>
                  <th className="px-4 py-3 text-right font-medium text-gray-600">Orders</th>
                  <th className="px-4 py-3 text-right font-medium text-gray-600">New Subs</th>
                  <th className="px-4 py-3 text-right font-medium text-gray-600">Revenue</th>
                  <th className="px-4 py-3 text-right font-medium text-gray-600">Ad Spend</th>
                  <th className="px-4 py-3 text-right font-medium text-gray-600">CAC</th>
                  <th className="px-4 py-3 text-right font-medium text-gray-600">M0</th>
                  <th className="px-4 py-3 text-right font-medium text-gray-600">M1</th>
                  <th className="px-4 py-3 text-right font-medium text-gray-600">M2</th>
                  <th className="px-4 py-3 text-right font-medium text-gray-600">LTV Rev</th>
                </tr>
              </thead>
              <tbody>
                {metrics?.daily?.slice(0, 14).map((day, i) => (
                  <tr key={i} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{day.date}</td>
                    <td className="px-4 py-3 text-right">{day.orders}</td>
                    <td className="px-4 py-3 text-right text-blue-600 font-medium">{day.newSubs}</td>
                    <td className="px-4 py-3 text-right text-green-600">{formatCurrency(day.revenue)}</td>
                    <td className="px-4 py-3 text-right text-orange-600">{day.adSpend ? formatCurrency(day.adSpend) : '-'}</td>
                    <td className="px-4 py-3 text-right text-purple-600">{day.cac ? formatCurrency(day.cac) : '-'}</td>
                    <td className="px-4 py-3 text-right">{formatCurrency(day.m0)}</td>
                    <td className="px-4 py-3 text-right">{formatCurrency(day.m1)}</td>
                    <td className="px-4 py-3 text-right">{formatCurrency(day.m2)}</td>
                    <td className="px-4 py-3 text-right font-medium text-pink-600">{formatCurrency(day.ltvRevenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-gray-400 text-sm mt-6">
          Loomi™ Analytics • Data refreshed {new Date().toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
}
