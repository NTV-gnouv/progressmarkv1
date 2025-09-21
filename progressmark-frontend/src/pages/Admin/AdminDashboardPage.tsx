import React from 'react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { 
  BarChart3, 
  Users, 
  CheckCircle, 
  TrendingUp, 
  AlertCircle,
  Settings,
  Shield,
  Database,
  Activity
} from 'lucide-react';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import Card from '../../components/ui/Card';

const AdminDashboardPage: React.FC = () => {
  useDocumentTitle('Admin Dashboard');
  const { user } = useAuth();

  const adminStats = [
    {
      title: 'Tổng người dùng',
      value: '1,234',
      change: '+12% từ tháng trước',
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'Dự án hoạt động',
      value: '456',
      change: '+8% từ tháng trước',
      icon: BarChart3,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: 'Task hoàn thành',
      value: '8,901',
      change: '+23% từ tháng trước',
      icon: CheckCircle,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      title: 'Đánh giá AI',
      value: '2,345',
      change: '+45% từ tháng trước',
      icon: Activity,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    }
  ];

  const systemHealth = [
    {
      name: 'API Server',
      status: 'Healthy',
      uptime: '99.9%',
      responseTime: '120ms'
    },
    {
      name: 'Database',
      status: 'Healthy',
      uptime: '99.8%',
      responseTime: '45ms'
    },
    {
      name: 'AI Service',
      status: 'Healthy',
      uptime: '99.7%',
      responseTime: '2.3s'
    },
    {
      name: 'File Storage',
      status: 'Warning',
      uptime: '98.5%',
      responseTime: '890ms'
    }
  ];

  const recentActivities = [
    {
      id: 1,
      user: 'Nguyễn Văn A',
      action: 'Tạo dự án mới',
      project: 'E-commerce Platform',
      timestamp: '2 phút trước',
      type: 'project'
    },
    {
      id: 2,
      user: 'Trần Thị B',
      action: 'Hoàn thành task',
      project: 'Mobile App v2.0',
      timestamp: '15 phút trước',
      type: 'task'
    },
    {
      id: 3,
      user: 'Lê Văn C',
      action: 'Chạy đánh giá AI',
      project: 'Code Review System',
      timestamp: '1 giờ trước',
      type: 'ai'
    },
    {
      id: 4,
      user: 'Phạm Thị D',
      action: 'Thêm thành viên',
      project: 'Marketing Campaign',
      timestamp: '2 giờ trước',
      type: 'team'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Healthy':
        return 'bg-green-100 text-green-800';
      case 'Warning':
        return 'bg-yellow-100 text-yellow-800';
      case 'Error':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'project':
        return BarChart3;
      case 'task':
        return CheckCircle;
      case 'ai':
        return Activity;
      case 'team':
        return Users;
      default:
        return Activity;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'project':
        return 'text-blue-500';
      case 'task':
        return 'text-green-500';
      case 'ai':
        return 'text-purple-500';
      case 'team':
        return 'text-orange-500';
      default:
        return 'text-gray-500';
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Admin Dashboard
              </h1>
              <p className="text-gray-600 mt-2">
                Quản lý hệ thống và giám sát hoạt động
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex items-center text-sm text-gray-600">
                <Shield className="w-4 h-4 mr-2" />
                Admin: {user?.name}
              </div>
              <button className="btn-outline">
                <Settings className="w-4 h-4 mr-2" />
                Cài đặt
              </button>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {adminStats.map((stat, index) => (
              <Card key={index} className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                    <p className="text-sm text-gray-500 mt-1">{stat.change}</p>
                  </div>
                  <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                </div>
              </Card>
            ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* System Health */}
          <div className="lg:col-span-2">
              <Card className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">Tình trạng hệ thống</h2>
                  <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                    Xem chi tiết
                  </button>
                </div>
                
                <div className="space-y-4">
                  {systemHealth.map((service, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                          <div>
                            <h3 className="font-medium text-gray-900">{service.name}</h3>
                            <div className="flex items-center space-x-4 mt-1">
                              <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(service.status)}`}>
                                {service.status}
                              </span>
                              <span className="text-xs text-gray-500">
                                Uptime: {service.uptime}
                              </span>
                              <span className="text-xs text-gray-500">
                                Response: {service.responseTime}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="w-16 h-2 bg-gray-200 rounded-full">
                            <div className="w-3/4 h-full bg-green-500 rounded-full"></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
          </div>

          {/* Quick Actions & Recent Activities */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Thao tác nhanh</h3>
                <div className="space-y-3">
                  <button className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center">
                      <Users className="w-5 h-5 text-blue-600 mr-3" />
                      <span className="font-medium">Quản lý người dùng</span>
                    </div>
                  </button>
                  <button className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center">
                      <Database className="w-5 h-5 text-green-600 mr-3" />
                      <span className="font-medium">Quản lý dữ liệu</span>
                    </div>
                  </button>
                  <button className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center">
                      <Activity className="w-5 h-5 text-purple-600 mr-3" />
                      <span className="font-medium">Cấu hình AI</span>
                    </div>
                  </button>
                  <button className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center">
                      <Settings className="w-5 h-5 text-orange-600 mr-3" />
                      <span className="font-medium">Cài đặt hệ thống</span>
                    </div>
                  </button>
                </div>
            </Card>

            {/* Recent Activities */}
            <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Hoạt động gần đây</h3>
                <div className="space-y-4">
                  {recentActivities.map((activity) => {
                    const IconComponent = getActivityIcon(activity.type);
                    return (
                      <div key={activity.id} className="flex items-start space-x-3">
                        <IconComponent className={`w-5 h-5 ${getActivityColor(activity.type)} mt-0.5`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900">
                            {activity.user} {activity.action}
                          </p>
                          <p className="text-xs text-gray-600 truncate">
                            {activity.project}
                          </p>
                          <p className="text-xs text-gray-500">
                            {activity.timestamp}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>
          </div>

          {/* System Alerts */}
          <div className="mt-8">
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Cảnh báo hệ thống</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-yellow-500" />
                  <div>
                    <p className="text-sm font-medium text-yellow-800">
                      File Storage hiệu suất thấp
                    </p>
                    <p className="text-xs text-yellow-600">
                      Response time cao hơn bình thường. Kiểm tra ngay.
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-blue-500" />
                  <div>
                    <p className="text-sm font-medium text-blue-800">
                      Lưu lượng truy cập tăng cao
                    </p>
                    <p className="text-xs text-blue-600">
                      Tăng 150% so với ngày thường. Hệ thống hoạt động bình thường.
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
    </DashboardLayout>
  );
};

export default AdminDashboardPage;
