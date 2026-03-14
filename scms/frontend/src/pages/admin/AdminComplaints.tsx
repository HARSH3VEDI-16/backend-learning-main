import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../utils/api';
import StatusBadge from '../../components/StatusBadge';

interface Complaint {
  id: string;
  title: string;
  category: string;
  status: string;
  createdAt: string;
  user: { name: string; email: string; avatar: string };
}

export default function AdminComplaintsPage() {
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-complaints', status, category, page],
    queryFn: () => api.get('/complaints', { params: { status, category, page, limit: 15 } }).then((r) => r.data),
  });

  const complaints: Complaint[] = data?.complaints ?? [];
  const totalPages: number = data?.totalPages ?? 1;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">All Complaints</h1>
        <p className="text-gray-500 mt-1">Manage and resolve user complaints</p>
      </div>

      <div className="flex gap-3 mb-4 flex-wrap">
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">All Statuses</option>
          {['submitted', 'under_review', 'assigned', 'in_progress', 'resolved', 'closed'].map((s) => (
            <option key={s} value={s}>{s.replace('_', ' ').toUpperCase()}</option>
          ))}
        </select>
        <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">All Categories</option>
          {['product', 'service', 'billing', 'technical', 'other'].map((c) => (
            <option key={c} value={c}>{c.toUpperCase()}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        {isLoading ? (
          <div className="p-10 text-center text-gray-400">Loading...</div>
        ) : complaints.length === 0 ? (
          <div className="p-10 text-center text-gray-400">No complaints found.</div>
        ) : (
          <>
            <div className="divide-y">
              {complaints.map((c) => (
                <Link key={c.id} to={`/admin/complaints/${c.id}`} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    {c.user?.avatar ? (
                      <img src={c.user.avatar} alt={c.user.name} className="w-8 h-8 rounded-full" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold">{c.user?.name?.[0]}</div>
                    )}
                    <div>
                      <p className="font-medium text-gray-900">{c.title}</p>
                      <p className="text-sm text-gray-500">{c.user?.name} · {c.category} · {new Date(c.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <StatusBadge status={c.status} />
                </Link>
              ))}
            </div>
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 p-4 border-t">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                  className="px-3 py-1.5 text-sm border rounded-lg disabled:opacity-40 hover:bg-gray-50">Prev</button>
                <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                  className="px-3 py-1.5 text-sm border rounded-lg disabled:opacity-40 hover:bg-gray-50">Next</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
