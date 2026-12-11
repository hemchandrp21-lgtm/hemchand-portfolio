import { useState, useMemo, useRef, useEffect } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { projects } from '../data/projectsData';
import FilmOverlay from '../components/FilmOverlay';
import CustomCursor from '../components/CustomCursor';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SEOHead from '../components/SEOHead';
import { playHoverSound, playClickSound } from '../utils/audioEngine';
import { ExternalLink, Sparkles, Search, Smartphone, Globe, ShoppingBag, Layers, ArrowUpRight, ChevronLeft, ChevronRight, Star, X, FileText, Download, Image as ImageIcon } from 'lucide-react';

// Exact 4 Featured Projects from Home Page (SelectedWork.jsx)
const FEATURED_IDS = [
  'resort-hospitality-web-ui',
  'lynk-foods-ecommerce',
  'aftter-illustration',
  'nobroker-packers-movers-ux'
];

const TOP_PROJECT_ID = 'family-mode-ux-ui';

function CaseStudyModal({ project, onClose, onSelectProject }) {
  const [showEndPopup, setShowEndPopup] = useState(false);
  const [dismissedId, setDismissedId] = useState(null);
  const scrollContainerRef = useRef(null);
  const projectEndRef = useRef(null);
  const moreWorkRef = useRef(null);

  const handleClose = () => {
    setShowEndPopup(false);
    setDismissedId(null);
    onClose();
  };

  useEffect(() => {
    if (!project) return undefined;

    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.lenis?.stop();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowEndPopup(false);
        setDismissedId(null);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.lenis?.start();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  const handleScroll = (e) => {
    if (!project?.prototypeUrl) return;
    const el = e.currentTarget;
    const containerRect = el.getBoundingClientRect();
    const endRect = projectEndRef.current?.getBoundingClientRect();
    const moreRect = moreWorkRef.current?.getBoundingClientRect();

    if (!endRect) return;
    const reachedProjectEnd = el.scrollTop > 250 && endRect.top <= containerRect.bottom + 120;
    const stillBeforeFooter = !moreRect || moreRect.bottom > containerRect.bottom - 120;
    const shouldShow = reachedProjectEnd && stillBeforeFooter;

    if (shouldShow !== showEndPopup) {
      setShowEndPopup(shouldShow);
    }
  };

  const studyImages = project?.caseStudyImages?.length
    ? project.caseStudyImages
    : (project?.caseStudyImage ? [project.caseStudyImage] : []);

  const moreWorkProjects = useMemo(() => {
    if (!project) return [];
    const ordered = [
      ...FEATURED_IDS.map((id) => projects.find((p) => p.id === id)).filter(Boolean),
      ...projects.filter((p) => !FEATURED_IDS.includes(p.id))
    ];
    return ordered.filter((p) => p.id !== project.id).slice(0, 2);
  }, [project]);

  return (
    <AnimatePresence>
      {project && (
      <motion.div
        key={project.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        onClick={handleClose}
        data-lenis-prevent
        role="dialog"
        aria-modal="true"
        aria-label={`${project.title} Case Study`}
        className="fixed inset-0 z-40 bg-black/90 backdrop-blur-xl flex items-center justify-center pt-14 sm:pt-24 pb-0 sm:pb-6 px-0 sm:px-6"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 28 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 18 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28, mass: 0.8 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-5xl h-full rounded-none sm:rounded-3xl bg-[#080a0f] border-0 sm:border sm:border-white/15 shadow-2xl flex flex-col overflow-hidden"
        >
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.14, type: 'spring', stiffness: 420, damping: 22 }}
            whileHover={{ scale: 1.08, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => { playClickSound(); handleClose(); }}
            onMouseEnter={playHoverSound}
            aria-label="Close case study viewer"
            className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-black/70 hover:bg-black/90 backdrop-blur-md border border-white/25 text-white transition-colors cursor-pointer shadow-lg"
          >
            <X className="w-4 h-4" />
          </motion.button>

          {/* Case Study Body: Crisp Scrollable Image Slices + More Work + Footer */}
          {studyImages.length > 0 ? (
            <motion.div
              ref={scrollContainerRef}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onScroll={handleScroll}
              className="flex-1 w-full bg-[#040507] overflow-y-auto overscroll-contain touch-pan-y"
              style={{ WebkitOverflowScrolling: 'touch' }}
              data-lenis-prevent
            >
              <div className="flex flex-col w-full bg-[#0d1017]">
                {studyImages.map((src, idx) => (
                  <img
                    key={src}
                    src={src}
                    alt={`${project.title} case study part ${idx + 1}`}
                    loading="eager"
                    decoding="async"
                    className="w-full h-auto block select-none"
                  />
                ))}
              </div>

              <div ref={projectEndRef} className="h-px w-full" />

              {/* More Work Section */}
              <section
                ref={moreWorkRef}
                className="w-full bg-[#040507] px-5 sm:px-10 lg:px-12 py-14 sm:py-20 space-y-8 sm:space-y-10"
                style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}
              >
                <div className="space-y-2">
                  <span className="text-[11px] font-mono tracking-[0.25em] text-[#A93207] uppercase font-bold block">
                    CONTINUE EXPLORING
                  </span>
                  <h2 className="text-3xl sm:text-5xl font-display font-extrabold uppercase tracking-tight text-white leading-none">
                    MORE <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-200 to-[#A93207]">SELECTED WORK</span>
                  </h2>
                  <p className="text-xs sm:text-sm font-mono text-zinc-400 max-w-lg">
                    Explore more UI/UX case studies, digital products, and visual craft.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10">
                  {moreWorkProjects.map((item) => (
                    <ProjectCard
                      key={item.id}
                      project={item}
                      isFeatured={FEATURED_IDS.includes(item.id)}
                      onOpenCaseStudy={(nextProject) => {
                        setShowEndPopup(false);
                        setDismissedId(null);
                        onSelectProject?.(nextProject);
                      }}
                    />
                  ))}
                </div>

                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => { playClickSound(); handleClose(); }}
                    onMouseEnter={playHoverSound}
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-white/5 hover:bg-white hover:text-black text-white font-mono text-xs tracking-[0.18em] font-bold uppercase transition-all duration-300 cursor-pointer group"
                    style={{ boxShadow: 'inset 0 0 0 1px rgba(255, 255, 255, 0.16)' }}
                  >
                    <span>MORE WORK</span>
                    <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </button>
                </div>
              </section>

              {/* Website Footer at the end */}
              <Footer scrollerRef={scrollContainerRef} />
            </motion.div>
          ) : (
            <div className="flex-1 w-full bg-[#0d1017] relative overflow-hidden" data-lenis-prevent>
              <object
                data={`${project.pdfUrl}#view=FitH&toolbar=1`}
                type="application/pdf"
                className="w-full h-full block"
              >
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-5 font-mono">
                  <FileText className="w-12 h-12 text-[#A93207]" />
                  <div className="space-y-2 max-w-md">
                    <p className="text-sm text-white uppercase font-bold">
                      Inline PDF preview is unavailable in this browser.
                    </p>
                    <p className="text-xs text-zinc-400">
                      Open or download the full {project.title} PDF case study below.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <a
                      href={project.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black font-bold text-xs uppercase no-underline hover:bg-[#A93207] hover:text-white transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>OPEN PDF</span>
                    </a>
                    <a
                      href={project.pdfUrl}
                      download
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 border border-white/20 text-white font-bold text-xs uppercase no-underline hover:bg-white/20 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>DOWNLOAD PDF</span>
                    </a>
                  </div>
                </div>
              </object>
            </div>
          )}

          {/* Interactive Prototype Ending Popup */}
          <AnimatePresence>
            {showEndPopup && project.prototypeUrl && dismissedId !== project.id && (
              <motion.div
                initial={{ opacity: 0, y: 18, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-30 max-w-[92vw]"
              >
                <div
                  className="flex items-center gap-3 sm:gap-4 pl-4 sm:pl-5 pr-2 py-2 rounded-full backdrop-blur-xl"
                  style={{
                    backgroundColor: 'rgba(8, 10, 15, 0.88)',
                    boxShadow: '0 16px 40px rgba(0, 0, 0, 0.55), inset 0 0 0 1px rgba(255, 255, 255, 0.14)',
                  }}
                >
                  <span className="text-xs font-mono uppercase tracking-[0.14em] text-zinc-200 whitespace-nowrap">
                    Try this on your device
                  </span>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={project.prototypeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={playClickSound}
                      onMouseEnter={playHoverSound}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-black hover:bg-zinc-200 font-mono text-[11px] font-bold uppercase tracking-[0.12em] transition-colors no-underline whitespace-nowrap"
                    >
                      <span>Open</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => { playClickSound(); setDismissedId(project.id); }}
                      aria-label="Dismiss prototype prompt"
                      className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
      )}
    </AnimatePresence>
  );
}

function ProjectCard({ project, isFeatured = false, onOpenCaseStudy }) {
  const [clickPulse, setClickPulse] = useState(null);
  const openTimerRef = useRef(null);

  useEffect(() => () => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
    }
  }, []);

  const hasInPageStudy = Boolean(project.caseStudyImages?.length || project.caseStudyImage || project.pdfUrl);
  const isLive = Boolean(project.externalUrl);
  const linkUrl = project.caseStudyImage || project.pdfUrl || project.externalUrl || project.behanceUrl || 'https://www.behance.net/hemchanpaunika';
  const actionText = hasInPageStudy ? 'VIEW CASE STUDY' : isLive ? 'EXPLORE LIVE SITE' : 'BEHANCE CASE STUDY';
  const cursorLabel = hasInPageStudy ? 'VIEW STUDY' : isLive ? 'LIVE SITE ↗' : 'BEHANCE ↗';
  const categoryTag = isLive ? 'LIVE WEBSITE' : project.category;

  const handleCardClick = (e) => {
    playClickSound();
    if (hasInPageStudy && onOpenCaseStudy) {
      e.preventDefault();
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX ? e.clientX - rect.left : rect.width / 2;
      const y = e.clientY ? e.clientY - rect.top : rect.height / 2;
      setClickPulse({ id: Date.now(), x, y });

      if (openTimerRef.current) {
        clearTimeout(openTimerRef.current);
      }
      openTimerRef.current = setTimeout(() => {
        onOpenCaseStudy(project);
        setClickPulse(null);
      }, 150);
    }
  };

  return (
    <motion.div
      key={project.id}
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4 }}
    >
      <motion.a
        href={linkUrl}
        target={hasInPageStudy ? undefined : '_blank'}
        rel={hasInPageStudy ? undefined : 'noopener noreferrer'}
        onMouseEnter={playHoverSound}
        onClick={handleCardClick}
        whileTap={{ scale: 0.975 }}
        transition={{ type: 'spring', stiffness: 460, damping: 28 }}
        className="no-underline block group space-y-4 origin-center"
        data-cursor={cursorLabel}
      >
        {/* Thumbnail Container */}
        <div className={`relative aspect-[16/10] overflow-hidden rounded-2xl bg-[#0a0d14] border transition-all duration-500 shadow-xl ${
          isFeatured ? 'border-[#A93207]/50 group-hover:border-[#A93207]' : 'border-white/10 group-hover:border-white/30'
        }`}>
          <img
            src={project.image}
            alt={project.title}
            loading="lazy"
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#040507]/80 via-transparent to-transparent opacity-60 group-hover:opacity-30 transition-opacity" />

          {/* Click Ripple Microanimation */}
          <AnimatePresence>
            {clickPulse && (
              <motion.span
                key={clickPulse.id}
                initial={{ scale: 0, opacity: 0.65 }}
                animate={{ scale: 12, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                style={{ left: clickPulse.x, top: clickPulse.y }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-white/40 blur-[1px] z-20"
              />
            )}
          </AnimatePresence>

          {/* Minimal Overlay Badges */}
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 z-10 font-mono text-[10px]">
            <div className="flex items-center gap-2 flex-wrap">
              {isFeatured && (
                <span className="px-2.5 py-1 rounded-full bg-[#A93207] text-white font-bold uppercase tracking-wider flex items-center gap-1 shadow-lg">
                  <Star className="w-3 h-3 fill-current text-white" />
                  <span>FEATURED</span>
                </span>
              )}
              <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-white font-bold uppercase">
                {project.num} &bull; {categoryTag}
              </span>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-zinc-400">
              {project.year || '2025'}
            </span>
          </div>

          {/* Subtle Bottom Hover Indicator */}
          <div className="absolute bottom-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
            <span className="px-3 py-1.5 rounded-full bg-white text-black font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-xl">
              <span>{actionText}</span>
              {hasInPageStudy ? <ImageIcon className="w-3 h-3" /> : <ExternalLink className="w-3 h-3" />}
            </span>
          </div>
        </div>

        {/* Info Below Image */}
        <div className="space-y-2 pt-1 px-1">
          <div className="flex items-start justify-between gap-4">
            <h2 className="text-xl sm:text-2xl font-display font-extrabold uppercase tracking-tight text-white group-hover:text-[#A93207] transition-colors leading-tight">
              {project.title}
            </h2>
            <ArrowUpRight className="w-5 h-5 text-zinc-500 group-hover:text-[#A93207] group-hover:translate-x-1 group-hover:-translate-y-1 transition-all shrink-0 mt-0.5" />
          </div>

          <p className="text-xs sm:text-sm font-mono text-zinc-400 line-clamp-2 leading-relaxed font-light">
            {project.subtitle}
          </p>

          {/* Tool Tags */}
          <div className="flex flex-wrap gap-1.5 font-mono text-[10px] pt-2">
            {project.tools?.slice(0, 4).map((tool) => (
              <span key={tool} className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-400 uppercase">
                {tool}
              </span>
            ))}
          </div>
        </div>
      </motion.a>
    </motion.div>
  );
}

function Work() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('search') || searchParams.get('filter') || '';
  const initialCategory = searchParams.get('category') || 'ALL';

  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [studyState, setStudyState] = useState(null);
  const categoryScrollRef = useRef(null);

  const openParamId = searchParams.get('open');
  const activeStudyProject = useMemo(() => {
    if (studyState && studyState.locationKey === location.key) {
      return studyState.project;
    }
    if (openParamId) {
      return projects.find((p) => p.id === openParamId) || null;
    }
    return null;
  }, [studyState, location.key, openParamId]);

  const openStudyProject = (project) => setStudyState({ project, locationKey: location.key });
  const closeStudyProject = () => {
    setStudyState(null);
    if (searchParams.get('open')) {
      const next = new URLSearchParams(searchParams);
      next.delete('open');
      setSearchParams(next, { replace: true });
    }
  };

  // Sync state when URL query params change (e.g. clicking Hero links)
  useEffect(() => {
    const q = searchParams.get('search') || searchParams.get('filter') || '';
    const cat = searchParams.get('category') || 'ALL';
    setSearchQuery(q);
    setActiveCategory(cat);
  }, [searchParams]);

  const updateSearchQuery = (val) => {
    setSearchQuery(val);
    if (val.trim()) {
      setSearchParams({ search: val });
    } else {
      setSearchParams({});
    }
  };

  const scrollLeft = () => {
    playClickSound();
    if (categoryScrollRef.current) {
      categoryScrollRef.current.scrollBy({ left: -220, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    playClickSound();
    if (categoryScrollRef.current) {
      categoryScrollRef.current.scrollBy({ left: 220, behavior: 'smooth' });
    }
  };

  const workSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    'name': 'Hemchand Paunikar Case Studies & Work Portfolio',
    'url': 'https://hemchand-portfolio.vercel.app/work',
    'mainEntity': {
      '@type': 'ItemList',
      'itemListElement': projects.map((p, idx) => ({
        '@type': 'ListItem',
        'position': idx + 1,
        'item': {
          '@type': 'CreativeWork',
          'name': p.title,
          'description': p.subtitle,
          'url': p.externalUrl || p.behanceUrl || 'https://www.behance.net/hemchanpaunika',
          'creator': {
            '@type': 'Person',
            'name': 'Hemchand Paunikar'
          }
        }
      }))
    }
  };

  // 4 Main Categories requested by user
  const categories = [
    { id: 'ALL', label: 'ALL WORK', icon: Layers },
    { id: 'UI/UX & Product Design', label: 'UI/UX & PRODUCT DESIGN', icon: Sparkles },
    { id: 'Branding & Visual Design', label: 'BRANDING & VISUAL DESIGN', icon: ShoppingBag },
    { id: 'Illustration & Digital Art', label: 'ILLUSTRATION & DIGITAL ART', icon: Globe },
    { id: 'Graphic & Poster Design', label: 'GRAPHIC & POSTER DESIGN', icon: Smartphone }
  ];

  const { topProject, featuredProjects, otherProjects, isDefaultAllView } = useMemo(() => {
    const isDefault = activeCategory === 'ALL' && searchQuery.trim() === '';

    if (isDefault) {
      const top = projects.find((p) => p.id === TOP_PROJECT_ID) || null;
      const featured = FEATURED_IDS.map((id) => projects.find((p) => p.id === id)).filter(Boolean);
      const others = projects.filter((p) => !FEATURED_IDS.includes(p.id) && p.id !== TOP_PROJECT_ID);
      return { topProject: top, featuredProjects: featured, otherProjects: others, isDefaultAllView: true };
    }

    const q = searchQuery.trim().toLowerCase();

    const filtered = projects.filter((p) => {
      const matchesCategory = activeCategory === 'ALL' || p.category === activeCategory;
      if (!matchesCategory) return false;
      if (!q) return true;

      const titleMatch = p.title.toLowerCase().includes(q);
      const subtitleMatch = p.subtitle.toLowerCase().includes(q);
      const categoryMatch = p.category.toLowerCase().includes(q);
      const summaryMatch = p.summary?.toLowerCase().includes(q);
      const typeTagMatch = p.typeTag?.toLowerCase().includes(q);
      const roleMatch = p.role?.toLowerCase().includes(q);
      const toolMatch = p.tools?.some((t) => {
        const toolLower = t.toLowerCase();
        if (toolLower.includes(q)) return true;
        if (q === 'ui/ux' && (toolLower.includes('ux') || toolLower.includes('ui'))) return true;
        if (q === 'research' && toolLower.includes('research')) return true;
        if (q === 'prototyping' && (toolLower.includes('prototype') || toolLower.includes('prototyping'))) return true;
        if (q === 'design systems' && toolLower.includes('design system')) return true;
        if ((q.includes('ai') || q.includes('vibe') || q.includes('coding')) && 
            (toolLower.includes('ai') || toolLower.includes('web app') || toolLower.includes('customizer') || toolLower.includes('obsidian') || toolLower.includes('interactive') || toolLower.includes('design system'))) return true;
        return false;
      });

      return titleMatch || subtitleMatch || categoryMatch || summaryMatch || typeTagMatch || roleMatch || toolMatch;
    });

    return { topProject: null, featuredProjects: [], otherProjects: filtered, isDefaultAllView: false };
  }, [activeCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-transparent text-white selection:bg-[#A93207] selection:text-white relative font-sans">
      <SEOHead
        title="Selected Works & Case Studies | Hemchand Paunikar"
        description="Explore UI/UX case studies and design projects by Hemchand Paunikar, featuring Seed to Soul Resort, Lynk Foods E-commerce, Aftter Enterprise Web UI, and NoBroker Packers & Movers UX."
        path="/work"
        keywords="Hemchand Paunikar projects, Hemchand Paunikar Behance, NoBroker UX redesign, Seed to Soul UI UX, Lynk Foods ecommerce, Hemchand Paunikar case studies"
        jsonLd={workSchema}
      />
      <FilmOverlay />
      <CustomCursor />
      <Header />

      <main className="pt-20 sm:pt-24 pb-12 px-4 sm:px-12 lg:px-16 relative z-10">
        <div className="max-w-7xl mx-auto space-y-10 sm:space-y-12">
          
          {/* TOP CONTROL BAR: CATEGORY SLIDER BUTTONS ON TOP WITH SEARCH BAR ON THE SIDE */}
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 bg-[#080a0f] border border-white/10 p-3 sm:p-4 rounded-2xl sm:rounded-3xl backdrop-blur-xl shadow-2xl">
            
            {/* Category Filter Pills Container with Left & Right Scroll Buttons */}
            <div className="relative flex items-center gap-2 flex-1 max-w-full overflow-hidden">
              {/* Left Arrow Button */}
              <button
                onClick={scrollLeft}
                onMouseEnter={playHoverSound}
                title="Scroll Left"
                aria-label="Scroll left"
                className="p-2.5 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-white/70 hover:text-white transition-all shrink-0 cursor-pointer shadow-lg active:scale-95"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {/* Scroll Track */}
              <div
                ref={categoryScrollRef}
                className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth py-1 px-1 flex-1 max-w-full"
              >
                {categories.map((cat) => {
                  const Icon = cat.icon;
                  const isActive = activeCategory === cat.id;

                  const count = projects.filter((p) => {
                    if (cat.id === 'ALL') return true;
                    return p.category === cat.id;
                  }).length;

                  return (
                    <button
                      key={cat.id}
                      onClick={() => {
                        playClickSound();
                        setActiveCategory(cat.id);
                        if (activeCategory !== cat.id && cat.id !== 'ALL') {
                          setSearchParams({ category: cat.id });
                        }
                      }}
                      onMouseEnter={playHoverSound}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full font-mono text-xs tracking-wider uppercase transition-all duration-300 border cursor-pointer shrink-0 select-none ${
                        isActive
                          ? 'bg-white text-black font-bold border-white shadow-lg shadow-white/10 scale-105'
                          : 'bg-white/5 text-zinc-400 border-white/10 hover:border-white/30 hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="whitespace-nowrap">{cat.label}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        isActive ? 'bg-black text-white' : 'bg-white/10 text-zinc-400'
                      }`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Right Arrow Button */}
              <button
                onClick={scrollRight}
                onMouseEnter={playHoverSound}
                title="Scroll Right"
                aria-label="Scroll right"
                className="p-2.5 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-white/70 hover:text-white transition-all shrink-0 cursor-pointer shadow-lg active:scale-95"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Sleek Search Input on the side */}
            <div className="relative w-full lg:w-72 shrink-0">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                placeholder="SEARCH CASE STUDIES..."
                value={searchQuery}
                onChange={(e) => updateSearchQuery(e.target.value)}
                className="w-full pl-10 pr-9 py-2.5 rounded-full bg-white/5 border border-white/10 text-white font-mono text-xs uppercase placeholder:text-zinc-500 focus:outline-none focus:border-white/40 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => updateSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white p-1 rounded-full"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* EDITORIAL HEADER BELOW TOP CONTROL BAR */}
          <div className="space-y-4 border-b border-white/10 pb-8 sm:pb-12">
            <div className="flex items-center gap-3 font-mono text-[11px] sm:text-xs tracking-[0.3em] uppercase text-[#A93207] font-bold">
              <span className="w-2 h-2 rounded-full bg-[#A93207] animate-pulse" />
              <span>BEHANCE PORTFOLIO &bull; {projects.length} CASE STUDIES</span>
            </div>
            
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <h1 className="text-4xl sm:text-7xl lg:text-8xl font-display uppercase tracking-tight leading-[0.95] text-white font-extrabold">
                SELECTED <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-200 to-[#A93207]">WORKS</span>
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 font-mono max-w-md leading-relaxed uppercase">
                Direct portfolio archive of end-to-end UX research, mobile interfaces, web architecture, and design systems.
              </p>
            </div>
          </div>

          {/* PROJECT SHOWCASE SECTION */}
          <div>
            {isDefaultAllView ? (
              <div className="space-y-12 sm:space-y-16">
                {/* LATEST WORK AT TOP OF WORK PAGE (OUTSIDE FEATURED) */}
                {topProject && (
                  <div className="space-y-6">
                    <div className="flex items-center gap-3 font-mono text-xs tracking-[0.25em] text-white/80 uppercase font-bold border-b border-white/10 pb-4">
                      <Sparkles className="w-4 h-4 text-[#A93207]" />
                      <span>LATEST CASE STUDY</span>
                    </div>
                    <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12">
                      <AnimatePresence>
                        <ProjectCard key={topProject.id} project={topProject} isFeatured={false} onOpenCaseStudy={openStudyProject} />
                      </AnimatePresence>
                    </motion.div>
                  </div>
                )}

                {/* 1. FEATURED PROJECTS SECTION (EXACT 4 FROM HOME) */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 font-mono text-xs tracking-[0.25em] text-white/80 uppercase font-bold border-b border-white/10 pb-4">
                    <Star className="w-4 h-4 text-[#A93207] fill-current" />
                    <span>01 / FEATURED CASES ({featuredProjects.length})</span>
                  </div>
                  <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12">
                    <AnimatePresence>
                      {featuredProjects.map((project) => (
                        <ProjectCard key={project.id} project={project} isFeatured={true} onOpenCaseStudy={openStudyProject} />
                      ))}
                    </AnimatePresence>
                  </motion.div>
                </div>

                {/* 2. OTHER PROJECTS SECTION */}
                <div className="space-y-6 pt-4">
                  <div className="flex items-center gap-3 font-mono text-xs tracking-[0.25em] text-white/50 uppercase font-bold border-b border-white/10 pb-4">
                    <Layers className="w-4 h-4 text-white/40" />
                    <span>02 / OTHER WORKS ({otherProjects.length})</span>
                  </div>
                  <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12">
                    <AnimatePresence>
                      {otherProjects.map((project) => (
                        <ProjectCard key={project.id} project={project} isFeatured={false} onOpenCaseStudy={openStudyProject} />
                      ))}
                    </AnimatePresence>
                  </motion.div>
                </div>
              </div>
            ) : (
              /* FILTERED OR SEARCH VIEW */
              <div>
                {otherProjects.length === 0 ? (
                  <div className="p-16 text-center rounded-3xl bg-white/5 border border-white/10 space-y-4 font-mono">
                    <h3 className="text-lg font-display uppercase text-white">NO MATCHING CASE STUDIES</h3>
                    <p className="text-xs text-zinc-500">TRY CLEARING YOUR SEARCH OR SWITCHING CATEGORIES.</p>
                    <button
                      onClick={() => { setActiveCategory('ALL'); setSearchQuery(''); }}
                      className="px-6 py-2 rounded-full bg-white text-black font-bold uppercase text-xs cursor-pointer"
                    >
                      RESET FILTERS
                    </button>
                  </div>
                ) : (
                  <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12">
                    <AnimatePresence>
                      {otherProjects.map((project) => (
                        <ProjectCard
                          key={project.id}
                          project={project}
                          isFeatured={FEATURED_IDS.includes(project.id)}
                          onOpenCaseStudy={openStudyProject}
                        />
                      ))}
                    </AnimatePresence>
                  </motion.div>
                )}
              </div>
            )}
          </div>

        </div>
      </main>

      <Footer />

      <CaseStudyModal
        project={activeStudyProject}
        onClose={closeStudyProject}
        onSelectProject={openStudyProject}
      />
    </div>
  );
}

export default Work;
