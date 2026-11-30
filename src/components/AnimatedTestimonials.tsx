import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Pause, Play, Quote, Star } from 'lucide-react';

interface Testimonial {
  name: string;
  role: string;
  company: string;
  quote: string;
  rating: number;
}

const testimonials: Testimonial[] = [
  {
    name: 'Ruchi Bhat',
    role: 'Data Scientist',
    company: 'TechFlow',
    quote: 'This starter template saved me weeks of setup time. The Supabase integration is flawless, and the UI components are beautiful and easy to customize. Worth every penny!',
    rating: 5,
  },
  {
    name: 'Yatin Kumar',
    role: 'Full Stack Developer',
    company: 'Innovation Labs',
    quote: 'The skill gap analysis feature is incredible. It showed me exactly what I needed to learn to transition into product management. Already enrolled in 3 courses!',
    rating: 4,
  },
  {
    name: 'Kim Kardashian',
    role: 'Software Engineer',
    company: 'Google',
    quote: "HORIZON's interview simulator helped me land my dream job at Google! The AI feedback was so detailed and helpful. Can't recommend it enough!",
    rating: 5,
  },
  {
    name: 'Emma Watson',
    role: 'Career Coach',
    company: 'Future Path',
    quote: "The career roadmap feature is a game-changer. I can see exactly where I'll be in 5 years and what steps to take. Finally, clarity in my career journey!",
    rating: 4,
  },
  {
    name: 'Khushi Sharma',
    role: 'Marketing Specialist',
    company: 'Brand Studio',
    quote: 'Love how HORIZON connects skills to real job opportunities. Found 3 perfect matches I never would have considered. The AI really understands the market!',
    rating: 5,
  },
  {
    name: 'Lisa Zhang',
    role: 'Business Analyst',
    company: 'Analytics Pro',
    quote: 'The community insights are amazing. Seeing what skills are trending and what companies are hiring for helps me stay ahead of the curve.',
    rating: 3,
  },
];

