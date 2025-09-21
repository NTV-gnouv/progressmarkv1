import React from 'react';
import { 
  Brain, 
  BarChart3, 
  Users, 
  Clock, 
  Shield, 
  Zap, 
  Smartphone, 
  Globe,
  CheckCircle,
  ArrowRight
} from 'lucide-react';

const Features: React.FC = () => {
  const features = [
    {
      icon: Brain,
      title: 'Đánh giá AI thông minh',
      description: 'Sử dụng trí tuệ nhân tạo để đánh giá chất lượng công việc, đưa ra gợi ý cải thiện và dự đoán rủi ro dự án.',
      highlights: ['Phân tích tự động', 'Gợi ý tối ưu', 'Dự đoán rủi ro']
    },
    {
      icon: BarChart3,
      title: 'Dashboard trực quan',
      description: 'Theo dõi tiến độ dự án với các biểu đồ và báo cáo chi tiết, giúp bạn nắm bắt tình hình một cách nhanh chóng.',
      highlights: ['Báo cáo thời gian thực', 'Biểu đồ tương tác', 'Xuất báo cáo PDF']
    },
    {
      icon: Users,
      title: 'Quản lý nhóm hiệu quả',
      description: 'Phân quyền rõ ràng, giao việc linh hoạt và theo dõi hiệu suất từng thành viên trong nhóm.',
      highlights: ['Phân quyền chi tiết', 'Giao việc thông minh', 'Đánh giá hiệu suất']
    },
    {
      icon: Clock,
      title: 'Theo dõi thời gian',
      description: 'Ghi nhận và phân tích thời gian làm việc, giúp tối ưu hóa quy trình và nâng cao năng suất.',
      highlights: ['Ghi nhận tự động', 'Phân tích thời gian', 'Báo cáo năng suất']
    },
    {
      icon: Shield,
      title: 'Bảo mật cao',
      description: 'Mã hóa dữ liệu end-to-end, xác thực đa yếu tố và tuân thủ các tiêu chuẩn bảo mật quốc tế.',
      highlights: ['Mã hóa AES-256', '2FA', 'GDPR compliant']
    },
    {
      icon: Zap,
      title: 'Tích hợp mạnh mẽ',
      description: 'Kết nối với hơn 100+ công cụ phổ biến như Slack, Google Workspace, Microsoft Teams.',
      highlights: ['100+ tích hợp', 'API mở', 'Webhook support']
    },
    {
      icon: Smartphone,
      title: 'Ứng dụng di động',
      description: 'Quản lý dự án mọi lúc mọi nơi với ứng dụng di động được tối ưu cho iOS và Android.',
      highlights: ['iOS & Android', 'Offline sync', 'Push notifications']
    },
    {
      icon: Globe,
      title: 'Đa ngôn ngữ',
      description: 'Hỗ trợ hơn 20 ngôn ngữ, giúp các đội nhóm quốc tế làm việc hiệu quả.',
      highlights: ['20+ ngôn ngữ', 'RTL support', 'Localization']
    }
  ];

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Tính năng nổi bật
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Khám phá các tính năng mạnh mẽ giúp bạn quản lý dự án hiệu quả hơn bao giờ hết
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-primary-600" />
              </div>
              
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                {feature.title}
              </h3>
              
              <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                {feature.description}
              </p>
              
              <ul className="space-y-1">
                {feature.highlights.map((highlight, idx) => (
                  <li key={idx} className="flex items-center text-sm text-gray-500">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="mt-16 text-center">
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Sẵn sàng trải nghiệm?
            </h3>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              Tham gia cùng hàng nghìn đội nhóm đã tin tưởng sử dụng ProgressMark 
              để quản lý dự án hiệu quả hơn.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="btn-primary inline-flex items-center">
                Bắt đầu miễn phí
                <ArrowRight className="w-5 h-5 ml-2" />
              </button>
              <button className="btn-outline inline-flex items-center">
                Xem demo trực tiếp
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Features;
