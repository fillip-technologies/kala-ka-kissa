import { gsap } from './gsapConfig'

/**
 * Standard GSAP Animation Presets
 * Designed for consistent animation language across the entire website.
 */

export const fadeUp = (targets, options = {}) => {
  return gsap.from(targets, {
    y: options.y ?? 40,
    opacity: 0,
    duration: options.duration ?? 0.8,
    ease: options.ease ?? 'power3.out',
    delay: options.delay ?? 0,
    stagger: options.stagger ?? 0.12,
    scrollTrigger: options.scrollTrigger ?? undefined,
    ...options.custom,
  })
}

export const staggerFadeIn = (targets, options = {}) => {
  return gsap.from(targets, {
    opacity: 0,
    scale: options.scale ?? 0.95,
    duration: options.duration ?? 0.7,
    ease: options.ease ?? 'power2.out',
    stagger: options.stagger ?? 0.1,
    scrollTrigger: options.scrollTrigger ?? undefined,
    ...options.custom,
  })
}

export const createScrollTrigger = (trigger, options = {}) => {
  return {
    trigger,
    start: options.start ?? 'top 80%',
    end: options.end ?? 'bottom 20%',
    toggleActions: options.toggleActions ?? 'play none none reverse',
    markers: options.markers ?? false,
    scrub: options.scrub ?? false,
  }
}

