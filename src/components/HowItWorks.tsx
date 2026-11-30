import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Brain, BookOpen, Sparkles, Target, UserPlus } from 'lucide-react';

const steps = [
  {
    number: '01',
    title: 'Create your profile',
    description: 'Share your background, experience, and the kind of work you want to do.',
    icon: UserPlus,
    tone: 'coral',
  },
  {
    number: '02',
    title: 'Add skills and goals',
    description: 'Map what you already know and choose what you want to learn next.',
    icon: Target,
    tone: 'violet',
  },
  {
    number: '03',
    title: 'Get a clearer match',
    description: 'AI connects your strengths to relevant roles and current market signals.',
    icon: Brain,
    tone: 'blue',
  },
  {
    number: '04',
    title: 'Build your next steps',
    description: 'Turn career options into a practical, personal roadmap you can follow.',
    icon: Sparkles,
    tone: 'lime',
  },
  {
    number: '05',
    title: 'Keep moving forward',
    description: 'Explore learning resources, opportunities, and support as you grow.',
    icon: BookOpen,
    tone: 'orange',
  },
];

const HowItWorks = () => {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const reduceMotion = useReducedMotion();

  return (
    <section ref={ref} className="horizon-process relative isolate overflow-hidden py-20 sm:py-24 lg:py-28">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <motion.div
          className="absolute -left-24 top-24 h-72 w-72 rounded-full bg-[#ff6848]/15 blur-3xl"
          animate={reduceMotion ? {} : { x: [0, 28, 0], y: [0, -20, 0], scale: [1, 1.14, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -right-20 bottom-8 h-96 w-96 rounded-full bg-[#7156dc]/15 blur-3xl"
          animate={reduceMotion ? {} : { x: [0, -24, 0], y: [0, 18, 0], scale: [1, .9, 1] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.header
          initial={reduceMotion ? false : { y: 44, opacity: 0, filter: 'blur(10px)' }}
          animate={isInView ? { y: 0, opacity: 1, filter: 'blur(0px)' } : {}}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto mb-14 max-w-4xl text-center sm:mb-16"
        >
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/70 px-4 py-2 text-[11px] font-extrabold uppercase tracking-[.2em] text-[#6551d7] shadow-sm backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-[#ff5a36] shadow-[0_0_12px_rgba(255,90,54,.75)]" />
            Your next chapter, mapped
          </span>
          <h2 className="text-5xl font-black leading-[.95] tracking-[-.06em] text-[#171717] sm:text-6xl lg:text-8xl">
            How it <span className="horizon-accent">works.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#5c5954] sm:text-xl">
            Five focused steps turn your skills and ambitions into a career direction you can act on.
          </p>
        </motion.header>

        <div className="grid items-center gap-10 lg:grid-cols-[.92fr_1.08fr] lg:gap-14">
          <motion.div
            initial={reduceMotion ? false : { x: -100, y: 54, rotate: -5, scale: .84, opacity: 0, clipPath: 'inset(18% 20% 18% 20% round 36px)' }}
            animate={isInView ? { x: 0, y: 0, rotate: -1.5, scale: 1, opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 32px)' } : {}}
            transition={{ type: 'spring', stiffness: 68, damping: 18, delay: .18 }}
            whileHover={reduceMotion ? {} : { rotate: 0, y: -8, scale: 1.015 }}
            className="horizon-process-media relative mx-auto w-full max-w-xl"
          >
            <div className="relative aspect-[4/5] max-h-[650px] overflow-hidden rounded-[32px] border-[3px] border-[#171717] bg-[#e4dafa] shadow-[12px_14px_0_#6551d7,16px_18px_0_#171717] sm:aspect-[5/6] lg:aspect-[4/5]">
              <video autoPlay loop muted playsInline className="h-full w-full object-cover">
                <source src="/Video_Generation_of_Person_Studying.mp4" type="video/mp4" />
              </video>
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
              <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/30 bg-black/35 px-3 py-2 text-xs font-bold tracking-wide text-white backdrop-blur-md sm:left-7 sm:top-7">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#d9ff72] opacity-70" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#d9ff72]" />
                </span>
                CAREER SIGNALS, IN REAL TIME
              </div>
              <motion.div
                initial={reduceMotion ? false : { y: 30, opacity: 0 }}
                animate={isInView ? { y: 0, opacity: 1 } : {}}
                transition={{ duration: .75, delay: .75 }}
                className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/30 bg-white/90 p-4 shadow-xl backdrop-blur-xl sm:bottom-7 sm:left-7 sm:right-7 sm:p-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-extrabold uppercase tracking-[.18em] text-[#77716a]">Live career map</div>
                    <div className="mt-1 text-lg font-black tracking-tight text-[#171717] sm:text-xl">From potential to plan</div>
                  </div>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#d9ff72] text-[#171717] shadow-sm">
                    <ArrowUpRight className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-4 flex gap-1.5" aria-hidden="true">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((bar) => (
                    <motion.span
                      key={bar}
                      initial={reduceMotion ? false : { scaleY: 0 }}
                      animate={isInView ? { scaleY: 1 } : {}}
                      transition={{ duration: .4, delay: .9 + bar * .045, ease: 'easeOut' }}
                      className={`h-1.5 flex-1 origin-left rounded-full ${bar < 8 ? 'bg-[#6551d7]' : 'bg-black/10'}`}
                    />
                  ))}
                </div>
              </motion.div>
            </div>
            <motion.div
              aria-hidden="true"
              animate={reduceMotion ? {} : { rotate: 360 }}
              transition={{ duration: 34, repeat: Infinity, ease: 'linear' }}
              className="absolute -right-5 top-20 hidden h-20 w-20 rounded-full border border-dashed border-[#6551d7]/50 lg:block"
            >
              <span className="absolute -left-1 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-[#ff5a36] shadow-[0_0_18px_rgba(255,90,54,.7)]" />
            </motion.div>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { x: 110, y: 36, rotate: 2, opacity: 0, filter: 'blur(8px)' }}
            animate={isInView ? { x: 0, y: 0, rotate: 0, opacity: 1, filter: 'blur(0px)' } : {}}
            transition={{ duration: 1.05, delay: .25, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
          >
            <div className="relative overflow-hidden rounded-[30px] border border-black/10 bg-white/75 p-5 shadow-[0_28px_80px_-44px_rgba(23,23,23,.45)] backdrop-blur-xl sm:p-8 lg:p-9">
              <div className="mb-8 flex items-start justify-between gap-4">
                <div>
                  <div className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#6551d7]">Implementation roadmap</div>
                  <h3 className="mt-2 text-2xl font-black tracking-[-.04em] text-[#171717] sm:text-3xl">A smarter way forward</h3>
                </div>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#171717] text-[#d9ff72] shadow-lg shadow-black/15">
                  <Sparkles className="h-5 w-5" />
                </div>
              </div>

              <div className="relative space-y-2">
                <motion.div
                  aria-hidden="true"
                  initial={{ scaleY: 0 }}
                  animate={isInView ? { scaleY: 1 } : {}}
                  transition={{ duration: 1.4, delay: .55, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute bottom-9 left-[21px] top-9 w-px origin-top bg-gradient-to-b from-[#ff5a36] via-[#6551d7] to-[#9bcf32] sm:left-6"
                />
                {steps.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <motion.div
                      key={step.number}
                      initial={reduceMotion ? false : { x: 36, opacity: 0, filter: 'blur(6px)' }}
                      animate={isInView ? { x: 0, opacity: 1, filter: 'blur(0px)' } : {}}
                      transition={{ type: 'spring', stiffness: 105, damping: 18, delay: .42 + index * .13 }}
                      whileHover={reduceMotion ? {} : { x: 7, scale: 1.012 }}
                      className="group relative flex items-center gap-4 rounded-2xl px-2 py-3 transition-colors duration-300 hover:bg-[#f4f1ea] sm:gap-5 sm:px-3"
                    >
                      <div className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg transition-transform duration-300 group-hover:rotate-[-7deg] group-hover:scale-110 sm:h-12 sm:w-12 ${
                        step.tone === 'coral' ? 'bg-[#ff5a36] shadow-orange-500/20' :
                        step.tone === 'violet' ? 'bg-[#6551d7] shadow-violet-500/20' :
                        step.tone === 'blue' ? 'bg-[#3478f6] shadow-blue-500/20' :
                        step.tone === 'lime' ? 'bg-[#8dbb2d] shadow-lime-500/20' :
                        'bg-[#f49a2f] shadow-orange-500/20'
                      }`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="text-[10px] font-black tracking-[.12em] text-[#88827c]">{step.number}</span>
                          <h4 className="text-base font-extrabold tracking-tight text-[#171717] sm:text-lg">{step.title}</h4>
                        </div>
                        <p className="mt-1 max-w-lg text-sm leading-relaxed text-[#69645e]">{step.description}</p>
                      </div>
                      <ArrowUpRight className="mr-1 h-4 w-4 shrink-0 text-[#b2aca4] transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#6551d7]" />
                    </motion.div>
                  );
                })}
              </div>

              <div className="mt-7 flex flex-col items-start justify-between gap-4 border-t border-black/10 pt-6 sm:flex-row sm:items-center">
                <p className="text-sm font-semibold text-[#77716a]">Your skills. Your goals. A plan that moves with you.</p>
                <Link
                  to="/roadmap"
                  className="group inline-flex items-center gap-2 rounded-full bg-[#171717] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-black/15 transition-all duration-300 hover:-translate-y-1 hover:bg-[#6551d7] hover:shadow-violet-500/25"
                >
                  Explore your roadmap
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
            <div className="pointer-events-none absolute -bottom-3 -right-3 -z-10 h-24 w-24 rounded-full border border-dashed border-[#ff5a36]/45" />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
