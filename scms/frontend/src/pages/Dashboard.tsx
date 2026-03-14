import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

interface Complaint {
  id: string;
  title: string;
  category: string;
  status: string;
  createdAt: string;
}

export default function DashboardPage() {
  const { user } = useAuth();

  const { data } = useQuery<{ complaints: Complaint[] }>({
    queryKey: ['my-complaints'],
    queryFn: () => api.get('/complaints/my').then((r) => r.data),
  });

  const complaints = data?.complaints ?? [];
  const stats = {
    total: complaints.length,
    open: complaints.filter((c) => !['resolved', 'closed'].includes(c.status)).length,
    resolved: complaints.filter((c) => c.status === 'resolved').length,
    closed: complaints.filter((c) => c.status === 'closed').length,
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Welcome, {user?.name} 👋</h1>
        <p className="text-gray-500 mt-1">Here's an overview of your complaints</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total', value: stats.total, color: 'bg-blue-50 text-blue-700' },
          { label: 'Open', value: stats.open, color: 'bg-yellow-50 text-yellow-700' },
          { label: 'Resolved', value: stats.resolved, color: 'bg-green-50 text-green-700' },
          { label: 'Closed', value: stats.closed, color: 'bg-gray-100 text-gray-600' },
        ].map((s) => (
          <div key={s.label} className={`rounded-xl p-5 ${s.color}`}>
            <p className="text-3xl font-bold">{s.value}</p>
            <p className="text-sm font-medium mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="font-semibold text-gray-800">Recent Complaints</h2>
          <Link to="/complaints/new" className="bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
            + New Complaint
          </Link>
        </div>
        {complaints.length === 0 ? (
          <div className="p-10 text-center text-gray-400">
            <p className="text-4xl mb-3">📭</p>
            <p>No complaints yet. <Link to="/complaints/new" className="text-blue-600 hover:underline">Submit one</Link></p>
          </div>
        ) : (
          <div className="divide-y">
            {complaints.slice(0, 5).map((c) => (
              <Link key={c.id} to={`/complaints/${c.id}`} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                <div>
                  <p className="font-medium text-gray-900">{c.title}</p>
                  <p className="text-sm text-gray-500 capitalize">{c.category} · {new Date(c.createdAt).toLocaleDateString()}</p>
                </div>
                <StatusBadge status={c.status} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
