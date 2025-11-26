"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { api } from "@/lib/api";
import { getErrorMessage, formatRelativeTime } from "@/lib/utils";
import { ArrowLeft, Users, Mail, Edit, Trash2, UserPlus, Shield } from "lucide-react";
import toast from "react-hot-toast";
import { useLanguage } from "@/lib/contexts/LanguageContext";
import type { Team } from "@/lib/types";
import PendingInvitationsTable from "@/components/teams/PendingInvitationsTable";

type TeamMember = {
  id: number;
  role: "manager" | "member" | "reviewer";
  status: string;
  joinedAt: string;
  isCreator?: boolean;
  user: {
    id: number;
    fullName: string;
    email: string;
    phone?: string;
  };
};

type TeamDetail = Team & {
  members: TeamMember[];
  manager?: {
    id: number;
    fullName: string;
    email: string;
  };
  project?: {
    id: number;
    name: string;
    description?: string;
  };
};

const roleColors = {
  manager: "bg-purple-100 text-purple-800",
  member: "bg-blue-100 text-blue-800",
  reviewer: "bg-green-100 text-green-800",
};

export default function TeamDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { t } = useLanguage();
  const teamId = params.id as string;

  const [team, setTeam] = useState<TeamDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showEditTeamModal, setShowEditTeamModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  
  const [editData, setEditData] = useState({
    role: "member" as "manager" | "member" | "reviewer",
  });

  const [inviteData, setInviteData] = useState({
    email: "",
    role: "member" as "manager" | "member" | "reviewer",
  });

  const [editTeamData, setEditTeamData] = useState({
    name: "",
    description: "",
  });

  useEffect(() => {
    const initPage = async () => {
      // Get current user from localStorage or API
      const userStr = localStorage.getItem("user");
      let userId = null;
      
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          userId = user.id;
          setCurrentUserId(userId);
        } catch (e) {
          console.error('Failed to parse user:', e);
        }
      }
      
      // If still no user, try to fetch from API
      if (!userStr) {
        try {
          const response = await api.auth.getProfile();
          const user = response.data.data || response.data;
          userId = user.id;
          setCurrentUserId(userId);
          localStorage.setItem("user", JSON.stringify(user));
        } catch (error) {
          console.error('Failed to get user from API:', error);
        }
      }
      
      // Load team detail after ensuring we have userId
      await loadTeamDetail();
    };
    
    initPage();
  }, [teamId]);

  const loadTeamDetail = async () => {
    try {
      setIsLoading(true);
      const response = await api.teams.getById(Number(teamId));
      setTeam(response.data.data || response.data);
    } catch (error) {
      toast.error(getErrorMessage(error));
      router.push("/dashboard/teams");
    } finally {
      setIsLoading(false);
    }
  };

  // Check permissions - only managers and creators can invite/manage members
  const currentMember = team?.members?.find(m => Number(m.user.id) === Number(currentUserId));
  const isCreator = currentMember?.isCreator || false;
  const currentMemberRole = currentMember?.role;
  const isManager = currentMemberRole === 'manager';
  const canManageMembers = isManager || isCreator;
  const canInviteMembers = canManageMembers;

  // Debug log
  if (team && currentUserId) {
    console.log('🔍 Permission Debug:', {
      currentUserId,
      teamMembers: team.members?.map(m => ({
        userId: m.user.id,
        name: m.user.fullName,
        role: m.role,
        isCreator: m.isCreator
      })),
      currentMember,
      isCreator,
      isManager,
      canManageMembers
    });
  }

  const handleEditMember = (member: TeamMember) => {
    setSelectedMember(member);
    setEditData({ role: member.role });
    setShowEditModal(true);
  };

  const handleUpdateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) return;

    try {
      await api.teams.updateMember(Number(teamId), selectedMember.user.id, editData);
      toast.success(t("teams.memberUpdated"));
      setShowEditModal(false);
      setSelectedMember(null);
      loadTeamDetail();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleRemoveMember = async (member: TeamMember) => {
    if (!confirm(t("teams.confirmRemoveMember").replace("{name}", member.user.fullName))) return;

    try {
      await api.teams.removeMember(Number(teamId), member.user.id);
      toast.success(t("teams.memberRemoved"));
      loadTeamDetail();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await api.teams.inviteMember(Number(teamId), inviteData);
      toast.success(t("teams.invitationSent"));
      setShowInviteModal(false);
      setInviteData({ email: "", role: "member" });
      loadTeamDetail(); // Refresh to show pending invitation
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleLeaveTeam = async () => {
    if (!confirm(t("teams.confirmLeaveTeam"))) return;

    try {
      await api.teams.leaveTeam(Number(teamId));
      toast.success(t("teams.leftTeam"));
      router.push("/dashboard/teams");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleEditTeam = () => {
    if (!team) return;
    setEditTeamData({
      name: team.name,
      description: team.description || "",
    });
    setShowEditTeamModal(true);
  };

  const handleUpdateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await api.teams.update(Number(teamId), editTeamData);
      toast.success(t("teams.teamUpdated"));
      setShowEditTeamModal(false);
      loadTeamDetail();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const getRoleDescription = (role: "manager" | "member" | "reviewer") => {
    const descriptions = {
      manager: t("teams.roleManager"),
      member: t("teams.roleMember"),
      reviewer: t("teams.roleReviewer"),
    };
    return descriptions[role];
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!team) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => router.push("/dashboard/teams")}
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{team.name}</h1>
              {team.description && (
                <p className="text-gray-600 mt-1">{team.description}</p>
              )}
            </div>
            {canManageMembers && (
              <button
                onClick={handleEditTeam}
                className="text-gray-500 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-100"
                title={t("teams.editTeam")}
              >
                <Edit className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
        <div className="flex gap-3">
          {canManageMembers && (
            <Button onClick={() => setShowInviteModal(true)}>
              <UserPlus className="w-4 h-4 mr-2" />
              {t("teams.inviteMember")}
            </Button>
          )}
          {!isCreator && (
            <Button variant="outline" onClick={handleLeaveTeam} className="text-red-600 border-red-300 hover:bg-red-50">
              {t("teams.leaveTeam")}
            </Button>
          )}
        </div>
      </div>

      {/* Team Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardBody>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">{t("teams.totalMembers")}</p>
                <p className="text-2xl font-bold text-gray-900">{team.members?.length || 0}</p>
              </div>
            </div>
          </CardBody>
        </Card>

        {team.manager && (
          <Card>
            <CardBody>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <Shield className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">{t("teams.teamManager")}</p>
                  <p className="text-lg font-semibold text-gray-900">{team.manager.fullName}</p>
                </div>
              </div>
            </CardBody>
          </Card>
        )}

        {team.project && (
          <Card>
            <CardBody>
              <div>
                <p className="text-sm text-gray-600">{t("teams.project")}</p>
                <p className="text-lg font-semibold text-gray-900">{team.project.name}</p>
              </div>
            </CardBody>
          </Card>
        )}
      </div>

      {/* Members Table */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-gray-900">{t("teams.members")}</h2>
        </CardHeader>
        <CardBody>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t("teams.name")}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t("teams.email")}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t("teams.role")}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t("teams.joinedAt")}
                  </th>
                  {isManager && (
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t("teams.actions")}
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {team.members?.map((member) => (
                  <tr key={member.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center text-white font-semibold">
                          {member.user.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {member.user.fullName}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-600">
                        <Mail className="w-4 h-4 mr-2" />
                        {member.user.email}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${roleColors[member.role]}`}>
                        {getRoleDescription(member.role)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {formatRelativeTime(member.joinedAt)}
                    </td>
                    {isManager && (
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end gap-2">
                          {member.isCreator ? (
                            <span className="text-xs text-gray-500 italic px-2 py-1">
                              {t("teams.teamCreator")}
                            </span>
                          ) : (
                            // Manager can edit/remove other members
                            <>
                              <button
                                onClick={() => handleEditMember(member)}
                                className="text-primary-600 hover:text-primary-900"
                                title={t("common.edit")}
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleRemoveMember(member)}
                                className="text-red-600 hover:text-red-900"
                                title={t("common.delete")}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>

            {(!team.members || team.members.length === 0) && (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">{t("teams.noMembers")}</p>
              </div>
            )}
          </div>
        </CardBody>
      </Card>

      {/* Pending Invitations Table */}
      <PendingInvitationsTable 
        teamId={Number(teamId)} 
        onInvitationChange={loadTeamDetail}
      />

      {/* Edit Member Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedMember(null);
        }}
        title={t("teams.editMember")}
      >
        <form onSubmit={handleUpdateMember} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("teams.memberName")}
            </label>
            <Input
              value={selectedMember?.user.fullName || ""}
              disabled
              className="bg-gray-50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("teams.role")} <span className="text-red-500">*</span>
            </label>
            <select
              value={editData.role}
              onChange={(e) => setEditData({ ...editData, role: e.target.value as any })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            >
              <option value="manager">{t("teams.roleManager")} - {t("teams.roleManagerDesc")}</option>
              <option value="member">{t("teams.roleMember")} - {t("teams.roleMemberDesc")}</option>
              <option value="reviewer">{t("teams.roleReviewer")} - {t("teams.roleReviewerDesc")}</option>
            </select>
          </div>

          {/* Role Permissions Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-blue-900 mb-2">
              {t("teams.rolePermissions")}:
            </h4>
            <ul className="text-xs text-blue-800 space-y-1">
              {editData.role === "manager" && (
                <>
                  <li>• {t("teams.permCreateTask")}</li>
                  <li>• {t("teams.permAssignTask")}</li>
                  <li>• {t("teams.permEditTask")}</li>
                  <li>• {t("teams.permTrackProgress")}</li>
                  <li>• {t("teams.permComment")}</li>
                  <li>• {t("teams.permReview")}</li>
                  <li>• {t("teams.permManageUsers")}</li>
                </>
              )}
              {editData.role === "member" && (
                <>
                  <li>• {t("teams.permComment")}</li>
                  <li>• {t("teams.permUpdateProgress")}</li>
                  <li>• {t("teams.permUpdateStatus")}</li>
                </>
              )}
              {editData.role === "reviewer" && (
                <>
                  <li>• {t("teams.permReviewTasks")}</li>
                  <li>• {t("teams.permTrackProgress")}</li>
                  <li>• {t("teams.permComment")}</li>
                </>
              )}
            </ul>
          </div>

          <div className="flex gap-3 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowEditModal(false);
                setSelectedMember(null);
              }}
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit">
              {t("common.save")}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Invite Member Modal */}
      <Modal
        isOpen={showInviteModal}
        onClose={() => {
          setShowInviteModal(false);
          setInviteData({ email: "", role: "member" });
        }}
        title={t("teams.inviteMember")}
      >
        <form onSubmit={handleInviteMember} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("teams.email")} <span className="text-red-500">*</span>
            </label>
            <Input
              type="email"
              value={inviteData.email}
              onChange={(e) => setInviteData({ ...inviteData, email: e.target.value })}
              placeholder={t("teams.emailPlaceholder")}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("teams.role")} <span className="text-red-500">*</span>
            </label>
            <select
              value={inviteData.role}
              onChange={(e) => setInviteData({ ...inviteData, role: e.target.value as any })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            >
              <option value="manager">{t("teams.roleManager")}</option>
              <option value="member">{t("teams.roleMember")}</option>
              <option value="reviewer">{t("teams.roleReviewer")}</option>
            </select>
          </div>

          <div className="flex gap-3 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowInviteModal(false);
                setInviteData({ email: "", role: "member" });
              }}
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit">
              {t("teams.sendInvitation")}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Team Modal */}
      <Modal
        isOpen={showEditTeamModal}
        onClose={() => {
          setShowEditTeamModal(false);
          setEditTeamData({ name: "", description: "" });
        }}
        title={t("teams.editTeam")}
      >
        <form onSubmit={handleUpdateTeam} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("teams.teamName")} <span className="text-red-500">*</span>
            </label>
            <Input
              value={editTeamData.name}
              onChange={(e) => setEditTeamData({ ...editTeamData, name: e.target.value })}
              placeholder={t("teams.teamName")}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("teams.description")}
            </label>
            <textarea
              value={editTeamData.description}
              onChange={(e) => setEditTeamData({ ...editTeamData, description: e.target.value })}
              placeholder={t("teams.description")}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent min-h-[100px]"
            />
          </div>

          <div className="flex gap-3 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowEditTeamModal(false);
                setEditTeamData({ name: "", description: "" });
              }}
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit">
              {t("common.save")}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
