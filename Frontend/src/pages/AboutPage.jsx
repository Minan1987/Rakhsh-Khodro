import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import AnimateOnScroll from '../components/AnimateOnScroll'

const AboutPage = () => {
  return (
    <main className="bg-[#0a0a0a] min-h-screen" dir="rtl">

      {/* ========== HERO ========== */}
      <section className="relative pt-44 pb-24 px-4 overflow-hidden">
        {/* Gradient glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-white/[0.02] blur-[120px] pointer-events-none" />
        <div className="absolute top-20 right-1/4 w-[300px] h-[300px] rounded-full bg-white/[0.015] blur-[100px] pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-block text-xs tracking-[0.3em] uppercase text-white/30 mb-6"
          >
            اعتماد از جنس کیفیت
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight"
          >
            کمپانی مورد اعتماد شما
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="text-lg md:text-xl text-white/40 font-light max-w-2xl mx-auto leading-relaxed"
          >
            درباره رخش خودرو پارس بیشتر بدانید
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-10"
          >
            <Link
              to="/listing"
              className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-white/[0.06] border border-white/[0.1] backdrop-blur-md text-white/80 hover:bg-white/[0.12] hover:text-white transition-all duration-300 text-sm"
            >
              مشاهده خودروها
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </motion.div>
        </div>

        {/* Bottom gradient line */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
      </section>

      {/* ========== INTRODUCTION ========== */}
      <AnimateOnScroll variant="fadeUp" delay={0}>
        <section className="max-w-5xl mx-auto px-4 py-16 md:py-24">
          <p className="text-lg md:text-xl text-white/50 font-light leading-relaxed text-justify">
            رخش خودرو با هدف ارائه تجربه‌ای مطمئن و شفاف در خرید و فروش خودرو فعالیت می‌کند. ما تلاش می‌کنیم با گردآوری مجموعه‌ای از بهترین خودروهای بازار، اطلاعات کامل و دقیق را در اختیار مشتریان قرار دهیم تا فرآیند انتخاب و خرید خودرو با اطمینان و آرامش بیشتری انجام شود.
          </p>
        </section>
      </AnimateOnScroll>

      {/* ========== CARDS GRID ========== */}
      <section className="max-w-6xl mx-auto px-4 pb-16 md:pb-24">
        <div className="grid gap-6 md:grid-cols-2">

          {/* کارت ۱ */}
          <AnimateOnScroll variant="fadeUp" delay={0}>
            <GlassCard
              title="برند‌های معتبر"
              number="01"
            >
              رخش خودرو با هدف ارائه نسل جدیدی از خدمات و محصولات صنعت خودرو، فعالیت خود را بر پایه کیفیت، نوآوری و توسعه پایدار بنا نهاده است. به عنوان نماینده رسمی برندهای معتبر Toyota و BYD، افتخار داریم جدیدترین خودروهای روز دنیا را با بالاترین استانداردهای جهانی در اختیار مشتریان ایرانی قرار دهیم و تجربه‌ای متفاوت از کیفیت، فناوری و اطمینان را رقم بزنیم.
            </GlassCard>
          </AnimateOnScroll>

          {/* کارت ۲ */}
          <AnimateOnScroll variant="fadeUp" delay={0.1}>
            <GlassCard
              title="انرژی پاک"
              number="02"
              accent
            >
              ما باور داریم آینده صنعت خودرو متعلق به فناوری‌های هوشمند، مصرف بهینه انرژی و حمل‌ونقل پاک است. به همین دلیل، رخش خودرو همواره تلاش می‌کند با تمرکز بر خودروهای هیبریدی، پلاگین هیبرید و تمام برقی، محصولاتی را به بازار ایران عرضه کند که علاوه بر بهره‌گیری از پیشرفته‌ترین فناوری‌های روز، مصرف سوخت کمتر، آلایندگی پایین‌تر و سازگاری بیشتری با محیط زیست داشته باشند.
            </GlassCard>
          </AnimateOnScroll>

          {/* کارت ۳ */}
          <AnimateOnScroll variant="fadeUp" delay={0.2}>
            <GlassCard
              title="پشتیبانی کامل"
              number="03"
            >
              در رخش خودرو، کیفیت تنها به محصول محدود نمی‌شود؛ بلکه در تمامی مراحل، از انتخاب برندهای جهانی و تأمین خودرو تا فروش، خدمات پس از فروش و پشتیبانی مشتریان، رعایت بالاترین استانداردهای حرفه‌ای را سرلوحه فعالیت خود قرار داده‌ایم. ما معتقدیم اعتماد مشتریان، ارزشمندترین سرمایه هر مجموعه است.
            </GlassCard>
          </AnimateOnScroll>

          {/* کارت ۴ */}
          <AnimateOnScroll variant="fadeUp" delay={0.3}>
            <GlassCard
              title="شفافیت قیمت"
              number="04"
              accent
            >
              چشم‌انداز رخش خودرو، تبدیل شدن به یکی از پیشروترین شرکت‌های صنعت خودرو در ایران و منطقه است؛ مجموعه‌ای که با تکیه بر همکاری با برندهای مطرح جهانی، ارائه فناوری‌های نوین و سرمایه‌گذاری بر راهکارهای حمل‌ونقل پایدار، نقشی مؤثر در آینده صنعت خودروی کشور ایفا کند.
            </GlassCard>
          </AnimateOnScroll>

        </div>
      </section>

      {/* ========== CTA ========== */}
      <AnimateOnScroll variant="fadeUp" delay={0}>
        <section className="max-w-3xl mx-auto px-4 pb-32 text-center">
          <div className="relative p-10 md:p-16 rounded-3xl border border-white/[0.06] bg-white/[0.015] backdrop-blur-sm overflow-hidden">
            {/* inner glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-white/[0.02] blur-[80px] pointer-events-none" />

            <h2 className="relative text-2xl md:text-3xl font-bold text-white mb-4">
              آماده‌اید تجربه‌ای متفاوت داشته باشید؟
            </h2>
            <p className="relative text-white/40 font-light mb-8 leading-relaxed">
              تیم ما آماده پاسخگویی به سوالات شما و همراهی در انتخاب بهترین خودرو است.
            </p>
            <Link
              to="/contact"
              className="relative inline-flex items-center gap-2 px-8 py-3 rounded-full bg-white text-black font-medium hover:bg-white/90 transition-all duration-300 text-sm shadow-lg shadow-white/10"
            >
              تماس با ما
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </section>
      </AnimateOnScroll>

    </main>
  )
}

/* ========== Glass Card Component ========== */
const GlassCard = ({ title, number, accent, children }) => (
  <div className={`relative p-7 rounded-2xl border transition-all duration-500 group overflow-hidden h-full
    ${accent
      ? 'bg-white/[0.03] border-white/[0.08] hover:border-white/[0.15]'
      : 'bg-white/[0.015] border-white/[0.05] hover:border-white/[0.12]'
    }
  `}>
    {/* Hover glow */}
    <div className="absolute inset-0 bg-white/[0.02] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

    <div className="relative z-10">
      <div className="flex items-start justify-between mb-5">
        <h2 className="text-xl font-bold text-white/90">{title}</h2>
        <span className="text-4xl font-thin text-white/[0.12] leading-none">{number}</span>
      </div>
      <p className="text-sm text-white/40 font-light leading-relaxed text-justify">
        {children}
      </p>
    </div>
  </div>
)

export default AboutPage