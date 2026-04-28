'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { Toaster } from 'react-hot-toast';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function AnalyticsPage() {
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
        <h1 className="text-3xl font-bold text-gray-800">Analytics & Insights</h1>

        {/* Status Distribution Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="font-bold text-lg mb-4">Lead Status Distribution</h3>
            <div className="space-y-3">
              {Object.entries(analytics.statusDistribution).map(([status, count]) => (
                <div key={status} className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium capitalize">{status}</span>
                      <span className="text-sm font-bold text-gray-700">{count}</span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500"
                        style={{
                          width: `${
                            analytics.totalLeads > 0
                              ? (count / analytics.totalLeads) * 100
                              : 0
                          }%`,
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Priority Distribution */}
          <div className="card">
            <h3 className="font-bold text-lg mb-4">Lead Priority Distribution</h3>
            <div className="space-y-3">
              {Object.entries(analytics.priorityDistribution).map(([priority, count]) => (
                <div key={priority} className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium capitalize">{priority}</span>
                      <span className="text-sm font-bold text-gray-700">{count}</span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${
                          priority === 'high'
                            ? 'bg-red-500'
                            : priority === 'medium'
                            ? 'bg-yellow-500'
                            : 'bg-green-500'
                        }`}
                        style={{
                          width: `${
                            analytics.totalLeads > 0
                              ? (count / analytics.totalLeads) * 100
                              : 0
                          }%`,
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Budget Analysis */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="card">
            <p className="text-gray-600 text-sm mb-2">Total Portfolio Value</p>
            <p className="text-2xl font-bold text-blue-600">
              {analytics.budgetAnalysis.totalBudgetValue
                ? `Rs ${(analytics.budgetAnalysis.totalBudgetValue / 1000000).toFixed(1)}M`
                : 'N/A'}
            </p>
          </div>
          <div className="card">
            <p className="text-gray-600 text-sm mb-2">Average Lead Budget</p>
            <p className="text-2xl font-bold text-green-600">
              {analytics.budgetAnalysis.averageBudget
                ? `Rs ${(analytics.budgetAnalysis.averageBudget / 1000000).toFixed(1)}M`
                : 'N/A'}
            </p>
          </div>
          <div className="card">
            <p className="text-gray-600 text-sm mb-2">Highest Lead Budget</p>
            <p className="text-2xl font-bold text-purple-600">
              {analytics.budgetAnalysis.maxBudget
                ? `Rs ${(analytics.budgetAnalysis.maxBudget / 1000000).toFixed(1)}M`
                : 'N/A'}
            </p>
          </div>
          <div className="card">
            <p className="text-gray-600 text-sm mb-2">Lowest Lead Budget</p>
            <p className="text-2xl font-bold text-orange-600">
              {analytics.budgetAnalysis.minBudget
                ? `Rs ${(analytics.budgetAnalysis.minBudget / 1000000).toFixed(1)}M`
                : 'N/A'}
            </p>
          </div>
        </div>

        {/* Lead Sources */}
        <div className="card">
          <h3 className="font-bold text-lg mb-4">Leads by Source</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {Object.entries(analytics.sourceDistribution).map(([source, count]) => (
              <div key={source} className="text-center">
                <p className="text-3xl font-bold text-blue-600 mb-2">{count}</p>
                <p className="text-sm text-gray-600 capitalize">{source.replace(/_/g, ' ')}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Agent Performance */}
        <div className="card">
          <h3 className="font-bold text-lg mb-4">Agent Performance Report</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Agent</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Assigned</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">In Progress</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Closed</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Conversion %</th>
                </tr>
              </thead>
              <tbody>
                {analytics.agentPerformance.map((agent) => (
                  <tr key={agent.agentId} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{agent.agentName}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{agent.agentEmail}</td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-bold">
                        {agent.leadsAssigned}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-block px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-bold">
                        {agent.leadsInProgress}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-block px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-bold">
                        {agent.leadsClosed}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="font-bold text-purple-600">{agent.conversionRate}%</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {analytics.agentPerformance.length === 0 && (
            <p className="text-center text-gray-500 py-4">No agents available</p>
          )}
        </div>

        {/* Key Metrics Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card">
            <p className="text-gray-600 text-sm mb-2">Total Leads Managed</p>
            <p className="text-3xl font-bold text-blue-600">{analytics.totalLeads}</p>
            <p className="text-xs text-gray-500 mt-2">Across all agents</p>
          </div>
          <div className="card">
            <p className="text-gray-600 text-sm mb-2">Closure Rate</p>
            <p className="text-3xl font-bold text-green-600">
              {analytics.totalLeads > 0
                ? (
                    ((analytics.statusDistribution.closed || 0) / analytics.totalLeads) * 100
                  ).toFixed(1)
                : '0'}
              %
            </p>
            <p className="text-xs text-gray-500 mt-2">
              {analytics.statusDistribution.closed || 0} closed leads
            </p>
          </div>
          <div className="card">
            <p className="text-gray-600 text-sm mb-2">Active Leads</p>
            <p className="text-3xl font-bold text-orange-600">
              {(analytics.statusDistribution.contacted || 0) +
                (analytics.statusDistribution.qualified || 0) +
                (analytics.statusDistribution.proposal || 0)}
            </p>
            <p className="text-xs text-gray-500 mt-2">In progress or qualified</p>
          </div>
        </div>
      </div>
    </>
  );
}
