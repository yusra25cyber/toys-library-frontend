import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ScrollReveal } from '../components/ScrollReveal';
import { LandingNavbar } from '../components/LandingNavbar';
import { LandingFooter } from '../components/LandingFooter';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import {
  Users, BookOpen, Calendar, Puzzle, Camera,
  Heart, BarChart3, Shield, ArrowRight, ChevronDown,
  ExternalLink
} from 'lucide-react';

const features = [
  { num: '01', icon: Users, title: 'Student Management', description: 'Keep student information organized and connected to classes and activities.' },
  { num: '02', icon: BookOpen, title: 'Class Management', description: 'Organize students into classes and keep class information in one place.' },
  { num: '03', icon: Calendar, title: 'Session Management', description: 'Plan and manage sessions through a calendar-based view and maintain session history.' },
  { num: '04', icon: Puzzle, title: 'Toy Assignments', description: 'Track which toys are borrowed by students and whether they have been returned.' },
  { num: '05', icon: Camera, title: 'Memories', description: 'Preserve moments from toy library activities through an organized photo gallery.' },
  { num: '06', icon: Heart, title: 'Volunteer Access', description: 'Give approved volunteers access to the parts of the system they need.' },
  { num: '07', icon: BarChart3, title: 'Reports and Analytics', description: 'Help administrators understand activity and program data through reports and analytics.' },
  { num: '08', icon: Shield, title: 'Role-Based Access', description: 'Keep different parts of the system available only to users with the appropriate permissions.' },
];

const guideContent = {
  new: {
    title: 'New to the System?',
    steps: [
      'Go to the Register page and create an account using your name and email.',
      'Choose how you want to register — as a viewer to browse, or as a volunteer to support the toy library.',
      'Verify your email address using the code sent to you.',
      'Log in with your email and password to access the platform.',
    ],
  },
  volunteer: {
    title: 'Want to Volunteer?',
    steps: [
      'Select "Register as Volunteer" during the registration process.',
      'Your request will be submitted for administrator review.',
      'Wait for an administrator to approve your access.',
      'Once approved, log in to access the tools and sections available to volunteers.',
    ],
  },
  approved: {
    title: 'Already Approved?',
    steps: [
      'Log in with your email and password.',
      'Access the dashboard from the top navigation.',
      'Use the sidebar to navigate between sections like Students, Sessions, Toys, and Memories.',
      'If you have questions, visit the FAQ section or contact the administrator.',
    ],
  },
  help: {
    title: 'Need Help?',
    steps: [
      'Check the FAQ section below for answers to common questions.',
      'Review your profile settings to update your name, email, or profile picture.',
      'If you need further assistance, reach out to the system administrator.',
    ],
  },
};

const faqs = [
  {
    q: 'Who is this system for?',
    a: 'This system supports the administration and day-to-day management of a toy library serving refugee children.',
  },
  {
    q: 'Who approves volunteer accounts?',
    a: 'Volunteer applications are reviewed and approved by an administrator.',
  },
  {
    q: 'Can multiple volunteers work with the same class?',
    a: 'Yes. Multiple approved volunteers can support the same class.',
  },
  {
    q: 'Can I use the system on my phone?',
    a: 'Yes. The application is designed to work across desktop, tablet, and mobile devices.',
  },
  {
    q: 'Is my data secure?',
    a: 'The system uses authentication and role-based access controls to help ensure that users only access the parts of the system appropriate to their role.',
  },
  {
    q: 'How do I register as a volunteer?',
    a: 'Use the "Register as Volunteer" option during registration. Your application will be reviewed by an administrator before access is granted.',
  },
  {
    q: 'Can I update my profile information?',
    a: 'Yes. Users can update their profile information through their profile page.',
  },
];

function SectionHeading({ children, className = '' }) {
  return (
    <h2 className={`text-2xl sm:text-3xl lg:text-4xl font-bold text-text-heading tracking-tight ${className}`}>
      {children}
    </h2>
  );
}

