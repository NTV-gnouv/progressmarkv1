"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { ArrowLeft, Plus, X } from "lucide-react";
import toast from "react-hot-toast";
import { useLanguage } from "@/lib/contexts/LanguageContext";

type Member = {
  id: number;
  fullName: string;
  email: string;
};

type Project = {
  id: number;
  name: string;
  teams?: Array<{ id: number; name: string }>;
};

export default function NewTaskPage() {
  const params = useParams();
  const router = useRouter();
  const { t } = useLanguage();
  const projectId = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showMemberDropdown, setShowMemberDropdown] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    teamId: "",
    assigneeIds: [] as number[],
    priority: "medium" as "low" | "medium" | "high" | "critical",
    dueAt: "",
    resultText: "",
  });

  useEffect(() => {
    loadData();
  }, [projectId]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (showMemberDropdown && !target.closest('.member-dropdown-container')) {
        setShowMemberDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMemberDropdown]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [projectRes, membersRes] = await Promise.all([
        api.projects.getById(Number(projectId)),
        api.projects.getMembers(Number(projectId)),
      ]);

      const projectData = projectRes.data.data || projectRes.data;
      setProject(projectData);

      const membersData = membersRes.data.data?.members || membersRes.data.members || [];
      setMembers(membersData);

      // Auto select first team if available
      if (projectData.teams && projectData.teams.length > 0) {
        setFormData(prev => ({ ...prev, teamId: String(projectData.teams![0].id) }));
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
      router.push(`/dashboard/projects/${projectId}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.assigneeIds.length === 0) {
      toast.error(t("tasks.selectMemberRequired"));
      return;
    }

    try {
      setIsSubmitting(true);
      const teamId = formData.teamId || project?.teams?.[0]?.id;
      if (!teamId) {
        toast.error("No team available");
        return;
      }

      await api.tasks.create({
        title: formData.title,
        description: formData.description,
        projectId: Number(projectId),
        teamId: Number(teamId),
        priority: formData.priority,
        dueAt: formData.dueAt || undefined,
        assignees: formData.assigneeIds,
      });

      toast.success(t("tasks.taskCreated"));
      router.push(`/dashboard/projects/${projectId}?tab=tasks`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.back()}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t("tasks.newTask")}</h1>
          <p className="text-sm text-gray-600">
            {project?.name}
          </p>
        </div>
      </div>

      {/* Form */}
      <Card>
        <CardBody>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t("tasks.title")} <span className="text-red-500">*</span>
              </label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder={t("tasks.taskName")}
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t("tasks.description")}
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent min-h-[120px]"
                placeholder={t("tasks.descriptionPlaceholder")}
              />
            </div>

            {/* Team Selection (if multiple teams) */}
            {project?.teams && project.teams.length > 1 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("projects.team")} <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.teamId}
                  onChange={(e) => setFormData({ ...formData, teamId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  required
                >
                  {project.teams.map(team => (
                    <option key={team.id} value={team.id}>{team.name}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Assignees */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t("projects.assignee")} <span className="text-red-500">*</span>
              </label>
              <div className="relative member-dropdown-container">
                <button
                  type="button"
                  onClick={() => setShowMemberDropdown(!showMemberDropdown)}
                  className="w-full px-4 py-2 text-left border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white flex items-center justify-between"
                >
                  <span className="text-gray-700">
                    {formData.assigneeIds.length === 0
                      ? t("tasks.selectMember")
                      : `${formData.assigneeIds.length} ${t("tasks.membersSelected")}`
                    }
                  </span>
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {showMemberDropdown && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    {members.length === 0 ? (
                      <div className="px-4 py-3 text-sm text-gray-500">
                        {t("projects.noMembers")}
                      </div>
                    ) : (
                      members.map(member => (
                        <label
                          key={member.id}
                          className="flex items-center px-4 py-2 hover:bg-gray-50 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={formData.assigneeIds.includes(member.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFormData({
                                  ...formData,
                                  assigneeIds: [...formData.assigneeIds, member.id]
                                });
                              } else {
                                setFormData({
                                  ...formData,
                                  assigneeIds: formData.assigneeIds.filter(id => id !== member.id)
                                });
                              }
                            }}
                            className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                          />
                          <span className="ml-3 text-sm text-gray-700">
                            {member.fullName}
                            <span className="text-gray-500 ml-1">({member.email})</span>
                          </span>
                        </label>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Selected members tags */}
              {formData.assigneeIds.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {formData.assigneeIds.map(id => {
                    const member = members.find(m => m.id === id);
                    return member ? (
                      <span
                        key={id}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm"
                      >
                        {member.fullName}
                        <button
                          type="button"
                          onClick={() => {
                            setFormData({
                              ...formData,
                              assigneeIds: formData.assigneeIds.filter(assigneeId => assigneeId !== id)
                            });
                          }}
                          className="hover:text-primary-900"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ) : null;
                  })}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-6">
              {/* Priority */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("tasks.priority")}
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="low">{t("tasks.priority_low")}</option>
                  <option value="medium">{t("tasks.priority_medium")}</option>
                  <option value="high">{t("tasks.priority_high")}</option>
                  <option value="critical">{t("tasks.priority_critical")}</option>
                </select>
              </div>

              {/* Due Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("tasks.dueDate")}
                </label>
                <Input
                  type="datetime-local"
                  value={formData.dueAt}
                  onChange={(e) => setFormData({ ...formData, dueAt: e.target.value })}
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 justify-end pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={isSubmitting}
              >
                {t("common.cancel")}
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? t("common.saving") : t("common.create")}
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
