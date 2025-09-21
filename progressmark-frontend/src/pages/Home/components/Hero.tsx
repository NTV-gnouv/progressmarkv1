import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play, CheckCircle } from 'lucide-react';
import Button from '../../../components/ui/Button';

const Hero: React.FC = () => {
  return (
    <section className="relative bg-gradient-to-br from-primary-50 to-white py-20 lg:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 leading-tight">
                Quản lý dự án
                <span className="text-primary-600 block">thông minh với AI</span>
              </h1>
              <p className="text-xl text-gray-600 leading-relaxed">
                ProgressMark giúp bạn quản lý dự án hiệu quả với đánh giá AI tự động, 
                theo dõi tiến độ thời gian thực và tối ưu hóa hiệu suất làm việc.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/auth/register">
                <Button size="lg" className="w-full sm:w-auto">
                  Bắt đầu miễn phí
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                <Play className="w-5 h-5 mr-2" />
                Xem demo
              </Button>
            </div>

            {/* Trust Indicators */}
            <div className="flex items-center space-x-8 pt-8">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span className="text-sm text-gray-600">Miễn phí 14 ngày</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span className="text-sm text-gray-600">Không cần thẻ tín dụng</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span className="text-sm text-gray-600">Hỗ trợ 24/7</span>
              </div>
            </div>
          </div>

          {/* Right Content - Hero Image/Dashboard Preview */}
          <div className="relative">
            <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-200">
              <div className="space-y-6">
                {/* Mock Dashboard Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary-600 rounded-lg"></div>
                    <span className="font-semibold text-gray-900">Dashboard</span>
                  </div>
                  <div className="flex space-x-2">
                    <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                    <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                    <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                  </div>
                </div>

                {/* Mock Stats */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-primary-50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-primary-600">24</div>
                    <div className="text-sm text-gray-600">Dự án hoạt động</div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-green-600">156</div>
                    <div className="text-sm text-gray-600">Task hoàn thành</div>
                  </div>
                </div>

                {/* Mock Task List */}
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-4 h-4 border-2 border-primary-600 rounded"></div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900">Thiết kế UI/UX</div>
                      <div className="text-xs text-gray-500">Dự án: Website mới</div>
                    </div>
                    <div className="text-xs text-gray-500">2 ngày</div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-4 h-4 bg-green-500 rounded"></div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900">Phân tích yêu cầu</div>
                      <div className="text-xs text-gray-500">Dự án: Mobile App</div>
                    </div>
                    <div className="text-xs text-green-600">Hoàn thành</div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-4 h-4 border-2 border-yellow-500 rounded"></div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900">Code review</div>
                      <div className="text-xs text-gray-500">Dự án: API Backend</div>
                    </div>
                    <div className="text-xs text-yellow-600">Đang chờ</div>
                  </div>
                </div>

                {/* AI Evaluation Badge */}
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg p-4 text-center">
                  <div className="text-sm font-medium">AI đánh giá tự động</div>
                  <div className="text-xs opacity-90">Điểm số: 95% - Xuất sắc</div>
                </div>
              </div>
            </div>

            {/* Floating Elements */}
            <div className="absolute -top-4 -right-4 w-20 h-20 bg-primary-100 rounded-full opacity-60"></div>
            <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-green-100 rounded-full opacity-60"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
