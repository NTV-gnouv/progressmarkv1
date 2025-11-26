"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { api } from "@/lib/api";
import { getErrorMessage, formatDate } from "@/lib/utils";
import { 
  ArrowLeft, 
  FileText, 
  Users, 
  CheckSquare, 
  Settings, 
  Plus, 
  Trash2,
  ExternalLink,
  Calendar,
  Edit
} from "lucide-react";
import toast from "react-hot-toast";
import { useLanguage } from "@/lib/contexts/LanguageContext";

type Project = {
  id: number;
  name: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  owner: {
    id: number;
    fullName: string;
    email: string;
  };
  documents?: Array<{
    id: number;
    title: string;
    url: string;
    createdAt: string;
  }>;
  teams?: Array<{
    id: number;
    name: string;
    memberCount?: number;
  }>;
  taskCount?: number;
  createdAt: string;
  updatedAt: string;
};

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
  aiScore?: number;
  aiReason?: string;
  assignees?: Array<{
    id: number;
    fullName: string;
  }>;
};

type Member = {
  id: number;
  fullName: string;
  email: string;
  phone?: string;
  tasksTotal: number;
  tasksInProgress: number;
  tasksCompleted: number;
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

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { t } = useLanguage();
  const projectId = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"tasks" | "documents" | "members" | "settings">("tasks");
  
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddDocModal, setShowAddDocModal] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState<string>("");

  const [editData, setEditData] = useState({
    name: "",
    description: "",
    startDate: "",
    endDate: "",
  });

  const [newDocument, setNewDocument] = useState({
    title: "",
    url: "",
  });

  useEffect(() => {
    loadProjectData();
    loadCurrentUser();
  }, [projectId]);

  const loadCurrentUser = async () => {
    try {
      const userStr = localStorage.getItem("user");
      if (!userStr) return;
      
      const user = JSON.parse(userStr);
      setCurrentUserId(user.id);
      
      // Get user role from members list
      const membersRes = await api.projects.getMembers(Number(projectId));
      const responseData = membersRes.data.data || membersRes.data;
      const membersArray = Array.isArray(responseData) ? responseData : responseData.members || [];
      const currentUserMember = membersArray.find((m: any) => m.id === user.id);
      
      // Check role from team membership (admin, reviewer, member)
      if (currentUserMember?.teams && Array.isArray(currentUserMember.teams)) {
        const roles: string[] = currentUserMember.teams.map((t: any) => (t.role || '').toLowerCase());
        
        // Priority: admin > reviewer > member
        if (roles.includes('admin')) {
          setCurrentUserRole('admin');
        } else if (roles.includes('reviewer')) {
          setCurrentUserRole('reviewer');
        } else {
          setCurrentUserRole('member');
        }
      } else {
        setCurrentUserRole('member');
      }
    } catch (error) {
      console.error("Failed to load user:", error);
      setCurrentUserRole('member'); // Default to member on error
    }
  };

  const loadProjectData = async () => {
    try {
      setIsLoading(true);
      const [projectRes, tasksRes, membersRes] = await Promise.all([
        api.projects.getById(Number(projectId)),
        api.tasks.getAll({ projectId: Number(projectId) }),
        api.projects.getMembers(Number(projectId)),
      ]);
      
      const projectData = projectRes.data.data || projectRes.data;
      setProject(projectData);
      
      const tasksData = tasksRes.data.data?.tasks || tasksRes.data.tasks || [];
      setTasks(tasksData);

      // Load members from API
      const membersData = membersRes.data.data?.members || membersRes.data.members || [];
      setMembers(membersData);
    } catch (error) {
      toast.error(getErrorMessage(error));
      router.push("/dashboard/projects");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditProject = () => {
    if (!project) return;
    setEditData({
      name: project.name,
      description: project.description || "",
      startDate: project.startDate || "",
      endDate: project.endDate || "",
    });
    setShowEditModal(true);
  };

  const handleUpdateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.projects.update(Number(projectId), editData);
      toast.success(t("projects.projectUpdated"));
      setShowEditModal(false);
      loadProjectData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleAddDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.projects.addDocument(Number(projectId), newDocument);
      toast.success(t("projects.documentAdded"));
      setShowAddDocModal(false);
      setNewDocument({ title: "", url: "" });
      loadProjectData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleDeleteDocument = async (docId: number) => {
    if (!confirm(t("projects.confirmDeleteDocument"))) return;
    try {
      await api.projects.deleteDocument(Number(projectId), docId);
      toast.success(t("projects.documentDeleted"));
      loadProjectData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const canEditTask = (task: Task): boolean => {
    if (!currentUserId) return false;
    
    // Check if user is assigned to this task
    const isAssigned = task.assignees?.some(a => a.id === currentUserId) || false;
    
    /**
     * Permission rules for Task List edit button:
     * - admin: can edit all tasks
     * - reviewer: can edit all tasks (for status + leader review)
     * - member (assigned): can edit assigned tasks only
     * - member (not assigned): cannot edit
     */
    return currentUserRole === 'admin' || currentUserRole === 'reviewer' || (currentUserRole === 'member' && isAssigned);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!project) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push("/dashboard/projects")}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
            {project.description && (
              <p className="text-gray-600 mt-1">{project.description}</p>
            )}
          </div>
        </div>
        <Button onClick={handleEditProject}>
          <Settings className="w-4 h-4 mr-2" />
          {t("common.settings")}
        </Button>
      </div>

      {/* Project Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardBody>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <CheckSquare className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">{t("projects.totalTasks")}</p>
                <p className="text-2xl font-bold text-gray-900">{tasks.length}</p>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">{t("projects.totalMembers")}</p>
                <p className="text-2xl font-bold text-gray-900">{members.length}</p>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <FileText className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">{t("projects.documents")}</p>
                <p className="text-2xl font-bold text-gray-900">{project.documents?.length || 0}</p>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">{t("projects.startDate")}</p>
                <p className="text-lg font-semibold text-gray-900">
                  {project.startDate ? formatDate(project.startDate) : "N/A"}
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-8">
          <button
            onClick={() => setActiveTab("tasks")}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === "tasks"
                ? "border-primary-600 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            <CheckSquare className="w-4 h-4 inline mr-2" />
            {t("projects.tasks")}
          </button>
          <button
            onClick={() => setActiveTab("documents")}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === "documents"
                ? "border-primary-600 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            <FileText className="w-4 h-4 inline mr-2" />
            {t("projects.documents")}
          </button>
          <button
            onClick={() => setActiveTab("members")}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === "members"
                ? "border-primary-600 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            <Users className="w-4 h-4 inline mr-2" />
            {t("projects.members")}
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === "tasks" && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">{t("projects.taskList")}</h2>
              <Button onClick={() => router.push(`/dashboard/projects/${projectId}/tasks/new`)}>
                <Plus className="w-4 h-4 mr-2" />
                {t("tasks.newTask")}
              </Button>
            </div>
          </CardHeader>
          <CardBody>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t("common.edit")}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t("tasks.title")}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t("tasks.assignees")}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t("tasks.status")}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t("tasks.priority")}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t("tasks.dueDate")}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t("tasks.result")}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Leader</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">AI</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {tasks.map((task) => (
                    <tr key={task.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {canEditTask(task) ? (
                          <button
                            onClick={() => router.push(`/dashboard/projects/${projectId}/tasks/${task.id}`)}
                            className="text-primary-600 hover:text-primary-700"
                            title={t("common.edit")}
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        ) : (
                          <span className="text-gray-300">
                            <Edit className="w-4 h-4" />
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{task.id}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{task.title}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {task.assignees?.map(a => a.fullName).join(", ") || "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs rounded-full ${statusColors[task.status]}`}>
                          {t(`tasks.status_${task.status}`)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs rounded-full ${priorityColors[task.priority]}`}>
                          {t(`tasks.priority_${task.priority}`)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {task.dueAt ? formatDate(task.dueAt) : "-"}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                        {task.resultText || "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {task.leaderScore || "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {task.aiScore || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {tasks.length === 0 && (
                <div className="text-center py-12">
                  <CheckSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">{t("tasks.noTasks")}</p>
                </div>
              )}
            </div>
          </CardBody>
        </Card>
      )}

      {activeTab === "documents" && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">{t("projects.documents")}</h2>
              <Button onClick={() => setShowAddDocModal(true)}>
                <Plus className="w-4 h-4 mr-2" />
                {t("projects.addDocument")}
              </Button>
            </div>
          </CardHeader>
          <CardBody>
            <div className="space-y-4">
              {project.documents?.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="font-medium text-gray-900">{doc.title}</p>
                      <a 
                        href={doc.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-sm text-primary-600 hover:underline flex items-center gap-1"
                      >
                        {doc.url}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteDocument(doc.id)}
                    className="text-red-600 hover:text-red-700 p-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {(!project.documents || project.documents.length === 0) && (
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">{t("projects.noDocuments")}</p>
                </div>
              )}
            </div>
          </CardBody>
        </Card>
      )}

      {activeTab === "members" && (
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">{t("projects.members")}</h2>
          </CardHeader>
          <CardBody>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t("teams.memberName")}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t("common.email")}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t("projects.totalTasks")}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t("projects.inProgress")}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t("projects.completed")}</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {members.map((member) => (
                    <tr key={member.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{member.fullName}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{member.email || "-"}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{member.tasksTotal}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600">{member.tasksInProgress}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600">{member.tasksCompleted}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {members.length === 0 && (
                <div className="text-center py-12">
                  <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">{t("projects.noMembers")}</p>
                </div>
              )}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Edit Project Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title={t("projects.editProject")}
      >
        <form onSubmit={handleUpdateProject} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("projects.projectName")} <span className="text-red-500">*</span>
            </label>
            <Input
              value={editData.name}
              onChange={(e) => setEditData({ ...editData, name: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("projects.description")}
            </label>
            <textarea
              value={editData.description}
              onChange={(e) => setEditData({ ...editData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t("projects.startDate")}
              </label>
              <Input
                type="date"
                value={editData.startDate}
                onChange={(e) => setEditData({ ...editData, startDate: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t("projects.endDate")}
              </label>
              <Input
                type="date"
                value={editData.endDate}
                onChange={(e) => setEditData({ ...editData, endDate: e.target.value })}
              />
            </div>
          </div>

          <div className="flex gap-3 justify-end">
            <Button type="button" variant="outline" onClick={() => setShowEditModal(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit">{t("common.save")}</Button>
          </div>
        </form>
      </Modal>

      {/* Add Document Modal */}
      <Modal
        isOpen={showAddDocModal}
        onClose={() => setShowAddDocModal(false)}
        title={t("projects.addDocument")}
      >
        <form onSubmit={handleAddDocument} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("projects.documentTitle")} <span className="text-red-500">*</span>
            </label>
            <Input
              value={newDocument.title}
              onChange={(e) => setNewDocument({ ...newDocument, title: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("projects.documentUrl")} <span className="text-red-500">*</span>
            </label>
            <Input
              type="url"
              value={newDocument.url}
              onChange={(e) => setNewDocument({ ...newDocument, url: e.target.value })}
              placeholder="https://..."
              required
            />
          </div>

          <div className="flex gap-3 justify-end">
            <Button type="button" variant="outline" onClick={() => setShowAddDocModal(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit">{t("common.add")}</Button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
