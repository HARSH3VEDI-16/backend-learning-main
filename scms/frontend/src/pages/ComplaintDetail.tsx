import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../utils/api';
import StatusBadge from '../components/StatusBadge';

const STATUSES = ['submitted', 'under_review', 'assigned', 'in_progress', 'resolved', 'closed'];

export default function ComplaintDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data, isLoading } = useQuery({
    queryKey: ['complaint', id],
    queryFn: () => api.get(`/complaints/${id}`).then((r) => r.data),
  });

  if (isLoading) return <div className="p-10 text-center text-gray-400">Loading...</div>;
  if (!data) return <div className="p-10 text-center text-gray-400">Complaint not found</div>;

  const { complaint } = data;
  const currentStep = STATUSES.indexOf(complaint.status);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-4">
        <Link to="/complaints" className="text-sm text-blue-600 hover:underline">← Back to complaints</Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{complaint.title}</h1>
            <p className="text-sm text-gray-500 mt-1 capitalize">{complaint.category} · {new Date(complaint.createdAt).toLocaleDateString()}</p>
          </div>
          <StatusBadge status={complaint.status} />
        </div>
        <p className="text-gray-700 text-sm leading-relaxed">{complaint.description}</p>

        {complaint.attachments?.length > 0 && (
          <div className="mt-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Attachments</p>
            <div className="flex flex-wrap gap-2">
              {complaint.attachments.map((a: { id: string; originalName: string; filename: string }) => (
                <a key={a.id} href={`/uploads/${a.filename}`} target="_blank" rel="noreferrer"
                  className="text-xs bg-gray-100 text-blue-600 px-3 py-1.5 rounded-lg hover:bg-gray-200">
                  📎 {a.originalName}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Status timeline */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
        <h2 className="font-semibold text-gray-800 mb-4">Status Timeline</h2>
        <div className="flex items-center gap-0">
          {STATUSES.map((s, i) => (
            <div key={s} className="flex items-center flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${i <= currentStep ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-400'}`}>
                {i < currentStep ? '✓' : i + 1}
              </div>
              <div className="text-center flex-1 -mt-6 hidden sm:block">
                <p className={`text-xs mt-8 ${i <= currentStep ? 'text-blue-600 font-medium' : 'text-gray-400'}`}>
                  {s.replace('_', ' ')}
                </p>
              </div>
              {i < STATUSES.length - 1 && (
                <div className={`h-0.5 flex-1 ${i < currentStep ? 'bg-blue-600' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Updates */}
      {complaint.updates?.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Activity</h2>
          <div className="space-y-4">
            {complaint.updates.map((u: { id: string; message: string; createdAt: string; updater: { name: string; avatar: string } }) => (
              <div key={u.id} className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold flex-shrink-0">
                  {u.updater?.name?.[0] ?? 'A'}
                </div>
                <div>
                  <p className="text-sm text-gray-900">{u.message}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{u.updater?.name} · {new Date(u.createdAt).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
