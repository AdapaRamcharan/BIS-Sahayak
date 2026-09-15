import React, { useState, useEffect } from 'react';
import { AppMode, NavigationTab, StandardItem } from './types';
import { BIS_STANDARDS } from './data/bisDatabase';
import { TopAppBar } from './components/TopAppBar';
import { NavigationDrawer } from './components/NavigationDrawer';
import { BottomNavBar } from './components/BottomNavBar';
import { DashboardView } from './components/DashboardView';
import { AssistantChatView } from './components/AssistantChatView';
import { StandardFinderView } from './components/StandardFinderView';
import { ServiceGuideView } from './components/ServiceGuideView';
import { LabLocatorView } from './components/LabLocatorView';
import { SavedStandardsView } from './components/SavedStandardsView';
import { LandingPage } from './components/LandingPage';
import { LoginPage } from './components/LoginPage';
import { ProfilePage, UserProfile } from './components/ProfilePage';
import { StandardDetailModal } from './components/StandardDetailModal';
import { LicenceVerifierModal } from './components/LicenceVerifierModal';
import { CompareIsoModal } from './components/CompareIsoModal';
import { ExcerptViewerModal } from './components/ExcerptViewerModal';
import { FeedbackSupportModal } from './components/FeedbackSupportModal';

export default function App() {
  const [currentTab, setCurrentTab] = useState<NavigationTab>('home');
  const [appMode, setAppMode] = useState<AppMode>('consumer');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return JSON.parse(localStorage.getItem('bis_auth') ?? 'false');
    } catch (error) {
      console.warn('Auth localStorage read error:', error);
      return false;
    }
  });
  const [screen, setScreen] = useState<'landing' | 'login' | 'profile' | 'app'>(() => (
    isAuthenticated ? 'app' : 'landing'
  ));
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const savedProfile = localStorage.getItem('bis_user_profile');
      if (savedProfile) {
        return JSON.parse(savedProfile);
      }
    } catch (error) {
      console.warn('Profile localStorage read error:', error);
    }

    return {
      name: '',
      email: '',
      phone: '',
      organisation: '',
      role: '',
      region: '',
      accessType: 'Enterprise portal',
    };
  });

  // Modals & Sub-views
  const [selectedStandard, setSelectedStandard] = useState<StandardItem | null>(null);
  const [compareISCode, setCompareISCode] = useState<string | null>(null);
  const [excerptISCode, setExcerptISCode] = useState<string | null>(null);
  const [isLicenceVerifierOpen, setIsLicenceVerifierOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [assistantPrompt, setAssistantPrompt] = useState<string>('');

  // Saved Bookmarks with LocalStorage persistence
  const [savedStandards, setSavedStandards] = useState<StandardItem[]>(() => {
    try {
      const saved = localStorage.getItem('bis_saved_standards');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
    return [BIS_STANDARDS[0], BIS_STANDARDS[1]]; // Initial defaults
  });

  useEffect(() => {
    try {
      localStorage.setItem('bis_saved_standards', JSON.stringify(savedStandards));
    } catch (e) {
      console.warn('LocalStorage save error:', e);
    }
  }, [savedStandards]);

  useEffect(() => {
    try {
      localStorage.setItem('bis_user_profile', JSON.stringify(userProfile));
    } catch (error) {
      console.warn('User profile save error:', error);
    }
  }, [userProfile]);

  useEffect(() => {
    try {
      localStorage.setItem('bis_auth', JSON.stringify(isAuthenticated));
    } catch (error) {
      console.warn('Auth save error:', error);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated && screen !== 'landing' && screen !== 'login') {
      setScreen('login');
    }
  }, [isAuthenticated, screen]);

  const handleToggleSave = (standard: StandardItem) => {
    setSavedStandards((prev) => {
      const exists = prev.some((s) => s.id === standard.id);
      if (exists) {
        return prev.filter((s) => s.id !== standard.id);
      } else {
        return [...prev, standard];
      }
    });
  };

  const isSaved = (id: string) => savedStandards.some((s) => s.id === id);

  const handleStartAssistantWithPrompt = (prompt: string) => {
    setAssistantPrompt(prompt);
    setCurrentTab('assistant');
  };

  const handleProfileUpdate = (updatedProfile: UserProfile) => {
    setUserProfile(updatedProfile);
  };

  const handleLogin = ({ email }: { email: string; password: string }) => {
    setIsAuthenticated(true);
    if (email) {
      setUserProfile((prev) => ({ ...prev, email }));
    }
    setCurrentTab('home');
    setScreen('app');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setIsDrawerOpen(false);
    setCurrentTab('home');
    setScreen('landing');
  };

  if (screen === 'landing') {
    return (
      <LandingPage
        onOpenLogin={() => setScreen('login')}
      />
    );
  }

  if (screen === 'login') {
    return (
      <LoginPage
        onLogin={handleLogin}
        onBackToLanding={() => setScreen('landing')}
      />
    );
  }

  if (screen === 'profile') {
    return (
      <ProfilePage
        user={userProfile}
        onBackToDashboard={() => {
          setScreen('app');
          setCurrentTab('home');
        }}
        onUpdateProfile={handleProfileUpdate}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#f1f5f9] text-[#172b3a] flex flex-col font-hanken">
      {/* Top Application Bar */}
      <TopAppBar
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setCurrentTab(tab);
          if (tab === 'profile') {
            setScreen('profile');
          }
        }}
        appMode={appMode}
        setAppMode={setAppMode}
        onOpenMenu={() => setIsDrawerOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Framework Layout (Sidebar + Center Content) */}
      <div className="flex-1 flex pt-16 h-full relative">
        {/* Navigation Sidebar / Drawer */}
        <NavigationDrawer
          currentTab={currentTab}
          setCurrentTab={(tab) => {
            setCurrentTab(tab);
            if (tab === 'profile') {
              setScreen('profile');
            }
            if (tab !== 'profile') {
              setScreen('app');
            }
          }}
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          onOpenLicenceVerifier={() => setIsLicenceVerifierOpen(true)}
          savedCount={savedStandards.length}
        />

        {/* Content View Router */}
        <div className="app-workspace flex-1 md:pl-72 flex flex-col min-h-[calc(100vh-4rem)]">
          {currentTab === 'profile' && (
            <ProfilePage
              user={userProfile}
              onBackToDashboard={() => {
                setCurrentTab('home');
                setScreen('app');
              }}
              onUpdateProfile={handleProfileUpdate}
            />
          )}

          {currentTab === 'home' && (
            <DashboardView
              appMode={appMode}
              onNavigate={(tab) => setCurrentTab(tab)}
              onSelectStandard={(std) => setSelectedStandard(std)}
              onStartAssistantWithPrompt={handleStartAssistantWithPrompt}
            />
          )}

          {currentTab === 'assistant' && (
            <AssistantChatView
              appMode={appMode}
              initialPrompt={assistantPrompt}
              onOpenStandardModal={(std) => setSelectedStandard(std)}
              onOpenCompareModal={(isCode) => setCompareISCode(isCode)}
              onOpenExcerptModal={(isCode) => setExcerptISCode(isCode)}
              onOpenLicenceVerifier={() => setIsLicenceVerifierOpen(true)}
              onOpenFeedback={() => setIsFeedbackOpen(true)}
            />
          )}

          {currentTab === 'finder' && (
            <StandardFinderView
              onSelectStandard={(std) => setSelectedStandard(std)}
              onOpenCompare={(isCode) => setCompareISCode(isCode)}
              onOpenExcerpt={(isCode) => setExcerptISCode(isCode)}
              onToggleSave={handleToggleSave}
              isSaved={isSaved}
            />
          )}

          {currentTab === 'services' && (
            <ServiceGuideView
              onOpenLicenceVerifier={() => setIsLicenceVerifierOpen(true)}
              onOpenFeedback={() => setIsFeedbackOpen(true)}
            />
          )}

          {currentTab === 'labs' && (
            <LabLocatorView
              onOpenFeedback={() => setIsFeedbackOpen(true)}
            />
          )}

          {currentTab === 'saved' && (
            <SavedStandardsView
              savedStandards={savedStandards}
              onSelectStandard={(std) => setSelectedStandard(std)}
              onRemoveSave={handleToggleSave}
              onNavigate={(tab) => setCurrentTab(tab)}
            />
          )}

          {(currentTab === 'history' || currentTab === 'feedback' || currentTab === 'support') && (
            <div className="utility-page grow px-4 md:px-8 pt-6 pb-24 md:pb-12 max-w-3xl mx-auto w-full space-y-6 animate-fadeIn">
              <div className="space-y-1">
                <h2 className="font-space text-2xl font-bold text-[#d8e3fb]">
                  {currentTab === 'history' ? 'Activity & Inquiry History' : 'Support & Grievance'}
                </h2>
                <p className="text-xs text-[#c6c6cc]">
                  National Standards & Enforcement Desk under Bureau of Indian Standards
                </p>
              </div>

              <div className="bg-[#152031] p-6 rounded-2xl border border-white/10 space-y-4 text-xs font-hanken">
                <div className="p-4 bg-[#111c2d] rounded-xl border border-white/5 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-space font-bold text-[#ffb77a]">
                    <span className="material-symbols-outlined text-base">verified</span>
                    <span>BIS CARE Helpline & Official App</span>
                  </div>
                  <p className="text-[#c6c6cc] leading-relaxed">
                    Download the official <strong>BIS CARE</strong> mobile application on Android and iOS to verify Hallmarking HUID, ISI CM/L licence numbers, CRS registrations, and register grievances in real-time.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    onClick={() => setIsLicenceVerifierOpen(true)}
                    className="px-4 py-2 rounded-lg bg-[#d7790d] hover:bg-[#ffb77a] text-[#141c2a] font-space text-xs font-bold transition-all shadow-md"
                  >
                    Open Licence Verifier
                  </button>
                  <button
                    onClick={() => setIsFeedbackOpen(true)}
                    className="px-4 py-2 rounded-lg bg-[#2f3a4c] hover:bg-[#3f4757] text-[#d8e3fb] font-space text-xs font-bold transition-all"
                  >
                    File a Complaint
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNavBar currentTab={currentTab} setCurrentTab={setCurrentTab} />

      {/* Modals */}
      {selectedStandard && (
        <StandardDetailModal
          standard={selectedStandard}
          onClose={() => setSelectedStandard(null)}
          onOpenCompare={(isCode) => setCompareISCode(isCode)}
          onOpenExcerpt={(isCode) => setExcerptISCode(isCode)}
          onToggleSave={handleToggleSave}
          isSaved={isSaved(selectedStandard.id)}
          onAskAiAboutStandard={handleStartAssistantWithPrompt}
        />
      )}

      {isLicenceVerifierOpen && (
        <LicenceVerifierModal
          isOpen={isLicenceVerifierOpen}
          onClose={() => setIsLicenceVerifierOpen(false)}
        />
      )}

      {compareISCode && (
        <CompareIsoModal
          isCode={compareISCode}
          onClose={() => setCompareISCode(null)}
          onAskAiComparison={handleStartAssistantWithPrompt}
        />
      )}

      {excerptISCode && (
        <ExcerptViewerModal
          isCode={excerptISCode}
          onClose={() => setExcerptISCode(null)}
        />
      )}

      {isFeedbackOpen && (
        <FeedbackSupportModal
          isOpen={isFeedbackOpen}
          onClose={() => setIsFeedbackOpen(false)}
        />
      )}
    </div>
  );
}
