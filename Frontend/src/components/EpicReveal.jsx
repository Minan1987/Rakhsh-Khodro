import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'

const EpicReveal = ({ children, logoImage }) => {
  const sectionRef = useRef(null)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })

  // 🏎️ لوگو/رینگ: از کوچیک → بزرگ → محو
  const logoScale = useTransform(
    scrollYProgress,
    [0, 0.2, 0.42],
    [0.4, 10, 18]
  )
  const logoOpacity = useTransform(
    scrollYProgress,
    [0.05, 0.25, 0.45],
    [0, 1, 0]
  )

  // 📐 سویپر: از کوچیک → اندازه اصلی
  const contentScale = useTransform(
    scrollYProgress,
    [0.3, 0.65],
    [0.4, 1]
  )
  const contentOpacity = useTransform(
    scrollYProgress,
    [0.35, 0.6],
    [0, 1]
  )

  return (
    <section
      ref={sectionRef}
      className="relative"
      style={{ height: '150vh' }} // ← ارتفاع معقول، نه ۲۰۰
    >
      {/* ===== لوگوی ثابت وسط صفحه ===== */}
      <div className="fixed inset-0 z-40 pointer-events-none flex items-center justify-center">
        <motion.div
          style={{
            scale: logoScale,
            opacity: logoOpacity,
          }}
          className="w-24 h-24 rounded-full overflow-hidden shadow-[0_0_60px_rgba(0,0,0,0.5)]"
        >
          <img
            src={logoImage}
            alt="logo"
            className="w-full h-full object-cover"
          />
        </motion.div>
      </div>

      {/* ===== سویپر ===== */}
      <motion.div
        className="sticky top-0 z-30 flex items-center justify-center"
        style={{
          scale: contentScale,
          opacity: contentOpacity,
          height: '100vh',
        }}
      >
        <div className="w-full">{children}</div>
      </motion.div>
    </section>
  )
}

export default EpicReveal
