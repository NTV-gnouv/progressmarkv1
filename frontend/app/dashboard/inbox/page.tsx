"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";
import { getErrorMessage, formatRelativeTime } from "@/lib/utils";
import { Bell, Check, CheckCheck, Trash2, Mail, MailOpen, X, Users, Clock } from "lucide-react";
import toast from "react-hot-toast";
import { useLanguage } from "@/lib/contexts/LanguageContext";
import { useRouter } from "next/navigation";

type Notification = {
  id: number;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  data?: any;
};

type Invitation = {
  id: number;
  email: string;
  role: string;
  status: string;
  expiresAt: string;
  createdAt: string;
  team: {
    id: number;
    name: string;
    description?: string;
  };
  project: {
    id: number;
    name: string;
  } | null;
  invitedBy: {
    id: number;
    fullName: string;
    email: string;
  };
};

export default function InboxPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [unreadCount, setUnreadCount] = useState(0);
  const [processingInvitationId, setProcessingInvitationId] = useState<number | null>(null);

  useEffect(() => {
    loadData();
  }, [filter]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [notifResponse, invitResponse] = await Promise.all([
        api.notifications.getAll({
          unreadOnly: filter === "unread",
          limit: 100,
        }),
        api.invitations.getPending(),
      ]);
      
      const notifData = notifResponse.data.data;
      setNotifications(notifData.notifications);
      setUnreadCount(notifData.unreadCount);
      setInvitations(invitResponse.data.data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAsRead = async (notificationId: number) => {
    try {
      await api.notifications.markAsRead(notificationId);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      toast.success(t("notifications.markedAsRead"));
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.notifications.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success(t("notifications.allMarkedAsRead"));
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleDelete = async (notificationId: number) => {
    if (!confirm(t("notifications.confirmDelete"))) return;

    try {
      await api.notifications.delete(notificationId);
      setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
      toast.success(t("notifications.deleted"));
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleAcceptInvitation = async (invitationId: number) => {
    try {
      setProcessingInvitationId(invitationId);
      const response = await api.invitations.accept(invitationId);
      
      toast.success(t("invitations.acceptSuccess"));
      
      // Remove from list
      setInvitations(prev => prev.filter(inv => inv.id !== invitationId));
      
      // Reload notifications
      loadData();
      
      // Navigate to team page
      const teamId = response.data.data.teamId;
      setTimeout(() => {
        router.push(`/dashboard/teams/${teamId}`);
      }, 1000);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setProcessingInvitationId(null);
    }
  };

  const handleDeclineInvitation = async (invitationId: number) => {
    if (!confirm(t("invitations.confirmDecline"))) return;

    try {
      setProcessingInvitationId(invitationId);
      await api.invitations.decline(invitationId);
      
      toast.success(t("invitations.declineSuccess"));
      
      // Remove from list
      setInvitations(prev => prev.filter(inv => inv.id !== invitationId));
      
      // Reload notifications
      loadData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setProcessingInvitationId(null);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "team_invitation":
        return { icon: "👥", color: "bg-blue-100 text-blue-600" };
      case "task_assigned":
        return { icon: "📋", color: "bg-green-100 text-green-600" };
      case "task_completed":
        return { icon: "✅", color: "bg-purple-100 text-purple-600" };
      default:
        return { icon: "📢", color: "bg-gray-100 text-gray-600" };
    }
  };

  const getRoleBadgeColor = (role: string) => {
    const colors = {
      manager: "bg-purple-100 text-purple-700",
      mentor: "bg-blue-100 text-blue-700",
      member: "bg-green-100 text-green-700",
      viewer: "bg-gray-100 text-gray-700",
    };
    return colors[role as keyof typeof colors] || colors.viewer;
  };

  const getExpiryStatus = (expiresAt: string) => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const hoursLeft = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    if (hoursLeft < 24) {
      return { text: t("invitations.expiresIn24h"), color: "text-red-600" };
    } else if (hoursLeft < 72) {
      return { text: t("invitations.expiresIn3d"), color: "text-orange-600" };
    }
    return { text: t("invitations.expiresIn7d"), color: "text-gray-600" };
  };

  const totalItems = notifications.length + invitations.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t("notifications.inbox")}</h1>
        <p className="text-gray-600 mt-1">{t("notifications.inboxDescription")}</p>
      </div>

      {/* Stats and Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === "all"
                ? "bg-primary-100 text-primary-700"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {t("notifications.all")} ({totalItems})
          </button>
          <button
            onClick={() => setFilter("unread")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === "unread"
                ? "bg-primary-100 text-primary-700"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {t("notifications.unread")} ({unreadCount})
          </button>
        </div>

        {unreadCount > 0 && (
          <Button variant="outline" onClick={handleMarkAllAsRead}>
            <CheckCheck className="w-4 h-4 mr-2" />
            {t("notifications.markAllRead")}
          </Button>
        )}
      </div>

      {/* Content */}
      <Card>
        <CardBody className="p-0">
          {isLoading ? (
            <div className="p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            </div>
          ) : totalItems === 0 ? (
            <div className="p-12 text-center">
              <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {t("notifications.noNotifications")}
              </h3>
              <p className="text-gray-600">
                {filter === "unread"
                  ? t("notifications.noUnreadNotifications")
                  : t("notifications.noNotificationsYet")}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {/* Team Invitations - Show first with priority */}
              {invitations.map((invitation) => {
                const expiryStatus = getExpiryStatus(invitation.expiresAt);
                
                return (
                  <div
                    key={`invitation-${invitation.id}`}
                    className="p-6 bg-blue-50 border-l-4 border-blue-500"
                  >
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                        <Users className="w-6 h-6 text-blue-600" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-gray-900">
                            {t("invitations.teamInvitation")}
                          </h3>
                          <span className={`px-2 py-0.5 text-xs font-medium rounded ${getRoleBadgeColor(invitation.role)}`}>
                            {t(`teams.roles.${invitation.role}`)}
                          </span>
                        </div>

                        <p className="text-gray-900 mb-2">
                          {t("invitations.invitedBy")}: <strong>{invitation.invitedBy.fullName}</strong> → <strong>{invitation.team.name}</strong>
                        </p>

                        {invitation.project && (
                          <p className="text-sm text-gray-600 mb-2">
                            {t("invitations.project")}: <span className="font-medium">{invitation.project.name}</span>
                          </p>
                        )}

                        <div className="flex items-center gap-4 text-sm text-gray-600 mt-2">
                          <div className="flex items-center gap-1">
                            <Mail className="w-4 h-4" />
                            <span>{t("invitations.invitedBy")}: {invitation.invitedBy.fullName}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>{formatRelativeTime(invitation.createdAt)}</span>
                          </div>
                        </div>

                        <div className={`flex items-center gap-1 text-sm mt-2 ${expiryStatus.color}`}>
                          <Clock className="w-4 h-4" />
                          <span>{expiryStatus.text}</span>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 mt-4">
                          <Button
                            onClick={() => handleAcceptInvitation(invitation.id)}
                            disabled={processingInvitationId === invitation.id}
                            size="sm"
                          >
                            <Check className="w-4 h-4 mr-2" />
                            {t("invitations.accept")}
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => handleDeclineInvitation(invitation.id)}
                            disabled={processingInvitationId === invitation.id}
                            size="sm"
                            className="text-red-600 border-red-200 hover:bg-red-50"
                          >
                            <X className="w-4 h-4 mr-2" />
                            {t("invitations.decline")}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Regular Notifications */}
              {notifications.map((notification) => {
                const { icon, color } = getNotificationIcon(notification.type);
                
                return (
                  <div
                    key={`notification-${notification.id}`}
                    className={`p-6 transition-colors ${
                      !notification.isRead ? "bg-blue-50" : "hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div className={`flex-shrink-0 w-12 h-12 rounded-lg ${color} flex items-center justify-center text-2xl`}>
                        {icon}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 mb-1">
                              {notification.title}
                            </h3>
                            <p className="text-gray-600 mb-2">{notification.message}</p>
                            <p className="text-sm text-gray-500">
                              {formatRelativeTime(notification.createdAt)}
                            </p>
                          </div>

                          {/* Status Badge */}
                          {!notification.isRead && (
                            <span className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full mt-2"></span>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 mt-4">
                          {!notification.isRead && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleMarkAsRead(notification.id)}
                            >
                              <Check className="w-4 h-4 mr-2" />
                              {t("notifications.markAsRead")}
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDelete(notification.id)}
                            className="text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            {t("common.delete")}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Info Box */}
      {invitations.length > 0 && (
        <Card className="bg-blue-50 border-blue-200">
          <CardBody className="p-4">
            <p className="text-sm text-blue-800">
              ℹ️ {t("invitations.expiryInfo")}
            </p>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
