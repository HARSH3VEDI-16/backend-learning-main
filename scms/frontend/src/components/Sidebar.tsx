import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItem = 'flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors';
const active = 'bg-blue-600 text-white';
const inactive = 'text-gray-600 hover:bg-gray-100';

export default function Sidebar() {
  const { user } = useAuth();

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-xl font-bold text-blue-600">SCMS</h1>
        <p className="text-xs text-gray-500 mt-1">Smart Complaint Management</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        <NavLink to="/dashboard" className={({ isActive }) => `${navItem} ${isActive ? active : inactive}`}>
          <span>🏠</span> Dashboard
        </NavLink>
        <NavLink to="/complaints" className={({ isActive }) => `${navItem} ${isActive ? active : inactive}`}>
          <span>📋</span> My Complaints
        </NavLink>
        <NavLink to="/complaints/new" className={({ isActive }) => `${navItem} ${isActive ? active : inactive}`}>
          <span>➕</span> Submit Complaint
        </NavLink>
        {user?.role === 'admin' && (
          <>
            <div className="pt-4 pb-1 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Admin</div>
            <NavLink to="/admin/complaints" className={({ isActive }) => `${navItem} ${isActive ? active : inactive}`}>
              <span>🗂️</span> All Complaints
            </NavLink>
            <NavLink to="/admin/analytics" className={({ isActive }) => `${navItem} ${isActive ? active : inactive}`}>
              <span>📊</span> Analytics
            </NavLink>
          </>
        )}
      </nav>
    </aside>
  );
}
