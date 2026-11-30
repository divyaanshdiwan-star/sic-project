import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ModeToggle } from '@/components/mode-toggle';
import { SkillInput } from '@/components/SkillInput';
import { CareerRecommendations } from '@/components/CareerRecommendations';
import { CareerAssessmentModal } from '@/components/CareerAssessmentModal';
import { CareerRecommendationResults } from '@/components/CareerRecommendationResults';
import { getCareerRecommendations } from '@/data/careerData';
import { CareerPath } from '@/types/career';
import { useAuth } from '@/components/AuthProvider';
import { getUserSkills, saveUserSkills } from '@/lib/profile';
import { HorizonLogo } from '@/components/HorizonLogo';
import AnimatedTestimonials from '@/components/AnimatedTestimonials';


import PricingSection from '@/components/PricingSection';
import { analyzeAssessmentAnswersWithGemini, JobRecommendation } from '@/lib/geminiCareerRecommendation';
import {
  Brain, Target, TrendingUp, Users, ArrowRight, Sparkles,
  Zap, Star, Award, Globe, Code, BarChart3, Rocket,
  CheckCircle, Play, Pause, Volume2, VolumeX, Maximize2, User,
  Menu, X, MessageSquare
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, useScroll, useTransform, useInView, useAnimation } from 'framer-motion';
import { useInView as useIntersectionObserver } from 'react-intersection-observer';
// Import image - using dynamic import would work but static import is simpler
import careerHeroImage from '@/assets/career-hero.jpg';
import GlitchText from '@/components/GlitchText'
import HowItWorks from '@/components/HowItWorks'
import { ColdEmailGenerator } from '@/components/ColdEmailGenerator'


