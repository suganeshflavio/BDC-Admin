'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { User } from '@/lib/types';
import { api, ApiError } from '@/lib/api';
import AddUserModal from './AddUserModal';
import {
  Users,
  UserPlus,
  Search,
  Mail,
  Phone,
  Calendar,
  Shield,
  ShieldCheck,
  Copy,
  Check,
  RefreshCw,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Filter,
} from 'lucide-react';
import { useToast } from '@/context/toast-context';

const USERS_PER_PAGE = 15;
const MAX_AUTO_FETCH_PAGES = 50;
const FETCH_BATCH_SIZE = 5;
const GUEST_NAME_PATTERN = /^guest(\s+user|\s*[-_#]?\s*\d+)?$/i;

function isGuestUser(user: User): boolean {
  const name = (user.name || '').trim();
  if (!name) return true;
  if (GUEST_NAME_PATTERN.test(name)) return true;
  if (name.toLowerCase() === 'anonymous') return true;
  if (user.role?.toLowerCase() === 'guest') return true;
  return false;
}

export default function UserManager() {
  const { successToast, errorToast } = useToast();

  const [users, setUsers] = useState<User[]>([]);
  const [totalServerCount, setTotalServerCount] = useState<number>(0);
  const [isTruncated, setIsTruncated] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'user'>('all');
  const [nonGuestOnly, setNonGuestOnly] = useState<boolean>(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Fetch all user pages from live API so filtering non-guest users never hides results on later pages
  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const firstRes = await api.adminUsers.list(1);
      const collected: User[] = [...(firstRes.users || [])];
      const serverTotalPages = firstRes.meta?.total_pages || 1;
      const pagesToFetch = Math.min(serverTotalPages, MAX_AUTO_FETCH_PAGES);

      setIsTruncated(serverTotalPages > MAX_AUTO_FETCH_PAGES);

      if (pagesToFetch > 1) {
        const remainingPages: number[] = [];
        for (let p = 2; p <= pagesToFetch; p++) {
          remainingPages.push(p);
        }

        for (let i = 0; i < remainingPages.length; i += FETCH_BATCH_SIZE) {
          const batch = remainingPages.slice(i, i + FETCH_BATCH_SIZE);
          const results = await Promise.all(batch.map((p) => api.adminUsers.list(p)));
          for (const res of results) {
            if (res.users?.length) {
              collected.push(...res.users);
            }
          }
        }
      }

      // Deduplicate by ID while preserving API ordering
      const seen = new Set<string | number>();
      const uniqueUsers: User[] = [];
      for (let i = 0; i < collected.length; i++) {
        const u = collected[i];
        const key = u.id ?? `${u.email}-${i}`;
        if (!seen.has(key)) {
          seen.add(key);
          uniqueUsers.push(u);
        }
      }

      setUsers(uniqueUsers);
      setTotalServerCount(firstRes.meta?.total_count || uniqueUsers.length);
    } catch (err: unknown) {
      console.error('Failed to fetch users:', err);
      let msg = 'Failed to load users from server.';
      if (err instanceof ApiError) {
        msg = err.message;
      } else if (err instanceof Error) {
        msg = err.message;
      }
      setError(msg);
      errorToast(msg);
    } finally {
      setIsLoading(false);
    }
  }, [errorToast]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleUserCreated = () => {
    // Refresh list from live API to display newly registered user
    fetchUsers();
  };

  const handleCopy = (text: string, id: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(id);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const guestCount = useMemo(() => users.filter(isGuestUser).length, [users]);
  const nonGuestCount = users.length - guestCount;

  // Filter users across all fetched pages
  const filteredUsers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return users.filter((u) => {
      if (nonGuestOnly && isGuestUser(u)) return false;
      if (roleFilter !== 'all' && u.role?.toLowerCase() !== roleFilter) return false;
      if (!q) return true;
      return (
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.phone?.toLowerCase().includes(q) ||
        String(u.id).includes(q)
      );
    });
  }, [users, nonGuestOnly, roleFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / USERS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * USERS_PER_PAGE;
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + USERS_PER_PAGE);
  const showingFrom = filteredUsers.length === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(startIndex + USERS_PER_PAGE, filteredUsers.length);

  const displayedAccountCount = nonGuestOnly ? nonGuestCount : totalServerCount || users.length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-in fade-in duration-300">
      {/* Top Header Banner in Logo Ocean/Sky Gradient with Lime Accent */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-sky-600 via-sky-700 to-blue-800 border border-sky-400/20 shadow-xl text-white relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-lime-400/15 rounded-full blur-[100px] pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center text-white shadow-lg">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  User Management
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-lime-400 text-slate-950">
                  {displayedAccountCount} {displayedAccountCount === 1 ? 'Account' : 'Accounts'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-sky-100 mt-1">
                {nonGuestOnly
                  ? `Showing non-guest accounts${guestCount > 0 ? ` (${guestCount} guest accounts filtered out)` : ''}`
                  : 'Register and manage admin and member accounts'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => fetchUsers()}
              disabled={isLoading}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors disabled:opacity-50 backdrop-blur-md"
              title="Refresh users list"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-lime-300' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-lime-400/20 active:scale-95 transition-all"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add New User</span>
            </button>
          </div>
        </div>
      </div>

      {/* Error Alert with Retry */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <span className="truncate">{error}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchUsers()}
            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-medium text-xs shrink-0 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Truncation Notice */}
      {isTruncated && !error && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2.5 shadow-sm">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            Loaded the first {MAX_AUTO_FETCH_PAGES} pages ({users.length} of {totalServerCount} total
            records).
          </span>
        </div>
      )}

      {/* Controls Bar: Search, Guest Filter & Role Filters */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by name, email, phone, or ID..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100 text-xs sm:text-sm transition-all shadow-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setNonGuestOnly((prev) => !prev);
              setCurrentPage(1);
            }}
            aria-pressed={nonGuestOnly}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all shadow-sm cursor-pointer ${
              nonGuestOnly
                ? 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>{nonGuestOnly ? 'Non-Guest Only' : 'All incl. Guests'}</span>
            {guestCount > 0 && (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                  nonGuestOnly ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {nonGuestOnly ? `${guestCount} hidden` : `${guestCount} guests`}
              </span>
            )}
          </button>

          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white border border-slate-200 shadow-sm">
            {(['all', 'admin', 'user'] as const).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => {
                  setRoleFilter(role);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                  roleFilter === role
                    ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {role === 'all' ? 'All Roles' : `${role}s`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="glass-panel rounded-2xl border border-sky-100 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-sky-100 bg-sky-50/80 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  <th className="py-3 px-4 w-20">ID</th>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4 text-right">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[1, 2, 3, 4, 5, 6].map((idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="py-3.5 px-4">
                      <div className="h-3.5 bg-slate-100 rounded w-10" />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-100 shrink-0" />
                        <div className="h-3.5 bg-slate-100 rounded w-32" />
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="h-5 bg-slate-100 rounded-md w-14" />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="h-5 bg-slate-100 rounded-md w-16" />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="h-3.5 bg-slate-100 rounded w-28" />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="h-3.5 bg-slate-100 rounded w-20 ml-auto" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-dashed border-sky-200 bg-white shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 mx-auto flex items-center justify-center mb-3">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">No Users Found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {searchQuery || roleFilter !== 'all' || (nonGuestOnly && guestCount > 0)
              ? 'No user accounts match your active filters.'
              : 'No users have been returned from the server.'}
          </p>
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white text-xs font-semibold shadow-md shadow-sky-500/20 transition-all"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add First User</span>
          </button>
        </div>
      ) : (
        <div className="glass-panel rounded-2xl border border-sky-100 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-sky-100 bg-sky-50/80 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  <th className="py-3 px-4 whitespace-nowrap w-20">ID</th>
                  <th className="py-3 px-4 whitespace-nowrap">User</th>
                  <th className="py-3 px-4 whitespace-nowrap">Role</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-4 whitespace-nowrap">Phone</th>
                  <th className="py-3 px-4 whitespace-nowrap text-right">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm bg-white/80">
                {paginatedUsers.map((user) => {
                  const initial = user.name ? user.name.charAt(0).toUpperCase() : 'U';
                  const isAdmin = user.role?.toLowerCase() === 'admin';
                  const isActive = user.active !== false;

                  return (
                    <tr
                      key={user.id || user.email}
                      className="hover:bg-sky-50/50 transition-colors group"
                    >
                      {/* ID */}
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-500 whitespace-nowrap">
                        #{user.id}
                      </td>

                      {/* User Avatar & Name */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-xs shadow-sm shrink-0 ${
                              isAdmin
                                ? 'bg-gradient-to-br from-sky-500 to-blue-600'
                                : 'bg-gradient-to-br from-lime-500 to-emerald-600'
                            }`}
                          >
                            {initial}
                          </div>
                          <span className="font-bold text-slate-900 group-hover:text-sky-600 transition-colors flex items-center gap-1.5">
                            <span>{user.name}</span>
                            {isAdmin && (
                              <ShieldCheck className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                            )}
                          </span>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`text-[10px] uppercase font-bold px-2.5 py-1 rounded-md border ${
                            isAdmin
                              ? 'bg-sky-50 text-sky-700 border-sky-200'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {user.role || 'user'}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-md border ${
                            isActive
                              ? 'bg-lime-50 text-lime-800 border-lime-200'
                              : 'bg-rose-50 text-rose-800 border-rose-200'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isActive ? 'bg-lime-500' : 'bg-rose-500'
                            }`}
                          />
                          <span>{isActive ? 'Active' : 'Inactive'}</span>
                        </span>
                      </td>

                      {/* Phone */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {user.phone ? (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/70">
                            <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                            <a
                              href={`tel:${user.phone}`}
                              className="text-slate-700 hover:text-sky-600 font-mono text-xs font-medium"
                            >
                              {user.phone}
                            </a>
                            <button
                              type="button"
                              onClick={() => handleCopy(user.phone, `phone-${user.id}`)}
                              className="p-0.5 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                              title="Copy phone"
                            >
                              {copiedField === `phone-${user.id}` ? (
                                <Check className="w-3.5 h-3.5 text-lime-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>

                      {/* Joined Date */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-right">
                        <div className="inline-flex items-center justify-end gap-1.5 text-xs text-slate-500">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>
                            {user.created_at
                              ? new Date(user.created_at).toLocaleDateString(undefined, {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                })
                              : 'Registered'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination Controls */}
      {!isLoading && filteredUsers.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-200">
          <p className="text-xs text-slate-500">
            Showing{' '}
            <span className="text-slate-900 font-semibold">
              {showingFrom}–{showingTo}
            </span>{' '}
            of <span className="text-slate-900 font-semibold">{filteredUsers.length}</span>{' '}
            {nonGuestOnly ? 'non-guest ' : ''}
            {filteredUsers.length === 1 ? 'user' : 'users'}
            {totalPages > 1 && (
              <>
                {' '}
                (Page <span className="text-slate-900 font-semibold">{safeCurrentPage}</span> of{' '}
                <span className="text-slate-900 font-semibold">{totalPages}</span>)
              </>
            )}
          </p>
          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safeCurrentPage <= 1 || isLoading}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors shadow-sm cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                disabled={safeCurrentPage >= totalPages || isLoading}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors shadow-sm cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Add User Modal */}
      <AddUserModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onUserCreated={handleUserCreated}
      />
    </div>
  );
}
