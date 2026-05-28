import React, { useState, useEffect } from 'react';
import api from '../utils/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const Teams = () => {
  const { user } = useAuth();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Create Team state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamDesc, setNewTeamDesc] = useState('');

  // Member management state
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [members, setMembers] = useState([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteFeedback, setInviteFeedback] = useState('');
  const [loadingMembers, setLoadingMembers] = useState(false);

  const fetchTeams = async () => {
    try {
      setLoading(true);
      const res = await api.get('/teams');
      setTeams(res.data.teams || []);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch teams.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!newTeamName.trim()) return;

    try {
      const res = await api.post('/teams', {
        name: newTeamName,
        description: newTeamDesc
      });
      setTeams([...teams, res.data.team]);
      setIsCreateOpen(false);
      setNewTeamName('');
      setNewTeamDesc('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create team.');
    }
  };

  const handleDeleteTeam = async (teamId) => {
    if (window.confirm('Are you sure you want to delete this team? All associated tasks will be removed.')) {
      try {
        await api.delete(`/teams/${teamId}`);
        setTeams(teams.filter(t => t.id !== teamId));
        if (selectedTeam?.id === teamId) {
          setSelectedTeam(null);
        }
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete team.');
      }
    }
  };

  const handleOpenMembers = async (team) => {
    setSelectedTeam(team);
    setInviteEmail('');
    setInviteFeedback('');
    setLoadingMembers(true);
    try {
      const res = await api.get(`/teams/${team.id}/members`);
      setMembers(res.data.members || []);
    } catch (err) {
      console.error(err);
      setMembers([]);
    } finally {
      setLoadingMembers(false);
    }
  };

  const handleInviteMember = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim() || !selectedTeam) return;

    setInviteFeedback('');
    try {
      const res = await api.post(`/teams/${selectedTeam.id}/members`, {
        email: inviteEmail
      });
      
      setInviteFeedback(res.data.message);
      setInviteEmail('');

      // If user was successfully added (not stubbed), reload members list
      if (!res.data.isStubbed && res.data.member) {
        setMembers([...members, res.data.member]);
      }
    } catch (err) {
      setInviteFeedback(err.response?.data?.message || 'Failed to add member.');
    }
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[500px]">
        <div className="text-primary font-bold animate-pulse text-lg">Loading Enterprise Teams...</div>
      </div>
    );
  }

  return (
    <div className="max-w-container-max-width mx-auto space-y-10 text-left">
      {/* Page Header */}
      <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div>
          <h2 className="text-display-lg font-display-lg text-on-surface">Team Management</h2>
          <p className="text-body-lg font-body-lg text-on-surface-variant max-w-2xl">
            Orchestrate your enterprise operations across global departments with precision and unified visibility.
          </p>
        </div>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="gradient-primary px-8 py-4 rounded-xl text-white font-headline-md flex items-center gap-3 shadow-lg shadow-primary/20 hover:shadow-primary/40 active:scale-95 transition-all"
        >
          <span className="material-symbols-outlined select-none">add_circle</span>
          Create Team
        </button>
      </section>

      {error && (
        <div className="p-4 bg-error/10 border border-error/20 text-error rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Main Team Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {teams.map((team) => (
          <div key={team.id} className="glass-card rounded-2xl p-6 flex flex-col h-[280px]">
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 rounded-xl bg-primary-container flex items-center justify-center text-primary border border-white/10">
                <span className="material-symbols-outlined text-[28px] select-none">terminal</span>
              </div>
              {team.creatorId === user?.id ? (
                <span className="bg-emerald-500/15 text-emerald-400 px-3 py-1 rounded text-label-md font-bold uppercase tracking-wider">
                  Creator
                </span>
              ) : (
                <span className="bg-secondary/15 text-secondary px-3 py-1 rounded text-label-md font-bold uppercase tracking-wider">
                  Member
                </span>
              )}
            </div>
            
            <h3 className="text-headline-md font-headline-md text-on-surface mb-2">{team.name}</h3>
            <p className="text-body-sm text-on-surface-variant line-clamp-2 mb-auto">{team.description || 'No description provided.'}</p>
            
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/5">
              <div className="text-xs text-on-surface-variant">
                <span>By: {team.creator?.name || 'Unknown'}</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleOpenMembers(team)}
                  className="px-4 py-2 bg-surface-container-highest text-on-surface text-label-md font-bold rounded-lg hover:bg-surface-bright transition-colors"
                >
                  Members
                </button>
                {team.creatorId === user?.id && (
                  <button
                    onClick={() => handleDeleteTeam(team.id)}
                    className="p-2 hover:bg-error/10 text-on-surface-variant hover:text-error rounded-lg transition-colors"
                    title="Delete Team"
                  >
                    <span className="material-symbols-outlined text-[20px] align-middle">delete</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* New Team Placeholder Card */}
        <div
          onClick={() => setIsCreateOpen(true)}
          className="border-2 border-dashed border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center text-center group cursor-pointer hover:border-primary/50 hover:bg-white/5 transition-all h-[280px]"
        >
          <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <span className="material-symbols-outlined text-[32px] text-on-surface-variant group-hover:text-primary">add</span>
          </div>
          <p className="text-headline-md font-headline-md text-on-surface-variant group-hover:text-on-surface">Add New Team</p>
          <p className="text-body-sm text-on-surface-variant mt-1">Scale your organization with a new team.</p>
        </div>
      </div>

      {/* CREATE TEAM DIALOG */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/60 backdrop-blur-sm">
          <form onSubmit={handleCreateTeam} className="glass-panel w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4">
            <h3 className="text-headline-md font-headline-md text-on-surface">Create New Team</h3>
            
            <div className="space-y-1">
              <label className="text-xs font-bold text-primary uppercase tracking-widest block">Team Name</label>
              <input
                type="text"
                required
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                placeholder="e.g. Core Engineering"
                className="w-full bg-surface-container-low border border-white/10 rounded-xl p-3 text-on-surface focus:ring-2 focus:ring-primary/20 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-primary uppercase tracking-widest block">Description</label>
              <textarea
                value={newTeamDesc}
                onChange={(e) => setNewTeamDesc(e.target.value)}
                placeholder="Brief summary of department operations..."
                rows="3"
                className="w-full bg-surface-container-low border border-white/10 rounded-xl p-3 text-on-surface focus:ring-2 focus:ring-primary/20 outline-none resize-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="px-4 py-2 text-on-surface-variant hover:text-on-surface transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-secondary-container text-white font-bold rounded-lg hover:opacity-90 active:scale-95 transition-all"
              >
                Create
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MANAGE MEMBERS DIALOG */}
      {selectedTeam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/60 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-lg rounded-2xl shadow-2xl p-6 flex flex-col max-h-[85vh]">
            <div className="flex justify-between items-start border-b border-white/5 pb-4 mb-4">
              <div>
                <h3 className="text-headline-md font-headline-md text-on-surface">{selectedTeam.name} Members</h3>
                <p className="text-xs text-on-surface-variant mt-1">Manage membership list and invite engineers</p>
              </div>
              <button
                onClick={() => setSelectedTeam(null)}
                className="p-1 hover:bg-white/10 rounded-full transition-colors text-on-surface-variant"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Invite Form */}
            <form onSubmit={handleInviteMember} className="mb-6">
              <label className="text-xs font-bold text-primary uppercase tracking-widest block mb-2">Invite Member via Email</label>
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  placeholder="colleague@company.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="flex-grow bg-surface-container-low border border-white/10 rounded-xl px-4 py-2.5 text-sm text-on-surface focus:ring-2 focus:ring-primary/20 outline-none"
                />
                <button
                  type="submit"
                  className="bg-secondary-container text-white px-5 rounded-xl font-bold hover:brightness-110 active:scale-95 transition-all"
                >
                  Invite
                </button>
              </div>
              {inviteFeedback && (
                <p className={`text-xs mt-2 ${inviteFeedback.includes('successfully') || inviteFeedback.includes('stubbed') ? 'text-emerald-400 font-medium' : 'text-error'}`}>
                  {inviteFeedback}
                </p>
              )}
            </form>

            {/* Members List */}
            <div className="flex-grow overflow-y-auto custom-scrollbar space-y-3">
              <label className="text-xs font-bold text-primary uppercase tracking-widest block mb-1">Active List</label>
              
              {loadingMembers ? (
                <div className="text-center py-6 text-on-surface-variant animate-pulse">Loading member directory...</div>
              ) : members.length === 0 ? (
                <div className="text-center py-6 text-on-surface-variant text-sm">No members found.</div>
              ) : (
                members.map((member) => (
                  <div key={member.id} className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low border border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-surface-container-highest border border-white/10 flex items-center justify-center text-xs font-bold text-secondary">
                        {getInitials(member.name)}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-on-surface">{member.name}</p>
                        <p className="text-[10px] text-on-surface-variant">{member.email}</p>
                      </div>
                    </div>
                    
                    <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                      member.role === 'creator' ? 'bg-primary/10 text-primary border border-primary/20' : 'bg-surface-container-highest text-on-surface-variant'
                    }`}>
                      {member.role}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Teams;
