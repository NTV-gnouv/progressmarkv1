import React from 'react';
import { Star, Quote } from 'lucide-react';

const Testimonials: React.FC = () => {
  const testimonials = [
    {
      name: 'Nguyễn Văn An',
      role: 'Giám đốc dự án',
      company: 'TechCorp Vietnam',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      content: 'ProgressMark đã thay đổi hoàn toàn cách chúng tôi quản lý dự án. Đánh giá AI giúp chúng tôi phát hiện sớm các vấn đề và tối ưu hóa quy trình làm việc.',
      rating: 5
    },
    {
      name: 'Trần Thị Bình',
      role: 'Product Manager',
      company: 'StartupXYZ',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      content: 'Dashboard trực quan và dễ sử dụng. Tôi có thể nắm bắt tình hình dự án chỉ trong vài phút. Đội ngũ hỗ trợ cũng rất chuyên nghiệp.',
      rating: 5
    },
    {
      name: 'Lê Minh Cường',
      role: 'CTO',
      company: 'Digital Solutions',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      content: 'Tích hợp API mạnh mẽ giúp chúng tôi kết nối với các hệ thống hiện có một cách dễ dàng. ROI sau 3 tháng sử dụng là 300%.',
      rating: 5
    },
    {
      name: 'Phạm Thị Dung',
      role: 'Team Lead',
      company: 'Creative Agency',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      content: 'Quản lý nhóm trở nên đơn giản hơn bao giờ hết. Phân quyền rõ ràng và theo dõi hiệu suất từng thành viên giúp tăng năng suất đáng kể.',
      rating: 5
    },
    {
      name: 'Hoàng Văn Em',
      role: 'Project Coordinator',
      company: 'Construction Co.',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      content: 'Báo cáo chi tiết và chính xác giúp chúng tôi đưa ra quyết định nhanh chóng. Thời gian hoàn thành dự án giảm 40% so với trước.',
      rating: 5
    },
    {
      name: 'Vũ Thị Phương',
      role: 'Operations Manager',
      company: 'E-commerce Plus',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      content: 'Ứng dụng di động tiện lợi, tôi có thể quản lý dự án mọi lúc mọi nơi. Đồng bộ dữ liệu real-time giữa các thiết bị hoạt động hoàn hảo.',
      rating: 5
    }
  ];

  const stats = [
    { number: '98%', label: 'Khách hàng hài lòng' },
    { number: '4.9/5', label: 'Đánh giá trung bình' },
    { number: '10,000+', label: 'Dự án thành công' },
    { number: '50+', label: 'Quốc gia sử dụng' }
  ];

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Khách hàng nói gì về chúng tôi
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Hàng nghìn đội nhóm đã tin tưởng sử dụng ProgressMark để quản lý dự án hiệu quả
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-3xl lg:text-4xl font-bold text-primary-600 mb-2">
                {stat.number}
              </div>
              <div className="text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center mb-4">
                <img
                  src={testimonial.avatar}
                  alt={testimonial.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div className="ml-4">
                  <div className="font-semibold text-gray-900">{testimonial.name}</div>
                  <div className="text-sm text-gray-600">{testimonial.role}</div>
                  <div className="text-sm text-primary-600">{testimonial.company}</div>
                </div>
              </div>

              <div className="flex items-center mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                ))}
              </div>

              <div className="relative">
                <Quote className="absolute -top-2 -left-2 w-8 h-8 text-primary-100" />
                <p className="text-gray-600 italic relative z-10">
                  "{testimonial.content}"
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="bg-primary-600 rounded-2xl p-8 lg:p-12 text-center text-white">
          <h3 className="text-2xl lg:text-3xl font-bold mb-4">
            Sẵn sàng tham gia cùng họ?
          </h3>
          <p className="text-primary-100 mb-8 max-w-2xl mx-auto">
            Hàng nghìn đội nhóm đã chọn ProgressMark để quản lý dự án hiệu quả hơn. 
            Bạn có muốn trở thành người tiếp theo?
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-white text-primary-600 hover:bg-gray-100 font-medium py-3 px-8 rounded-lg transition-colors duration-200">
              Bắt đầu miễn phí
            </button>
            <button className="border-2 border-white text-white hover:bg-white hover:text-primary-600 font-medium py-3 px-8 rounded-lg transition-colors duration-200">
              Xem demo
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
