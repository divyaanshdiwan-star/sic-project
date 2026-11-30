import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";

export default function PricingSection() {
    const reduceMotion = useReducedMotion();
    const plans = [

        {
            name: "Free",
            price: "₹0",
            period: "forever",
            description: "Start at no cost",
            features: [
                "Discover career paths",
                "Basic skill assessment",
                "Community access",
                "Limited AI recommendations"
            ],
            button: "Start Free"
        },
        {
            name: "Horizon Pro",
            price: "₹799",
            period: "per month",
            description: "billed monthly",
            popular: true,
            features: [
                "AI Interview Simulator",
                "Threat Scoring & Job Match Analysis",
                "Resume Generator (AI Powered)",
                "Skill gap insights",
                "Career roadmap (standard)",
                "Cold email templates"
            ],
            button: "Get Started"
        },
        {
            name: "Horizon Advanced",
            price: "₹1999",
            period: "per month",
            description: "billed monthly",
            features: [
                "Everything in Horizon Pro",
                "Advanced personalized career roadmap",
                "Advanced cold emailing suite",
                "Custom job automation rules",
                "1-hour support response time"
            ],
            button: "Contact Sales"
        }
    ];

    return (
        <section className="horizon-pricing relative z-10 overflow-hidden py-20 sm:py-24 lg:py-28">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <motion.div
                    initial={reduceMotion ? false : { y: 55, opacity: 0, filter: "blur(8px)" }}
                    whileInView={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                    transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                    viewport={{ once: true }}
                    className="text-center mb-12 sm:mb-16"
                >
                    <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/70 px-4 py-2 text-[11px] font-extrabold uppercase tracking-[.2em] text-[#6551d7] shadow-sm">Flexible plans</span>
                    <h2 className="mx-auto mt-4 max-w-5xl text-4xl font-black leading-[.98] tracking-[-.06em] text-[#171717] sm:text-5xl md:text-6xl lg:text-7xl">
                        <span className="bg-gradient-to-r from-[#6551d7] via-[#8d53cf] to-[#ff5a36] bg-clip-text text-transparent">
                        Simple, Transparent Pricing
                        </span>
                    </h2>
                    <p className="mx-auto mt-5 max-w-3xl px-4 text-base leading-relaxed text-[#5c5954] sm:text-xl">
                        Choose the plan that works for you. All plans include access to our platform, lead generation tools, and dedicated support.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
                    {plans.map((plan, index) => (
                        <motion.div
                            key={plan.name}
                            initial={reduceMotion ? false : { y: 70, opacity: 0, rotateX: 12, scale: .96 }}
                            whileInView={{ y: 0, opacity: 1, rotateX: 0, scale: 1 }}
                            transition={{ type: "spring", stiffness: 75, damping: 16, delay: index * .12 }}
                            viewport={{ once: true }}
                            whileHover={reduceMotion ? {} : { y: -9, rotateX: -2, rotateY: index === 0 ? 2 : -2, scale: 1.015 }}
                            className="group [perspective:1200px]"
                        >
                            <div className={`relative h-full rounded-[28px] border bg-white/85 p-6 shadow-[0_24px_70px_-44px_rgba(23,23,23,.45)] backdrop-blur-xl transition-all duration-500 group-hover:border-[#6551d7]/40 group-hover:shadow-[0_30px_80px_-45px_rgba(101,81,215,.55)] sm:p-8 ${plan.popular ? 'border-[#6551d7]/35 ring-1 ring-[#6551d7]/15' : 'border-black/10'}`}>
                                <div className={`absolute inset-x-8 top-0 h-1 rounded-b-full ${plan.popular ? 'bg-gradient-to-r from-[#6551d7] via-[#b14ed1] to-[#ff5a36]' : 'bg-gradient-to-r from-[#ff5a36]/60 via-[#6551d7]/35 to-transparent'}`} />
                                {plan.popular && (
                                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#6551d7] px-4 py-1.5 text-xs font-extrabold text-white shadow-lg shadow-violet-500/30">
                                        Popular
                                    </div>
                                )}
                                <h3 className="mb-2 mt-2 text-center text-xl font-extrabold tracking-tight text-[#171717]">{plan.name}</h3>
                                <div className="text-center mb-4">
                                    <span className="text-4xl font-black tracking-[-.05em] text-[#171717]">{plan.price}</span>
                                    <span className="ml-2 text-[#77716a]">/ {plan.period}</span>
                                    <p className="text-sm text-[#77716a]">{plan.description}</p>
                                </div>
                                <ul className="mb-7 space-y-3 text-sm text-[#4f4b46]">
                                    {plan.features.map((feature, i) => (
                                        <li key={i} className="flex items-start gap-3">
                                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#d9ff72] text-[11px] font-black text-[#171717]">✓</span>
                                            <span className="leading-relaxed">{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                                <Button className="w-full rounded-2xl border-0 bg-[#171717] py-3 font-bold text-white shadow-lg shadow-black/10 transition-all duration-300 hover:bg-[#6551d7] hover:shadow-violet-500/25">
                                    {plan.button}
                                </Button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
