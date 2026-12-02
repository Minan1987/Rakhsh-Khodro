// src/components/AnimateOnScroll.jsx
import { motion } from 'framer-motion'

/**
 * انواع انیمیشن:
 * - fadeUp      : محو + بالا آمدن
 * - fadeDown    : محو + پایین آمدن
 * - fadeIn      : فقط محو
 * - slideLeft   : از چپ میاد
 * - slideRight  : از راست میاد
 * - scale       : از کوچک به بزرگ
 * - blurIn      : از blur به sharp (فوق‌العاده futurist!)
 * - glowReveal  : با درخشش ظاهر میشه
 */

const variants = {
  fadeUp: {
    hidden: { opacity: 0, y: 60, filter: 'blur(8px)' },
    visible: { opacity: 1, y: 0, filter: 'blur(0px)' }
  },
  fadeDown: {
    hidden: { opacity: 0, y: -60, filter: 'blur(8px)' },
    visible: { opacity: 1, y: 0, filter: 'blur(0px)' }
  },
  fadeIn: {
    hidden: { opacity: 0, filter: 'blur(4px)' },
    visible: { opacity: 1, filter: 'blur(0px)' }
  },
  slideLeft: {
    hidden: { opacity: 0, x: -100, filter: 'blur(4px)' },
    visible: { opacity: 1, x: 0, filter: 'blur(0px)' }
  },
  slideRight: {
    hidden: { opacity: 0, x: 100, filter: 'blur(4px)' },
    visible: { opacity: 1, x: 0, filter: 'blur(0px)' }
  },
  scale: {
    hidden: { opacity: 0, scale: 0.8, filter: 'blur(8px)' },
    visible: { opacity: 1, scale: 1, filter: 'blur(0px)' }
  },
  blurIn: {
    hidden: { opacity: 0, filter: 'blur(20px)', scale: 1.05 },
    visible: { opacity: 1, filter: 'blur(0px)', scale: 1 }
  },
  glowReveal: {
    hidden: { opacity: 0, filter: 'blur(12px) brightness(2)' },
    visible: { opacity: 1, filter: 'blur(0px) brightness(1)' }
  }
}

const AnimateOnScroll = ({
  children,
  type = 'fadeUp',
  delay = 0,
  duration = 0.8,
  className = '',
  once = true,
  amount = 0.3,       // چقدر از المنت دیده بشه تا انیمیت بشه
  staggerChildren = 0, // فاصله زمانی بین فرزندها
  ...props
}) => {
  const selectedVariant = variants[type] || variants.fadeUp

  return (
    <motion.div
      variants={{
        hidden: selectedVariant.hidden,
        visible: {
          ...selectedVariant.visible,
          transition: {
            duration,
            delay,
            ease: [0.25, 0.1, 0.25, 1], // cubic-bezier نرم و حرفه‌ای
            staggerChildren: staggerChildren,
            when: 'beforeChildren'
          }
        }
      }}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export default AnimateOnScroll
