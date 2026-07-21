import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ScrollReveal } from '../components/ScrollReveal';
import { LandingNavbar } from '../components/LandingNavbar';
import { LandingFooter } from '../components/LandingFooter';
import { Button } from '../components/ui/Button';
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

function GuideCard({ guide, active, onToggle }) {
  return (
    <div className="bg-surface/70 border border-border rounded-xl overflow-hidden hover:shadow-sm hover:border-primary/20 transition-all duration-200">
      <button
        onClick={onToggle}
        className="w-full p-5 text-left cursor-pointer"
        aria-expanded={active}
      >
        <h3 className="text-sm font-semibold text-text-heading mb-1.5">{guide.title}</h3>
        <p className="text-sm text-text-muted leading-relaxed">{guide.description}</p>
      </button>
      {active && (
        <div className="px-5 pb-5 border-t border-border" style={{ animation: 'fadeIn 0.2s ease-out' }}>
          <ol className="mt-3 space-y-2">
            {guide.steps.map((step, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-text-body">
                <span className="w-5 h-5 rounded-full bg-primary-light text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

function HeroVisual() {
  return (
    <div className="relative w-full max-w-lg mx-auto aspect-[4/3]" aria-hidden="true">
      <svg viewBox="0 0 400 300" className="w-full h-full">
        <defs>
          <radialGradient id="heroGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#C97885" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#C97885" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="heroFig1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C97885" />
            <stop offset="100%" stopColor="#B06A75" />
          </linearGradient>
          <linearGradient id="heroFig2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C97885" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#B06A75" stopOpacity="0.4" />
          </linearGradient>
        </defs>

        <circle cx="200" cy="150" r="140" fill="url(#heroGlow)" />

        <g opacity="0.8">
          <circle cx="140" cy="110" r="16" fill="url(#heroFig1)" />
          <path d="M 128 126 Q 140 155 152 126 Z" fill="url(#heroFig1)" />
          <circle cx="155" cy="130" r="4" fill="#C97885" opacity="0.3" />
          <circle cx="130" cy="132" r="4" fill="#C97885" opacity="0.3" />
        </g>

        <g opacity="0.7">
          <circle cx="260" cy="100" r="14" fill="url(#heroFig2)" />
          <path d="M 250 114 Q 260 140 270 114 Z" fill="url(#heroFig2)" />
          <circle cx="265" cy="118" r="3.5" fill="#C97885" opacity="0.25" />
          <circle cx="245" cy="119" r="3.5" fill="#C97885" opacity="0.25" />
        </g>

        <g opacity="0.9">
          <circle cx="160" cy="190" r="15" fill="url(#heroFig1)" />
          <path d="M 148 205 Q 160 232 172 205 Z" fill="url(#heroFig1)" />
        </g>

        <g opacity="0.65">
          <circle cx="240" cy="185" r="13" fill="url(#heroFig2)" />
          <path d="M 230 198 Q 240 220 250 198 Z" fill="url(#heroFig2)" />
        </g>

        <g opacity="0.75">
          <circle cx="200" cy="170" r="12" fill="url(#heroFig1)" />
          <path d="M 190 182 Q 200 202 210 182 Z" fill="url(#heroFig1)" />
        </g>

        <rect x="178" y="80" width="12" height="12" rx="2" fill="#C97885" opacity="0.2" transform="rotate(15 184 86)" />
        <rect x="230" y="140" width="10" height="10" rx="2" fill="#C97885" opacity="0.15" transform="rotate(-10 235 145)" />
        <rect x="155" y="148" width="8" height="8" rx="1.5" fill="#C97885" opacity="0.2" transform="rotate(25 159 152)" />
        <circle cx="220" cy="80" r="4" fill="#C97885" opacity="0.15" />
        <circle cx="180" cy="140" r="3" fill="#C97885" opacity="0.15" />

        <path d="M 120 200 Q 200 240 280 200" stroke="#C97885" strokeWidth="2" fill="none" opacity="0.15" />
        <path d="M 130 210 Q 200 245 270 210" stroke="#C97885" strokeWidth="1.5" fill="none" opacity="0.1" />

        <circle cx="98" cy="96" r="2.5" fill="#C97885" opacity="0.2" />
        <circle cx="310" cy="90" r="2" fill="#C97885" opacity="0.15" />
        <circle cx="90" cy="180" r="2" fill="#C97885" opacity="0.15" />
        <circle cx="315" cy="185" r="2.5" fill="#C97885" opacity="0.2" />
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
            <stop offset="0%" stopColor="#B5A096" />
            <stop offset="100%" stopColor="#d4c0b6" />
          </linearGradient>
          <linearGradient id="probAfter" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#C97885" />
            <stop offset="100%" stopColor="#B06A75" />
          </linearGradient>
        </defs>

        <text x="55" y="18" textAnchor="middle" fontSize="9" fill="#9a867d" fontWeight="600">Scattered</text>
        <text x="275" y="18" textAnchor="middle" fontSize="9" fill="#C97885" fontWeight="600">Organized</text>

        <rect x="10" y="28" width="14" height="14" rx="3" fill="url(#probBefore)" />
        <circle cx="70" cy="38" r="7" fill="#B5A096" />
        <rect x="30" y="55" width="10" height="10" rx="2" fill="#d4c0b6" />
        <circle cx="50" cy="60" r="5" fill="#B5A096" />
        <rect x="12" y="80" width="16" height="8" rx="2" fill="#d4c0b6" />
        <circle cx="75" cy="82" r="6" fill="#B5A096" />
        <rect x="40" y="90" width="12" height="12" rx="3" fill="#d4c0b6" />
        <circle cx="55" cy="42" r="3" fill="#B5A096" opacity="0.6" />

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
          <path d="M 95 50 L 160 50" stroke="#C97885" strokeWidth="1.5" strokeDasharray="4 3" />
          <polygon points="157,46 165,50 157,54" fill="#C97885" />
        </g>
      </svg>
    </div>
  );
}

function ValueHighlight({ label, index }) {
  return (
    <div
      className="flex items-center gap-3"
      style={{ animation: `fadeIn 0.5s ease-out ${index * 0.1}s both` }}
    >
      <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
      <span className="text-sm sm:text-base text-text-body">{label}</span>
    </div>
  );
}

function LandingPage() {
  const { user } = useAuth();
  const [openFAQ, setOpenFAQ] = useState(null);
  const [activeGuide, setActiveGuide] = useState(null);

  useEffect(() => {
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

  const values = ['Play', 'Explore', 'Learn', 'Make choices', 'Share', 'Develop responsibility'];
  const guideKeys = Object.keys(guideContent);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E3D4D0] via-surface to-[#E3D4D0]">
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

        {/* ── ABOUT THE TOY LIBRARY ── */}
        <Section id="about" className="bg-surface/50">
          <div className="max-w-3xl mx-auto text-center">
            <ScrollReveal direction="up">
              <SectionHeading>About the Toy Library</SectionHeading>
            </ScrollReveal>
            <ScrollReveal direction="up" delay={100}>
              <div className="text-base sm:text-lg text-text-body leading-relaxed mt-6 space-y-5">
                <p>
                  This digital platform was created to support a toy library that gives refugee children access to toys, play, and learning opportunities.
                </p>
                <p>
                  Behind every session is a community of children, volunteers, administrators, toys, classes, borrowing records, returns, memories, and countless small details that need to be managed.
                </p>
                <p className="font-medium text-text-heading">
                  The system brings these processes together in one place, making it easier to organize the work behind the toy library and allowing more attention to remain where it belongs: with the children and the community.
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
                  <p>For many children, access to toys and opportunities to play is not something that can be taken for granted.</p>
                  <p>A toy library gives refugee children a space to explore, learn, and simply enjoy being children.</p>
                  <p>The borrowing system itself teaches responsibility and accountability.</p>
                  <p>When children borrow a toy, they learn to care for something that belongs to a shared community, return it so another child can enjoy it, and understand that sharing can be more meaningful than ownership.</p>
                  <p className="font-medium text-text-heading">It is a small system built around a bigger idea: that children deserve access to play, and that sharing can be a form of learning too.</p>
                </div>
              </div>
            </ScrollReveal>
            <ScrollReveal direction="right" delay={150}>
              <div className="bg-primary-light/40 rounded-2xl p-8 sm:p-10">
                <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-5">The toy library gives children opportunities to</p>
                <div className="space-y-3.5">
                  {values.map((v, i) => (
                    <ValueHighlight key={v} label={v} index={i} />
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

        {/* ── THE PEOPLE WHO MAKE THIS POSSIBLE ── */}
        <Section id="volunteers">
          <div className="max-w-3xl mx-auto text-center">
            <ScrollReveal direction="up">
              <SectionHeading>The People Who Make This Possible</SectionHeading>
            </ScrollReveal>
            <ScrollReveal direction="up" delay={100}>
              <div className="text-base sm:text-lg text-text-body leading-relaxed mt-6 space-y-5">
                <p>A digital system can help organize the work, but the toy library exists because people and organizations choose to make it possible.</p>
                <p>To the volunteers who give their time, the people who support the sessions, and <strong className="text-text-heading">ShareAngle</strong> for contributing toys and helping make access to play possible — this project is built around your work.</p>
              </div>
            </ScrollReveal>
            <ScrollReveal direction="up" delay={200}>
              <div className="mt-8">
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
          </div>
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
                  active={activeGuide === key}
                  onToggle={() => setActiveGuide(activeGuide === key ? null : key)}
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
    </div>
  );
}

export default LandingPage;
