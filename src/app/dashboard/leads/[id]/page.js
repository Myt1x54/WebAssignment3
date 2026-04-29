'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function LeadDetailPage() {
  const router = useRouter();
  const params = useParams();
  const leadId = params.id;

  const [lead, setLead] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [editingStatus, setEditingStatus] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [editingNotes, setEditingNotes] = useState(false);
  const [newNotes, setNewNotes] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [showFollowUpModal, setShowFollowUpModal] = useState(false);
  const [assigningTo, setAssigningTo] = useState('');
  const [agents, setAgents] = useState([]);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const canEditLead = user?.role === 'admin' || user?.role === 'agent';
  const canManageFollowUp = user?.role === 'admin' || user?.role === 'agent';

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(userData);
  }, []);

  useEffect(() => {
    if (leadId) {
      fetchLead();
      if (user?.role === 'admin') {
        fetchAgents();
      }
    }
  }, [leadId, user]);

  const fetchLead = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/leads/${leadId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setErrorMessage('');
      setLead(response.data.data.lead);
      setActivities(response.data.data.activities);
      setNewStatus(response.data.data.lead.status);
      setNewNotes(response.data.data.lead.notes);
      setFollowUpDate(response.data.data.lead.followUpDate?.split('T')[0] || '');
    } catch (error) {
      const apiMessage = error.response?.data?.error || 'Failed to fetch lead';
      setErrorMessage(apiMessage);
      toast.error('Failed to fetch lead');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAgents = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/users?role=agent', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAgents(response.data.data);
    } catch (error) {
      console.error('Failed to fetch agents', error);
    }
  };

  const handleStatusChange = async () => {
    if (newStatus === lead.status) {
      setEditingStatus(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `/api/leads/${leadId}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setLead(response.data.data);
      setEditingStatus(false);
      toast.success('Status updated successfully');
      fetchLead();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleNotesChange = async () => {
    if (newNotes === lead.notes) {
      setEditingNotes(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `/api/leads/${leadId}`,
        { notes: newNotes },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setLead(response.data.data);
      setEditingNotes(false);
      toast.success('Notes updated successfully');
      fetchLead();
    } catch (error) {
      toast.error('Failed to update notes');
    }
  };

  const handleSetFollowUp = async () => {
    if (!followUpDate) {
      toast.error('Please select a follow-up date');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `/api/leads/${leadId}/followup`,
        { followUpDate: new Date(followUpDate).toISOString() },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success('Follow-up date set successfully');
      setShowFollowUpModal(false);
      fetchLead();
    } catch (error) {
      toast.error('Failed to set follow-up date');
    }
  };

  const handleAssignLead = async () => {
    if (!assigningTo) {
      toast.error('Please select an agent');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `/api/leads/${leadId}/assign`,
        { agentId: assigningTo },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setLead(response.data.data);
      setShowAssignModal(false);
      toast.success('Lead assigned successfully');
      fetchLead();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to assign lead');
    }
  };

  const handleWhatsAppClick = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/leads/${leadId}/whatsapp`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      window.open(response.data.data.whatsappUrl, '_blank');
      toast.success('Opening WhatsApp...');

      // Record contact activity
      await axios.put(
        `/api/leads/${leadId}`,
        { lastContactedAt: new Date().toISOString() },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      fetchLead();
    } catch (error) {
      toast.error('Failed to open WhatsApp');
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!lead) {
    return (
      <div className="text-center">
        <p className="text-red-600 text-lg">
          {errorMessage || 'Lead not found'}
        </p>
        <Link href="/dashboard/leads" className="btn btn-primary mt-4">
          Back to Leads
        </Link>
      </div>
    );
  }

  return (
    <>
      <Toaster position="top-right" />
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">{lead.name}</h1>
            <p className="text-gray-600 mt-1">{lead.email}</p>
          </div>
          <Link href="/dashboard/leads" className="btn btn-secondary">
            ← Back to Leads
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Lead Information */}
            <div className="card">
              <div className="card-header">
                <h2 className="text-xl font-bold">Lead Information</h2>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-medium">{lead.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Phone</p>
                  <p className="font-medium">{lead.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Property Interest</p>
                  <p className="font-medium capitalize">{lead.propertyInterest}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Budget</p>
                  <p className="font-medium text-blue-600">
                    Rs {(lead.budget / 1000000).toFixed(1)}M
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Source</p>
                  <p className="font-medium capitalize">{lead.source?.replace(/_/g, ' ')}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Created Date</p>
                  <p className="font-medium">
                    {new Date(lead.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Status and Notes */}
            <div className="card">
              <div className="card-header">
                <h2 className="text-xl font-bold">Status & Notes</h2>
              </div>

              <div className="space-y-4">
                {/* Status */}
                <div>
                  <p className="text-sm text-gray-600 mb-2">Current Status</p>
                  {editingStatus ? (
                    <div className="flex gap-2">
                      <select
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value)}
                        className="select flex-1"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="qualified">Qualified</option>
                        <option value="proposal">Proposal</option>
                        <option value="closed">Closed</option>
                        <option value="lost">Lost</option>
                      </select>
                      <button
                        onClick={handleStatusChange}
                        className="btn btn-success"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => {
                          setEditingStatus(false);
                          setNewStatus(lead.status);
                        }}
                        className="btn btn-secondary"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <span className="badge badge-info">
                        {lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}
                      </span>
                      {canEditLead && (
                        <button
                          onClick={() => setEditingStatus(true)}
                          className="text-blue-600 hover:underline text-sm font-medium"
                        >
                          Edit
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Notes */}
                <div>
                  <p className="text-sm text-gray-600 mb-2">Notes</p>
                  {editingNotes ? (
                    <div className="flex flex-col gap-2">
                      <textarea
                        value={newNotes}
                        onChange={(e) => setNewNotes(e.target.value)}
                        className="textarea"
                        rows="3"
                      ></textarea>
                      <div className="flex gap-2">
                        <button
                          onClick={handleNotesChange}
                          className="btn btn-success"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => {
                            setEditingNotes(false);
                            setNewNotes(lead.notes);
                          }}
                          className="btn btn-secondary"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between">
                      <p className="text-gray-700">{lead.notes || 'No notes yet'}</p>
                      {canEditLead && (
                        <button
                          onClick={() => setEditingNotes(true)}
                          className="text-blue-600 hover:underline text-sm font-medium whitespace-nowrap ml-4"
                        >
                          Edit
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Activity Timeline */}
            <div className="card">
              <div className="card-header">
                <h2 className="text-xl font-bold">Activity Timeline</h2>
              </div>

              {activities.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No activities yet</p>
              ) : (
                <div className="space-y-4">
                  {activities.map((activity) => (
                    <div key={activity._id} className="border-l-4 border-blue-500 pl-4 py-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-gray-800">
                            {activity.description}
                          </p>
                          <p className="text-sm text-gray-600">
                            By {activity.userId?.name || 'Unknown'}
                          </p>
                        </div>
                        <p className="text-sm text-gray-500 whitespace-nowrap ml-4">
                          {new Date(activity.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Priority & Score */}
            <div className="card">
              <h3 className="font-bold text-lg mb-4">Priority & Scoring</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600">Priority Level</p>
                  <span className={`badge priority-${lead.priority}`}>
                    {lead.priority.charAt(0).toUpperCase() + lead.priority.slice(1)}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Lead Score</p>
                  <div className="flex items-end gap-2 mt-2">
                    <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600"
                        style={{ width: `${lead.score}%` }}
                      ></div>
                    </div>
                    <span className="font-bold text-lg text-blue-600">{lead.score}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Assignment (Admin Only) */}
            {user?.role === 'admin' && (
              <div className="card">
                <h3 className="font-bold text-lg mb-4">Assign Lead</h3>
                {lead.assignedTo ? (
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Currently Assigned To</p>
                    <p className="font-medium">{lead.assignedTo?.name}</p>
                    <p className="text-sm text-gray-500">{lead.assignedTo?.email}</p>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 mb-4">Not assigned yet</p>
                )}
                <button
                  onClick={() => setShowAssignModal(true)}
                  className="btn btn-primary w-full mt-4"
                >
                  {lead.assignedTo ? 'Reassign' : 'Assign'} to Agent
                </button>
              </div>
            )}

            {/* Follow-up */}
            <div className="card">
              <h3 className="font-bold text-lg mb-4">Follow-up</h3>
              {lead.followUpDate ? (
                <div>
                  <p className="text-sm text-gray-600 mb-2">Next Follow-up</p>
                  <p className="font-medium text-blue-600">
                    {new Date(lead.followUpDate).toLocaleDateString()}
                  </p>
                  {new Date(lead.followUpDate) < new Date() && (
                    <p className="text-sm text-red-600 mt-2">⚠️ Follow-up is overdue</p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-500 mb-4">No follow-up scheduled</p>
              )}
              {canManageFollowUp && (
                <button
                  onClick={() => setShowFollowUpModal(true)}
                  className="btn btn-primary w-full mt-4"
                >
                  {lead.followUpDate ? 'Update' : 'Set'} Follow-up
                </button>
              )}
            </div>

            {/* Contact Actions */}
            <div className="card space-y-2">
              <h3 className="font-bold text-lg mb-4">Contact</h3>
              <button
                onClick={handleWhatsAppClick}
                className="btn btn-success w-full flex items-center justify-center gap-2"
              >
                💬 WhatsApp
              </button>
              <a
                href={`mailto:${lead.email}`}
                className="btn btn-primary w-full text-center"
              >
                ✉️ Email
              </a>
              <a
                href={`tel:${lead.phone}`}
                className="btn btn-secondary w-full text-center"
              >
                ☎️ Call
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showFollowUpModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Set Follow-up Date</h3>
            <input
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
              className="input w-full"
            />
            <div className="flex gap-2 mt-6">
              <button
                onClick={handleSetFollowUp}
                className="btn btn-primary flex-1"
              >
                Set Follow-up
              </button>
              <button
                onClick={() => setShowFollowUpModal(false)}
                className="btn btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showAssignModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Assign Lead to Agent</h3>
            <select
              value={assigningTo}
              onChange={(e) => setAssigningTo(e.target.value)}
              className="select w-full"
            >
              <option value="">Select an agent...</option>
              {agents.map((agent) => (
                <option key={agent._id} value={agent._id}>
                  {agent.name} ({agent.email})
                </option>
              ))}
            </select>
            <div className="flex gap-2 mt-6">
              <button
                onClick={handleAssignLead}
                className="btn btn-primary flex-1"
              >
                Assign
              </button>
              <button
                onClick={() => setShowAssignModal(false)}
                className="btn btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
