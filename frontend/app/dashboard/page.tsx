"use client";

import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Users, FolderKanban, CheckSquare, TrendingUp } from "lucide-react";
import { useAuthStore } from "@/lib/store/auth";

export default function DashboardPage() {
  const { user } = useAuthStore();

  const stats = [
    {
      name: "Total Teams",
      value: "0",
      icon: Users,
      color: "bg-blue-500",
      change: "+0%",
    },
    {
      name: "Active Projects",
      value: "0",
      icon: FolderKanban,
      color: "bg-purple-500",
      change: "+0%",
    },
    {
      name: "Tasks Completed",
      value: "0",
      icon: CheckSquare,
      color: "bg-green-500",
      change: "+0%",
    },
    {
      name: "Performance",
      value: "0%",
      icon: TrendingUp,
      color: "bg-orange-500",
      change: "+0%",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Welcome back, {user?.fullName}! 👋
        </h2>
        <p className="text-gray-600">
          Here's what's happening with your projects today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.name} hover>
            <CardBody>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{stat.name}</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {stat.value}
                  </p>
                  <p className="text-sm text-green-600 mt-1">
                    {stat.change} from last month
                  </p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900">
              Recent Projects
            </h3>
          </CardHeader>
          <CardBody>
            <div className="text-center py-8 text-gray-500">
              No projects yet. Create your first project!
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900">
              Recent Tasks
            </h3>
          </CardHeader>
          <CardBody>
            <div className="text-center py-8 text-gray-500">
              No tasks yet. Start by creating a project!
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
