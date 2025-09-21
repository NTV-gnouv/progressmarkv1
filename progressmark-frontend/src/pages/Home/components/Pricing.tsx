import React, { useState } from 'react';
import { Check, X, Star, Zap } from 'lucide-react';
import Button from '../../../components/ui/Button';

const Pricing: React.FC = () => {
  const [isAnnual, setIsAnnual] = useState(false);

  const plans = [
    {
      name: 'Starter',
      description: 'Dành cho cá nhân và nhóm nhỏ',
      price: { monthly: 0, annual: 0 },
      features: [
        'Tối đa 3 dự án',
        'Tối đa 5 thành viên',
        '1GB dung lượng lưu trữ',
        'Đánh giá AI cơ bản',
        'Hỗ trợ email',
        'Tích hợp cơ bản'
      ],
      limitations: [
        'Không có báo cáo nâng cao',
        'Không có API access',
        'Không có custom branding'
      ],
      popular: false,
      cta: 'Bắt đầu miễn phí'
    },
    {
      name: 'Professional',
      description: 'Dành cho doanh nghiệp vừa và nhỏ',
      price: { monthly: 29, annual: 290 },
      features: [
        'Dự án không giới hạn',
        'Tối đa 50 thành viên',
        '100GB dung lượng lưu trữ',
        'Đánh giá AI nâng cao',
        'Báo cáo chi tiết',
        'API access',
        'Hỗ trợ ưu tiên',
        'Tích hợp nâng cao',
        'Custom fields',
        'Time tracking'
      ],
      limitations: [],
      popular: true,
      cta: 'Dùng thử 14 ngày'
    },
    {
      name: 'Enterprise',
      description: 'Dành cho doanh nghiệp lớn',
      price: { monthly: 99, annual: 990 },
      features: [
        'Tất cả tính năng Professional',
        'Thành viên không giới hạn',
        '1TB dung lượng lưu trữ',
        'Đánh giá AI tùy chỉnh',
        'Báo cáo tùy chỉnh',
        'SSO integration',
        'Hỗ trợ 24/7',
        'Custom branding',
        'Advanced security',
        'Dedicated account manager',
        'SLA guarantee'
      ],
      limitations: [],
      popular: false,
      cta: 'Liên hệ bán hàng'
    }
  ];

  const addons = [
    {
      name: 'Thêm thành viên',
      description: 'Mỗi thành viên bổ sung',
      price: { monthly: 5, annual: 50 }
    },
    {
      name: 'Dung lượng lưu trữ',
      description: 'Mỗi 100GB bổ sung',
      price: { monthly: 10, annual: 100 }
    },
    {
      name: 'API calls',
      description: 'Mỗi 10,000 calls/tháng',
      price: { monthly: 15, annual: 150 }
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Bảng giá linh hoạt
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Chọn gói phù hợp với nhu cầu của bạn. Tất cả gói đều có bản dùng thử miễn phí 14 ngày.
          </p>

          {/* Billing Toggle */}
          <div className="flex items-center justify-center space-x-4">
            <span className={`text-sm font-medium ${!isAnnual ? 'text-gray-900' : 'text-gray-500'}`}>
              Hàng tháng
            </span>
            <button
              onClick={() => setIsAnnual(!isAnnual)}
              className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            >
              <span
                className={`${
                  isAnnual ? 'translate-x-6' : 'translate-x-1'
                } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
              />
            </button>
            <span className={`text-sm font-medium ${isAnnual ? 'text-gray-900' : 'text-gray-500'}`}>
              Hàng năm
            </span>
            {isAnnual && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                <Zap className="w-3 h-3 mr-1" />
                Tiết kiệm 17%
              </span>
            )}
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`relative rounded-2xl border-2 p-8 ${
                plan.popular
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="inline-flex items-center px-4 py-1 rounded-full text-sm font-medium bg-primary-600 text-white">
                    <Star className="w-4 h-4 mr-1" />
                    Phổ biến nhất
                  </span>
                </div>
              )}

              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <p className="text-gray-600 mb-4">{plan.description}</p>
                <div className="mb-4">
                  <span className="text-4xl font-bold text-gray-900">
                    ${isAnnual ? plan.price.annual : plan.price.monthly}
                  </span>
                  <span className="text-gray-600">
                    /{isAnnual ? 'năm' : 'tháng'}
                  </span>
                </div>
                {isAnnual && plan.price.annual > 0 && (
                  <p className="text-sm text-gray-500">
                    ${Math.round(plan.price.annual / 12)}/tháng
                  </p>
                )}
              </div>

              <div className="space-y-4 mb-8">
                <h4 className="font-semibold text-gray-900">Bao gồm:</h4>
                <ul className="space-y-3">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start">
                      <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-600">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                {plan.limitations.length > 0 && (
                  <>
                    <h4 className="font-semibold text-gray-900 mt-6">Không bao gồm:</h4>
                    <ul className="space-y-3">
                      {plan.limitations.map((limitation, idx) => (
                        <li key={idx} className="flex items-start">
                          <X className="w-5 h-5 text-red-400 mr-3 mt-0.5 flex-shrink-0" />
                          <span className="text-gray-500">{limitation}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>

              <Button
                variant={plan.popular ? 'primary' : 'outline'}
                className="w-full"
                size="lg"
              >
                {plan.cta}
              </Button>
            </div>
          ))}
        </div>

        {/* Add-ons */}
        <div className="bg-gray-50 rounded-2xl p-8">
          <h3 className="text-2xl font-bold text-gray-900 text-center mb-8">
            Dịch vụ bổ sung
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {addons.map((addon, index) => (
              <div key={index} className="bg-white rounded-lg p-6 border border-gray-200">
                <h4 className="text-lg font-semibold text-gray-900 mb-2">{addon.name}</h4>
                <p className="text-gray-600 mb-4">{addon.description}</p>
                <div className="text-2xl font-bold text-primary-600">
                  ${isAnnual ? addon.price.annual : addon.price.monthly}
                  <span className="text-sm font-normal text-gray-500">
                    /{isAnnual ? 'năm' : 'tháng'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-16 text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">
            Câu hỏi thường gặp về giá
          </h3>
          <p className="text-gray-600 mb-8">
            Có thắc mắc về bảng giá? Chúng tôi sẵn sàng hỗ trợ bạn.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="outline">
              Xem FAQ đầy đủ
            </Button>
            <Button variant="primary">
              Liên hệ bán hàng
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Pricing;