const Index = () => {
  // useAuth hook MUST be called unconditionally (React Rules of Hooks)
  // If it throws, wrap the entire component usage or handle it differently
  const authContext = useAuth();
  const user = authContext?.user ?? null;

  const navigate = useNavigate();
  const location = useLocation();
  const [currentStep, setCurrentStep] = useState<'welcome' | 'skills' | 'recommendations'>('welcome');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [careerPaths, setCareerPaths] = useState<CareerPath[]>([]);
  const [selectedCareer, setSelectedCareer] = useState<CareerPath>();
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const skillsLoadedRef = useRef(false);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAssessmentOpen, setIsAssessmentOpen] = useState(false);
  const [jobRecommendations, setJobRecommendations] = useState<JobRecommendation[]>([]);
  const [showRecommendations, setShowRecommendations] = useState(false);

  // Scroll to features section
  const scrollToFeatures = () => {
    const featuresSection = document.getElementById('features');
    if (featuresSection) {
      featuresSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Load user's saved skills when they log in
  useEffect(() => {
    const loadSkills = async () => {
      if (!user?.id) {
        setInitialLoadComplete(true);
        return;
      }
      try {
        const skills = await getUserSkills(user.id);
        setSelectedSkills(skills);

        // Check if we're coming from Profile page with specific intent to show recommendations
        const navigationState = location.state as { showRecommendations?: boolean; skills?: string[]; fromProfile?: boolean } | null;
        if (navigationState?.showRecommendations) {
          const skillsToUse = navigationState.skills || skills;
          console.log('Navigation from profile detected, showing recommendations for skills:', skillsToUse);

          if (skillsToUse.length >= 3) {
            setSelectedSkills(skillsToUse); // Ensure skills are set
            const recommendations = getCareerRecommendations(skillsToUse);
            if (recommendations.length > 0) {
              setCareerPaths(recommendations);
              setCurrentStep('recommendations');
              toast.success(`Analysis complete! Found ${recommendations.length} career matches for your ${skillsToUse.length} skills.`, {
                duration: 4000
              });
              // Clear the navigation state
              navigate(location.pathname, { replace: true, state: {} });
              setInitialLoadComplete(true);
              return;
            }
          } else {
            toast.error('Please add at least 3 skills to get career recommendations.');
            setCurrentStep('skills');
            setInitialLoadComplete(true);
            return;
          }
        }

        // Auto-determine the correct step based on existing skills
        if (skills.length >= 3) {
          // User has enough skills, show recommendations automatically
          const recommendations = getCareerRecommendations(skills);
          if (recommendations.length > 0) {
            setCareerPaths(recommendations);
            setCurrentStep('recommendations');
            toast.success(`Welcome back! Found ${recommendations.length} career matches based on your ${skills.length} skills.`, {
              duration: 4000
            });
          } else {
            setCurrentStep('skills');
          }
        } else if (skills.length > 0) {
          // User has some skills but not enough for recommendations
          setCurrentStep('skills');
          toast.info(`Welcome back! Add ${3 - skills.length} more skills to see career recommendations.`);
        }
        // If no skills, stay on welcome screen
      } catch (e) {
        console.warn('Failed to load user skills (non-fatal):', e);
        // Don't block app from rendering if skills loading fails
      } finally {
        skillsLoadedRef.current = true;
        setInitialLoadComplete(true);
      }
    };
    loadSkills();
    // Reset flag when user changes
    return () => {
      skillsLoadedRef.current = false;
      setInitialLoadComplete(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, location.state]);

  // Enhanced skill persistence - backup sync in case SkillInput component fails
  useEffect(() => {
    const backupSync = async () => {
      if (!user?.id) return;
      if (!skillsLoadedRef.current) return; // wait until initial load is done

      try {
        console.log(`Backup syncing ${selectedSkills.length} skills for user ${user.id}`);
        await saveUserSkills(user.id, selectedSkills);
        console.log('Backup sync successful');
      } catch (e) {
        console.warn('Failed to backup sync user skills:', e);
        // Don't show toast for backup sync failures to avoid spam
      }
    };

    // Only do backup sync with slight delay to avoid conflicts with immediate saves
    const timeoutId = setTimeout(backupSync, 1000);
    return () => clearTimeout(timeoutId);
  }, [selectedSkills, user?.id]);

  const handleAnalyze = async () => {
    if (selectedSkills.length === 0) {
      toast.error('Please select at least one skill to get recommendations.');
      return;
    }

    try {
      const recommendations = getCareerRecommendations(selectedSkills);
      console.log('Generated recommendations:', recommendations.length);

      if (recommendations.length === 0) {
        toast.error('No career matches found. Try adding more skills or different skill types.');
        return;
      }

      // Set the recommendations and navigate to recommendations view
      setCareerPaths(recommendations);
      setCurrentStep('recommendations');

      // Show success message with career count
      const topMatch = recommendations[0];
      toast.success(`Analysis complete! Found ${recommendations.length} career matches. Top match: ${topMatch.title} (${topMatch.matchPercentage}% match)`, {
        duration: 5000
      });

      console.log('Analysis complete, now showing recommendations screen');

    } catch (error) {
      console.error('Error during analysis:', error);
      toast.error('Failed to complete analysis. Please try again.');
    }
  };

  const handleSelectCareer = (career: CareerPath) => {
    setSelectedCareer(career);
  };

  const handleToggleStep = (stepId: string) => {
    setCompletedSteps(prev =>
      prev.includes(stepId)
        ? prev.filter(id => id !== stepId)
        : [...prev, stepId]
    );
  };

  const handleAddSkills = async (skills: string[]) => {
    const newSkills = [...new Set([...selectedSkills, ...skills])];
    setSelectedSkills(newSkills);

    // Save to profile if user is logged in
    if (user?.id) {
      try {
        await saveUserSkills(user.id, newSkills);
        toast.success(`Added ${skills.length} skill${skills.length > 1 ? 's' : ''} to your profile!`);
      } catch (error) {
        console.error('Failed to save skills to profile:', error);
        toast.error('Failed to save skills to your profile. Please try again.');
      }
    }
  };

  const handleStartOver = () => {
    setCurrentStep('welcome');
    setSelectedSkills([]);
    setCareerPaths([]);
    setSelectedCareer(undefined);
    setCompletedSteps([]);
  };

  // Safety timeout to prevent infinite loading state
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!initialLoadComplete) {
        console.warn('⚠️ Initial load timeout - forcing completion');
        setInitialLoadComplete(true);
      }
    }, 3000); // 3 second safety timeout

    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  // Show loading while initial data is being loaded
  if (!initialLoadComplete) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/5">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto" />
          <h3 className="text-lg font-semibold text-foreground">Loading your profile...</h3>
          <p className="text-sm text-muted-foreground">Setting up your personalized experience</p>
        </div>
      </div>
    );
  }

  // Welcome Screen
  if (currentStep === 'welcome') {
    return (
      <div className="horizon-home min-h-screen bg-[#f4f1ea] text-[#171717] relative overflow-hidden">
        {/* Subtle Background Elements */}
        <div className="absolute inset-0 pointer-events-none">
          <motion.div
            className="absolute top-20 left-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl"
            animate={{
              x: [0, 30, 0],
              y: [0, -20, 0],
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear"
            }}
          />
          <motion.div
            className="absolute bottom-20 right-20 w-80 h-80 bg-pink-500/10 rounded-full blur-3xl"
            animate={{
              x: [0, -30, 0],
              y: [0, 20, 0],
              scale: [1, 0.9, 1],
            }}
            transition={{
              duration: 25,
              repeat: Infinity,
              ease: "linear"
            }}
          />
        </div>

        {/* Navigation */}
        <motion.nav
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="absolute top-0 left-0 right-0 z-50 pointer-events-auto horizon-nav"
        >
          <div className="flex items-center justify-between w-full max-w-7xl mx-auto px-5 sm:px-8 py-5">
            {/* Logo */}
            <motion.div
              className="flex items-center"
              whileHover={{ scale: 1.05 }}
            >
              <HorizonLogo size="md" variant="dark" />
            </motion.div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              <Link to='/' className='horizon-nav-link text-sm font-bold transition-colors duration-300 uppercase tracking-wide font-inter'>
                HOME
              </Link>
              <button onClick={scrollToFeatures} className='horizon-nav-link text-sm font-bold transition-colors duration-300 uppercase tracking-wide font-inter'>
                FEATURES
              </button>
              <Link to='/blog' className='horizon-nav-link text-sm font-bold transition-colors duration-300 uppercase tracking-wide font-inter'>
                BLOGS
              </Link>
              <Link to='/insights' className='horizon-nav-link text-sm font-bold transition-colors duration-300 uppercase tracking-wide font-inter'>
                INSIGHTS
              </Link>
              <Link to='/community' className='horizon-nav-link text-sm font-bold transition-colors duration-300 uppercase tracking-wide font-inter'>
                COMMUNITY
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-[#171717] transition-colors duration-300"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            {/* Right side - Auth & Theme */}
            <div className="flex items-center gap-4">
              {user ? (
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Link to="/profile" className="horizon-nav-link text-sm font-bold transition-colors duration-300 flex items-center gap-2 font-inter">
                    <User className="w-4 h-4" />
                    <span className="hidden sm:inline">Profile</span>
                  </Link>
                </motion.div>
              ) : (
                <>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Link to="/login" className="horizon-nav-link text-sm font-bold transition-colors duration-300 font-inter">
                      Login
                    </Link>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Link to="/signup" className="px-5 py-3 bg-[#ff5a36] rounded-full text-white text-sm font-bold shadow-lg shadow-orange-900/15 hover:bg-[#e94725] transition-all duration-300 font-inter">
                      Sign up
                    </Link>
                  </motion.div>
                </>
              )}
              <ModeToggle />
            </div>
          </div>

          {/* Mobile Menu Dropdown */}
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="md:hidden absolute top-full left-0 right-0 bg-[#f4f1ea]/95 backdrop-blur-sm border-t border-black/10"
            >
              <div className="px-6 py-4 space-y-4">
                <Link to='/' className='block text-white/80 hover:text-white text-sm font-medium transition-colors duration-300 uppercase tracking-wide font-inter'>
                  HOME
                </Link>
                <button onClick={() => { scrollToFeatures(); setMobileMenuOpen(false); }} className='block text-white/80 hover:text-white text-sm font-medium transition-colors duration-300 uppercase tracking-wide font-inter'>
                  FEATURES
                </button>
                <Link to='/' className='block text-white/80 hover:text-white text-sm font-medium transition-colors duration-300 uppercase tracking-wide font-inter'>
                  BLOGS
                </Link>
                <Link to='/insights' className='block text-white/80 hover:text-white text-sm font-medium transition-colors duration-300 uppercase tracking-wide font-inter'>
                  INSIGHTS
                </Link>
                <Link to='/community' className='block text-white/80 hover:text-white text-sm font-medium transition-colors duration-300 uppercase tracking-wide font-inter'>
                  COMMUNITY
                </Link>
              </div>
            </motion.div>
          )}
        </motion.nav>

        {/* Hero Section */}
        <div className="relative z-10 min-h-screen flex items-stretch horizon-hero">
          <div className="container mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-12 w-full flex items-center">
            <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_.95fr] gap-10 lg:gap-14 items-center w-full max-w-7xl mx-auto">
              {/* Left Content */}
              <motion.div
                initial={{ x: -100, y: 24, rotate: -2, opacity: 0 }}
                animate={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
                transition={{ duration: 1.15, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                className="text-left space-y-6 sm:space-y-8 flex flex-col justify-center relative z-10"
              >
                {/* Main Heading */}
                <div className="space-y-4">
                  {/* HORIZON Title with Gradient Effects */}
                  <motion.div
                    initial={{ scale: 0.55, y: 70, rotate: -8, opacity: 0 }}
                    animate={{ scale: 1, y: 0, rotate: 0, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 95, damping: 16, delay: 0.2 }}
                    className="mb-3 relative"
                  >
                    <h1 className="text-[4.5rem] sm:text-[6rem] lg:text-[7.5rem] xl:text-[8.5rem] font-black leading-[.78] tracking-[-.09em] relative z-10">
                      <motion.span
                        className="horizon-word bg-clip-text text-transparent"
                        animate={{
                          backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                        }}
                        transition={{
                          duration: 4,
                          repeat: Infinity,
                          ease: "linear"
                        }}
                        style={{
                          backgroundSize: "200% 200%"
                        }}
                      >
                        HORIZON
                      </motion.span>
                    </h1>

                    {/* Multiple animated gradient background effects */}
                    <motion.div
                      className="absolute -z-10 w-full h-32 bg-gradient-to-r from-cyan-400/30 via-purple-500/30 to-red-500/30 blur-3xl"
                      animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.4, 0.8, 0.4],
                        x: [-20, 20, -20],
                      }}
                      transition={{
                        duration: 4,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                    />
                    <motion.div
                      className="absolute -z-20 w-full h-40 bg-gradient-to-r from-pink-400/20 via-blue-500/20 to-green-400/20 blur-2xl"
                      animate={{
                        scale: [1.1, 0.9, 1.1],
                        opacity: [0.2, 0.6, 0.2],
                        x: [20, -20, 20],
                      }}
                      transition={{
                        duration: 5,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: 1
                      }}
                    />

                    {/* Floating particles around HORIZON */}
                    {[...Array(8)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="absolute w-2 h-2 bg-white/40 rounded-full"
                        style={{
                          left: `${10 + Math.random() * 80}%`,
                          top: `${10 + Math.random() * 80}%`,
                        }}
                        animate={{
                          y: [0, -30, 0],
                          opacity: [0, 1, 0],
                          scale: [0.5, 1, 0.5],
                        }}
                        transition={{
                          duration: 3 + Math.random() * 2,
                          repeat: Infinity,
                          delay: Math.random() * 2,
                        }}
                      />
                    ))}
                  </motion.div>

                  <motion.h2
                    initial={{ y: 85, skewY: 4, filter: 'blur(12px)', opacity: 0 }}
                    animate={{ y: 0, skewY: 0, filter: 'blur(0px)', opacity: 1 }}
                    transition={{ duration: 1.05, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
                    className="horizon-headline text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-black leading-[.96] tracking-[-.055em] font-inter"
                  >
                    <span className="block horizon-subline text-xl sm:text-2xl lg:text-3xl mb-3 font-semibold tracking-[-.03em]">
                      The Gateway to
                    </span>
                    <span className="block horizon-accent font-black">
                      Your next move.
                    </span>
                    <span className="block horizon-outline mt-2 font-black">
                      Made clearer.
                    </span>
                  </motion.h2>
                </div>

                {/* Description */}
                <motion.p
                  initial={{ y: 36, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.9, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  className="horizon-description text-base sm:text-lg leading-relaxed max-w-xl font-inter"
                >
                  Map your skills, explore opportunities, and unlock your professional journey with confidence.
                </motion.p>

                {/* CTA Button */}
                <motion.div
                  initial={{ y: 50, scale: 0.9, opacity: 0 }}
                  animate={{ y: 0, scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 15, delay: 0.82 }}
                  className="pt-1"
                >
                  {/* Test button for modal */}
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button
                      size="lg"
                      onClick={() => {
                        setIsAssessmentOpen(true);
                      }}
                      className="horizon-cta bg-[#ff5a36] text-white hover:bg-[#e94725] font-bold px-7 py-6 rounded-full text-base shadow-xl shadow-orange-900/20 transition-all duration-300"
                    >
                      Find your direction <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </motion.div>

                </motion.div>
              </motion.div>

              {/* Right Content - Duck Resume Video - Full Coverage */}
              <motion.div
                initial={{ x: 140, y: 70, scale: 0.72, rotate: 12, opacity: 0 }}
                animate={{ x: 0, y: 0, scale: 1, rotate: 2, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 72, damping: 17, delay: 0.35 }}
                whileHover={{ rotate: 0, scale: 1.025, y: -8 }}
                className="relative order-first lg:order-last w-full h-full horizon-media-wrap"
              >
                <div className="relative w-full h-full overflow-hidden horizon-media">
                  {/* Video - Full width and height, no borders, covering all space */}
                  <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  >
                    <source src="/Duck_s_Resume_for_Career_Guidance.mp4" type="video/mp4" />
                  </video>

                  {/* Floating particles around video */}
                  {[...Array(6)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute w-2 h-2 bg-white/30 rounded-full"
                      style={{
                        left: `${15 + Math.random() * 70}%`,
                        top: `${15 + Math.random() * 70}%`,
                      }}
                      animate={{
                        y: [0, -20, 0],
                        opacity: [0, 1, 0],
                        scale: [0.5, 1, 0.5],
                      }}
                      transition={{
                        duration: 4 + Math.random() * 2,
                        repeat: Infinity,
                        delay: Math.random() * 3,
                      }}
                    />
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>



        {/* How It Works Flowchart Section */}
        <HowItWorks />

        {/* Career Matching Discovery Section */}
        <div className="relative bg-gradient-to-br from-teal-900 via-purple-900 to-indigo-900 py-20 sm:py-24 lg:py-28 overflow-hidden">
          {/* Background decorative elements */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-20 left-10 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-20 right-10 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl"></div>
          </div>

          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center max-w-7xl mx-auto">
              {/* Left Content */}
              <motion.div
                initial={{ x: -50, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="space-y-6"
              >
                <h2 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight">
                  Discover your top<br />
                  career matches<br />
                  and why they're<br />
                  <span className="bg-gradient-to-r from-teal-400 to-purple-400 bg-clip-text text-transparent">
                    right for you.
                  </span>
                </h2>
                <p className="text-lg sm:text-xl text-white/80 leading-relaxed max-w-xl">
                  Our AI analyzes your skills, interests, and career goals to match you with the perfect career paths. See your top matches with detailed ratings and explanations.
                </p>
                <div className="flex flex-wrap gap-4 pt-4">
                  <Button
                    size="lg"
                    onClick={() => {
                      if (user) {
                        navigate('/profile');
                      } else {
                        setCurrentStep('skills');
                      }
                    }}
                    className="bg-white text-purple-600 hover:bg-gray-100 font-semibold px-8 py-6 text-base rounded-xl"
                  >
                    Get Your Matches
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => navigate('/skill-graph')}
                    className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20 font-semibold px-8 py-6 text-base rounded-xl"
                  >
                    Explore Skill Graph
                  </Button>
                </div>
              </motion.div>

              {/* Right Content - Career Match Card */}
              <motion.div
                initial={{ x: 50, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                viewport={{ once: true }}
                className="relative"
              >
                <div className="relative bg-white/95 backdrop-blur-md rounded-3xl p-6 shadow-2xl border border-white/20">
                  {/* Background blur effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-3xl blur-2xl -z-10"></div>

                  {/* Main Card Content - Video covering entire card */}
                  <div className="relative h-[500px] rounded-2xl overflow-hidden">
                    {/* Video covering entire card area */}
                    <video
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-cover"
                    >
                      <source src="/Savage_Video_Generation_Request.mp4" type="video/mp4" />
                    </video>
                  </div>
                </div>

                {/* Decorative lines around card */}
                <div className="absolute -inset-1 bg-gradient-to-r from-teal-400 via-purple-400 to-pink-400 rounded-3xl opacity-20 blur-sm -z-10"></div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Dynamic Features Showcase */}
        <div id="features" className="relative bg-gradient-to-br from-indigo-900 via-purple-900 to-violet-900 py-16 sm:py-20 lg:py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mb-12 sm:mb-16"
            >
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 sm:mb-6 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                FEATURES
              </h2>
             <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto px-4">
                 Discover AI-driven tools that align your skills with the right opportunities
             </p>
            </motion.div>

            {/* Interactive Feature Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
              {[
                {
                  title: "AI Career Agent Swarm",
                  description: "Your personal team of AI agents working together on weekly career plans",
                  icon: Users,
                  color: "from-cyan-500 to-blue-500",
                  features: ["Weekly Goals", "Job Search", "Progress Tracking", "Mock Interviews"],
                  status: "New 🚀",
                  onClick: () => {
                    if (user) {
                      navigate('/agent-swarm');
                    } else {
                      navigate('/login');
                    }
                  }
                },
                {
                  title: "AI Career Matching",
                  description: "Advanced algorithms analyze your skills and match you with perfect career opportunities",
                  icon: Brain,
                  color: "from-blue-500 to-cyan-500",
                  features: ["Skill Analysis", "Job Matching", "Career Scoring", "Market Trends"],
                  status: "Live",
                  onClick: () => {
                    if (user) {
                      navigate('/profile');
                    } else {
                      setCurrentStep('skills');
                    }
                  }
                },
                {
                  title: "AI Skill Graph Visualizer",
                  description: "See your entire skill ecosystem as a dynamic 3D map showing proximity to career roles",
                  icon: Sparkles,
                  color: "from-violet-500 to-fuchsia-500",
                  features: ["3D Visualization", "Role Proximity", "AI Analysis", "Career Mapping"],
                  status: "New 🚀",
                  onClick: () => navigate('/skill-graph')
                },
                {
                  title: "Interview Simulator",
                  description: "Practice with AI-powered interview sessions and get detailed feedback",
                  icon: MessageSquare,
                  color: "from-purple-500 to-pink-500",
                  features: ["AI Questions", "Real-time Feedback", "Performance Analytics", "Mock Interviews"],
                  status: "Live",
                  onClick: () => navigate('/interview')
                },
                {
                  title: "Resume Builder",
                  description: "Create professional resumes with AI-powered optimization and ATS compatibility",
                  icon: Code,
                  color: "from-orange-500 to-red-500",
                  features: ["ATS Optimization", "Template Library", "AI Suggestions", "Export Options"],
                  status: "Live",
                  onClick: () => {
                    if (user) {
                      navigate('/resume');
                    } else {
                      navigate('/login');
                    }
                  }
                },
                {
                  title: "Career Roadmap",
                  description: "Get personalized 5-year career plans with actionable milestones",
                  icon: TrendingUp,
                  color: "from-indigo-500 to-purple-500",
                  features: ["5-Year Planning", "Milestone Tracking", "Goal Setting", "Progress Monitoring"],
                  status: "Live",
                  onClick: () => {
                    if (user) {
                      navigate('/roadmap');
                    } else {
                      navigate('/login');
                    }
                  }
                },
                {
                  title: "Cold Email Generator",
                  description: "Instantly craft personalized cold emails for any role using your profile, resume, and job description.",
                  icon: MessageSquare,
                  color: "from-emerald-500 to-teal-500",
                  features: ["Multiple Tones", "2–3 Variants", "Supabase Drafts", "Agent Integration"],
                  status: "Beta",
                  onClick: () => {
                    const el = document.getElementById('cold-email-generator');
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth' });
                    }
                  }
                }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ y: 50, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -5, scale: 1.02 }}
                  className="group cursor-pointer"
                  onClick={feature.onClick}
                >
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 hover:border-white/40 transition-all duration-300 hover:shadow-lg hover:shadow-white/10 h-full">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className={`w-12 h-12 bg-gradient-to-r ${feature.color} rounded-xl flex items-center justify-center`}>
                        <feature.icon className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                        <span className="text-green-400 text-xs font-medium">{feature.status}</span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-300 transition-colors">
                          {feature.title}
                        </h3>
                        <p className="text-white/80 text-sm leading-relaxed">
                          {feature.description}
                        </p>
                      </div>

                      {/* Feature List */}
                      <div className="space-y-2">
                        {feature.features.map((item, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ x: -20, opacity: 0 }}
                            whileInView={{ x: 0, opacity: 1 }}
                            transition={{ duration: 0.4, delay: index * 0.1 + idx * 0.1 }}
                            viewport={{ once: true }}
                            className="flex items-center gap-2"
                          >
                            <div className="w-1.5 h-1.5 bg-white/60 rounded-full"></div>
                            <span className="text-white/70 text-sm">{item}</span>
                          </motion.div>
                        ))}
                      </div>

                      {/* Interactive Elements */}
                      <motion.div
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        transition={{ duration: 0.6, delay: index * 0.1 + 0.5 }}
                        viewport={{ once: true }}
                        className="pt-4 border-t border-white/10"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-white/60 text-xs group-hover:text-white/80 transition-colors">Try it now</span>
                          <motion.div
                            whileHover={{ x: 5 }}
                            className="text-white/80 hover:text-white transition-colors"
                          >
                            <ArrowRight className="w-4 h-4" />
                          </motion.div>
                        </div>
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Stats Section */}
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              viewport={{ once: true }}
              className="mt-16 grid grid-cols-1 md:grid-cols-4 gap-6 max-w-4xl mx-auto"
            >
              {[
                { label: "Active Users", value: "50K+", icon: Users },
                { label: "Career Matches", value: "2M+", icon: Target },
                { label: "Success Stories", value: "15K+", icon: Star },
                { label: "Skills Mapped", value: "500K+", icon: Brain }
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ y: 30, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.8 + index * 0.1 }}
                  viewport={{ once: true }}
                  className="text-center bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10"
                >
                  <stat.icon className="w-8 h-8 text-white/80 mx-auto mb-3" />
                  <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
                  <div className="text-white/60 text-sm">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Cold Email Generator Section */}
          <div
            id="cold-email-generator"
            className="mt-20 max-w-5xl mx-auto px-4 sm:px-0"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.7 }}
              viewport={{ once: true }}
              className="mb-6 text-center"
            >
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                Cold Email Generator
              </h3>
              <p className="text-sm sm:text-base text-white/80 max-w-2xl mx-auto">
                Turn any job description into 2–3 ready-to-send outreach emails, tailored to your
                profile and tone preference.
              </p>
            </motion.div>

            {user?.id ? (
              <ColdEmailGenerator
                userId={user.id}
                defaultJobRole="Software Engineer"
                defaultCompany="Your Dream Company"
              />
            ) : (
              <div className="rounded-lg border border-dashed border-white/30 bg-white/5 p-6 text-center text-sm text-white/80">
                Log in to use the Cold Email Generator and save your drafts.
              </div>
            )}
          </div>
          <PricingSection />
        </div>
        {/* Community Section */}
        <section className="horizon-community relative z-10 py-16 sm:py-20 lg:py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mb-12 sm:mb-16"
            >
              <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-[-.06em] text-[#171717] mb-4 sm:mb-6">
                Community
              </h2>
              <p className="text-lg sm:text-xl text-[#5c5954] max-w-3xl mx-auto px-4">
                Join our vibrant community of career-focused professionals sharing insights, opportunities, and success stories
              </p>
            </motion.div>
            <AnimatedTestimonials />

            {/* View More Button */}
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              viewport={{ once: true }}
              className="text-center mt-12"
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/community')}
                className="inline-block cursor-pointer"
              >
                <Button
                  size="lg"
                  className="bg-[#171717] text-white hover:bg-[#6551d7] font-bold px-8 py-4 rounded-full shadow-xl shadow-black/15 transition-all duration-300 font-inter"
                >
                  View Full Community →
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Our Mission and About Us Section */}
        <section className="relative bg-gradient-to-br from-slate-900 via-purple-900 to-black dark:from-slate-950 dark:via-purple-950 dark:to-black py-16 sm:py-20 lg:py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mb-12 sm:mb-16"
            >
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 sm:mb-6">
                Our Mission
              </h2>

            </motion.div>

            {/* Mission Section in Geometric Format */}
            <div className="max-w-6xl mx-auto mb-16">
              <div className="relative">
                <motion.div
                  initial={{ y: -50, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  viewport={{ once: true }}
                  className="relative mb-0"
                >
                  <div className="w-0 h-0 border-l-[300px] border-r-[300px] border-b-[180px] border-l-transparent border-r-transparent border-b-red-500 mx-auto">
                    <div className="absolute top-12 left-1/2 transform -translate-x-1/2 text-white font-bold text-center px-8 w-96">
                      <div className="font-bold text-lg">Purpose :</div>
                      <div className="text-sm mt-2 opacity-90">Empowering Students' Career Journeys</div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ y: 50, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.4 }}
                  viewport={{ once: true }}
                  className="bg-orange-500 h-32 flex items-center justify-center text-white font-bold text-lg mb-0 px-8"
                >
                  <div className="text-center">
                    <div className="font-bold text-xl">One-Stop AI Career Advisor</div>
                    <div className="text-sm mt-2 opacity-90">Career roadmaps, job trends, skill mapping, resume support</div>
                  </div>
                </motion.div>

                <div className="flex mb-0">
                  <motion.div
                    initial={{ x: -50, opacity: 0 }}
                    whileInView={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.6 }}
                    viewport={{ once: true }}
                    className="bg-blue-500 h-40 w-1/2 flex items-center justify-center text-white font-bold px-4"
                  >
                    <div className="text-center">
                      <div className="font-bold text-lg">Student Support</div>
                      <div className="text-sm mt-2 opacity-90">Higher studies guidance, soft skills training</div>
                      <div className="text-xs mt-1 opacity-75">Personalized • Actionable • Future-ready</div>
                    </div>
                  </motion.div>
                  <motion.div
                    initial={{ x: 50, opacity: 0 }}
                    whileInView={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                    viewport={{ once: true }}
                    className="bg-green-500 h-48 w-1/2 flex items-center justify-center text-white font-bold px-4"
                  >
                    <div className="text-center">
                      <div className="font-bold text-lg">Market Bridge</div>
                      <div className="text-sm mt-2 opacity-90">Connecting students with evolving job market</div>
                      <div className="text-xs mt-1 opacity-75">AI-powered • Comprehensive • Accessible</div>
                    </div>
                  </motion.div>
                </div>

                <motion.div
                  initial={{ y: 50, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.6 }}
                  viewport={{ once: true }}
                  className="bg-gray-500 h-28 w-1/2 flex items-center justify-center text-white font-bold px-4"
                >
                  <div className="text-center">
                    <div className="font-bold text-lg">Vision: Career Clarity for All</div>
                    <div className="text-sm mt-1 opacity-90">No more confusion, just clear direction</div>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* About Us Section */}
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              viewport={{ once: true }}
              className="text-center mb-8 sm:mb-12"
            >
              <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Meet the Dreamers
              </h3>
              <p className="text-base sm:text-lg text-white/80 max-w-2xl mx-auto px-4">
                Built by passionate students from Maharaja Agrasen Institute of Technology, each bringing unique skills and expertise to create the perfect career guidance platform
              </p>
            </motion.div>

            {/* Team Members Spotlight Section */}
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-8">
                {/* Team Member 1 - Divyaansh */}
                <motion.div
                  initial={{ y: 50, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  viewport={{ once: true }}
                  className="flex flex-col items-center group"
                >
                  {/* Spotlight Effect */}
                  <div className="relative mb-6">
                    <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-4xl font-bold shadow-2xl group-hover:shadow-blue-500/25 transition-all duration-300">
                      D
                    </div>
                    {/* Enhanced Spotlight cone effect */}
                    <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 w-40 h-24 bg-gradient-to-b from-blue-400/30 via-blue-500/20 to-transparent rounded-t-full blur-sm"></div>
                    <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 w-32 h-20 bg-gradient-to-b from-purple-400/25 via-purple-500/15 to-transparent rounded-t-full blur-sm"></div>
                    <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 w-24 h-16 bg-gradient-to-b from-white/20 to-transparent rounded-t-full blur-sm"></div>
                  </div>

                  {/* Member Info */}
                  <div className="text-center space-y-3">
                    <h4 className="text-lg font-bold text-white">Divyaansh</h4>
                    <div className="flex items-center justify-center gap-3">
                      <a
                        href="https://github.com/divyaanshdiwan-star"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Divyaansh GitHub"
                        className="p-2 rounded-full bg-white/10 text-white/80 hover:text-white hover:bg-white/20 transition-all duration-200"
                      >
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                        </svg>
                      </a>
                      <a
                        href="https://www.linkedin.com/in/divyaansh-diwan-258501324/"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Divyaansh LinkedIn"
                        className="p-2 rounded-full bg-white/10 text-white/80 hover:text-white hover:bg-[#0A66C2]/80 transition-all duration-200"
                      >
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                        </svg>
                      </a>
                    </div>
                  </div>
                </motion.div>

                {/* Team Member 4 - Harshita */}
                <motion.div
                  initial={{ y: 50, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.4 }}
                  viewport={{ once: true }}
                  className="flex flex-col items-center group"
                >
                  {/* Spotlight Effect */}
                  <div className="relative mb-6">
                    <div className="w-32 h-32 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center text-white text-4xl font-bold shadow-2xl group-hover:shadow-orange-500/25 transition-all duration-300">
                      H
                    </div>
                    {/* Enhanced Spotlight cone effect */}
                    <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 w-40 h-24 bg-gradient-to-b from-orange-400/30 via-orange-500/20 to-transparent rounded-t-full blur-sm"></div>
                    <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 w-32 h-20 bg-gradient-to-b from-red-400/25 via-red-500/15 to-transparent rounded-t-full blur-sm"></div>
                    <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 w-24 h-16 bg-gradient-to-b from-white/20 to-transparent rounded-t-full blur-sm"></div>
                  </div>

                  {/* Member Info */}
                  <div className="text-center space-y-3">
                    <h4 className="text-lg font-bold text-white">Harshita</h4>
                    <div className="flex items-center justify-center gap-3">
                      <a
                        href="https://github.com/Harshita0X"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Harshita GitHub"
                        className="p-2 rounded-full bg-white/10 text-white/80 hover:text-white hover:bg-white/20 transition-all duration-200"
                      >
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                        </svg>
                      </a>
                      <a
                        href="https://www.linkedin.com/in/harshitabehl21a/"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Harshita LinkedIn"
                        className="p-2 rounded-full bg-white/10 text-white/80 hover:text-white hover:bg-[#0A66C2]/80 transition-all duration-200"
                      >
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                        </svg>
                      </a>
                    </div>
                  </div>
                </motion.div>

                {/* Team Member 5 - Apoorva */}
                <motion.div
                  initial={{ y: 50, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.6 }}
                  viewport={{ once: true }}
                  className="flex flex-col items-center group"
                >
                  {/* Spotlight Effect */}
                  <div className="relative mb-6">
                    <div className="w-32 h-32 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center text-white text-4xl font-bold shadow-2xl group-hover:shadow-cyan-500/25 transition-all duration-300">
                      A
                    </div>
                    {/* Enhanced Spotlight cone effect */}
                    <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 w-40 h-24 bg-gradient-to-b from-cyan-400/30 via-cyan-500/20 to-transparent rounded-t-full blur-sm"></div>
                    <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 w-32 h-20 bg-gradient-to-b from-blue-400/25 via-blue-500/15 to-transparent rounded-t-full blur-sm"></div>
                    <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 w-24 h-16 bg-gradient-to-b from-white/20 to-transparent rounded-t-full blur-sm"></div>
                  </div>

                  {/* Member Info */}
                  <div className="text-center space-y-3">
                    <h4 className="text-lg font-bold text-white">Apoorva</h4>
                    <div className="flex items-center justify-center gap-3">
                      <a
                        href="https://github.com/apoorvagupta2506"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Apoorva GitHub"
                        className="p-2 rounded-full bg-white/10 text-white/80 hover:text-white hover:bg-white/20 transition-all duration-200"
                      >
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                        </svg>
                      </a>
                      <a
                        href="https://www.linkedin.com/in/apoorva-gupta-b37351336/"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Apoorva LinkedIn"
                        className="p-2 rounded-full bg-white/10 text-white/80 hover:text-white hover:bg-[#0A66C2]/80 transition-all duration-200"
                      >
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                        </svg>
                      </a>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* University Info */}
              <motion.div
                initial={{ y: 30, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8, delay: 1.2 }}
                viewport={{ once: true }}
                className="text-center mt-12"
              >
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                  <h3 className="text-xl font-bold text-white mb-2">Maharaja Agrasen Institute of Technology</h3>
                  <p className="text-white/80 text-sm">B.Tech Students • Computer Science & Engineering</p>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <div className="relative bg-gradient-to-br from-indigo-900 via-purple-900 to-violet-900 py-16 sm:py-20 lg:py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mb-12 sm:mb-16"
            >
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 sm:mb-6">
                Frequently Asked Questions
              </h2>
              <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto px-4">
                Everything you need to know about HORIZON and how it can help accelerate your career journey
              </p>
            </motion.div>

            {/* FAQ Grid */}
            <div className="max-w-4xl mx-auto space-y-4">
              {[
                {
                  question: "How does HORIZON's AI career matching work?",
                  answer: "Our AI analyzes your skills, experience, and preferences to match you with the most suitable career paths. The algorithm considers market demand, salary potential, skill requirements, and growth opportunities to provide personalized recommendations."
                },
                {
                  question: "Is HORIZON free to use?",
                  answer: "Yes! HORIZON offers a comprehensive free tier that includes basic career matching, skill analysis, and community access. We also offer premium features for advanced analytics, personalized coaching, and exclusive content."
                },
                {
                  question: "How accurate are the career recommendations?",
                  answer: "Our AI achieves 85%+ accuracy in career matching based on user feedback and success stories. The recommendations are continuously improved through machine learning and real-world outcome data from our community."
                },
                {
                  question: "Can I use HORIZON if I'm a student or recent graduate?",
                  answer: "Absolutely! HORIZON is designed for all career stages. Students can explore potential career paths, identify skill gaps, and create learning roadmaps. Recent graduates can get guidance on entry-level opportunities and career progression."
                },
                {
                  question: "What makes HORIZON different from other career platforms?",
                  answer: "HORIZON combines AI-powered matching with real community insights, interview simulation, and comprehensive skill development. Unlike traditional job boards, we focus on long-term career growth and provide actionable roadmaps."
                },
                {
                  question: "How does the interview simulator work?",
                  answer: "Our AI-powered interview simulator provides realistic practice sessions with industry-specific questions. You'll receive detailed feedback on your answers, body language, and communication skills to help you improve."
                },
                {
                  question: "Is my data secure on HORIZON?",
                  answer: "Yes, we take data security seriously. All user data is encrypted, and we comply with GDPR and other privacy regulations. Your personal information is never shared with third parties without your explicit consent."
                },
                {
                  question: "How often are career recommendations updated?",
                  answer: "Our career database is updated weekly with the latest job market trends, salary data, and skill requirements. Your personal recommendations are refreshed whenever you update your profile or add new skills."
                }
              ].map((faq, index) => (
                <motion.div
                  key={index}
                  initial={{ y: 30, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 hover:border-white/40 transition-all duration-300"
                >
                  <details className="group">
                    <summary className="flex items-center justify-between p-6 cursor-pointer list-none">
                      <h3 className="text-lg font-semibold text-white pr-4 group-hover:text-blue-300 transition-colors">
                        {faq.question}
                      </h3>
                      <motion.div
                        className="flex-shrink-0 w-6 h-6 text-white/80 group-hover:text-white transition-colors"
                        animate={{ rotate: 0 }}
                        whileHover={{ rotate: 180 }}
                        transition={{ duration: 0.3 }}
                      >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </motion.div>
                    </summary>
                    <div className="px-6 pb-6">
                      <p className="text-white/80 leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  </details>
                </motion.div>
              ))}
            </div>

            {/* Still Have Questions CTA */}
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              viewport={{ once: true }}
              className="text-center mt-12"
            >
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
                <h3 className="text-2xl font-bold text-white mb-4">Still have questions?</h3>
                <p className="text-white/80 mb-6 max-w-2xl mx-auto">
                  Join our Discord community to get answers from our team and connect with other users who are on similar career journeys.
                </p>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    size="lg"
                    className="bg-white text-purple-600 hover:bg-gray-50 font-semibold px-8 py-4 rounded-xl transition-all duration-300"
                  >
                    Join Discord Community
                  </Button>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Footer */}
        <footer className="relative bg-background">
          {/* Community CTA Banner */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 py-12 sm:py-16">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                {/* Left Side - Discord Icon & Text */}
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-700 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-1">Connect with the community</h3>
                    <p className="text-white/90 text-sm">Feel free to ask questions, report issues, and meet new people.</p>
                  </div>
                </div>

                {/* Right Side - Join Button */}
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    size="lg"
                    className="bg-white text-purple-600 hover:bg-gray-50 font-semibold px-6 py-3 rounded-lg transition-all duration-300"
                  >
                    Join the HORIZON Discord!
                  </Button>
                </motion.div>
              </div>
            </div>
          </div>

          {/* Main Footer Links */}
          <div className="bg-gray-50 py-12 sm:py-16">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
                {/* General */}
                <div className="space-y-4">
                  <h4 className="text-lg font-bold text-gray-900">General</h4>
                  <div className="space-y-2">
                    <Link to="/" className="block text-gray-600 hover:text-gray-900 transition-colors">
                      Explore
                    </Link>
                    <Link to="/insights" className="block text-gray-600 hover:text-gray-900 transition-colors">
                      Insights
                    </Link>
                    <Link to="/community" className="block text-gray-600 hover:text-gray-900 transition-colors">
                      Community
                    </Link>
                  </div>
                </div>

                {/* Company */}
                <div className="space-y-4">
                  <h4 className="text-lg font-bold text-gray-900">Company</h4>
                  <div className="space-y-2">
                    <Link to="/" className="block text-gray-600 hover:text-gray-900 transition-colors">
                      Brand
                    </Link>
                    <Link to="/" className="block text-gray-600 hover:text-gray-900 transition-colors">
                      About Us
                    </Link>
                    <Link to="/" className="block text-gray-600 hover:text-gray-900 transition-colors">
                      Careers
                    </Link>
                  </div>
                </div>

                {/* Socials */}
                <div className="space-y-4">
                  <h4 className="text-lg font-bold text-gray-900">Socials</h4>
                  <div className="space-y-2">
                    <a
                      href="https://github.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                      </svg>
                      GitHub
                    </a>
                    <a
                      href="https://linkedin.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                      </svg>
                      LinkedIn
                    </a>
                    <a
                      href="https://twitter.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                      </svg>
                      Twitter
                    </a>
                  </div>
                </div>
              </div>

              {/* Bottom Copyright */}
              <div className="mt-12 pt-8 border-t border-gray-200 text-center">
                <p className="text-gray-500 text-sm">
                  © 2024 HORIZON. All rights reserved. Built with ❤️ by students at MAIT.
                </p>
              </div>
            </div>
          </div>
        </footer>

        <CareerAssessmentModal
          isOpen={isAssessmentOpen}
          onClose={() => setIsAssessmentOpen(false)}
          onComplete={async (answers) => {
            console.log('Assessment completed:', answers);

            try {
              toast.loading('Analyzing your responses with AI...', { id: 'gemini-analysis' });

              // Analyze answers and get job recommendations from Gemini
              const recommendations = await analyzeAssessmentAnswersWithGemini(answers);
              setJobRecommendations(recommendations);

              // Close modal and show results
              setIsAssessmentOpen(false);
              setShowRecommendations(true);

              toast.success('Assessment completed! Here are your personalized career recommendations.', { id: 'gemini-analysis' });
            } catch (error) {
              console.error('Error generating recommendations:', error);
              toast.error('Failed to generate recommendations. Please try again.', { id: 'gemini-analysis' });
            }
          }}
        />

        {/* Career Recommendations Results */}
        {showRecommendations && jobRecommendations.length > 0 && (
          <CareerRecommendationResults
            recommendations={jobRecommendations}
            onClose={() => {
              setShowRecommendations(false);
              // Optionally navigate to skills input
              setCurrentStep('skills');
            }}
          />
        )}
      </div>
    );
  }

  // Skills Input Screen
  if (currentStep === 'skills') {
    return (
      <div className="min-h-screen bg-background py-4 sm:py-8 px-2 sm:px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-6 sm:mb-8">
            <div className="flex items-center justify-between mb-4">
              <Button
                variant="ghost"
                onClick={handleStartOver}
                className="text-muted-foreground hover:text-foreground text-xs sm:text-sm p-2 sm:p-3"
              >
                ← Back to Home
              </Button>
              <div className="flex items-center gap-2 sm:gap-4 text-xs overflow-x-auto">
                <Link to="/insights" className="text-muted-foreground hover:text-foreground whitespace-nowrap">
                  Insights
                </Link>
                {user && (
                  <>
                    <span className="text-muted-foreground hidden sm:inline">•</span>
                    <Link to="/profile" className="text-muted-foreground hover:text-foreground whitespace-nowrap">
                      Profile
                    </Link>
                  </>
                )}
                <ModeToggle />
              </div>
            </div>
          </div>

          <SkillInput
            selectedSkills={selectedSkills}
            onSkillsChange={setSelectedSkills}
            onAnalyze={handleAnalyze}
          />
        </div>

        <CareerAssessmentModal
          isOpen={isAssessmentOpen}
          onClose={() => setIsAssessmentOpen(false)}
          onComplete={async (answers) => {
            console.log('Assessment completed:', answers);

            try {
              toast.loading('Analyzing your responses with AI...', { id: 'gemini-analysis-skills' });

              // Analyze answers and get job recommendations from Gemini
              const recommendations = await analyzeAssessmentAnswersWithGemini(answers);
              setJobRecommendations(recommendations);

              // Close modal and show results
              setIsAssessmentOpen(false);
              setShowRecommendations(true);

              toast.success('Assessment completed! Here are your personalized career recommendations.', { id: 'gemini-analysis-skills' });
            } catch (error) {
              console.error('Error generating recommendations:', error);
              toast.error('Failed to generate recommendations. Please try again.', { id: 'gemini-analysis-skills' });
            }
          }}
        />

        {/* Career Recommendations Results */}
        {showRecommendations && jobRecommendations.length > 0 && (
          <CareerRecommendationResults
            recommendations={jobRecommendations}
            onClose={() => {
              setShowRecommendations(false);
            }}
          />
        )}
      </div>
    );
  }

  // Recommendations Screen
  return (
    <div className="min-h-screen bg-background py-4 sm:py-8 px-2 sm:px-4">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-6 sm:mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex gap-1 sm:gap-2">
              <Button
                variant="ghost"
                onClick={() => setCurrentStep('skills')}
                className="text-muted-foreground hover:text-foreground text-xs sm:text-sm p-2"
              >
                ← Edit Skills
              </Button>
              <Button
                variant="outline"
                onClick={handleStartOver}
                className="text-xs sm:text-sm px-2 py-1 sm:px-4 sm:py-2"
              >
                Start Over
              </Button>
            </div>
            <div className="flex items-center gap-1 sm:gap-4 text-xs overflow-x-auto">
              <Link to="/insights" className="text-muted-foreground hover:text-foreground whitespace-nowrap">
                Insights
              </Link>
              {user && (
                <Link to="/profile" className="text-muted-foreground hover:text-foreground whitespace-nowrap">
                  Profile
                </Link>
              )}
              <ModeToggle />
            </div>
          </div>
        </div>

        <CareerRecommendations
          careerPaths={careerPaths}
          onSelectCareer={handleSelectCareer}
          selectedCareer={selectedCareer}
          completedSteps={completedSteps}
          onToggleStep={handleToggleStep}
          userSkills={selectedSkills}
          onAddSkills={handleAddSkills}
        />
      </div>

      <CareerAssessmentModal
        isOpen={isAssessmentOpen}
        onClose={() => setIsAssessmentOpen(false)}
        onComplete={async (answers) => {
          console.log('Assessment completed:', answers);

          try {
            toast.loading('Analyzing your responses with AI...', { id: 'gemini-analysis-recs' });

            // Analyze answers and get job recommendations from Gemini
            const recommendations = await analyzeAssessmentAnswersWithGemini(answers);
            setJobRecommendations(recommendations);

            // Close modal and show results
            setIsAssessmentOpen(false);
            setShowRecommendations(true);

            toast.success('Assessment completed! Here are your personalized career recommendations.', { id: 'gemini-analysis-recs' });
          } catch (error) {
            console.error('Error generating recommendations:', error);
            toast.error('Failed to generate recommendations. Please try again.', { id: 'gemini-analysis-recs' });
          }
        }}
      />

      {/* Career Recommendations Results */}
      {showRecommendations && jobRecommendations.length > 0 && (
        <CareerRecommendationResults
          recommendations={jobRecommendations}
          onClose={() => {
            setShowRecommendations(false);
          }}
        />
      )}
    </div>
  );
};

export default Index;
