import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import OpportunitiesPage from './pages/OpportunitiesPage';
import ReadinessEnginePage from './pages/ReadinessEnginePage';
import DeadlinesPage from './pages/DeadlinesPage';
import AssistantPage from './pages/AssistantPage';
import {
  DEFAULT_CHECKLISTS,
  DEFAULT_COMPLETED_DEADLINES,
  DEFAULT_PROFILE,
  DEFAULT_SAVED_OPPORTUNITIES,
} from './data/defaultProfile';
import { OPPORTUNITIES } from './data/opportunities';
import { TRANSLATIONS } from './data/translations';
import { evaluateOpportunity, getDeadlineStatus } from './utils/matchingEngine';
import { loadFromStorage, saveToStorage } from './utils/storage';

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [lang, setLang] = useState(() => loadFromStorage('LANG', 'en'));
  const [profile, setProfile] = useState(() =>
    loadFromStorage('PROFILE', DEFAULT_PROFILE)
  );
  const [checklists, setChecklists] = useState(() =>
    loadFromStorage('CHECKLISTS', DEFAULT_CHECKLISTS)
  );
  const [completedDeadlines, setCompletedDeadlines] = useState(() =>
    loadFromStorage('COMPLETED', DEFAULT_COMPLETED_DEADLINES)
  );
  const [savedOpportunities, setSavedOpportunities] = useState(() =>
    loadFromStorage('SAVED', DEFAULT_SAVED_OPPORTUNITIES)
  );
  const [selectedOpportunityId, setSelectedOpportunityId] = useState(() =>
    loadFromStorage('SELECTED_OPP', OPPORTUNITIES[0].id)
  );
  const [profileResetKey, setProfileResetKey] = useState(0);

  const [toast, setToast] = useState(null);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  // Persist demo state to browser localStorage
  useEffect(() => saveToStorage('LANG', lang), [lang]);
  useEffect(() => saveToStorage('PROFILE', profile), [profile]);
  useEffect(() => saveToStorage('CHECKLISTS', checklists), [checklists]);
  useEffect(() => saveToStorage('COMPLETED', completedDeadlines), [completedDeadlines]);
  useEffect(() => saveToStorage('SAVED', savedOpportunities), [savedOpportunities]);
  useEffect(() => saveToStorage('SELECTED_OPP', selectedOpportunityId), [selectedOpportunityId]);

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(window.__fbToastTimer);
    window.__fbToastTimer = window.setTimeout(() => setToast(null), 2800);
  };

  // Recompute Opportunity-to-Readiness evaluations live whenever profile or checklists change
  const evaluations = useMemo(
    () =>
      OPPORTUNITIES.map((opportunity) => ({
        opportunity,
        result: evaluateOpportunity(profile, opportunity, checklists),
      })),
    [profile, checklists]
  );

  const dueSoonCount = useMemo(
    () =>
      evaluations.filter(
        (i) => getDeadlineStatus(i.opportunity, completedDeadlines) === 'due_soon'
      ).length,
    [evaluations, completedDeadlines]
  );

  const handleNavigate = (page) => {
    setActivePage(page);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  };

  const handleOpenOpportunity = (opportunityId) => {
    setSelectedOpportunityId(opportunityId);
    setActivePage('readiness');
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  };

  const handleSaveProfile = (nextProfile) => {
    setProfile(nextProfile);
    showToast(t.profile.savedSuccess);
  };

  const handleToggleDocument = (opportunityId, docId) => {
    setChecklists((prev) => {
      const currentOpp = prev[opportunityId] || {};
      return {
        ...prev,
        [opportunityId]: {
          ...currentOpp,
          [docId]: !currentOpp[docId],
        },
      };
    });
  };

  const handleCheckAllDocuments = (opportunityId, documents) => {
    const allChecked = {};
    documents.forEach((d) => {
      allChecked[d.id] = true;
    });
    setChecklists((prev) => ({
      ...prev,
      [opportunityId]: allChecked,
    }));
    showToast(
      lang === 'ta'
        ? 'அனைத்து ஆவணங்களும் தயார் எனக் குறிக்கப்பட்டது!'
        : 'All demo documents marked ready!'
    );
  };

  const handleToggleComplete = (opportunityId) => {
    setCompletedDeadlines((prev) => {
      const exists = prev.includes(opportunityId);
      const next = exists
        ? prev.filter((id) => id !== opportunityId)
        : [...prev, opportunityId];
      showToast(
        exists
          ? lang === 'ta'
            ? 'மீண்டும் செயலில் உள்ளதாக மாற்றப்பட்டது.'
            : 'Marked as active again.'
          : lang === 'ta'
          ? 'விண்ணப்பம் நிறைவடைந்ததாகக் குறிக்கப்பட்டது!'
          : 'Opportunity marked as completed!'
      );
      return next;
    });
  };

  const handleToggleSave = (opportunityId) => {
    setSavedOpportunities((prev) =>
      prev.includes(opportunityId)
        ? prev.filter((id) => id !== opportunityId)
        : [...prev, opportunityId]
    );
  };

  const handleResetDemo = () => {
    setProfile(DEFAULT_PROFILE);
    setChecklists(DEFAULT_CHECKLISTS);
    setCompletedDeadlines(DEFAULT_COMPLETED_DEADLINES);
    setSavedOpportunities(DEFAULT_SAVED_OPPORTUNITIES);
    setSelectedOpportunityId(OPPORTUNITIES[0].id);
    setProfileResetKey((k) => k + 1);
    showToast(
      lang === 'ta'
        ? 'மாதிரி டெமோ தரவு மீட்டமைக்கப்பட்டது.'
        : 'Demo data reset to defaults.'
    );
  };

  const pageMeta = {
    home: {
      title: t.brand,
      subtitle: t.tagline,
    },
    profile: {
      title: t.pages.profileTitle,
      subtitle: t.pages.profileSubtitle,
    },
    opportunities: {
      title: t.pages.opportunitiesTitle,
      subtitle: t.pages.opportunitiesSubtitle,
    },
    readiness: {
      title: t.pages.readinessTitle,
      subtitle: t.pages.readinessSubtitle,
    },
    deadlines: {
      title: t.pages.deadlinesTitle,
      subtitle: t.pages.deadlinesSubtitle,
    },
    assistant: {
      title: t.pages.assistantTitle,
      subtitle: t.pages.assistantSubtitle,
    },
  };

  const activeMeta = pageMeta[activePage] || pageMeta.home;

  return (
    <div className="flex min-h-screen bg-[#F5F7FA] text-[#102447]">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        lang={lang}
        onToggleLang={setLang}
        t={t}
        profile={profile}
        dueSoonCount={dueSoonCount}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onResetDemo={handleResetDemo}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          title={activeMeta.title}
          subtitle={activeMeta.subtitle}
          lang={lang}
          onToggleLang={setLang}
          t={t}
          onOpenMenu={() => setMobileMenuOpen(true)}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {activePage === 'home' && (
            <DashboardPage
              profile={profile}
              evaluations={evaluations}
              completedDeadlines={completedDeadlines}
              lang={lang}
              t={t}
              onNavigate={handleNavigate}
              onOpenOpportunity={handleOpenOpportunity}
            />
          )}

          {activePage === 'profile' && (
            <ProfilePage
              key={profileResetKey}
              profile={profile}
              checklists={checklists}
              lang={lang}
              t={t}
              onSaveProfile={handleSaveProfile}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'opportunities' && (
            <OpportunitiesPage
              evaluations={evaluations}
              savedOpportunities={savedOpportunities}
              lang={lang}
              t={t}
              onToggleSave={handleToggleSave}
              onOpenOpportunity={handleOpenOpportunity}
            />
          )}

          {activePage === 'readiness' && (
            <ReadinessEnginePage
              evaluations={evaluations}
              selectedOpportunityId={selectedOpportunityId}
              onSelectOpportunity={setSelectedOpportunityId}
              onToggleDocument={handleToggleDocument}
              onCheckAllDocuments={handleCheckAllDocuments}
              completedDeadlines={completedDeadlines}
              onToggleComplete={handleToggleComplete}
              lang={lang}
              t={t}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'deadlines' && (
            <DeadlinesPage
              evaluations={evaluations}
              completedDeadlines={completedDeadlines}
              onToggleComplete={handleToggleComplete}
              onOpenOpportunity={handleOpenOpportunity}
              lang={lang}
              t={t}
            />
          )}

          {activePage === 'assistant' && (
            <AssistantPage
              profile={profile}
              evaluations={evaluations}
              completedDeadlines={completedDeadlines}
              lang={lang}
              t={t}
              onOpenOpportunity={handleOpenOpportunity}
            />
          )}
        </main>

        {/* Honest Prototype Footer */}
        <footer className="border-t border-slate-200/80 bg-white/80 px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 text-center text-[11px] text-slate-500 sm:flex-row sm:text-left">
            <p>
              <strong className="font-bold text-[#102447]">FinBridge</strong> —{' '}
              {t.brandSubtitle}
            </p>
            <p>{t.demoBadge} · Hackathon Prototype · Local Storage Only · No Real Transactions</p>
          </div>
        </footer>
      </div>

      {/* Confirmation Toast */}
      {toast && (
        <div
          role="status"
          className="animate-toast fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-xl bg-[#102447] px-4 py-3 text-xs font-semibold text-white shadow-xl ring-1 ring-white/10"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14B8A6]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
