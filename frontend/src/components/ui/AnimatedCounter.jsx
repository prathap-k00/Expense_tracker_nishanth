import { motion, useSpring, useTransform } from 'framer-motion'
import { useEffect } from 'react'

export default function AnimatedCounter({
  value = 0,
  formatter = (v) => String(Math.round(v)),
}) {
  const spring = useSpring(value, { stiffness: 90, damping: 28 })
  useEffect(() => {
    spring.set(value)
  }, [spring, value])
  const text = useTransform(spring, formatter)
  return <motion.span>{text}</motion.span>
}
