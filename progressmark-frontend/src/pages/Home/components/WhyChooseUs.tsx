import React from 'react';
import { 
  Award, 
  Shield, 
  Zap, 
  Users, 
  Headphones, 
  TrendingUp,
  CheckCircle,
  ArrowRight
} from 'lucide-react';

const WhyChooseUs: React.FC = () => {
  const reasons = [
    {
      icon: Award,
      title: 'Công nghệ tiên tiến',
      description: 'Sử dụng AI và machine learning để tối ưu hóa quy trình quản lý dự án',
      details: [
        'Đánh giá tự động chất lượng công việc',
        'Dự đoán rủi ro và đưa ra cảnh báo sớm',
        'Gợi ý tối ưu hóa dựa trên dữ liệu lịch sử'
      ]
    },
    {
      icon: Shield,
      title: 'Bảo mật tuyệt đối',
      description: 'Đảm bảo dữ liệu của bạn được bảo vệ với các tiêu chuẩn bảo mật cao nhất',
      details: [
        'Mã hóa end-to-end với AES-256',
        'Tuân thủ GDPR và các quy định quốc tế',
        'Xác thực đa yếu tố và kiểm soát truy cập'
      ]
    },
    {
      icon: Zap,
      title: 'Hiệu suất cao',
      description: 'Tăng năng suất làm việc lên đến 300% với các tính năng tự động hóa',
      details: [
        'Tự động hóa các tác vụ lặp đi lặp lại',
        'Tích hợp với hơn 100+ công cụ phổ biến',
        'API mạnh mẽ cho tùy chỉnh nâng cao'
      ]
    },
    {
      icon: Users,
      title: 'Hỗ trợ chuyên nghiệp',
      description: 'Đội ngũ chuyên gia sẵn sàng hỗ trợ bạn 24/7',
      details: [
        'Hỗ trợ kỹ thuật 24/7 qua nhiều kênh',
        'Tài liệu chi tiết và video hướng dẫn',
        'Training và onboarding miễn phí'
      ]
    },
    {
      icon: TrendingUp,
      title: 'ROI rõ ràng',
      description: 'Đo lường và chứng minh giá trị mang lại cho doanh nghiệp',
      details: [
        'Báo cáo ROI chi tiết và minh bạch',
        'Tiết kiệm thời gian và chi phí đáng kể',
        'Tăng tỷ lệ thành công của dự án'
      ]
    },
    {
      icon: Headphones,
      title: 'Dễ sử dụng',
      description: 'Giao diện trực quan, dễ học và dễ sử dụng cho mọi đối tượng',
      details: [
        'Thiết kế UX/UI thân thiện với người dùng',
        'Onboarding nhanh chóng trong 15 phút',
        'Hỗ trợ đa ngôn ngữ và responsive'
      ]
    }
  ];

  const comparisons = [
    {
      feature: 'Đánh giá AI tự động',
      us: true,
      competitors: false
    },
    {
      feature: 'Tích hợp 100+ công cụ',
      us: true,
      competitors: 'Hạn chế'
    },
    {
      feature: 'Báo cáo thời gian thực',
      us: true,
      competitors: true
    },
    {
      feature: 'API mở và mạnh mẽ',
      us: true,
      competitors: 'Cơ bản'
    },
    {
      feature: 'Hỗ trợ 24/7',
      us: true,
      competitors: 'Giới hạn'
    },
    {
      feature: 'Bảo mật cấp doanh nghiệp',
      us: true,
      competitors: true
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Tại sao chọn ProgressMark?
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Chúng tôi không chỉ là một công cụ quản lý dự án, mà là đối tác tin cậy 
            giúp bạn đạt được mục tiêu kinh doanh.
          </p>
        </div>

        {/* Reasons Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
          {reasons.map((reason, index) => (
            <div key={index} className="space-y-4">
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                <reason.icon className="w-6 h-6 text-primary-600" />
              </div>
              
              <h3 className="text-xl font-semibold text-gray-900">
                {reason.title}
              </h3>
              
              <p className="text-gray-600">
                {reason.description}
              </p>
              
              <ul className="space-y-2">
                {reason.details.map((detail, idx) => (
                  <li key={idx} className="flex items-start text-sm text-gray-600">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    {detail}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Comparison Table */}
        <div className="bg-gray-50 rounded-2xl p-8 mb-16">
          <h3 className="text-2xl font-bold text-gray-900 text-center mb-8">
            So sánh với đối thủ
          </h3>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-4 px-6 font-semibold text-gray-900">Tính năng</th>
                  <th className="text-center py-4 px-6 font-semibold text-primary-600">ProgressMark</th>
                  <th className="text-center py-4 px-6 font-semibold text-gray-600">Đối thủ</th>
                </tr>
              </thead>
              <tbody>
                {comparisons.map((comparison, index) => (
                  <tr key={index} className="border-b border-gray-100">
                    <td className="py-4 px-6 text-gray-900">{comparison.feature}</td>
                    <td className="py-4 px-6 text-center">
                      {comparison.us === true ? (
                        <CheckCircle className="w-5 h-5 text-green-500 mx-auto" />
                      ) : (
                        <span className="text-primary-600 font-medium">{comparison.us}</span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-center">
                      {comparison.competitors === true ? (
                        <CheckCircle className="w-5 h-5 text-green-500 mx-auto" />
                      ) : (
                        <span className="text-gray-500">{comparison.competitors}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Trust Indicators */}
        <div className="text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-8">
            Được tin tưởng bởi các thương hiệu hàng đầu
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8 items-center opacity-60">
            {[
              'TechCorp', 'StartupXYZ', 'Digital Solutions', 
              'Creative Agency', 'Construction Co.', 'E-commerce Plus'
            ].map((brand, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-gray-200 rounded-lg mx-auto mb-2"></div>
                <div className="text-sm text-gray-600">{brand}</div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-16 text-center">
          <div className="bg-primary-600 rounded-2xl p-8 text-white">
            <h3 className="text-2xl font-bold mb-4">
              Sẵn sàng trải nghiệm sự khác biệt?
            </h3>
            <p className="text-primary-100 mb-6 max-w-2xl mx-auto">
              Tham gia cùng hàng nghìn đội nhóm đã chọn ProgressMark 
              để quản lý dự án hiệu quả hơn.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="bg-white text-primary-600 hover:bg-gray-100 font-medium py-3 px-8 rounded-lg transition-colors duration-200 inline-flex items-center">
                Bắt đầu miễn phí
                <ArrowRight className="w-5 h-5 ml-2" />
              </button>
              <button className="border-2 border-white text-white hover:bg-white hover:text-primary-600 font-medium py-3 px-8 rounded-lg transition-colors duration-200">
                Liên hệ tư vấn
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
