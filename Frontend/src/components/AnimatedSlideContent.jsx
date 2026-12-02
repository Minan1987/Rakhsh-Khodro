import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

const AnimatedSlideContent = ({ carName, carId, isActive }) => {
  return (
    <div className="absolute inset-0 flex items-center justify-end pr-10 md:pr-20">
      <div className="text-white text-right">
        {/* عنوان ماشین — blur to sharp */}
        <motion.h3
          key={`title-${carId}`}
          initial={{ opacity: 0, filter: 'blur(12px)', y: 30 }}
          animate={
            isActive
              ? { opacity: 1, filter: 'blur(0px)', y: 0 }
              : { opacity: 0, filter: 'blur(12px)', y: 30 }
          }
          transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="text-2xl md:text-4xl font-light mb-4"
        >
          {carName}
        </motion.h3>

        {/* دکمه — با کمی تأخیر */}
        <motion.div
          key={`btn-${carId}`}
          initial={{ opacity: 0, y: 20 }}
          animate={
            isActive
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: 20 }
          }
          transition={{
            duration: 0.5,
            delay: 0.25,
            ease: 'easeOut',
          }}
        >
          <Link
            to={`/car/${carId}`}
            className="bg-white text-black px-6 py-3 md:px-8 md:py-4 rounded-lg text-sm md:text-base inline-block hover:bg-gray-100 transition-colors"
          >
            دریافت اطلاعات بیشتر
          </Link>
        </motion.div>
      </div>
    </div>
  )
}

export default AnimatedSlideContent
