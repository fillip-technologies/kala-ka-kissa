import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Register plugins globally once
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

// Master default timing and easings
gsap.defaults({
  duration: 0.9,
  ease: 'power3.out',
})

export { gsap, ScrollTrigger }
export default gsap

