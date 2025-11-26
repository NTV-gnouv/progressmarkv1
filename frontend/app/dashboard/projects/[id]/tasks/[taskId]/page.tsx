"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { api } from "@/lib/api";
import { getErrorMessage, formatDate } from "@/lib/utils";
import { ArrowLeft, Save } from "lucide-react";
import toast from "react-hot-toast";
import { useLanguage } from "@/lib/contexts/LanguageContext";

type Task = {
  id: number;
  title: string;
  description?: string;
  status: "todo" | "in_progress" | "review" | "done";
  priority: "low" | "medium" | "high" | "critical";
  dueAt?: string;
  resultText?: string;
  leaderScore?: number;
  leaderFeedback?: string;
  mentorScore?: number;
  mentorFeedback?: string;
  aiScore?: number;
  aiReason?: string;
  assignees?: Array<{
    id: number;
    fullName: string;
    email: string;
  }>;
  createdAt: string;
  updatedAt: string;
};

const statusColors = {
  todo: "bg-gray-100 text-gray-800",
  in_progress: "bg-blue-100 text-blue-800",
  review: "bg-yellow-100 text-yellow-800",
  done: "bg-green-100 text-green-800",
};

const priorityColors = {
  low: "bg-green-100 text-green-800",
  medium: "bg-yellow-100 text-yellow-800",
  high: "bg-orange-100 text-orange-800",
  critical: "bg-red-100 text-red-800",
};

