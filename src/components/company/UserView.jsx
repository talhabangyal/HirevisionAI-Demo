'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import UserModal from './UserModal';
import UserCsvModal from './UserCsvModal';
import {
  INITIAL_EMPLOYEES,
  TOTAL_SUBSCRIPTION_SEATS,
  EMPLOYEE_ROLES,
  getStoredEmployees,
  saveStoredEmployees,
} from './userUtils';

export default function UserView() {
  const [employees, setEmployees] = useState(INITIAL_EMPLOYEES);
  const [selectedIds, setSelectedIds] = useState([]);
  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'archived'
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  // Modals state
  const [isSingleModalOpen, setIsSingleModalOpen] = useState(false);
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);

  // Load from localStorage on mount
  useEffect(() => {
    const loaded = getStoredEmployees();
    setEmployees(loaded);
  }, []);

  // Update storage & dispatch event whenever employees state changes
  const updateEmployees = (newEmployees) => {
    setEmployees(newEmployees);
    saveStoredEmployees(newEmployees);
  };

  // Filter employees
  const filteredEmployees = employees.filter((emp) => {
    if (activeTab === 'active' && emp.status !== 'active') return false;
    if (activeTab === 'archived' && emp.status !== 'archived') return false;

    if (roleFilter !== 'All' && emp.role !== roleFilter) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const fullName = `${emp.firstName} ${emp.lastName}`.toLowerCase();
      const email = emp.email.toLowerCase();
      const id = emp.id.toLowerCase();
      const role = emp.role.toLowerCase();
      const dept = emp.department ? emp.department.toLowerCase() : '';
      return fullName.includes(q) || email.includes(q) || id.includes(q) || role.includes(q) || dept.includes(q);
    }

    return true;
  });

  const activeCount = employees.filter((e) => e.status === 'active').length;
  const archivedCount = employees.filter((e) => e.status === 'archived').length;
  const totalFlagsAssisted = employees.reduce((sum, e) => sum + (e.flagsAssisted || 0), 0);
  const totalVerifiedInterviews = employees.reduce((sum, e) => sum + (e.verifiedInterviews || 0), 0);

  // Selection handlers
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(filteredEmployees.map((e) => e.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Delete single employee
  const handleDeleteEmployee = (id) => {
    if (confirm('Are you sure you want to delete this reviewer employee? This will free up 1 Talent Team Admin seat.')) {
      const next = employees.filter((e) => e.id !== id);
      updateEmployees(next);
      setSelectedIds((prev) => prev.filter((item) => item !== id));
    }
  };

  // Delete all selected
  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;
    if (confirm(`Are you sure you want to delete all (${selectedIds.length}) selected employees?`)) {
      const next = employees.filter((e) => !selectedIds.includes(e.id));
      updateEmployees(next);
      setSelectedIds([]);
    }
  };

  // Toggle archive / active status
  const handleToggleArchive = (id) => {
    const next = employees.map((emp) => {
      if (emp.id === id) {
        const newStatus = emp.status === 'active' ? 'archived' : 'active';
        return { ...emp, status: newStatus };
      }
      return emp;
    });
    updateEmployees(next);
  };

  // Save single employee (Add or Edit)
  const handleSaveEmployee = (empData) => {
    if (editingEmployee) {
      const next = employees.map((e) => (e.id === empData.id ? { ...e, ...empData } : e));
      updateEmployees(next);
    } else {
      // Check seat limit
      if (activeCount >= TOTAL_SUBSCRIPTION_SEATS) {
        alert(`Cannot add employee: All ${TOTAL_SUBSCRIPTION_SEATS} Talent Team Admin Seats from your subscription are currently in use. Please upgrade your seats on the Subscription page.`);
        return;
      }
      const next = [empData, ...employees];
      updateEmployees(next);
    }
    setIsSingleModalOpen(false);
    setEditingEmployee(null);
  };

  // Batch import CSV
  const handleBatchImport = (importedList) => {
    const next = [...importedList, ...employees];
    updateEmployees(next);
  };

  const openAddModal = () => {
    if (activeCount >= TOTAL_SUBSCRIPTION_SEATS) {
      alert(`Subscription Notice: You have used all ${TOTAL_SUBSCRIPTION_SEATS} Talent Team Admin Seats. Manage your seats or upgrade on the Subscription page.`);
      return;
    }
    setEditingEmployee(null);
    setIsSingleModalOpen(true);
  };

  const openEditModal = (emp) => {
    setEditingEmployee(emp);
    setIsSingleModalOpen(true);
  };

  const seatsPercentage = Math.round((activeCount / TOTAL_SUBSCRIPTION_SEATS) * 100);

  return (
    <div className="w-full mx-auto px-4 sm:px-8 py-8 space-y-8">
      
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1646E5] text-[11px] font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#1646E5] animate-pulse" />
              <span>Interview Reviewers & Proctoring Verifiers</span>
            </span>

            {/* Sync Badge Linked to Subscription */}
            <Link
              href="/company/subscription"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-[11px] font-bold transition-colors cursor-pointer border border-slate-200/80"
              title="View in Subscription & Licensing Hub"
            >
              <Icon icon="solar:card-recive-bold" className="w-3.5 h-3.5 text-[#1646E5]" />
              <span>Subscription Seats: {activeCount} / {TOTAL_SUBSCRIPTION_SEATS} Allocated</span>
              <Icon icon="solar:arrow-right-linear" className="w-3 h-3 text-slate-400" />
            </Link>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Company Reviewers & AI Verifiers
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Company employees who review candidate interviews, assist when AI models flag anomalies (proctoring, audio, or confidence), and certify final scores. Active reviewers consume Talent Team Admin Seats in your subscription.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setIsCsvModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-all flex items-center gap-2 shadow-xs cursor-pointer active:scale-95"
          >
            <Icon icon="solar:file-text-bold" className="w-4 h-4 text-slate-500" />
            <span>Batch Invite (CSV)</span>
          </button>

          <button
            onClick={openAddModal}
            className="px-5 py-2.5 rounded-xl bg-[#1646E5] hover:bg-[#1238BE] text-white text-xs font-bold transition-all flex items-center gap-2 shadow-md shadow-blue-600/20 cursor-pointer active:scale-95"
          >
            <Icon icon="solar:user-plus-bold" className="w-4 h-4 text-[#FF5412]" />
            <span>Add Reviewer Employee</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Card 1: Subscription Seats */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Talent Team Admin Seats</span>
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
              seatsPercentage > 90 ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'
            }`}>
              {TOTAL_SUBSCRIPTION_SEATS - activeCount} seats left
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-[#1646E5]">{activeCount}</span>
            <span className="text-xs text-slate-400 font-bold">/ {TOTAL_SUBSCRIPTION_SEATS} Seats Subscribed</span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-[#1646E5] h-2 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(seatsPercentage, 100)}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>{seatsPercentage}% quota utilized</span>
            <Link href="/company/subscription" className="text-[#1646E5] font-bold hover:underline">
              Manage in Plan
            </Link>
          </div>
        </div>

        {/* Card 2: AI Model Flags Assisted */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">AI Model Flags Assisted</span>
            <span className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Icon icon="solar:shield-warning-bold" className="w-4 h-4" />
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{totalFlagsAssisted}</span>
            <span className="text-xs text-emerald-600 font-bold">Human Verified</span>
          </div>

          <p className="text-[11px] text-slate-400">
            Proctoring & acoustic anomalies resolved by team reviewers.
          </p>
        </div>

        {/* Card 3: Interviews Certified */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Interviews Certified</span>
            <span className="w-7 h-7 rounded-lg bg-blue-50 text-[#1646E5] flex items-center justify-center">
              <Icon icon="solar:diploma-verified-bold" className="w-4 h-4" />
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{totalVerifiedInterviews.toLocaleString()}</span>
            <span className="text-xs text-slate-400 font-bold">Scorecards Approved</span>
          </div>

          <p className="text-[11px] text-slate-400">
            Calibrated against rubrics and routed to ATS.
          </p>
        </div>

        {/* Card 4: Review Capacity */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Average Resolution Time</span>
            <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Icon icon="solar:stopwatch-bold" className="w-4 h-4" />
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">3.8</span>
            <span className="text-xs text-slate-500 font-bold">minutes / flag</span>
          </div>

          <p className="text-[11px] text-slate-400">
            Fast human-in-the-loop audit turnarounds.
          </p>
        </div>

      </div>

      {/* Control Bar: Tabs, Search, Filter, Bulk Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        
        {/* Left: Tab Switcher (Active vs Archived) */}
        <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab('active')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'active'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <span>Active Reviewers</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#1646E5]">
              {activeCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('archived')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'archived'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <span>Archived / Disabled</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-600">
              {archivedCount}
            </span>
          </button>
        </div>

        {/* Right: Search + Role Filter + Bulk Delete */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Search Input */}
          <div className="relative min-w-[240px] sm:w-64">
            <Icon
              icon="solar:magnifer-linear"
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, ID, email..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1646E5] focus:border-transparent transition-all"
            />
          </div>

          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#1646E5] cursor-pointer"
          >
            <option value="All">All Verification Roles</option>
            {EMPLOYEE_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          {/* Delete Selected Button */}
          {selectedIds.length > 0 && (
            <button
              onClick={handleDeleteSelected}
              className="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border border-red-200 shadow-xs"
            >
              <Icon icon="solar:trash-bin-trash-bold" className="w-3.5 h-3.5" />
              <span>Delete Selected ({selectedIds.length})</span>
            </button>
          )}

        </div>

      </div>

      {/* Main Table: Desktop View */}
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
                    className="rounded text-[#1646E5] focus:ring-[#1646E5]"
                  />
                </th>
                <th className="px-5 py-3.5">Reviewer Employee</th>
                <th className="px-5 py-3.5">Employee ID</th>
                <th className="px-5 py-3.5">Role & Focus</th>
                <th className="px-5 py-3.5">Assigned AI Verification</th>
                <th className="px-5 py-3.5 text-center">Flags Assisted</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                    <Icon icon="solar:user-block-rounded-linear" className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="font-bold text-slate-600 text-sm">No reviewers found</p>
                    <p className="text-xs text-slate-400 mt-1">Try adjusting your search query or filter settings.</p>
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((emp) => {
                  const isChecked = selectedIds.includes(emp.id);
                  return (
                    <tr
                      key={emp.id}
                      className={`hover:bg-slate-50/70 transition-colors ${
                        isChecked ? 'bg-blue-50/40' : ''
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="px-5 py-4">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleSelectRow(emp.id)}
                          className="rounded text-[#1646E5] focus:ring-[#1646E5]"
                        />
                      </td>

                      {/* Name + Avatar + Dept */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Image
                            src={emp.profileImage || '/company-profile/company-avatar-1.svg'}
                            alt={`${emp.firstName} ${emp.lastName}`}
                            width={36}
                            height={36}
                            className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate">
                              {emp.firstName} {emp.lastName}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate">
                              {emp.email} • {emp.department}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Employee ID */}
                      <td className="px-5 py-4 font-mono font-bold text-[#1646E5]">
                        {emp.id}
                      </td>

                      {/* Role & Verification Focus */}
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">{emp.role}</p>
                        <p className="text-[11px] text-slate-400">{emp.phone}</p>
                      </td>

                      {/* Capabilities */}
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {emp.canResolveFlags && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                              Flag Resolver
                            </span>
                          )}
                          {emp.canCertifyScorecards && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-[#1646E5] border border-blue-200">
                              Scorecard Certifier
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Flags Assisted */}
                      <td className="px-5 py-4 text-center">
                        <span className="inline-flex items-center gap-1 font-bold text-slate-900 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/80">
                          <Icon icon="solar:shield-warning-bold" className="w-3.5 h-3.5 text-amber-500" />
                          <span>{emp.flagsAssisted || 0}</span>
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <button
                          onClick={() => handleToggleArchive(emp.id)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-all ${
                            emp.status === 'active'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                              : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
                          }`}
                          title="Click to toggle active / archived status"
                        >
                          {emp.status === 'active' ? 'Active Seat' : 'Archived / Disabled'}
                        </button>
                      </td>

                      {/* Action Icons */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openEditModal(emp)}
                            className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-[#1646E5] flex items-center justify-center transition-colors cursor-pointer"
                            title="Edit Reviewer Profile"
                          >
                            <Icon icon="solar:pen-new-square-linear" className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleToggleArchive(emp.id)}
                            className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-amber-600 flex items-center justify-center transition-colors cursor-pointer"
                            title={emp.status === 'active' ? 'Archive Reviewer' : 'Restore to Active'}
                          >
                            <Icon
                              icon={
                                emp.status === 'active'
                                  ? 'solar:archive-linear'
                                  : 'solar:restart-linear'
                              }
                              className="w-4 h-4"
                            />
                          </button>

                          <button
                            onClick={() => handleDeleteEmployee(emp.id)}
                            className="w-8 h-8 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 flex items-center justify-center transition-colors cursor-pointer"
                            title="Delete Employee"
                          >
                            <Icon icon="solar:trash-bin-trash-linear" className="w-4 h-4" />
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile View: Responsive Cards Matching Spec [ID, First+Last Name, Role, Action Icons] */}
      <div className="block md:hidden space-y-3">
        {filteredEmployees.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400">
            <p className="font-bold text-slate-600">No reviewers found</p>
          </div>
        ) : (
          filteredEmployees.map((emp) => (
            <div
              key={emp.id}
              className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Image
                    src={emp.profileImage || '/company-profile/company-avatar-1.svg'}
                    alt={emp.firstName}
                    width={36}
                    height={36}
                    className="w-9 h-9 rounded-full object-cover border border-slate-200"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      {emp.firstName} {emp.lastName}
                    </h4>
                    <p className="font-mono text-[11px] font-bold text-[#1646E5]">{emp.id}</p>
                  </div>
                </div>

                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  emp.status === 'active'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-600'
                }`}>
                  {emp.status}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-slate-800">{emp.role}</span>
                  <p className="text-[10px] text-slate-400">{emp.flagsAssisted || 0} flags assisted</p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEditModal(emp)}
                    className="w-8 h-8 rounded-lg bg-slate-50 text-slate-600 flex items-center justify-center"
                  >
                    <Icon icon="solar:pen-new-square-linear" className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleToggleArchive(emp.id)}
                    className="w-8 h-8 rounded-lg bg-slate-50 text-slate-600 flex items-center justify-center"
                  >
                    <Icon icon="solar:archive-linear" className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteEmployee(emp.id)}
                    className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center"
                  >
                    <Icon icon="solar:trash-bin-trash-linear" className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Single Add / Edit Modal */}
      <UserModal
        isOpen={isSingleModalOpen}
        editingEmployee={editingEmployee}
        activeSeatsCount={activeCount}
        onClose={() => {
          setIsSingleModalOpen(false);
          setEditingEmployee(null);
        }}
        onSave={handleSaveEmployee}
      />

      {/* Batch CSV Modal */}
      <UserCsvModal
        isOpen={isCsvModalOpen}
        activeSeatsCount={activeCount}
        onClose={() => setIsCsvModalOpen(false)}
        onImport={handleBatchImport}
      />

    </div>
  );
}
