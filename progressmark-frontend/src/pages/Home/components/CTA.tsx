import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle, Star } from 'lucide-react';
import Button from '../../../components/ui/Button';

const CTA: React.FC = () => {
  const benefits = [
    'Dùng thử miễn phí 14 ngày',
    'Không cần thẻ tín dụng',
    'Hỗ trợ setup miễn phí',
    'Hủy bất cứ lúc nào'
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-primary-600 to-primary-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          {/* Header */}
          <div className="mb-12">
            <h2 className="text-3xl lg:text-5xl font-bold mb-6">
              Sẵn sàng bắt đầu?
            </h2>
            <p className="text-xl lg:text-2xl text-primary-100 max-w-3xl mx-auto leading-relaxed">
              Tham gia cùng hơn 10,000+ đội nhóm đã tin tưởng sử dụng ProgressMark 
              để quản lý dự án hiệu quả hơn.
            </p>
          </div>

          {/* Benefits */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
            {benefits.map((benefit, index) => (
              <div key={index} className="flex items-center justify-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span className="text-primary-100">{benefit}</span>
              </div>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link to="/auth/register">
              <Button 
                size="lg" 
                className="bg-white text-primary-600 hover:bg-gray-100 text-lg px-8 py-4"
              >
                Bắt đầu miễn phí ngay
                <ArrowRight className="w-6 h-6 ml-2" />
              </Button>
            </Link>
            <Button 
              variant="outline" 
              size="lg"
              className="border-white text-white hover:bg-white hover:text-primary-600 text-lg px-8 py-4"
            >
              Xem demo trực tiếp
            </Button>
          </div>

          {/* Social Proof */}
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 max-w-4xl mx-auto">
            <div className="flex items-center justify-center space-x-2 mb-4">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-6 h-6 text-yellow-400 fill-current" />
              ))}
              <span className="text-2xl font-bold ml-2">4.9/5</span>
            </div>
            <p className="text-primary-100 text-lg mb-6">
              "ProgressMark đã thay đổi hoàn toàn cách chúng tôi quản lý dự án. 
              Đánh giá AI giúp chúng tôi phát hiện sớm các vấn đề và tối ưu hóa quy trình làm việc."
            </p>
            <div className="flex items-center justify-center space-x-4">
              <img
                src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                alt="Customer"
                className="w-12 h-12 rounded-full object-cover"
              />
              <div className="text-left">
                <div className="font-semibold">Nguyễn Văn An</div>
                <div className="text-primary-200 text-sm">Giám đốc dự án, TechCorp Vietnam</div>
              </div>
            </div>
          </div>

          {/* Trust Badges */}
          <div className="mt-12 flex flex-wrap justify-center items-center gap-8 opacity-80">
            <div className="text-center">
              <div className="text-2xl font-bold">10,000+</div>
              <div className="text-primary-200 text-sm">Dự án thành công</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">50,000+</div>
              <div className="text-primary-200 text-sm">Người dùng tin tưởng</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">99.9%</div>
              <div className="text-primary-200 text-sm">Uptime</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">24/7</div>
              <div className="text-primary-200 text-sm">Hỗ trợ</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