function SectionSubheading({ children }) {
  return (
    <p className="text-base sm:text-lg text-text-muted leading-relaxed mt-4 max-w-2xl">
      {children}
    </p>
  );
}

function Section({ id, children, className = '' }) {
  return (
    <section id={id} className={`py-16 sm:py-20 lg:py-24 ${className}`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {children}
      </div>
    </section>
  );
}

function FAQItem({ question, answer, open, onToggle }) {
  return (
    <div className="border border-border rounded-xl overflow-hidden bg-surface/60">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-5 py-4 text-left cursor-pointer transition-colors hover:bg-page/50"
        aria-expanded={open}
      >
        <span className="text-sm font-medium text-text-heading pr-4">{question}</span>
        <ChevronDown
          size={16}
          className={`text-text-muted shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <div className="px-5 pb-4" style={{ animation: 'fadeIn 0.2s ease-out' }}>
          <p className="text-sm text-text-body leading-relaxed">{answer}</p>
        </div>
      )}
    </div>
  );
}

function GuideCard({ guide, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full bg-surface/70 border border-border rounded-xl p-5 text-left hover:shadow-sm hover:border-primary/20 transition-all duration-200 cursor-pointer"
    >
      <h3 className="text-sm font-semibold text-text-heading mb-1.5">{guide.title}</h3>
      <p className="text-sm text-text-muted leading-relaxed">{guide.description}</p>
    </button>
  );
}

function GuideModal({ open, onClose, guide }) {
  return (
    <Modal open={open} onClose={onClose} title={guide.title}>
      <ol className="space-y-3">
        {guide.steps.map((step, i) => (
          <li key={i} className="flex items-start gap-3 text-sm text-text-body">
            <span className="w-6 h-6 rounded-full bg-primary-light text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
              {i + 1}
            </span>
            <span className="leading-relaxed pt-0.5">{step}</span>
          </li>
        ))}
      </ol>
    </Modal>
  );
}

function HeroVisual() {
  return (
    <div className="relative w-full max-w-lg mx-auto aspect-[4/3]" aria-hidden="true">
      <svg viewBox="0 0 400 300" className="w-full h-full">
        <defs>
          <radialGradient id="heroGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f46a4a" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#f46a4a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="heroFig1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f46a4a" />
            <stop offset="100%" stopColor="#e05535" />
          </linearGradient>
          <linearGradient id="heroFig2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6b8a9e" />
            <stop offset="100%" stopColor="#f46a4a" stopOpacity="0.6" />
          </linearGradient>
        </defs>

        <circle cx="200" cy="150" r="140" fill="url(#heroGlow)" />

        {/* Building blocks */}
        <g opacity="0.85">
          <rect x="115" y="100" width="28" height="28" rx="4" fill="url(#heroFig1)" />
          <rect x="117" y="102" width="10" height="10" rx="2" fill="#f46a4a" opacity="0.6" />
          <rect x="131" y="102" width="10" height="10" rx="2" fill="#f46a4a" opacity="0.4" />
          <rect x="117" y="116" width="10" height="10" rx="2" fill="#f46a4a" opacity="0.4" />
          <rect x="131" y="116" width="10" height="10" rx="2" fill="#f46a4a" opacity="0.6" />
        </g>

        <g opacity="0.75">
          <rect x="255" y="92" width="24" height="24" rx="4" fill="url(#heroFig2)" />
          <rect x="265" y="102" width="14" height="14" rx="2" fill="#feeae3" opacity="0.5" />
        </g>

        {/* Teddy bear silhouette */}
        <g opacity="0.8" transform="translate(175, 155)">
          <circle cx="0" cy="0" r="18" fill="url(#heroFig1)" />
          <circle cx="-8" cy="-6" r="5" fill="url(#heroFig1)" />
          <circle cx="8" cy="-6" r="5" fill="url(#heroFig1)" />
          <circle cx="-9" cy="-7" r="2" fill="#6b8a9e" />
          <circle cx="7" cy="-7" r="2" fill="#6b8a9e" />
          <ellipse cx="0" cy="1" rx="3" ry="2" fill="#6b8a9e" opacity="0.6" />
        </g>

        {/* Sparkles */}
        <g opacity="0.5">
          <path d="M 80 72 Q 83 79 90 82 Q 83 85 80 92 Q 77 85 70 82 Q 77 79 80 72 Z" fill="#f46a4a" />
          <path d="M 315 62 Q 317 67 322 69 Q 317 71 315 76 Q 313 71 308 69 Q 313 67 315 62 Z" fill="#f46a4a" />
        </g>

        {/* Scattered elements */}
        <circle cx="105" cy="175" r="5" fill="#f46a4a" opacity="0.5" />
        <circle cx="295" cy="165" r="4" fill="#6b8a9e" opacity="0.3" />
        <circle cx="140" cy="225" r="6" fill="#f46a4a" opacity="0.4" />
        <circle cx="265" cy="220" r="5" fill="#6b8a9e" opacity="0.35" />
        <rect x="110" y="210" width="12" height="12" rx="3" fill="#6b8a9e" opacity="0.15" transform="rotate(20 116 216)" />
        <rect x="280" y="130" width="10" height="10" rx="2" fill="#f46a4a" opacity="0.25" transform="rotate(-15 285 135)" />

        <path d="M 100 195 Q 200 255 300 195" stroke="#e6d6ce" strokeWidth="2" fill="none" opacity="0.2" />
        <path d="M 115 210 Q 200 260 285 210" stroke="#e6d6ce" strokeWidth="1.5" fill="none" opacity="0.15" />
      </svg>
    </div>
  );
}

function ProblemVisual() {
  return (
    <div className="relative w-full max-w-md mx-auto" aria-hidden="true">
      <svg viewBox="0 0 360 180" className="w-full h-auto">
        <defs>
          <linearGradient id="probBefore" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e6d6ce" />
            <stop offset="100%" stopColor="#fdf2ed" />
          </linearGradient>
          <linearGradient id="probAfter" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f46a4a" />
            <stop offset="100%" stopColor="#e05535" />
          </linearGradient>
        </defs>

        <text x="55" y="18" textAnchor="middle" fontSize="9" fill="#9a867d" fontWeight="600">Scattered</text>
        <text x="275" y="18" textAnchor="middle" fontSize="9" fill="#f46a4a" fontWeight="600">Organized</text>

        <rect x="10" y="28" width="14" height="14" rx="3" fill="url(#probBefore)" />
        <circle cx="70" cy="38" r="7" fill="#e6d6ce" />
        <rect x="30" y="55" width="10" height="10" rx="2" fill="#fdf2ed" />
        <circle cx="50" cy="60" r="5" fill="#e6d6ce" />
        <rect x="12" y="80" width="16" height="8" rx="2" fill="#fdf2ed" />
        <circle cx="75" cy="82" r="6" fill="#e6d6ce" />
        <rect x="40" y="90" width="12" height="12" rx="3" fill="#fdf2ed" />
        <circle cx="55" cy="42" r="3" fill="#e6d6ce" opacity="0.6" />

        <g transform="translate(170, 0)">
          <rect x="0" y="30" width="14" height="14" rx="3" fill="url(#probAfter)" opacity="0.4" />
          <rect x="60" y="30" width="14" height="14" rx="3" fill="url(#probAfter)" opacity="0.4" />
          <rect x="0" y="60" width="14" height="14" rx="3" fill="url(#probAfter)" opacity="0.4" />
          <rect x="60" y="60" width="14" height="14" rx="3" fill="url(#probAfter)" opacity="0.4" />
          <rect x="0" y="90" width="14" height="14" rx="3" fill="url(#probAfter)" opacity="0.4" />
          <rect x="60" y="90" width="14" height="14" rx="3" fill="url(#probAfter)" opacity="0.4" />
          <rect x="30" y="45" width="14" height="14" rx="3" fill="url(#probAfter)" />
          <rect x="30" y="75" width="14" height="14" rx="3" fill="url(#probAfter)" opacity="0.7" />
          <rect x="90" y="45" width="14" height="14" rx="3" fill="url(#probAfter)" opacity="0.7" />
          <rect x="90" y="75" width="14" height="14" rx="3" fill="url(#probAfter)" opacity="0.4" />
        </g>

        <g opacity="0.3">
          <path d="M 95 50 L 160 50" stroke="#f46a4a" strokeWidth="1.5" strokeDasharray="4 3" />
          <polygon points="157,46 165,50 157,54" fill="#f46a4a" />
        </g>
      </svg>
    </div>
  );
}

function ValueHighlight({ label, subtitle, index }) {
  return (
    <div
      className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface/60 transition-colors duration-300"
      style={{ animation: `fadeIn 0.5s ease-out ${index * 0.1}s both` }}
    >
      <span className="w-10 h-10 rounded-xl bg-primary-light flex items-center justify-center shrink-0">
        <span className="w-3 h-3 rounded-full bg-primary" />
      </span>
      <div>
        <span className="text-sm font-medium text-text-heading">{label}</span>
        {subtitle && <p className="text-xs text-text-muted mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
}

function LandingPage() {
  const { user } = useAuth();
  const [openFAQ, setOpenFAQ] = useState(null);
  const [guideModal, setGuideModal] = useState(null);

  useEffect(() => {
    document.title = 'Toy Library';
    const scrollToHash = () => {
      if (window.location.hash) {
        setTimeout(() => {
          const el = document.querySelector(window.location.hash);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    };
    scrollToHash();
    window.addEventListener('hashchange', scrollToHash);
    return () => window.removeEventListener('hashchange', scrollToHash);
  }, []);

  const values = [
    { label: 'Play', subtitle: 'Explore the joy of simply being a child' },
    { label: 'Explore', subtitle: 'Discover new interests through toys and activities' },
    { label: 'Learn', subtitle: 'Develop skills through guided and independent play' },
    { label: 'Share', subtitle: 'Experience the value of community and generosity' },
    { label: 'Grow', subtitle: 'Build responsibility and confidence over time' },
  ];
  const guideKeys = Object.keys(guideContent);

  return (
    <div className="min-h-screen bg-gradient-to-b from-page via-surface to-page">
      <LandingNavbar />

      <main>
        {/* ── HERO ── */}
        <section className="min-h-[calc(100vh-4rem)] flex items-center pt-24 sm:pt-28 pb-16 overflow-hidden">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
              <ScrollReveal direction="up">
                <div className="text-center lg:text-left">
                  <p className="text-xs sm:text-sm font-semibold text-primary uppercase tracking-[0.15em] mb-5">
                    Toy Library Management System
                  </p>
                  <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-text-heading tracking-tight leading-[1.08]">
                    Every child deserves{' '}
                    <span className="text-primary">the chance to play</span>.
                  </h1>
                  <p className="text-base sm:text-lg text-text-muted leading-relaxed mt-6 max-w-xl lg:mx-0 mx-auto">
                    A digital platform built to support a toy library serving refugee children, helping organize the people, toys, sessions, and memories behind a space where children can play, learn, and grow.
                  </p>
                  <div className="flex flex-wrap gap-3 mt-8 justify-center lg:justify-start">
                    {user ? (
                      <Link to="/dashboard" className="no-underline">
                        <Button size="lg">Go to Dashboard</Button>
                      </Link>
                    ) : (
                      <>
                        <Link to="/login" className="no-underline">
                          <Button variant="ghost" size="lg">Login</Button>
                        </Link>
                        <Link to="/register" className="no-underline">
                          <Button size="lg">Register</Button>
                        </Link>
                      </>
                    )}
                    <a href="#about" className="no-underline">
                      <Button variant="secondary" size="lg">
                        Explore the Project <ArrowRight size={16} />
                      </Button>
                    </a>
                  </div>
                </div>
              </ScrollReveal>
              <ScrollReveal direction="right" delay={200}>
                <HeroVisual />
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* ── WHY THIS SYSTEM EXISTS ── */}
        <Section id="about" className="bg-surface/50">
          <div className="max-w-3xl mx-auto text-center">
            <ScrollReveal direction="up">
              <SectionHeading>Why This System Exists</SectionHeading>
            </ScrollReveal>
            <ScrollReveal direction="up" delay={100}>
              <div className="text-base sm:text-lg text-text-body leading-relaxed mt-6 space-y-5">
                <p>
                  This platform supports a toy library that gives refugee children access to toys, play, and learning opportunities.
                </p>
                <p>
                  Behind every session is a lot to manage — students, classes, toys, borrowing, returns, volunteers, memories, and records. When these are spread across spreadsheets and manual records, keeping everything organized becomes harder than it needs to be.
                </p>
                <p className="font-medium text-text-heading">
                  This system brings those processes together in one place, making it easier to manage the work behind the toy library so more attention can remain where it belongs: on the children and the community the toy library exists to serve.
                </p>
              </div>
            </ScrollReveal>
          </div>
        </Section>

        {/* ── MORE THAN JUST TOYS ── */}
        <Section id="why">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <ScrollReveal direction="left">
              <div>
                <SectionHeading>More Than Just Toys</SectionHeading>
                <div className="mt-6 space-y-4 text-base text-text-body leading-relaxed">
                  <p>A toy library is not only about giving children access to toys.</p>
                  <p>It gives refugee children opportunities to play, explore, learn, create, and share — experiences that support their development and wellbeing.</p>
                  <p>The borrowing system also supports important values. When children borrow a toy, they learn responsibility and accountability. They learn to care for something that belongs to a shared community, return it for someone else to use, and experience the value of sharing rather than becoming attached to ownership.</p>
                  <p className="font-medium text-text-heading">It is a small system built around a bigger idea: that children deserve access to play, and that sharing can be a form of learning too.</p>
                </div>
              </div>
            </ScrollReveal>
            <ScrollReveal direction="right" delay={150}>
              <div className="bg-primary-light/30 rounded-2xl p-8 sm:p-10 border border-primary/10">
                <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-6">A toy library gives children opportunities to</p>
                <div className="space-y-2">
                  {values.map((v, i) => (
                    <ValueHighlight key={v.label} label={v.label} subtitle={v.subtitle} index={i} />
                  ))}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </Section>

        {/* ── FROM SCATTERED RECORDS TO ONE SYSTEM ── */}
        <Section id="problem" className="bg-surface/50">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <ScrollReveal direction="left">
              <ProblemVisual />
            </ScrollReveal>
            <ScrollReveal direction="right" delay={100}>
              <div>
                <SectionHeading>From Scattered Records<br />to One Connected System</SectionHeading>
                <div className="mt-6 space-y-4 text-base text-text-body leading-relaxed">
                  <p>Managing a toy library involves students, classes, sessions, toys, borrowing and returns, volunteers, memories, and records.</p>
                  <p>When information is spread across spreadsheets and manual systems, keeping everything organized becomes difficult.</p>
                  <p className="font-medium text-text-heading">This platform brings those records together in one place, so the people running the toy library can focus more on the children it serves.</p>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </Section>

        {/* ── BUILT AROUND A COMMUNITY ── */}
        <Section id="audience">
          <div className="text-center mb-12">
            <ScrollReveal direction="up">
              <SectionHeading>Built Around a Community</SectionHeading>
              <SectionSubheading>This platform exists because of the people involved.</SectionSubheading>
            </ScrollReveal>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Shield,
                title: 'Administrators',
                description: 'Organize the toy library, manage classes and sessions, oversee records, and support the overall program.',
              },
              {
                icon: Heart,
                title: 'Volunteers',
                description: 'Help create the experiences children have at the toy library and support the day-to-day work that keeps sessions running.',
              },
              {
                icon: Users,
                title: 'Children',
                description: 'Come to the toy library to play, explore, learn, share, and simply have the opportunity to be children. They are the reason this system exists.',
                highlight: true,
              },
            ].map((item, i) => (
              <ScrollReveal key={item.title} direction="up" delay={i * 100}>
                <div className={`rounded-xl p-6 text-center h-full transition-shadow ${
                  item.highlight
                    ? 'bg-primary-light/40 border border-primary/20 shadow-sm'
                    : 'bg-surface/70 border border-border hover:shadow-sm'
                }`}>
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4 ${
                    item.highlight ? 'bg-primary text-white' : 'bg-primary-light'
                  }`}>
                    <item.icon size={22} className={item.highlight ? 'text-white' : 'text-primary'} />
                  </div>
                  <h3 className="text-base font-semibold text-text-heading mb-2">{item.title}</h3>
                  <p className="text-sm text-text-muted leading-relaxed">{item.description}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </Section>

        {/* ── WHAT THE SYSTEM HELPS MANAGE ── */}
        <Section id="features" className="bg-surface/50">
          <div className="text-center mb-12">
            <ScrollReveal direction="up">
              <SectionHeading>What the System Helps Manage</SectionHeading>
              <SectionSubheading>Everything organized in one place.</SectionSubheading>
            </ScrollReveal>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((feature, i) => (
              <ScrollReveal key={feature.title} direction="up" delay={i * 100}>
                <div className="bg-surface/70 border border-border rounded-xl p-5 h-full hover:shadow-sm hover:border-primary/20 transition-all duration-200 relative">
                  <span className="absolute top-3 right-3 text-[10px] font-bold text-primary/30 select-none">{feature.num}</span>
                  <div className="w-10 h-10 bg-primary-light rounded-lg flex items-center justify-center mb-3">
                    <feature.icon size={18} className="text-primary" />
                  </div>
                  <h3 className="text-sm font-semibold text-text-heading mb-1.5">{feature.title}</h3>
                  <p className="text-xs text-text-muted leading-relaxed">{feature.description}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </Section>

        {/* ── THE PEOPLE BEHIND THE WORK ── */}
        <Section id="volunteers" className="bg-surface/50">
          <div className="max-w-4xl mx-auto text-center">
            <ScrollReveal direction="up">
              <SectionHeading>The People Behind the Work</SectionHeading>
            </ScrollReveal>
            <ScrollReveal direction="up" delay={100}>
              <div className="text-base sm:text-lg text-text-body leading-relaxed mt-6 space-y-5">
                <p>A toy library is powered by people who give their time and care to create meaningful experiences for children.</p>
                <p>This work is supported by volunteers who help run sessions, administrators who keep everything organized, and partners who make access to play possible.</p>
              </div>
            </ScrollReveal>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-12 max-w-4xl mx-auto">
            {[
              {
                title: 'Volunteers',
                description: 'The people who show up, support the sessions, and help create the experiences that make the toy library a welcoming place for children.',
              },
              {
                title: 'Administrators',
                description: 'The people who organize the classes, sessions, and records that keep the toy library running smoothly behind the scenes.',
              },
              {
                title: 'ShareAngle',
                description: 'An organization that contributes toys and support, helping make access to play possible for the children and families the toy library serves.',
                highlighted: true,
              },
            ].map((item, i) => (
              <ScrollReveal key={item.title} direction="up" delay={i * 100}>
                <div className={`rounded-xl p-6 h-full border ${
                  item.highlighted
                    ? 'bg-primary-light/30 border-primary/20 shadow-sm'
                    : 'bg-surface/70 border-border hover:shadow-sm'
                } transition-all duration-200`}>
                  <h3 className="text-base font-semibold text-text-heading mb-2">{item.title}</h3>
                  <p className="text-sm text-text-muted leading-relaxed">{item.description}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal direction="up" delay={200}>
            <div className="mt-10 text-center">
              <p className="text-sm text-text-muted mb-5 max-w-xl mx-auto">
                The system includes a volunteer registration process where people can apply to become part of this work. Applications are reviewed by an administrator before access is approved.
              </p>
              {user ? (
                <Link to="/dashboard" className="no-underline">
                  <Button>Go to Dashboard</Button>
                </Link>
              ) : (
                <Link to="/register" className="no-underline">
                  <Button>Register as a Volunteer</Button>
                </Link>
              )}
            </div>
          </ScrollReveal>
        </Section>

        {/* ── GETTING STARTED ── */}
        <Section id="guides" className="bg-surface/50">
          <div className="text-center mb-12">
            <ScrollReveal direction="up">
              <SectionHeading>Getting Started</SectionHeading>
              <SectionSubheading>Everything you need to begin using the system.</SectionSubheading>
            </ScrollReveal>
          </div>
          <div className="grid sm:grid-cols-2 gap-5 max-w-4xl mx-auto">
            {guideKeys.map((key, i) => (
              <ScrollReveal key={key} direction="up" delay={i * 100}>
                <GuideCard
                  guide={guideContent[key]}
                  onClick={() => setGuideModal(key)}
                />
              </ScrollReveal>
            ))}
          </div>
        </Section>

        {/* ── FAQ ── */}
        <Section id="faq">
          <div className="text-center mb-12">
            <ScrollReveal direction="up">
              <SectionHeading>Frequently Asked Questions</SectionHeading>
            </ScrollReveal>
          </div>
          <div className="max-w-3xl mx-auto space-y-3">
            {faqs.map((faq, i) => (
              <ScrollReveal key={i} direction="up" delay={i * 100}>
                <FAQItem
                  question={faq.q}
                  answer={faq.a}
                  open={openFAQ === i}
                  onToggle={() => setOpenFAQ(openFAQ === i ? null : i)}
                />
              </ScrollReveal>
            ))}
          </div>
        </Section>

        {/* ── CONTACT ── */}
        <Section id="contact" className="bg-surface/50">
          <div className="max-w-2xl mx-auto text-center">
            <ScrollReveal direction="up">
              <SectionHeading>Get in Touch</SectionHeading>
            </ScrollReveal>
            <ScrollReveal direction="up" delay={100}>
              <p className="text-base sm:text-lg text-text-body leading-relaxed mt-5">
                Interested in the project or want to learn more about the work behind the toy library?
              </p>
              <div className="mt-6 inline-flex items-center gap-2 text-sm text-text-muted">
                <ExternalLink size={14} />
                <a
                  href="https://github.com/anomalyco/toys-library"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline no-underline"
                >
                  View the project on GitHub
                </a>
              </div>
            </ScrollReveal>
          </div>
        </Section>

        {/* ── FINAL CTA ── */}
        <Section id="cta" className="bg-gradient-to-b from-transparent to-primary-light/20">
          <div className="max-w-3xl mx-auto text-center">
            <ScrollReveal direction="up">
              <SectionHeading>Every Child Deserves the Chance to Play</SectionHeading>
            </ScrollReveal>
            <ScrollReveal direction="up" delay={100}>
              <p className="text-base sm:text-lg text-text-body leading-relaxed mt-5">
                This project is a small effort to make the work behind a toy library a little easier, while supporting a space where refugee children can play, learn, share, and grow.
              </p>
            </ScrollReveal>
            <ScrollReveal direction="up" delay={150}>
              <div className="flex flex-wrap gap-3 mt-8 justify-center">
                {user ? (
                  <Link to="/dashboard" className="no-underline">
                    <Button size="lg">Go to Dashboard</Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/login" className="no-underline">
                      <Button variant="ghost" size="lg">Login</Button>
                    </Link>
                    <Link to="/register" className="no-underline">
                      <Button size="lg">Register</Button>
                    </Link>
                  </>
                )}
                <a href="#about" className="no-underline">
                  <Button variant="secondary" size="lg">Learn More</Button>
                </a>
              </div>
            </ScrollReveal>
          </div>
        </Section>
      </main>

      <LandingFooter />

      <GuideModal
        open={!!guideModal}
        onClose={() => setGuideModal(null)}
        guide={guideModal ? guideContent[guideModal] : { title: '', steps: [] }}
      />
    </div>
  );
}

export default LandingPage;
