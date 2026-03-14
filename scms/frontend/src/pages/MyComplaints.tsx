import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../utils/api';
import StatusBadge from '../components/StatusBadge';

interface Complaint {
  id: string;
  title: string;
  category: string;
  status: string;
  createdAt: string;
}

export default function MyComplaintsPage() {
  const [filter, setFilter] = useState('');

  const { data, isLoading } = useQuery<{ complaints: Complaint[] }>({
    queryKey: ['my-complaints'],
    queryFn: () => api.get('/complaints/my').then((r) => r.data),
  });

  const complaints = (data?.complaints ?? []).filter((c) =>
    filter ? c.status === filter : true
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Complaints</h1>
          <p className="text-gray-500 mt-1">Track all your submitted complaints</p>
        </div>
        <Link to="/complaints/new" className="bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
          + New Complaint
        </Link>
      </div>

      <div className="flex gap-2 mb-4 flex-wrap">
        {['', 'submitted', 'under_review', 'assigned', 'in_progress', 'resolved', 'closed'].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${filter === s ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            {s ? s.replace('_', ' ').toUpperCase() : 'All'}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        {isLoading ? (
          <div className="p-10 text-center text-gray-400">Loading...</div>
        ) : complaints.length === 0 ? (
          <div className="p-10 text-center text-gray-400">
            <p className="text-4xl mb-3">📭</p>
            <p>No complaints found.</p>
          </div>
        ) : (
          <div className="divide-y">
            {complaints.map((c) => (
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