export default function TaskDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { t } = useLanguage();
  const projectId = params.id as string;
  const taskId = params.taskId as string;

  const [task, setTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState<string>("");
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    status: "todo" as Task["status"],
    priority: "medium" as Task["priority"],
    dueAt: "",
    resultText: "",
    leaderScore: "",
    leaderFeedback: "",
    mentorScore: "",
    mentorFeedback: "",
  });

  useEffect(() => {
    loadTaskData();
    loadCurrentUser();
  }, [taskId]);

  const loadCurrentUser = async () => {
    try {
      const userStr = localStorage.getItem("user");
      if (userStr) {
        const user = JSON.parse(userStr);
        setCurrentUserId(user.id);
      }
      
      // Get user role from members list
      const membersRes = await api.projects.getMembers(Number(projectId));
      const responseData = membersRes.data.data || membersRes.data;
      
      // Handle response structure: could be { members: [...] } or direct array
      const membersArray = Array.isArray(responseData) ? responseData : responseData.members || [];
      
      console.log('🔍 DEBUG - Members Response:', responseData);
      console.log('🔍 DEBUG - Members Array:', membersArray);
      
      const currentUserMember = membersArray.find((m: any) => m.id === JSON.parse(userStr || "{}").id);
      
      console.log('🔍 DEBUG - Current User Member:', currentUserMember);
      console.log('🔍 DEBUG - Teams:', currentUserMember?.teams);
      
      // Determine role from team membership (admin, member, reviewer)
      if (currentUserMember?.teams && Array.isArray(currentUserMember.teams)) {
        const roles: string[] = currentUserMember.teams.map((t: any) => (t.role || '').toLowerCase());
        console.log('🔍 DEBUG - Extracted roles:', roles);
        
        // Priority: admin > reviewer > member
        if (roles.includes('admin')) {
          setCurrentUserRole('admin');
        } else if (roles.includes('reviewer')) {
          setCurrentUserRole('reviewer');
        } else {
          setCurrentUserRole('member');
        }
        
        console.log('🔍 DEBUG - Set currentUserRole to:', currentUserRole);
      } else {
        console.log('🔍 DEBUG - No teams found, defaulting to member');
        setCurrentUserRole('member');
      }
    } catch (error) {
      console.error("Failed to load user:", error);
    }
  };

  const loadTaskData = async () => {
    try {
      setIsLoading(true);
      const response = await api.tasks.getById(Number(taskId));
      const taskData = response.data.data || response.data;
      setTask(taskData);
      
      // Initialize form data
      setFormData({
        title: taskData.title,
        description: taskData.description || "",
        status: taskData.status,
        priority: taskData.priority,
        dueAt: taskData.dueAt ? new Date(taskData.dueAt).toISOString().slice(0, 16) : "",
        resultText: taskData.resultText || "",
        leaderScore: taskData.leaderScore?.toString() || "",
        leaderFeedback: taskData.leaderFeedback || "",
        mentorScore: taskData.mentorScore?.toString() || "",
        mentorFeedback: taskData.mentorFeedback || "",
      });
    } catch (error) {
      toast.error(getErrorMessage(error));
      router.push(`/dashboard/projects/${projectId}`);
    } finally {
      setIsLoading(false);
    }
  };

  const canEdit = (): boolean => {
    if (!currentUserId || !task) return false;
    
    // Check if user is assigned to this task
    const isAssigned = task.assignees?.some(a => a.id === currentUserId) || false;
    
    /**
     * Permission rules:
     * - admin: can edit everything
     * - reviewer: can edit status + leader review
     * - member (assigned): can edit result only
     * - member (not assigned): cannot edit
     */
    return currentUserRole === 'admin' || currentUserRole === 'reviewer' || (currentUserRole === 'member' && isAssigned);
  };

  const handleSave = async () => {
    if (!task) return;

    try {
      setIsSaving(true);
      const updateData: any = {};
      
      /**
       * Build update payload based on role:
       * - admin: all fields
       * - reviewer: status, leaderScore, leaderFeedback
       * - member (assigned): resultText only
       */
      if (currentUserRole === 'admin') {
        // Admin can update everything
        updateData.title = formData.title;
        updateData.description = formData.description;
        updateData.status = formData.status;
        updateData.priority = formData.priority;
        updateData.dueAt = formData.dueAt || undefined;
        updateData.resultText = formData.resultText;
        if (formData.leaderScore) {
          updateData.leaderScore = parseFloat(formData.leaderScore);
        }
        updateData.leaderFeedback = formData.leaderFeedback;
      } else if (currentUserRole === 'reviewer') {
        // Reviewer can update status and leader review fields
        updateData.status = formData.status;
        if (formData.leaderScore) {
          updateData.leaderScore = parseFloat(formData.leaderScore);
        }
        updateData.leaderFeedback = formData.leaderFeedback;
      } else if (currentUserRole === 'member' && isAssigned) {
        // Assigned member can only update result
        updateData.resultText = formData.resultText;
      }

      await api.tasks.update(task.id, updateData);
      toast.success(t("tasks.taskUpdated"));
      setIsEditing(false);
      loadTaskData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!task) return null;

  const isAssigned = task.assignees?.some(a => a.id === currentUserId) || false;
  const canUserEdit = canEdit();

  console.log('🎯 RENDER - currentUserRole:', currentUserRole);
  console.log('🎯 RENDER - isEditing:', isEditing);
  console.log('🎯 RENDER - canUserEdit:', canUserEdit);
  console.log('🎯 RENDER - isAssigned:', isAssigned);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push(`/dashboard/projects/${projectId}`)}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t("tasks.taskDetail")}</h1>
            <p className="text-sm text-gray-500 mt-1">
              {t("common.created")}: {formatDate(task.createdAt)}
            </p>
          </div>
        </div>
        {canUserEdit && (
          <div className="flex gap-3">
            {!isEditing ? (
              <Button onClick={() => setIsEditing(true)}>
                {t("common.edit")}
              </Button>
            ) : (
              <>
                <Button variant="outline" onClick={() => {
                  setIsEditing(false);
                  loadTaskData();
                }}>
                  {t("common.cancel")}
                </Button>
                <Button onClick={handleSave} disabled={isSaving}>
                  <Save className="w-4 h-4 mr-2" />
                  {isSaving ? t("common.saving") : t("common.save")}
                </Button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Task Information (all fields visible; inputs disabled if cannot edit) */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">{t("tasks.taskInformation")}</h2>
        </CardHeader>
        <CardBody className="space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t("tasks.title")} <span className="text-red-500">*</span>
            </label>
            <Input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              disabled={!(isEditing && currentUserRole === 'admin')}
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
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100"
              rows={4}
              placeholder={t("tasks.descriptionPlaceholder")}
              disabled={!(isEditing && currentUserRole === 'admin')}
            />
          </div>

          {/* Status and Priority */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t("tasks.status")}
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as Task["status"] })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100"
                disabled={!(isEditing && (currentUserRole === 'reviewer' || currentUserRole === 'admin'))}
              >
                <option value="todo">{t("tasks.status_todo")}</option>
                <option value="in_progress">{t("tasks.status_in_progress")}</option>
                <option value="review">{t("tasks.status_review")}</option>
                <option value="done">{t("tasks.status_done")}</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t("tasks.priority")}
              </label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value as Task["priority"] })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100"
                disabled={!(isEditing && currentUserRole === 'admin')}
              >
                <option value="low">{t("tasks.priority_low")}</option>
                <option value="medium">{t("tasks.priority_medium")}</option>
                <option value="high">{t("tasks.priority_high")}</option>
                <option value="critical">{t("tasks.priority_critical")}</option>
              </select>
            </div>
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
              disabled={!(isEditing && currentUserRole === 'admin')}
            />
          </div>

          {/* Assignees */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t("tasks.assignees")}
            </label>
            <div className="flex flex-wrap gap-2">
              {task.assignees && task.assignees.length > 0 ? (
                task.assignees.map((assignee) => (
                  <div key={assignee.id} className="flex items-center gap-2 px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm">
                    <span>{assignee.fullName}</span>
                  </div>
                ))
              ) : (
                <p className="text-gray-500">-</p>
              )}
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Result Section - Always visible; member edits result; reviewer edits feedback */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">{t("tasks.result")}</h2>
        </CardHeader>
        <CardBody>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t("tasks.result")}
            </label>
            <textarea
              value={formData.resultText}
              onChange={(e) => setFormData({ ...formData, resultText: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100"
              rows={6}
              placeholder={t("tasks.resultPlaceholder")}
              disabled={!(isEditing && ((currentUserRole === 'member' && isAssigned) || currentUserRole === 'admin'))}
            />
          </div>
        </CardBody>
      </Card>

      {/* Leader Review Section - Admin and Reviewer can edit */}
      {(currentUserRole === 'admin' || currentUserRole === 'reviewer' || task.leaderFeedback || task.leaderScore !== undefined) && (
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">{t("tasks.leaderReview")}</h2>
          </CardHeader>
          <CardBody className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t("tasks.leaderScore")} (0-10)
              </label>
              <Input
                type="number"
                min="0"
                max="10"
                step="0.1"
                value={formData.leaderScore}
                onChange={(e) => setFormData({ ...formData, leaderScore: e.target.value })}
                placeholder="0-10"
                disabled={!(isEditing && (currentUserRole === 'admin' || currentUserRole === 'reviewer'))}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t("tasks.leaderFeedback")}
              </label>
              <textarea
                value={formData.leaderFeedback}
                onChange={(e) => setFormData({ ...formData, leaderFeedback: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100"
                rows={4}
                placeholder={t("tasks.feedbackPlaceholder")}
                disabled={!(isEditing && (currentUserRole === 'admin' || currentUserRole === 'reviewer'))}
              />
            </div>
          </CardBody>
        </Card>
      )}

      {/* Separate reviewer review card removed; feedback handled inline above */}

      {/* AI Review Section */}
      {(task.aiScore !== null && task.aiScore !== undefined) && (
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">{t("tasks.aiReview")}</h2>
          </CardHeader>
          <CardBody className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t("tasks.aiScore")}
              </label>
              <p className="text-2xl font-bold text-purple-600">{task.aiScore}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t("tasks.aiReason")}
              </label>
              <div className="p-4 bg-purple-50 rounded-lg">
                <p className="text-gray-700 whitespace-pre-wrap">{task.aiReason || "-"}</p>
              </div>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
