'use client';

import {motion} from 'framer-motion';
import {Link} from '@/i18n/navigation';

export function HomeHero({locale}: {locale: 'ar-EG' | 'en'}) {
  const isAr = locale === 'ar-EG';

  return (
    <section className="relative overflow-hidden rounded-3xl bg-mashrabiya px-6 py-14 text-white shadow-soft sm:px-10">
      <div className="absolute inset-0 opacity-30 [background:radial-gradient(circle_at_center,transparent_0%,#0f172a_70%)]" />

      <motion.div
        initial={{opacity: 0, y: 16}}
        animate={{opacity: 1, y: 0}}
        transition={{duration: 0.5}}
        className="relative z-10 max-w-3xl"
      >
        <p className="mb-3 inline-flex rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
          {isAr ? 'منصة عربية أولاً' : 'Arabic-first SaaS'}
        </p>
        <h1 className="text-3xl font-black leading-tight sm:text-5xl">
          {isAr ? 'سوفت الموبايل بالعربي للمحترفين في مصر والمنطقة' : 'Mobile software hub for Egypt and MENA'}
        </h1>
        <p className="mt-4 max-w-2xl text-sm text-slate-200 sm:text-base">
          {isAr
            ? 'أدوات أندرويد مفتوحة المصدر، شروحات صيانة، أدلة تفليش، ولوحة AppMasr Studio لإدارة المحتوى والربح.'
            : 'Open-source Android tools, repair tutorials, flashing guides and a full AppMasr Studio for content and revenue management.'}
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/apps" locale={locale} className="btn-primary bg-primary hover:bg-rose-700">
            {isAr ? 'ابدأ التصفح' : 'Explore apps'}
          </Link>
          <Link href="/pricing" locale={locale} className="btn-secondary border-white/40 bg-white/10 text-white hover:bg-white/20">
            {isAr ? 'شاهد الباقات' : 'View plans'}
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
