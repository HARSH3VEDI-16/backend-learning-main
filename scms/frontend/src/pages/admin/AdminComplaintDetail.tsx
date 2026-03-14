import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../utils/api';
import StatusBadge from '../../components/StatusBadge';
import toast from 'react-hot-toast';

const STATUSES = ['submitted', 'under_review', 'assigned', 'in_progress', 'resolved', 'closed'];

export default function AdminComplaintDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ status: '', department: '', message: '', assignedTo: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['complaint', id],
    queryFn: () => api.get(`/complaints/${id}`).then((r) => r.data),
  });

  const { data: usersData } = useQuery({
    queryKey: ['users'],
    queryFn: () => api.get('/users').then((r) => r.data),
  });

  const mutation = useMutation({
    mutationFn: (payload: object) => api.patch(`/complaints/${id}`, payload),
    onSuccess: () => {
      toast.success('Complaint updated');
      queryClient.invalidateQueries({ queryKey: ['complaint', id] });
      queryClient.invalidateQueries({ queryKey: ['admin-complaints'] });
      setForm({ status: '', department: '', message: '', assignedTo: '' });
    },
    onError: () => toast.error('Update failed'),
  });

  if (isLoading) return <div className="p-10 text-center text-gray-400">Loading...</div>;
  if (!data) return <div className="p-10 text-center text-gray-400">Not found</div>;

  const { complaint } = data;
  const users = usersData?.users ?? [];

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Record<string, string> = {};
    if (form.status) payload.status = form.status;
    if (form.department) payload.department = form.department;
    if (form.message) payload.message = form.message;
    if (form.assignedTo) payload.assignedTo = form.assignedTo;
    if (Object.keys(payload).length === 0) return toast.error('Nothing to update');
    mutation.mutate(payload);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-4">
        <Link to="/admin/complaints" className="text-sm text-blue-600 hover:underline">← Back to complaints</Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{complaint.title}</h1>
            <p className="text-sm text-gray-500 mt-1 capitalize">{complaint.category} · {new Date(complaint.createdAt).toLocaleDateString()}</p>
          </div>
          <StatusBadge status={complaint.status} />
        </div>
        <p className="text-gray-700 text-sm leading-relaxed mb-4">{complaint.description}</p>

        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
          {complaint.user?.avatar ? (
            <img src={complaint.user.avatar} alt={complaint.user.name} className="w-9 h-9 rounded-full" />
          ) : (
            <div className="w-9 h-9 rounded-full bg-gray-300 flex items-center justify-center font-bold">{complaint.user?.name?.[0]}</div>
          )}
          <div>
            <p className="text-sm font-medium">{complaint.user?.name}</p>
            <p className="text-xs text-gray-500">{complaint.user?.email}</p>
          </div>
        </div>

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

      {/* Update form */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
        <h2 className="font-semibold text-gray-800 mb-4">Update Complaint</h2>
        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Keep current</option>
                {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ').toUpperCase()}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
              <input type="text" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}
                placeholder="e.g. Technical Support"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Assign To</label>
            <select value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Select admin/agent</option>
              {users.filter((u: { role: string }) => u.role === 'admin').map((u: { id: string; name: string }) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Note / Message</label>
            <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
              rows={3} placeholder="Add a note about this update..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
          </div>
          <button type="submit" disabled={mutation.isPending}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors">
            {mutation.isPending ? 'Updating...' : 'Update Complaint'}
          </button>
        </form>
      </div>

      {/* Activity */}
      {complaint.updates?.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Activity Log</h2>
          <div className="space-y-4">
            {complaint.updates.map((u: { id: string; message: string; createdAt: string; updater: { name: string } }) => (
              <div key={u.id} className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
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
