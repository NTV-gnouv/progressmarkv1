"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";
import { getErrorMessage, formatRelativeTime } from "@/lib/utils";
import { Mail, RefreshCw, Trash2, Clock, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import { useLanguage } from "@/lib/contexts/LanguageContext";

type PendingInvitation = {
  id: number;
  email: string;
  role: string;
  status: "pending" | "expired";
  expiresAt: string;
  createdAt: string;
  invitedBy: {
    id: number;
    fullName: string;
    email: string;
  };
};

type Props = {
  teamId: number;
  onInvitationChange?: () => void;
};

const roleColors = {
  manager: "bg-purple-100 text-purple-800",
  member: "bg-blue-100 text-blue-800",
  reviewer: "bg-green-100 text-green-800",
  mentor: "bg-orange-100 text-orange-800",
  viewer: "bg-gray-100 text-gray-800",
};

export default function PendingInvitationsTable({ teamId, onInvitationChange }: Props) {
  const { t } = useLanguage();
  const [invitations, setInvitations] = useState<PendingInvitation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);

  useEffect(() => {
    loadInvitations();
  }, [teamId]);

  const loadInvitations = async () => {
    try {
      setIsLoading(true);
      const response = await api.teams.getTeamInvitations(teamId);
      setInvitations(response.data.data);
    } catch (error) {
      console.error("Failed to load invitations:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async (invitationId: number) => {
    try {
      setProcessingId(invitationId);
      await api.teams.resendInvitation(teamId, invitationId);
      toast.success(t("teams.invitationResent"));
      loadInvitations();
      onInvitationChange?.();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setProcessingId(null);
    }
  };

  const handleCancel = async (invitationId: number) => {
    if (!confirm(t("teams.confirmCancelInvitation"))) return;

    try {
      setProcessingId(invitationId);
      await api.teams.cancelInvitation(teamId, invitationId);
      toast.success(t("teams.invitationCancelled"));
      loadInvitations();
      onInvitationChange?.();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusBadge = (invitation: PendingInvitation) => {
    const isExpired = new Date(invitation.expiresAt) < new Date();
    
    if (isExpired || invitation.status === "expired") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded bg-red-100 text-red-800">
          <AlertCircle className="w-3 h-3" />
          {t("teams.expired")}
        </span>
      );
    }

    const hoursLeft = (new Date(invitation.expiresAt).getTime() - new Date().getTime()) / (1000 * 60 * 60);
    
    if (hoursLeft < 24) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded bg-orange-100 text-orange-800">
          <Clock className="w-3 h-3" />
          {t("teams.expiresIn24h")}
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded bg-green-100 text-green-800">
        <Clock className="w-3 h-3" />
        {t("teams.pending")}
      </span>
    );
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold text-gray-900">
            {t("teams.pendingInvitations")}
          </h3>
        </CardHeader>
        <CardBody>
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        </CardBody>
      </Card>
    );
  }

  if (invitations.length === 0) {
    return null; // Don't show section if no invitations
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">
            {t("teams.pendingInvitations")} ({invitations.length})
          </h3>
          <Button variant="outline" size="sm" onClick={loadInvitations}>
            <RefreshCw className="w-4 h-4 mr-2" />
            {t("common.refresh")}
          </Button>
        </div>
      </CardHeader>
      <CardBody>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t("teams.email")}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t("teams.role")}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t("teams.status")}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t("teams.invitedBy")}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t("teams.sentAt")}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t("teams.actions")}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {invitations.map((invitation) => {
                const isExpired = new Date(invitation.expiresAt) < new Date() || invitation.status === "expired";
                
                return (
                  <tr key={invitation.id} className={isExpired ? "bg-red-50" : ""}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-900">{invitation.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded ${roleColors[invitation.role as keyof typeof roleColors] || roleColors.member}`}>
                        {t(`teams.roles.${invitation.role}`)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(invitation)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-600">{invitation.invitedBy.fullName}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-500">
                        {formatRelativeTime(invitation.createdAt)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        {isExpired ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleResend(invitation.id)}
                            disabled={processingId === invitation.id}
                          >
                            <RefreshCw className="w-4 h-4 mr-1" />
                            {t("teams.resend")}
                          </Button>
                        ) : null}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleCancel(invitation.id)}
                          disabled={processingId === invitation.id}
                          className="text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardBody>
    </Card>
  );
}
