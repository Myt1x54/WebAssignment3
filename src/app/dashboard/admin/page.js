'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { Toaster } from 'react-hot-toast';
import StatCard from '@/components/StatCard';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/analytics', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAnalytics(response.data.data);
    } catch (error) {
      console.error('Failed to fetch analytics', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!analytics) {
    return <div className="text-center text-red-600">Failed to load analytics</div>;
  }

  return (
    <>
      <Toaster position="top-right" />
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Leads"
            value={analytics.totalLeads}
            icon="👥"
            color="blue"
          />
          <StatCard
            title="New Leads"
            value={analytics.statusDistribution.new || 0}
            icon="🆕"
            color="green"
          />
          <StatCard
            title="In Progress"
            value={
              (analytics.statusDistribution.contacted || 0) +
              (analytics.statusDistribution.qualified || 0) +
              (analytics.statusDistribution.proposal || 0)
            }
            icon="⏳"
            color="yellow"
          />
          <StatCard
            title="Closed"
            value={analytics.statusDistribution.closed || 0}
            icon="✅"
            color="purple"
          />
        </div>

        {/* Priority Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="card">
            <h3 className="font-bold text-lg mb-4">Lead Priority Distribution</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">High Priority</span>
                <div className="flex items-center gap-2">
                  <div className="w-48 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-red-500"
                      style={{
                        width: `${
                          analytics.totalLeads > 0
                            ? ((analytics.priorityDistribution.high || 0) / analytics.totalLeads) * 100
                            : 0
                        }%`,
                      }}
                    ></div>
                  </div>
                  <span className="text-sm font-bold">{analytics.priorityDistribution.high || 0}</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Medium Priority</span>
                <div className="flex items-center gap-2">
                  <div className="w-48 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-yellow-500"
                      style={{
                        width: `${
                          analytics.totalLeads > 0
                            ? ((analytics.priorityDistribution.medium || 0) / analytics.totalLeads) * 100
                            : 0
                        }%`,
                      }}
                    ></div>
                  </div>
                  <span className="text-sm font-bold">{analytics.priorityDistribution.medium || 0}</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Low Priority</span>
                <div className="flex items-center gap-2">
                  <div className="w-48 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-500"
                      style={{
                        width: `${
                          analytics.totalLeads > 0
                            ? ((analytics.priorityDistribution.low || 0) / analytics.totalLeads) * 100
                            : 0
                        }%`,
                      }}
                    ></div>
                  </div>
                  <span className="text-sm font-bold">{analytics.priorityDistribution.low || 0}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Budget Analysis */}
          <div className="card">
            <h3 className="font-bold text-lg mb-4">Budget Analysis</h3>
            <div className="space-y-2 text-sm">
              <p>
                <span className="font-medium">Total Value:</span>{' '}
                <span className="text-lg font-bold text-blue-600">
                  {analytics.budgetAnalysis.totalBudgetValue
                    ? `Rs ${(analytics.budgetAnalysis.totalBudgetValue / 1000000).toFixed(1)}M`
                    : 'N/A'}
                </span>
              </p>
              <p>
                <span className="font-medium">Average:</span>{' '}
                <span className="text-lg font-bold text-green-600">
                  {analytics.budgetAnalysis.averageBudget
                    ? `Rs ${(analytics.budgetAnalysis.averageBudget / 1000000).toFixed(1)}M`
                    : 'N/A'}
                </span>
              </p>
              <p>
                <span className="font-medium">Highest:</span>{' '}
                <span className="text-lg font-bold text-purple-600">
                  {analytics.budgetAnalysis.maxBudget
                    ? `Rs ${(analytics.budgetAnalysis.maxBudget / 1000000).toFixed(1)}M`
                    : 'N/A'}
                </span>
              </p>
            </div>
          </div>

          {/* Lead Sources */}
          <div className="card">
            <h3 className="font-bold text-lg mb-4">Lead Sources</h3>
            <div className="space-y-2 text-sm">
              {Object.entries(analytics.sourceDistribution).map(([source, count]) => (
                <div key={source} className="flex justify-between items-center">
                  <span className="capitalize">{source.replace(/_/g, ' ')}</span>
                  <span className="font-bold text-blue-600">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Agent Performance */}
        <div className="card">
          <h3 className="font-bold text-lg mb-4">Agent Performance</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Agent Name</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Leads Assigned</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">In Progress</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Closed</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Conversion Rate</th>
                </tr>
              </thead>
              <tbody>
                {analytics.agentPerformance.map((agent) => (
                  <tr key={agent.agentId} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">{agent.agentName}</td>
                    <td className="py-3 px-4 font-bold text-blue-600">{agent.leadsAssigned}</td>
                    <td className="py-3 px-4 font-bold text-yellow-600">{agent.leadsInProgress}</td>
                    <td className="py-3 px-4 font-bold text-green-600">{agent.leadsClosed}</td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-purple-600">{agent.conversionRate}%</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
