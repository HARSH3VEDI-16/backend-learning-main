import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../utils/api';
import { getSocket } from '../utils/socket';
import toast from 'react-hot-toast';

interface Notification {
  id: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export default function Topbar() {
  const { user, logout } = useAuth();
  const [showNotifs, setShowNotifs] = useState(false);
  const [showUser, setShowUser] = useState(false);
  const queryClient = useQueryClient();
  const notifRef = useRef<HTMLDivElement>(null);

  const { data } = useQuery<{ notifications: Notification[] }>({
    queryKey: ['notifications'],
    queryFn: () => api.get('/notifications').then((r) => r.data),
  });

  const notifications = data?.notifications ?? [];
  const unread = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    socket.on('notification', (data: { message: string }) => {
      toast(data.message, { icon: '🔔' });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    });
    return () => { socket.off('notification'); };
  }, [queryClient]);

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    queryClient.invalidateQueries({ queryKey: ['notifications'] });
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-end px-6 gap-4">
      {/* Notifications */}
      <div className="relative" ref={notifRef}>
        <button onClick={() => setShowNotifs(!showNotifs)} className="relative p-2 rounded-full hover:bg-gray-100">
          <span className="text-xl">🔔</span>
          {unread > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
              {unread}
            </span>
          )}
        </button>
        {showNotifs && (
          <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-lg border border-gray-200 z-50">
            <div className="flex items-center justify-between p-4 border-b">
              <span className="font-semibold">Notifications</span>
              {unread > 0 && (
                <button onClick={markAllRead} className="text-xs text-blue-600 hover:underline">Mark all read</button>
              )}
            </div>
            <div className="max-h-72 overflow-y-auto">
              {notifications.length === 0 ? (
                <p className="p-4 text-sm text-gray-500 text-center">No notifications</p>
              ) : (
                notifications.slice(0, 10).map((n) => (
                  <div key={n.id} className={`p-3 border-b text-sm ${n.read ? 'text-gray-500' : 'text-gray-900 bg-blue-50'}`}>
                    {n.message}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* User menu */}
      <div className="relative">
        <button onClick={() => setShowUser(!showUser)} className="flex items-center gap-2 hover:bg-gray-100 rounded-full p-1 pr-3">
          {user?.avatar ? (
            <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold">
              {user?.name[0]}
            </div>
          )}
          <span className="text-sm font-medium">{user?.name}</span>
        </button>
        {showUser && (
          <div className="absolute right-0 top-12 w-48 bg-white rounded-xl shadow-lg border border-gray-200 z-50 p-2">
            <div className="px-3 py-2 text-xs text-gray-500">{user?.email}</div>
            <div className="px-3 py-1 text-xs font-semibold text-blue-600 uppercase">{user?.role}</div>
            <hr className="my-1" />
            <button onClick={logout} className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg">
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
