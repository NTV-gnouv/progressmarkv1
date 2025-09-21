import React from 'react';
import { Target, Eye, Users, Award } from 'lucide-react';

const About: React.FC = () => {
  const stats = [
    { number: '10,000+', label: 'Dự án đã hoàn thành', icon: Target },
    { number: '50,000+', label: 'Người dùng tin tưởng', icon: Users },
    { number: '99.9%', label: 'Thời gian hoạt động', icon: Award },
    { number: '24/7', label: 'Hỗ trợ khách hàng', icon: Eye },
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Về ProgressMark
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Chúng tôi tin rằng quản lý dự án hiệu quả là chìa khóa thành công. 
            Với công nghệ AI tiên tiến, chúng tôi giúp bạn đạt được mục tiêu nhanh chóng và chính xác.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <stat.icon className="w-8 h-8 text-primary-600" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">{stat.number}</div>
              <div className="text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Vision & Mission */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Vision */}
          <div className="space-y-6">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <Eye className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900">Tầm nhìn</h3>
            <p className="text-gray-600 leading-relaxed">
              Trở thành nền tảng quản lý dự án hàng đầu Việt Nam, sử dụng trí tuệ nhân tạo 
              để tối ưu hóa quy trình làm việc và nâng cao hiệu suất của các đội nhóm, 
              góp phần thúc đẩy sự phát triển của nền kinh tế số.
            </p>
            <ul className="space-y-2 text-gray-600">
              <li className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-primary-600 rounded-full mt-2"></div>
                <span>Ứng dụng AI trong mọi khía cạnh quản lý dự án</span>
              </li>
              <li className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-primary-600 rounded-full mt-2"></div>
                <span>Tạo ra trải nghiệm người dùng vượt trội</span>
              </li>
              <li className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-primary-600 rounded-full mt-2"></div>
                <span>Hỗ trợ cộng đồng phát triển bền vững</span>
              </li>
            </ul>
          </div>

          {/* Mission */}
          <div className="space-y-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <Target className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900">Sứ mệnh</h3>
            <p className="text-gray-600 leading-relaxed">
              Cung cấp giải pháp quản lý dự án toàn diện, thông minh và dễ sử dụng, 
              giúp các tổ chức và cá nhân đạt được mục tiêu dự án một cách hiệu quả nhất 
              thông qua việc tự động hóa quy trình và đánh giá thông minh.
            </p>
            <ul className="space-y-2 text-gray-600">
              <li className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-green-600 rounded-full mt-2"></div>
                <span>Đơn giản hóa quy trình quản lý dự án phức tạp</span>
              </li>
              <li className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-green-600 rounded-full mt-2"></div>
                <span>Cung cấp insights và phân tích sâu sắc</span>
              </li>
              <li className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-green-600 rounded-full mt-2"></div>
                <span>Đảm bảo tính bảo mật và độ tin cậy cao</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Values */}
        <div className="mt-20">
          <h3 className="text-2xl font-bold text-gray-900 text-center mb-12">Giá trị cốt lõi</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto">
                <Award className="w-8 h-8 text-purple-600" />
              </div>
              <h4 className="text-xl font-semibold text-gray-900">Chất lượng</h4>
              <p className="text-gray-600">
                Cam kết mang đến sản phẩm và dịch vụ chất lượng cao nhất, 
                liên tục cải tiến và đổi mới.
              </p>
            </div>
            
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto">
                <Users className="w-8 h-8 text-orange-600" />
              </div>
              <h4 className="text-xl font-semibold text-gray-900">Cộng đồng</h4>
              <p className="text-gray-600">
                Xây dựng cộng đồng người dùng mạnh mẽ, hỗ trợ lẫn nhau 
                và cùng phát triển.
              </p>
            </div>
            
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                <Target className="w-8 h-8 text-red-600" />
              </div>
              <h4 className="text-xl font-semibold text-gray-900">Đổi mới</h4>
              <p className="text-gray-600">
                Luôn đi đầu trong việc ứng dụng công nghệ mới, 
                đặc biệt là trí tuệ nhân tạo.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
