import { useQuery } from '@tanstack/react-query';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend,
} from 'recharts';
import api from '../../utils/api';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#6b7280'];

export default function AdminAnalyticsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['analytics'],
    queryFn: () => api.get('/complaints/analytics').then((r) => r.data),
  });

  if (isLoading) return <div className="p-10 text-center text-gray-400">Loading analytics...</div>;
  if (!data) return null;

  const { total, byStatus, byCategory, dailyTrend } = data;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
        <p className="text-gray-500 mt-1">Monitor complaint trends and system performance</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-blue-50 rounded-xl p-5">
          <p className="text-3xl font-bold text-blue-700">{total}</p>
          <p className="text-sm font-medium text-blue-600 mt-1">Total Complaints</p>
        </div>
        {byStatus.slice(0, 3).map((s: { status: string; count: string }) => (
          <div key={s.status} className="bg-white rounded-xl border border-gray-200 p-5">
            <p className="text-3xl font-bold text-gray-800">{s.count}</p>
            <p className="text-sm font-medium text-gray-500 mt-1 capitalize">{s.status.replace('_', ' ')}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* By Status */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Complaints by Status</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byStatus.map((s: { status: string; count: string }) => ({ name: s.status.replace('_', ' '), count: parseInt(s.count) }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* By Category */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Complaints by Category</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={byCategory.map((c: { category: string; count: string }) => ({ name: c.category, value: parseInt(c.count) }))}
                cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {byCategory.map((_: unknown, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Daily trend */}
      {dailyTrend?.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Daily Complaint Trend (Last 7 Days)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={dailyTrend.map((d: { date: string; count: string }) => ({ date: d.date, count: parseInt(d.count) }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} name="Complaints" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
