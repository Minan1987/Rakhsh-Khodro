import { motion } from 'framer-motion'
import { useInView } from 'framer-motion'
import { useRef } from 'react'

const StaggerChildren = ({ 
  children, 
  className = '',
  staggerDelay = 0.1,
  childVariant = 'fadeUp',
  once = true 
}) => {
  const ref = useRef(null)
  const isInView = useInView(ref, { once, margin: '-80px' })

  const childVariants = {
    fadeUp: {
      hidden: { opacity: 0, y: 40 },
      visible: { opacity: 1, y: 0 }
    },
    scale: {
      hidden: { opacity: 0, scale: 0.8 },
      visible: { opacity: 1, scale: 1 }
    },
    slideRight: {
      hidden: { opacity: 0, x: -60 },
      visible: { opacity: 1, x: 0 }
    }
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      variants={{
        visible: {
          transition: {
            staggerChildren: staggerDelay,
            delayChildren: 0.1
          }
        }
      }}
    >
      {React.Children.map(children, (child) => (
        <motion.div variants={childVariants[childVariant]}>
          {child}
        </motion.div>
      ))}
    </motion.div>
  )
}

export default StaggerChildren