export default function AnimatedTestimonials() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const reduceMotion = useReducedMotion();
  const currentTestimonial = testimonials[currentIndex];

  useEffect(() => {
    if (isPaused || reduceMotion) return;
    const interval = window.setInterval(() => {
      setCurrentIndex((index) => (index + 1) % testimonials.length);
    }, 6000);
    return () => window.clearInterval(interval);
  }, [isPaused, reduceMotion]);

  const moveTo = (direction: -1 | 1) => {
    setCurrentIndex((index) => (index + direction + testimonials.length) % testimonials.length);
  };

  return (
    <section className="horizon-community-showcase relative overflow-hidden rounded-[32px] border border-black/10 px-5 py-10 sm:px-8 sm:py-14 lg:px-12 lg:py-16">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <motion.div
          className="absolute -right-10 -top-16 h-64 w-64 rounded-full bg-[#ff5a36]/15 blur-3xl"
          animate={reduceMotion ? {} : { x: [0, -25, 0], y: [0, 20, 0], scale: [1, 1.15, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-[#6551d7]/15 blur-3xl"
          animate={reduceMotion ? {} : { x: [0, 20, 0], scale: [1, .88, 1] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="absolute inset-0 opacity-[.035] [background-image:linear-gradient(rgba(23,23,23,.7)_1px,transparent_1px),linear-gradient(90deg,rgba(23,23,23,.7)_1px,transparent_1px)] [background-size:32px_32px]" />
      </div>

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[.9fr_1.1fr] lg:gap-16">
        <motion.div
          initial={reduceMotion ? false : { x: -55, opacity: 0, filter: 'blur(8px)' }}
          whileInView={{ x: 0, opacity: 1, filter: 'blur(0px)' }}
          transition={{ duration: .9, ease: [0.16, 1, 0.3, 1] }}
          viewport={{ once: true }}
          className="space-y-6"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/75 px-4 py-2 text-xs font-extrabold uppercase tracking-[.16em] text-[#6551d7] shadow-sm">
            <Star className="h-4 w-4 fill-[#ff9b36] text-[#ff9b36]" />
            Community stories
          </span>
          <h2 className="max-w-xl text-4xl font-black leading-[.96] tracking-[-.06em] text-[#171717] sm:text-5xl lg:text-7xl">
            Loved by the <span className="bg-gradient-to-r from-[#6551d7] to-[#ff5a36] bg-clip-text text-transparent">community.</span>
          </h2>
          <p className="max-w-xl text-base leading-relaxed text-[#5c5954] sm:text-lg">
            Stories from people using HORIZON to explore roles, build skills, and take their next step.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => moveTo(-1)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white/80 text-[#171717] shadow-sm transition-all hover:-translate-y-1 hover:border-[#6551d7]/40 hover:text-[#6551d7]"
              aria-label="Previous story"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => moveTo(1)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#171717] bg-[#171717] text-white shadow-lg shadow-black/15 transition-all hover:-translate-y-1 hover:bg-[#6551d7] hover:shadow-violet-500/20"
              aria-label="Next story"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsPaused((paused) => !paused)}
              className="ml-1 inline-flex h-11 items-center gap-2 rounded-full border border-black/10 bg-white/80 px-4 text-xs font-bold text-[#4f4b46] transition-colors hover:border-[#6551d7]/35 hover:text-[#6551d7]"
              aria-label={isPaused ? 'Play stories automatically' : 'Pause stories'}
            >
              {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              {isPaused ? 'Play' : 'Pause'}
            </button>
          </div>

          <div className="flex items-center gap-2 pt-1" aria-label={`Story ${currentIndex + 1} of ${testimonials.length}`}>
            {testimonials.map((testimonial, index) => (
              <button
                key={testimonial.name}
                type="button"
                onClick={() => setCurrentIndex(index)}
                aria-label={`Show story ${index + 1}`}
                aria-current={index === currentIndex ? 'true' : undefined}
                className={`h-1.5 rounded-full transition-all duration-500 ${index === currentIndex ? 'w-10 bg-[#6551d7]' : 'w-2 bg-black/15 hover:bg-[#ff5a36]/65'}`}
              />
            ))}
          </div>
        </motion.div>

        <div className="relative min-w-0 [perspective:1400px]" onMouseEnter={() => setIsPaused(true)} onMouseLeave={() => setIsPaused(false)}>
          <AnimatePresence mode="wait">
            <motion.article
              key={currentIndex}
              initial={reduceMotion ? false : { opacity: 0, x: 60, rotateY: 12, scale: .93, filter: 'blur(10px)' }}
              animate={{ opacity: 1, x: 0, rotateY: 0, scale: 1, filter: 'blur(0px)' }}
              exit={reduceMotion ? undefined : { opacity: 0, x: -48, rotateY: -12, scale: .95, filter: 'blur(8px)' }}
              transition={{ duration: .7, ease: [0.16, 1, 0.3, 1] }}
              className="relative overflow-hidden rounded-[28px] border border-black/10 bg-white/85 p-6 shadow-[0_26px_80px_-44px_rgba(23,23,23,.48)] backdrop-blur-xl sm:p-9 lg:p-10"
            >
              <div className="absolute right-0 top-0 h-40 w-40 translate-x-1/3 -translate-y-1/3 rounded-full bg-gradient-to-br from-[#ff5a36]/15 to-[#6551d7]/20 blur-2xl" />
              <div className="relative">
                <div className="mb-7 flex items-center justify-between gap-4">
                  <div className="flex gap-1.5" aria-label={`${currentTestimonial.rating} out of 5 stars`}>
                    {Array.from({ length: currentTestimonial.rating }).map((_, index) => (
                      <motion.span
                        key={index}
                        initial={reduceMotion ? false : { opacity: 0, scale: .3, rotate: -35 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        transition={{ delay: index * .07, type: 'spring', stiffness: 240, damping: 13 }}
                      >
                        <Star className="h-5 w-5 fill-[#ff9b36] text-[#ff9b36]" />
                      </motion.span>
                    ))}
                  </div>
                  <Quote className="h-8 w-8 text-[#6551d7]/25" />
                </div>

                <p className="min-h-32 text-xl font-semibold leading-relaxed tracking-[-.025em] text-[#292622] sm:min-h-36 sm:text-2xl">
                  “{currentTestimonial.quote}”
                </p>

                <div className="mt-8 flex items-center gap-4 border-t border-black/10 pt-6">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#6551d7] to-[#ff5a36] p-[2px] shadow-lg shadow-violet-500/20">
                    <div className="flex h-full w-full items-center justify-center rounded-full bg-[#f4f1ea] text-lg font-black text-[#171717]">
                      {currentTestimonial.name.split(' ').map((part) => part[0]).join('')}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-extrabold text-[#171717]">{currentTestimonial.name}</h3>
                    <p className="truncate text-sm text-[#77716a]">{currentTestimonial.role}, {currentTestimonial.company}</p>
                  </div>
                  <span className="ml-auto rounded-full bg-[#d9ff72]/70 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[.14em] text-[#4d6319]">Story</span>
                </div>

                {!isPaused && !reduceMotion && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 overflow-hidden bg-black/5">
                    <motion.div
                      key={`progress-${currentIndex}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 6, ease: 'linear' }}
                      className="h-full origin-left bg-gradient-to-r from-[#6551d7] via-[#b14ed1] to-[#ff5a36]"
                    />
                  </div>
                )}
              </div>
            </motion.article>
          </AnimatePresence>
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-3 -right-3 -z-10 h-20 w-20 rounded-[25px] bg-[#d9ff72]" />
        </div>
      </div>
    </section>
  );
}
