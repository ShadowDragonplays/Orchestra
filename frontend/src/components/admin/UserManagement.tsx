import React, { useEffect, useState } from 'react';
import { Users, CheckCircle2, XCircle, Search } from 'lucide-react';
import { authService } from '../../services/authService';
import type { User, UserRole } from '../../types';
import { toast } from 'sonner';

export const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const data = await authService.listUsers();
      setUsers(data);
    } catch {
      toast.error('Failed to load user accounts');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    try {
      await authService.updateUserRole(userId, newRole);
      toast.success('Updated user role successfully');
      fetchUsers();
    } catch {
      toast.error('Failed to update user role');
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.full_name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 light:text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="h-6 w-6 text-brand-500" /> User Role & Access Management
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Assign platform roles (Admin, Support, Customer) and manage user account privileges.
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by name or email..."
            className="w-full sm:w-64 rounded-xl bg-slate-900 light:bg-white border border-slate-800 light:border-slate-300 pl-9 pr-3 py-2 text-xs text-slate-200 light:text-slate-900 placeholder:text-slate-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="rounded-2xl bg-slate-900/80 light:bg-white border border-slate-800 light:border-slate-300 overflow-hidden shadow-xl">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-slate-500">Loading user accounts...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 light:bg-slate-100 text-slate-400 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3 font-semibold">User</th>
                  <th className="px-6 py-3 font-semibold">Email</th>
                  <th className="px-6 py-3 font-semibold">Role (RBAC)</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold">Joined Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 light:divide-slate-200">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-800/30 light:hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-200 light:text-slate-900 flex items-center gap-3">
                      <div className="h-7 w-7 rounded-full bg-brand-600 flex items-center justify-center text-white font-bold text-xs">
                        {u.full_name.charAt(0).toUpperCase()}
                      </div>
                      {u.full_name}
                    </td>
                    <td className="px-6 py-4 text-slate-400">{u.email}</td>
                    <td className="px-6 py-4">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                        className="rounded-lg bg-slate-950 light:bg-slate-100 border border-slate-800 light:border-slate-300 px-2.5 py-1 text-xs font-semibold text-brand-300 light:text-brand-800 focus:outline-none cursor-pointer"
                      >
                        <option value="admin">ADMIN</option>
                        <option value="support">SUPPORT</option>
                        <option value="customer">CUSTOMER</option>
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      {u.is_active ? (
                        <span className="inline-flex items-center gap-1 rounded bg-green-500/10 text-green-400 px-2 py-0.5 text-[11px] font-medium border border-green-500/20">
                          <CheckCircle2 className="h-3 w-3" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded bg-red-500/10 text-red-400 px-2 py-0.5 text-[11px] font-medium border border-red-500/20">
                          <XCircle className="h-3 w-3" /> Disabled
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-400">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
