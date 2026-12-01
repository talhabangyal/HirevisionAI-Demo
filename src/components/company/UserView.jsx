'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import UserModal from './UserModal';
import UserCsvModal from './UserCsvModal';
import DeleteConfirmModal from './DeleteConfirmModal';
import { EMPLOYEE_ROLES } from './userUtils';
import { apiFetch } from '@/components/common/apiFetch';
import { CompanyTableSkeleton } from '@/components/common/Skeletons';

export default function UserView() {
  const [employees, setEmployees] = useState([]);
  const [maxSeats, setMaxSeats] = useState(25);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [activeTab, setActiveTab] = useState('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  const [isSingleModalOpen, setIsSingleModalOpen] = useState(false);
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    setError('');
    const res = await apiFetch('/api/company/users');
    if (res.aborted) return;
    if (!res.ok) {
      setError(res.error || 'Failed to load company reviewers.');
      setEmployees([]);
    } else {
      setEmployees(res.data?.employees || []);
      if (typeof res.data?.maxSeats === 'number') setMaxSeats(res.data.maxSeats);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  const filteredEmployees = employees.filter((emp) => {
    if (activeTab === 'active' && emp.status !== 'active') return false;
    if (activeTab === 'archived' && emp.status === 'active') return false;
    if (roleFilter !== 'All' && emp.role !== roleFilter) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const fullName = `${emp.firstName} ${emp.lastName}`.toLowerCase();
      const code = (emp.employeeCode || emp.id || '').toLowerCase();
      return (
        fullName.includes(q) ||
        emp.email.toLowerCase().includes(q) ||
        code.includes(q) ||
        emp.role.toLowerCase().includes(q) ||
        (emp.department || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const activeCount = employees.filter((e) => e.status === 'active').length;
  const archivedCount = employees.filter((e) => e.status !== 'active').length;
  const totalFlagsAssisted = employees.reduce((sum, e) => sum + (e.flagsAssisted || 0), 0);
  const totalVerifiedInterviews = employees.reduce((sum, e) => sum + (e.verifiedInterviews || 0), 0);
  const seatsPercentage = maxSeats > 0 ? Math.round((activeCount / maxSeats) * 100) : 0;

  const handleSelectAll = (e) => {
    setSelectedIds(e.target.checked ? filteredEmployees.map((e) => e.id) : []);
  };

  const handleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteEmployee = (id) => {
    const emp = employees.find((e) => e.id === id);
    const label = emp ? `${emp.firstName} ${emp.lastName}`.trim() : 'this reviewer';
    setDeleteTarget({ type: 'single', id, label });
  };

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;
    setDeleteTarget({ type: 'bulk', count: selectedIds.length });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      if (deleteTarget.type === 'single') {
        const res = await apiFetch(`/api/company/users/${deleteTarget.id}`, { method: 'DELETE' });
        if (res.ok) {
          setEmployees((prev) => prev.filter((e) => e.id !== deleteTarget.id));
          setSelectedIds((prev) => prev.filter((item) => item !== deleteTarget.id));
        } else {
          setError(res.error || 'Failed to delete reviewer.');
        }
      } else {
        const res = await apiFetch('/api/company/users', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids: selectedIds }),
        });
        if (res.ok) {
          setEmployees((prev) => prev.filter((e) => !selectedIds.includes(e.id)));
          setSelectedIds([]);
        } else {
          setError(res.error || 'Failed to delete selected reviewers.');
        }
      }
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleArchive = async (emp) => {
    const nextStatus = emp.status === 'active' ? 'ARCHIVED' : 'ACTIVE';
    const res = await apiFetch(`/api/company/users/${emp.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok && res.data?.employee) {
      setEmployees((prev) => prev.map((e) => (e.id === emp.id ? res.data.employee : e)));
    } else {
      setError(res.error || 'Failed to update reviewer status.');
    }
  };

  const handleSaveEmployee = async (empData) => {
    setError('');
    if (editingEmployee) {
      const res = await apiFetch(`/api/company/users/${editingEmployee.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(empData),
      });
      if (!res.ok) {
        setError(res.error || 'Failed to update reviewer.');
        return;
      }
      setEmployees((prev) =>
        prev.map((e) => (e.id === editingEmployee.id ? res.data.employee : e))
      );
    } else {
      const res = await apiFetch('/api/company/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...empData, employeeCode: empData.id }),
      });
      if (!res.ok) {
        setError(res.error || 'Failed to add reviewer.');
        return;
      }
      if (res.data?.employee) {
        setEmployees((prev) => [res.data.employee, ...prev]);
      }
    }
    setIsSingleModalOpen(false);
    setEditingEmployee(null);
  };

  const handleBatchImport = async (importedList) => {
    setError('');
    const res = await apiFetch('/api/company/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        employees: importedList.map((e) => ({ ...e, employeeCode: e.id })),
      }),
    });
    if (!res.ok) {
      setError(res.error || 'Batch import failed.');
      return;
    }
    if (Array.isArray(res.data?.employees)) {
      setEmployees((prev) => [...res.data.employees, ...prev]);
    }
  };

  return (
    <div className="w-full mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1646E5] text-[11px] font-bold uppercase tracking-wider">
              <span>Company-Linked Reviewers & AI Verifiers</span>
            </span>
            <Link
              href="/company/subscription"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-[11px] font-bold transition-colors border border-slate-200/80"
            >
              <Icon icon="solar:card-recive-bold" className="w-3.5 h-3.5 text-[#1646E5]" />
              <span>
                Subscription Seats: {activeCount} / {maxSeats} Allocated
              </span>
            </Link>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Company Reviewers & AI Verifiers
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
            Authorized company employees who verify candidate interviews and resolve AI proctoring flags. Active seats sync live with your Subscription page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setIsCsvModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <Icon icon="solar:file-text-bold" className="w-4 h-4 text-slate-500" />
            <span>Batch Invite (CSV)</span>
          </button>

          <button
            onClick={() => {
              setEditingEmployee(null);
              setIsSingleModalOpen(true);
            }}
            className="px-5 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs font-bold flex items-center gap-2 shadow-md cursor-pointer"
          >
            <Icon icon="solar:user-plus-bold" className="w-4 h-4 text-[#FF5412]" />
            <span>Add Reviewer Employee</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Icon icon="solar:danger-circle-bold" className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={loadEmployees}
            className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <CompanyTableSkeleton rows={5} kpiCards={3} />
      ) : (
        <>
      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Talent Team Admin Seats</span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700">
              {Math.max(0, maxSeats - activeCount)} seats left
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-[#1646E5]">{activeCount}</span>
            <span className="text-xs text-slate-400 font-bold">/ {maxSeats} Subscribed</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-[#1646E5] h-2 rounded-full transition-all"
              style={{ width: `${Math.min(seatsPercentage, 100)}%` }}
            />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-2">
          <span className="text-xs font-bold text-slate-500">AI Model Flags Assisted</span>
          <p className="text-3xl font-black text-slate-900">{totalFlagsAssisted}</p>
          <p className="text-[11px] text-slate-400">Proctoring anomalies reviewed by team</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-2">
          <span className="text-xs font-bold text-slate-500">Interviews Certified</span>
          <p className="text-3xl font-black text-slate-900">{totalVerifiedInterviews}</p>
          <p className="text-[11px] text-slate-400">Scorecards approved & synchronized</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab('active')}
            className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer flex items-center gap-2 ${
              activeTab === 'active' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
            }`}
          >
            <span>Active Reviewers</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-blue-50 text-[#1646E5]">
              {activeCount}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('archived')}
            className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer flex items-center gap-2 ${
              activeTab === 'archived' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
            }`}
          >
            <span>Archived</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-200 text-slate-600">
              {archivedCount}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search reviewer name, ID, email..."
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1646E5]"
          />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 bg-white cursor-pointer"
          >
            <option value="All">All Roles</option>
            {EMPLOYEE_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          {selectedIds.length > 0 && (
            <button
              onClick={handleDeleteSelected}
              className="px-3.5 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-bold border border-red-200 cursor-pointer"
            >
              Delete Selected ({selectedIds.length})
            </button>
          )}
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5 w-10">
                  <input
                    type="checkbox"
                    checked={
                      filteredEmployees.length > 0 &&
                      selectedIds.length === filteredEmployees.length
                    }
                    onChange={handleSelectAll}
                    className="rounded text-[#1646E5]"
                  />
                </th>
                <th className="px-5 py-3.5">Reviewer Employee</th>
                <th className="px-5 py-3.5">Employee ID</th>
                <th className="px-5 py-3.5">Role & Dept</th>
                <th className="px-5 py-3.5">Permissions</th>
                <th className="px-5 py-3.5 text-center">Flags Assisted</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                    Loading company reviewers from PostgreSQL...
                  </td>
                </tr>
              ) : filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                    <p className="font-bold text-slate-600 text-sm">No reviewers assigned yet</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Click &quot;Add Reviewer Employee&quot; to allocate a Talent Team Admin Seat.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(emp.id)}
                        onChange={() => handleSelectRow(emp.id)}
                        className="rounded text-[#1646E5]"
                      />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Image
                          src={emp.profileImage || '/company-profile/company-avatar-1.svg'}
                          alt={`${emp.firstName} ${emp.lastName}`}
                          width={36}
                          height={36}
                          className="w-9 h-9 rounded-full object-cover border border-slate-200"
                        />
                        <div>
                          <p className="font-bold text-slate-900">
                            {emp.firstName} {emp.lastName}
                          </p>
                          <p className="text-[11px] text-slate-400">{emp.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono font-bold text-[#1646E5]">
                      {emp.employeeCode || emp.id}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">{emp.role}</p>
                      <p className="text-[11px] text-slate-400">{emp.department}</p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {emp.canResolveFlags && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            Flag Resolver
                          </span>
                        )}
                        {emp.canCertifyScorecards && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-[#1646E5] border border-blue-200">
                            Certifier
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-center font-bold text-slate-900">
                      {emp.flagsAssisted || 0}
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => handleToggleArchive(emp)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer ${
                          emp.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {emp.status === 'active' ? 'Active Seat' : 'Archived'}
                      </button>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setEditingEmployee(emp);
                            setIsSingleModalOpen(true);
                          }}
                          className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-[#1646E5] flex items-center justify-center cursor-pointer"
                        >
                          <Icon icon="solar:pen-new-square-linear" className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteEmployee(emp.id)}
                          className="w-8 h-8 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 flex items-center justify-center cursor-pointer"
                        >
                          <Icon icon="solar:trash-bin-trash-linear" className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="block md:hidden space-y-3">
        {filteredEmployees.map((emp) => (
          <div
            key={emp.id}
            className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-between gap-3"
          >
            <div>
              <p className="font-mono text-[11px] font-bold text-[#1646E5]">
                {emp.employeeCode || emp.id}
              </p>
              <p className="text-sm font-bold text-slate-900">
                {emp.firstName} {emp.lastName}
              </p>
              <p className="text-xs text-slate-500">{emp.role}</p>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  setEditingEmployee(emp);
                  setIsSingleModalOpen(true);
                }}
                className="w-8 h-8 rounded-lg bg-slate-50 text-slate-600 flex items-center justify-center"
              >
                <Icon icon="solar:pen-new-square-linear" className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDeleteEmployee(emp.id)}
                className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center"
              >
                <Icon icon="solar:trash-bin-trash-linear" className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
        </>
      )}

      <UserModal
        isOpen={isSingleModalOpen}
        editingEmployee={editingEmployee}
        activeSeatsCount={activeCount}
        maxSeats={maxSeats}
        onClose={() => {
          setIsSingleModalOpen(false);
          setEditingEmployee(null);
        }}
        onSave={handleSaveEmployee}
      />

      <UserCsvModal
        isOpen={isCsvModalOpen}
        activeSeatsCount={activeCount}
        maxSeats={maxSeats}
        onClose={() => setIsCsvModalOpen(false)}
        onImport={handleBatchImport}
      />

      <DeleteConfirmModal
        isOpen={Boolean(deleteTarget)}
        title={
          deleteTarget?.type === 'bulk'
            ? `Delete ${deleteTarget.count} Selected Reviewer(s)?`
            : 'Delete Reviewer Account?'
        }
        description={
          deleteTarget?.type === 'bulk'
            ? `Are you sure you want to permanently delete all ${deleteTarget.count} selected reviewers and free their Talent Team Admin seats?`
            : `Are you sure you want to permanently delete ${deleteTarget?.label || 'this reviewer'} and free 1 Talent Team Admin seat?`
        }
        confirmLabel="Delete"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
