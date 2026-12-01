import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  BookOpen,
  FolderOpen,
  Home,
  Moon,
  NotebookPen,
  PenTool,
  ShieldCheck,
  Sun,
  UserRound,
} from 'lucide-react';
import { AboutFloatingButton } from './AboutModal';
import { BrandLogo } from './BrandLogo';
import { OfflineBanner } from './OfflineBanner';
import { getLearner } from '../db/store';
import { autoSyncFromCloudIfNewer } from '../lib/cloudSync';
import { useOnline } from '../hooks/useOnline';
import { useTheme } from '../hooks/useTheme';
import type { LearnerProfile } from '../types';

const NAV = [
  { to: '/', label: 'Home', Icon: Home, end: true },
  { to: '/subjects', label: 'Subjects', Icon: BookOpen, end: false },
  { to: '/notes', label: 'Notes', Icon: NotebookPen, end: false },
  { to: '/rough', label: 'Rough', Icon: PenTool, end: false },
  { to: '/work', label: 'My Work', Icon: FolderOpen, end: false },
];

export function Layout() {
  const online = useOnline();
  const [theme, toggleTheme] = useTheme();
  const [learner, setLearner] = useState<LearnerProfile | null>(null);
  const location = useLocation();
  const isMathSession = location.pathname.includes('/math/session');
  const hideNav =
    location.pathname.includes('/page/') ||
    Boolean(location.pathname.match(/\/rough\/[^/]+$/)) ||
    isMathSession;

  useEffect(() => {
    const refresh = () => void getLearner().then((l) => setLearner(l ?? null));
    refresh();
    void autoSyncFromCloudIfNewer().then((updated) => {
      if (updated) refresh();
    });
    window.addEventListener('ll-learner-updated', refresh);
    return () => window.removeEventListener('ll-learner-updated', refresh);
  }, []);

  // Route-aware document title & meta description for SEO and browser tabs
  useEffect(() => {
    const p = location.pathname;
    let title = 'Little Learner — SOF IMO Olympiad Prep, Smart Notes & Rough Work';
    let desc =
      'Offline-first academic companion for Grades 3–6 with SOF IMO Maths Olympiad mock exams, visual diagrams, hints, notebooks, and rough work.';

    if (p.startsWith('/subjects/maths') || p.startsWith('/math/session')) {
      title = 'SOF IMO Maths Olympiad Exams — Little Learner';
      desc =
        'Practice SOF IMO Level 1 Maths Olympiad papers with visual diagrams, step-by-step hints, Mistake Bank, and a split-screen rough pad.';
    } else if (p.startsWith('/math/summary')) {
      title = 'IMO Exam Results & Answer Key — Little Learner';
      desc = 'Review your SOF IMO exam score, time per question, full answer key, and step-by-step explanations.';
    } else if (p.startsWith('/subjects/inquiry')) {
      title = 'Inquiry Science Diagrams & Quizzes — Little Learner';
      desc =
        'Explore Plants, Animals, Human Body, Matter, and Earth & Space with interactive labelled diagrams and quick quizzes.';
    } else if (p.startsWith('/subjects')) {
      title = 'Subjects Hub — Little Learner';
      desc = 'Explore Mathematics (SOF IMO Olympiad), Inquiry, English, Hindi, and Telugu in Little Learner.';
    } else if (p.startsWith('/notes')) {
      title = 'Notebooks & Drawing Studio — Little Learner';
      desc = 'Create lined, grid, or blank notebooks with shapes, math stickers, text labels, and offline PDF export.';
    } else if (p.startsWith('/rough')) {
      title = 'Rough Work Canvas — Little Learner';
      desc = 'Freeform rough work studio with pen, highlighter, fill color, partial eraser, shapes, and math stickers.';
    } else if (p.startsWith('/work')) {
      title = 'My Work Archive — Little Learner';
      desc = 'Browse saved notebooks and rough work sheets organized neatly on your device.';
    } else if (p.startsWith('/parent')) {
      title = 'Parent Settings & Backup — Little Learner';
      desc = 'Manage learner grade, AI practice helper, and local JSON backup exports.';
    }

    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);
  }, [location.pathname]);

  return (
    <div
      className={`app-shell${isMathSession ? ' app-shell--wide' : ''}${
        hideNav ? ' app-shell--focus' : ''
      }`}
    >
      <div className="app-frame">
        {!hideNav ? (
          <nav className="app-nav" aria-label="Main">
            <div className="app-nav__brand">
              <NavLink to="/" aria-label="Little Learner home">
                <BrandLogo showWordmark={false} />
              </NavLink>
            </div>

            <div className="app-nav__links">
              {NAV.map(({ to, label, Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `app-nav__item${isActive ? ' app-nav__item--active' : ''}`
                  }
                >
                  <Icon size={21} strokeWidth={2.1} aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>

            <div className="app-nav__footer">
              <NavLink
                to="/parent"
                className={({ isActive }) =>
                  `app-nav__item${isActive ? ' app-nav__item--active' : ''}`
                }
                aria-label="Grown-ups settings"
              >
                <ShieldCheck size={20} strokeWidth={2.1} aria-hidden="true" />
                <span>Parent</span>
              </NavLink>
            </div>
          </nav>
        ) : null}

        <div className="app-content">
          <OfflineBanner online={online} />
          <header className="app-header">
            <NavLink to="/" className="app-brand">
              <BrandLogo />
            </NavLink>

            <div className="header-right">
              {learner ? (
                <span className="learner-pill" aria-label={`Learner ${learner.nickname}, Grade ${learner.grade}`}>
                  <span className="learner-pill__avatar" aria-hidden="true">
                    <UserRound size={14} strokeWidth={2.4} />
                  </span>
                  <span className="learner-pill__name">{learner.nickname || 'Friend'}</span>
                  <span className="learner-pill__grade">Grade {learner.grade}</span>
                </span>
              ) : null}

              <button
                type="button"
                className="theme-toggle"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              >
                {theme === 'dark' ? (
                  <Sun size={17} aria-hidden="true" />
                ) : (
                  <Moon size={17} aria-hidden="true" />
                )}
              </button>
            </div>
          </header>
          <main className="app-main" id="main">
            <div key={location.pathname} className="page-transition">
              <Outlet />
            </div>
          </main>
        </div>
      </div>

      <AboutFloatingButton />
    </div>
  );
}
