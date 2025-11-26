"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import { getErrorMessage, getRoleColor, formatRelativeTime } from "@/lib/utils";
import { Plus, Users, Mail, Trash2, Settings, Eye, Edit } from "lucide-react";
import toast from "react-hot-toast";
import type { Team } from "@/lib/types";
import { useLanguage } from "@/lib/contexts/LanguageContext";

export default function TeamsPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [teams, setTeams] = useState<Team[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });
  const [inviteData, setInviteData] = useState({
    email: "",
    role: "member" as "manager" | "member" | "reviewer",
  });
  const [editData, setEditData] = useState({
    name: "",
    description: "",
  });

  useEffect(() => {
    loadTeams();
  }, []);

  const loadTeams = async () => {
    try {
      setIsLoading(true);
      const response = await api.teams.getAll();
      setTeams(response.data.data?.teams || response.data.teams || []);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.teams.create(formData);
      toast.success(t('teams.createSuccess'));
      setShowCreateModal(false);
      setFormData({ name: "", description: "" });
      loadTeams();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeam) return;

    try {
      await api.teams.inviteMember(selectedTeam.id, inviteData);
      toast.success(t('teams.inviteSuccess'));
      setShowInviteModal(false);
      setInviteData({ email: "", role: "member" });
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleDeleteTeam = async (team: Team) => {
    if (!confirm(`${t('common.confirm')} "${team.name}"?`)) return;

    try {
      await api.teams.delete(team.id);
      toast.success(t('teams.deleteSuccess'));
      loadTeams();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleEditTeam = (team: Team) => {
    setSelectedTeam(team);
    setEditData({
      name: team.name,
      description: team.description || "",
    });
    setShowEditModal(true);
  };

  const handleUpdateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeam) return;

    try {
      await api.teams.update(selectedTeam.id, editData);
      toast.success(t('teams.updateSuccess'));
      setShowEditModal(false);
      setSelectedTeam(null);
      loadTeams();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleJoinAllTeams = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/teams/join-all', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
      });
      
      const data = await response.json();
      
      if (response.ok) {
        toast.success(data.message || 'Joined all teams!');
        loadTeams();
      } else {
        toast.error(data.error || 'Failed to join teams');
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('teams.title')}</h1>
          <p className="text-gray-600 mt-1">
              {t('teams.manageTeams')}
            </p>
          </div>
          <Button
            variant="primary"
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2"
          >
            <Plus size={20} />
            {t('teams.createTeam')}
          </Button>
        </div>

        {/* Teams Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : teams.length === 0 ? (
          <Card>
            <CardBody>
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {t('teams.noTeamsYet')}
                </h3>
                <p className="text-gray-600 mb-4">
                  {t('teams.getStartedTeam')}
                </p>
                <div className="flex gap-3 justify-center">
                  <Button
                    variant="primary"
                    onClick={() => setShowCreateModal(true)}
                  >
                    {t('teams.createTeam')}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleJoinAllTeams}
                  >
                    {t('teams.joinAllTeams')}
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teams.map((team) => {
              // Check permissions
              const isManagerOrCreator = team.currentUserRole === 'manager' || team.isCurrentUserCreator;
              const isMemberOrReviewer = team.currentUserRole === 'member' || team.currentUserRole === 'reviewer';
              
              return (
                <Card key={team.id} hover className="group">
                  <CardHeader className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {team.name}
                        </h3>
                        {isManagerOrCreator && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditTeam(team);
                            }}
                            className="text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-100"
                            title={t('teams.editTeamInfo')}
                          >
                            <Edit size={16} />
                          </button>
                        )}
                      </div>
                      {team.description && (
                        <p className="text-sm text-gray-600 line-clamp-2 mt-1">
                          {team.description}
                        </p>
                      )}
                    </div>
                  </CardHeader>
                  <CardBody>
                    <div className="space-y-3">
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Users size={16} />
                          <span>{team._count?.members || 0} {t('teams.members').toLowerCase()}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Settings size={16} />
                          <span>{team._count?.projects || 0} {t('teams.projects')}</span>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500">
                        {t('teams.created')} {formatRelativeTime(team.createdAt)}
                      </p>
                    </div>
                  </CardBody>
                  <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => router.push(`/dashboard/teams/${team.id}`)}
                      className="flex items-center gap-1 flex-1"
                    >
                      <Eye size={14} />
                      {t('teams.viewDetails')}
                    </Button>
                    
                    {isManagerOrCreator ? (
                      // Manager/Creator: Show Invite + Delete
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedTeam(team);
                            setShowInviteModal(true);
                          }}
                          className="flex items-center gap-1"
                        >
                          <Mail size={14} />
                          {t('teams.invite')}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteTeam(team)}
                          className="flex items-center gap-1 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={14} />
                          {t('teams.delete')}
                        </Button>
                      </>
                    ) : isMemberOrReviewer ? (
                      // Member/Reviewer: Show Leave Team
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          if (!confirm(t('teams.confirmLeaveTeam'))) return;
                          try {
                            await api.teams.leaveTeam(team.id);
                            toast.success(t('teams.leftTeam'));
                            loadTeams();
                          } catch (error) {
                            toast.error(getErrorMessage(error));
                          }
                        }}
                        className="flex items-center gap-1 text-red-600 border-red-300 hover:bg-red-50"
                      >
                        {t('teams.outTeam')}
                      </Button>
                    ) : null}
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* Create Team Modal */}
        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title={t('teams.createTeam')}
        >
          <form onSubmit={handleCreateTeam} className="space-y-4">
            <Input
              label={t('teams.teamName')}
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder={t('teams.enterTeamName')}
              required
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('teams.descriptionOptional')}
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder={t('teams.describeTeam')}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div className="flex gap-3 justify-end pt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowCreateModal(false)}
              >
                {t('common.cancel')}
              </Button>
              <Button type="submit" variant="primary">
                {t('teams.createTeam')}
              </Button>
            </div>
          </form>
        </Modal>

        {/* Invite Member Modal */}
        <Modal
          isOpen={showInviteModal}
          onClose={() => setShowInviteModal(false)}
          title={`${t('teams.inviteMember')} - ${selectedTeam?.name}`}
        >
          <form onSubmit={handleInviteMember} className="space-y-4">
            <Input
              label={t('teams.emailAddress')}
              type="email"
              value={inviteData.email}
              onChange={(e) =>
                setInviteData({ ...inviteData, email: e.target.value })
              }
              placeholder={t('teams.emailPlaceholder')}
              required
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('teams.role')}
              </label>
              <select
                value={inviteData.role}
                onChange={(e) =>
                  setInviteData({
                    ...inviteData,
                    role: e.target.value as any,
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="manager">{t('teams.roleManager')}</option>
                <option value="member">{t('teams.roleMember')}</option>
                <option value="reviewer">{t('teams.roleReviewer')}</option>
              </select>
            </div>
            <div className="flex gap-3 justify-end pt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowInviteModal(false)}
              >
                {t('common.cancel')}
              </Button>
              <Button type="submit" variant="primary">
              {t('teams.sendInvitation')}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Team Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedTeam(null);
        }}
        title={t('teams.editTeam')}
      >
        <form onSubmit={handleUpdateTeam} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('teams.teamName')} *
            </label>
            <Input
              value={editData.name}
              onChange={(e) =>
                setEditData({ ...editData, name: e.target.value })
              }
              placeholder={t('teams.enterTeamName')}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('teams.description')}
            </label>
            <textarea
              value={editData.description}
              onChange={(e) =>
                setEditData({ ...editData, description: e.target.value })
              }
              placeholder={t('teams.describeTeam')}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="flex gap-3 justify-end pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setShowEditModal(false);
                setSelectedTeam(null);
              }}
            >
              {t('common.cancel')}
            </Button>
            <Button type="submit" variant="primary">
              {t('teams.saveChanges')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}