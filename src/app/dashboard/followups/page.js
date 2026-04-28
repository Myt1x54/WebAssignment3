'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { Toaster } from 'react-hot-toast';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function FollowupsPage() {
  const [reminders, setReminders] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReminders();
  }, []);

  const fetchReminders = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/reminders', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReminders(response.data.data);
    } catch (error) {
      console.error('Failed to fetch reminders', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!reminders) {
    return <div className="text-center text-red-600">Failed to load follow-ups</div>;
  }

  const renderLeadRow = (lead, daysOverdue = null, daysUntilFollowUp = null) => (
    <tr key={lead._id} className="border-b border-gray-100 hover:bg-gray-50">
      <td className="py-3 px-4 font-medium">{lead.name}</td>
      <td className="py-3 px-4 text-sm text-gray-600">{lead.email}</td>
      <td className="py-3 px-4 text-sm">{lead.phone}</td>
      <td className="py-3 px-4">
        <span className="badge badge-info">
          {lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}
        </span>
      </td>
      <td className="py-3 px-4">
        <span className={`badge priority-${lead.priority}`}>
          {lead.priority.charAt(0).toUpperCase() + lead.priority.slice(1)}
        </span>
      </td>
      <td className="py-3 px-4">
        {daysOverdue !== null && (
          <span className="text-red-600 font-bold">{daysOverdue} days overdue</span>
        )}
        {daysUntilFollowUp !== null && (
          <span className="text-blue-600 font-bold">In {daysUntilFollowUp} days</span>
        )}
        {daysOverdue === undefined && daysUntilFollowUp === undefined && (
          <span className="text-gray-500">-</span>
        )}
      </td>
      <td className="py-3 px-4">
        <Link
          href={`/dashboard/leads/${lead._id}`}
          className="text-blue-600 hover:underline font-medium"
        >
          View
        </Link>
      </td>
    </tr>
  );

  return (
    <>
      <Toaster position="top-right" />
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">Follow-up Reminders</h1>

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card">
            <p className="text-gray-600 text-sm mb-2">Overdue Follow-ups</p>
            <p className="text-3xl font-bold text-red-600">{reminders.overdue?.length || 0}</p>
          </div>
          <div className="card">
            <p className="text-gray-600 text-sm mb-2">Pending Follow-ups</p>
            <p className="text-3xl font-bold text-blue-600">{reminders.pending?.length || 0}</p>
          </div>
          <div className="card">
            <p className="text-gray-600 text-sm mb-2">Inactive Leads</p>
            <p className="text-3xl font-bold text-yellow-600">{reminders.inactive?.length || 0}</p>
          </div>
        </div>

        {/* Overdue Follow-ups */}
        {reminders.overdue && reminders.overdue.length > 0 && (
          <div className="card">
            <div className="card-header">
              <h2 className="text-xl font-bold text-red-600">
                ⚠️ Overdue Follow-ups ({reminders.overdue.length})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Phone</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Priority</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Days Overdue</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {reminders.overdue.map((lead) =>
                    renderLeadRow(lead, lead.daysOverdue)
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pending Follow-ups */}
        {reminders.pending && reminders.pending.length > 0 && (
          <div className="card">
            <div className="card-header">
              <h2 className="text-xl font-bold text-blue-600">
                📅 Pending Follow-ups ({reminders.pending.length})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Phone</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Priority</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Days Until Follow-up</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {reminders.pending.map((lead) =>
                    renderLeadRow(lead, null, lead.daysUntilFollowUp)
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Inactive Leads */}
        {reminders.inactive && reminders.inactive.length > 0 && (
          <div className="card">
            <div className="card-header">
              <h2 className="text-xl font-bold text-yellow-600">
                ⏱️ Inactive Leads ({reminders.inactive.length})
              </h2>
              <p className="text-sm text-gray-600 mt-1">No activity for 7+ days</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Phone</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Priority</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Days Since Contact</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {reminders.inactive.map((lead) => (
                    <tr
                      key={lead._id}
                      className="border-b border-gray-100 hover:bg-gray-50"
                    >
                      <td className="py-3 px-4 font-medium">{lead.name}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{lead.email}</td>
                      <td className="py-3 px-4 text-sm">{lead.phone}</td>
                      <td className="py-3 px-4">
                        <span className="badge badge-info">
                          {lead.status.charAt(0).toUpperCase() +
                            lead.status.slice(1)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`badge priority-${lead.priority}`}>
                          {lead.priority.charAt(0).toUpperCase() +
                            lead.priority.slice(1)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-yellow-600 font-bold">
                          {lead.daysSinceContact} days
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <Link
                          href={`/dashboard/leads/${lead._id}`}
                          className="text-blue-600 hover:underline font-medium"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {reminders.totalReminders === 0 && (
          <div className="card text-center py-8">
            <p className="text-gray-500 text-lg">✅ All follow-ups are up to date!</p>
          </div>
        )}
      </div>
    </>
  );
}
