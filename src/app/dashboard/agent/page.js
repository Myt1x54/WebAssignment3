'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { Toaster } from 'react-hot-toast';
import StatCard from '@/components/StatCard';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function AgentDashboard() {
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    new: 0,
    inProgress: 0,
    closed: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/leads', {
        headers: { Authorization: `Bearer ${token}` },
      });

      const leadsData = response.data.data;
      setLeads(leadsData);

      // Calculate stats
      const newCount = leadsData.filter((l) => l.status === 'new').length;
      const inProgressCount = leadsData.filter(
        (l) => ['contacted', 'qualified', 'proposal'].includes(l.status)
      ).length;
      const closedCount = leadsData.filter((l) => l.status === 'closed').length;

      setStats({
        total: leadsData.length,
        new: newCount,
        inProgress: inProgressCount,
        closed: closedCount,
      });
    } catch (error) {
      console.error('Failed to fetch leads', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <>
      <Toaster position="top-right" />
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">Agent Dashboard</h1>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Leads"
            value={stats.total}
            icon="👥"
            color="blue"
          />
          <StatCard
            title="New Leads"
            value={stats.new}
            icon="🆕"
            color="green"
          />
          <StatCard
            title="In Progress"
            value={stats.inProgress}
            icon="⏳"
            color="yellow"
          />
          <StatCard
            title="Closed"
            value={stats.closed}
            icon="✅"
            color="purple"
          />
        </div>

        {/* Recent Leads */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg">Recent Leads</h3>
            <Link href="/dashboard/leads" className="btn btn-primary">
              View All Leads
            </Link>
          </div>

          {leads.length === 0 ? (
            <p className="text-center text-gray-500 py-8">
              No leads assigned yet. Check back soon!
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Priority</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.slice(0, 5).map((lead) => (
                    <tr key={lead._id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium">{lead.name}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{lead.email}</td>
                      <td className="py-3 px-4">
                        <span className={`badge badge-${lead.status === 'closed' ? 'success' : 'info'}`}>
                          {lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`badge priority-${lead.priority}`}>
                          {lead.priority.charAt(0).toUpperCase() + lead.priority.slice(1)}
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
          )}
        </div>
      </div>
    </>
  );
}
