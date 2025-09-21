import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const FAQ: React.FC = () => {
  const [openItems, setOpenItems] = useState<number[]>([]);

  const toggleItem = (index: number) => {
    setOpenItems(prev => 
      prev.includes(index) 
        ? prev.filter(item => item !== index)
        : [...prev, index]
    );
  };

  const faqs = [
    {
      question: 'ProgressMark có miễn phí không?',
      answer: 'Có, chúng tôi cung cấp gói Starter miễn phí với đầy đủ tính năng cơ bản cho tối đa 3 dự án và 5 thành viên. Bạn có thể nâng cấp lên gói Professional hoặc Enterprise bất cứ lúc nào.'
    },
    {
      question: 'Tôi có thể dùng thử trước khi mua không?',
      answer: 'Tất nhiên! Tất cả các gói trả phí đều có bản dùng thử miễn phí 14 ngày. Bạn không cần cung cấp thông tin thẻ tín dụng để bắt đầu dùng thử.'
    },
    {
      question: 'Đánh giá AI hoạt động như thế nào?',
      answer: 'Hệ thống AI của chúng tôi sử dụng machine learning để phân tích chất lượng công việc, đưa ra điểm số từ 0-100%, tóm tắt kết quả và đưa ra kết luận (PASS/CONDITIONAL/FAIL). AI có thể đánh giá code, tài liệu, thiết kế và nhiều loại công việc khác.'
    },
    {
      question: 'Dữ liệu của tôi có được bảo mật không?',
      answer: 'Chúng tôi sử dụng mã hóa AES-256 cho dữ liệu ở trạng thái nghỉ và TLS 1.3 cho dữ liệu đang truyền. Chúng tôi tuân thủ GDPR, SOC 2 Type II và các tiêu chuẩn bảo mật quốc tế. Dữ liệu của bạn được lưu trữ tại các trung tâm dữ liệu đạt chứng nhận ISO 27001.'
    },
    {
      question: 'Tôi có thể tích hợp với các công cụ hiện tại không?',
      answer: 'Có, ProgressMark hỗ trợ tích hợp với hơn 100+ công cụ phổ biến như Slack, Microsoft Teams, Google Workspace, Jira, GitHub, GitLab, Trello, Asana và nhiều hơn nữa. Chúng tôi cũng cung cấp API mạnh mẽ để tích hợp tùy chỉnh.'
    },
    {
      question: 'Có giới hạn về số lượng dự án và thành viên không?',
      answer: 'Gói Starter: 3 dự án, 5 thành viên. Gói Professional: không giới hạn dự án, tối đa 50 thành viên. Gói Enterprise: không giới hạn cả dự án và thành viên. Bạn có thể mua thêm thành viên hoặc dung lượng lưu trữ nếu cần.'
    },
    {
      question: 'Hỗ trợ khách hàng có sẵn 24/7 không?',
      answer: 'Gói Starter: hỗ trợ qua email trong giờ hành chính. Gói Professional: hỗ trợ ưu tiên qua email và chat. Gói Enterprise: hỗ trợ 24/7 qua nhiều kênh bao gồm phone, email, chat và có dedicated account manager.'
    },
    {
      question: 'Tôi có thể xuất dữ liệu khi cần không?',
      answer: 'Có, bạn có thể xuất tất cả dữ liệu dự án, báo cáo, và cài đặt dưới dạng JSON, CSV hoặc PDF. Chúng tôi cũng hỗ trợ migration sang các nền tảng khác nếu cần.'
    },
    {
      question: 'ProgressMark có ứng dụng di động không?',
      answer: 'Có, chúng tôi có ứng dụng di động cho cả iOS và Android với đầy đủ tính năng. Bạn có thể quản lý dự án, xem báo cáo, nhận thông báo và đồng bộ dữ liệu real-time.'
    },
    {
      question: 'Tôi có thể tùy chỉnh giao diện và branding không?',
      answer: 'Gói Professional: có thể tùy chỉnh một số màu sắc và logo. Gói Enterprise: tùy chỉnh hoàn toàn giao diện, branding, domain riêng và white-label solution.'
    },
    {
      question: 'Có API để tích hợp tùy chỉnh không?',
      answer: 'Có, chúng tôi cung cấp RESTful API đầy đủ với documentation chi tiết. API hỗ trợ tất cả các tính năng chính và có rate limiting phù hợp với từng gói dịch vụ.'
    },
    {
      question: 'Làm thế nào để hủy gói dịch vụ?',
      answer: 'Bạn có thể hủy gói dịch vụ bất cứ lúc nào từ trang Settings. Sau khi hủy, tài khoản sẽ chuyển về gói Starter miễn phí và bạn vẫn có thể truy cập dữ liệu trong 30 ngày. Chúng tôi không tính phí hủy hoặc phí ẩn.'
    }
  ];

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Câu hỏi thường gặp
          </h2>
          <p className="text-xl text-gray-600">
            Tìm câu trả lời cho những thắc mắc phổ biến về ProgressMark
          </p>
        </div>

        {/* FAQ Items */}
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div key={index} className="bg-white rounded-lg border border-gray-200">
              <button
                onClick={() => toggleItem(index)}
                className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors duration-200"
              >
                <span className="font-semibold text-gray-900 pr-4">
                  {faq.question}
                </span>
                {openItems.includes(index) ? (
                  <ChevronUp className="w-5 h-5 text-gray-500 flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-500 flex-shrink-0" />
                )}
              </button>
              
              {openItems.includes(index) && (
                <div className="px-6 pb-4">
                  <div className="border-t border-gray-100 pt-4">
                    <p className="text-gray-600 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Contact Support */}
        <div className="mt-16 text-center">
          <div className="bg-white rounded-2xl p-8 border border-gray-200">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Không tìm thấy câu trả lời?
            </h3>
            <p className="text-gray-600 mb-6">
              Đội ngũ hỗ trợ của chúng tôi sẵn sàng giúp đỡ bạn 24/7
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="btn-primary">
                Liên hệ hỗ trợ
              </button>
              <button className="btn-outline">
                Xem tài liệu
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
