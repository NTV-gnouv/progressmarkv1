"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { api } from "@/lib/api";
import { getErrorMessage, formatDate, getStatusColor } from "@/lib/utils";
import { Plus, FolderKanban, Calendar, Users, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import type { Project, Team } from "@/lib/types";
import { useLanguage } from "@/lib/contexts/LanguageContext";

export default function ProjectsPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<"mine" | "member">("mine");
  const [myProjects, setMyProjects] = useState<Project[]>([]);
  const [memberProjects, setMemberProjects] = useState<Project[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    startDate: "",
    endDate: "",
    status: "planning" as "planning" | "active" | "on-hold" | "completed" | "cancelled",
    teamId: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [myProjectsRes, memberProjectsRes, teamsRes] = await Promise.all([
        api.projects.getAll({ scope: 'mine' }),
        api.projects.getAll({ scope: 'member' }),
        api.teams.getAll(),
      ]);
      setMyProjects(myProjectsRes.data.data?.projects || myProjectsRes.data.projects || []);
      setMemberProjects(memberProjectsRes.data.data?.projects || memberProjectsRes.data.projects || []);
      setTeams(teamsRes.data.data?.teams || teamsRes.data.teams || []);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const projects = activeTab === "mine" ? myProjects : memberProjects;

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        teamId: formData.teamId ? parseInt(formData.teamId) : undefined,
      };
      await api.projects.create(data);
      toast.success(t('projects.createSuccess'));
      setShowCreateModal(false);
      setFormData({
        name: "",
        description: "",
        startDate: "",
        endDate: "",
        status: "planning",
        teamId: "",
      });
      loadData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleDeleteProject = async (project: Project) => {
    if (!confirm(`${t('common.confirm')} "${project.name}"?`)) return;

    try {
      await api.projects.delete(project.id);
      toast.success(t('projects.deleteSuccess'));
      loadData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('projects.title')}</h1>
          <p className="text-gray-600 mt-1">
            {t('projects.manageProjects')}
            </p>
          </div>
          <Button
            variant="primary"
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2"
          >
            <Plus size={20} />
            {t('projects.createProject')}
          </Button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex gap-8">
            <button
              onClick={() => setActiveTab("mine")}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === "mine"
                  ? "border-primary-600 text-primary-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              {t('projects.myProjects')} ({myProjects.length})
            </button>
            <button
              onClick={() => setActiveTab("member")}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === "member"
                  ? "border-primary-600 text-primary-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              {t('projects.memberProjects')} ({memberProjects.length})
            </button>
          </nav>
        </div>

        {/* Projects Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <Card>
            <CardBody>
              <div className="text-center py-12">
                <FolderKanban className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {t('projects.noProjectsYet')}
                </h3>
                <p className="text-gray-600 mb-4">
                  {t('projects.getStartedProject')}
                </p>
                <Button
                  variant="primary"
                  onClick={() => setShowCreateModal(true)}
                >
                  {t('projects.createProject')}
                </Button>
              </div>
            </CardBody>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <Card key={project.id} hover className="group">
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {project.name}
                    </h3>
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                        project.status
                      )}`}
                    >
                      {project.status}
                    </span>
                  </div>
                  {project.description && (
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {project.description}
                    </p>
                  )}
                </CardHeader>
                <CardBody>
                  <div className="space-y-3">
                    {project.startDate && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar size={16} />
                        <span>
                          {formatDate(project.startDate, "MMM d, yyyy")}
                          {project.endDate &&
                            ` - ${formatDate(project.endDate, "MMM d, yyyy")}`}
                        </span>
                      </div>
                    )}
                    {project.team && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Users size={16} />
                        <span>{project.team.name}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span>{project._count?.tasks || 0} tasks</span>
                      <span>{project._count?.documents || 0} documents</span>
                    </div>
                  </div>
                </CardBody>
                <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => router.push(`/dashboard/projects/${project.id}`)}
                  >
                    {t("teams.viewDetails")}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDeleteProject(project)}
                    className="text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Create Project Modal */}
        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title={t('projects.createProject')}
          size="lg"
        >
          <form onSubmit={handleCreateProject} className="space-y-4">
            <Input
              label={t('projects.projectName')}
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder={t('projects.projectName')}
              required
            />
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('projects.description')}
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder={t('projects.description')}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label={t('projects.startDate')}
                type="date"
                value={formData.startDate}
                onChange={(e) =>
                  setFormData({ ...formData, startDate: e.target.value })
                }
              />
              <Input
                label={t('projects.endDate')}
                type="date"
                value={formData.endDate}
                onChange={(e) =>
                  setFormData({ ...formData, endDate: e.target.value })
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('projects.status')}
                </label>
                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status: e.target.value as any,
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="planning">{t('projects.statuses.planning')}</option>
                  <option value="active">{t('projects.statuses.active')}</option>
                  <option value="on-hold">{t('projects.statuses.onHold')}</option>
                  <option value="completed">{t('projects.statuses.completed')}</option>
                  <option value="cancelled">{t('projects.statuses.cancelled')}</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('projects.team')} ({t('common.optional')})
                </label>
                <select
                  value={formData.teamId}
                  onChange={(e) =>
                    setFormData({ ...formData, teamId: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">{t('projects.noTeam')}</option>
                  {teams.map((team) => (
                    <option key={team.id} value={team.id}>
                      {team.name}
                    </option>
                  ))}
                </select>
              </div>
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
              {t('projects.createProject')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}