export const APP_NAME = 'AppMasr';
export const APP_TAGLINE_AR = 'سوفت الموبايل بالعربي';

export const SUPPORTED_LOCALES = ['ar-EG', 'en'] as const;

export const SUBSCRIPTION_TIERS = [
  {
    key: 'basic',
    nameAr: 'أساسي',
    nameEn: 'Basic',
    monthlyPrice: 7,
    featuresAr: ['تحميل غير محدود', 'بدون إعلانات مزعجة', 'دعم أساسي'],
    featuresEn: ['Unlimited downloads', 'Reduced ads', 'Basic support']
  },
  {
    key: 'pro',
    nameAr: 'احترافي',
    nameEn: 'Pro',
    monthlyPrice: 19,
    featuresAr: ['كل مميزات الأساسي', 'محتوى بريميوم', 'أولوية الدعم'],
    featuresEn: ['Everything in Basic', 'Premium content', 'Priority support']
  },
  {
    key: 'enterprise',
    nameAr: 'شركات',
    nameEn: 'Enterprise',
    monthlyPrice: 49,
    featuresAr: ['لوحة فريق', 'تقارير متقدمة', 'مدير حساب'],
    featuresEn: ['Team dashboard', 'Advanced reports', 'Dedicated manager']
  }
] as const;
