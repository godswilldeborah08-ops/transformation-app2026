import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_STATE } from '../data/seedData';
import {
  AppearanceMode,
  DEFAULT_THEME_TOKENS,
  ThemeTokens,
  applyAppearanceClass,
  applyThemeTokens,
  resolveEffectiveTheme,
} from '../styles/theme';
import {
  GrowthSection,
  LibrarySection,
  PlannerSection,
  PrimaryNav,
  ProfileSection,
  ShortcutId,
  TextSizeOption,
  TransformationState,
} from '../types/transformation';

const STORAGE_KEY = 'transformation_prototype_v1';
const THEME_STORAGE_KEY = 'transformation_theme_tokens_v1';
const APPEARANCE_STORAGE_KEY = 'transformation_appearance_v1';

const TEXT_SIZE_PX: Record<TextSizeOption, string> = {
  small: '14px',
  default: '16px',
  large: '18px',
  xlarge: '20px',
};

interface ToastMessage {
  id: string;
  text: string;
}

interface AppContextValue {
  state: TransformationState;
  setState: React.Dispatch<React.SetStateAction<TransformationState>>;
  primaryNav: PrimaryNav;
  setPrimaryNav: (nav: PrimaryNav) => void;
  plannerSection: PlannerSection;
  setPlannerSection: (s: PlannerSection) => void;
  growthSection: GrowthSection;
  setGrowthSection: (s: GrowthSection) => void;
  librarySection: LibrarySection;
  setLibrarySection: (s: LibrarySection) => void;
  profileSection: ProfileSection;
  setProfileSection: (s: ProfileSection) => void;
  navigateTo: (primary: PrimaryNav, sub?: string) => void;
  openShortcut: (shortcut: ShortcutId) => void;
  toastMessage: ToastMessage | null;
  notify: (text: string) => void;
  themeTokens: ThemeTokens;
  updateThemeTokens: (tokens: ThemeTokens) => void;
  appearanceMode: AppearanceMode;
  resolvedTheme: 'light' | 'dark';
  setAppearanceMode: (mode: AppearanceMode) => void;
  restoreDefaultDashboard: () => void;
  resetDemoData: () => void;
  clearLocalWorkspaceData: () => void;
  exportUserData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<TransformationState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...INITIAL_STATE,
          ...parsed,
          user: {
            ...INITIAL_STATE.user,
            ...(parsed.user || {}),
            preferences: {
              ...INITIAL_STATE.user.preferences,
              ...(parsed.user?.preferences || {}),
            },
            notificationSettings: {
              ...INITIAL_STATE.user.notificationSettings,
              ...(parsed.user?.notificationSettings || {}),
            },
            dashboardSections: Array.isArray(parsed.user?.dashboardSections)
              ? parsed.user.dashboardSections
              : INITIAL_STATE.user.dashboardSections,
            enabledShortcuts: Array.isArray(parsed.user?.enabledShortcuts)
              ? parsed.user.enabledShortcuts
              : INITIAL_STATE.user.enabledShortcuts,
          },
          tguidePermissions: {
            ...INITIAL_STATE.tguidePermissions,
            ...(parsed.tguidePermissions || {}),
          },
          websiteProtection: {
            ...INITIAL_STATE.websiteProtection,
            ...(parsed.websiteProtection || {}),
            schedule: {
              ...INITIAL_STATE.websiteProtection.schedule,
              ...(parsed.websiteProtection?.schedule || {}),
            },
            websites: Array.isArray(parsed.websiteProtection?.websites)
              ? parsed.websiteProtection.websites
              : INITIAL_STATE.websiteProtection.websites,
            activityLog: Array.isArray(parsed.websiteProtection?.activityLog)
              ? parsed.websiteProtection.activityLog
              : INITIAL_STATE.websiteProtection.activityLog,
          },
          necoLibraryResources:
            Array.isArray(parsed.necoLibraryResources) && parsed.necoLibraryResources.length > 0
              ? parsed.necoLibraryResources
              : INITIAL_STATE.necoLibraryResources,
        };
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_STATE;
  });

  const [themeTokens, setThemeTokens] = useState<ThemeTokens>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_THEME_TOKENS, ...JSON.parse(saved) };
      }
    } catch {
      // ignore
    }
    return DEFAULT_THEME_TOKENS;
  });

  const [appearanceMode, setAppearanceModeState] = useState<AppearanceMode>(() => {
    try {
      const saved = localStorage.getItem(APPEARANCE_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark' || saved === 'system') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'system';
  });

  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>(() =>
    resolveEffectiveTheme(appearanceMode)
  );

  const [primaryNav, setPrimaryNav] = useState<PrimaryNav>('home');
  const [plannerSection, setPlannerSection] = useState<PlannerSection>('daily');
  const [growthSection, setGrowthSection] = useState<GrowthSection>('habits');
  const [librarySection, setLibrarySection] = useState<LibrarySection>('podcast');
  const [profileSection, setProfileSection] = useState<ProfileSection>('account');
  const [toastMessage, setToastMessage] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const sizeKey: TextSizeOption = state.user.preferences.textSize || 'default';
    document.documentElement.style.fontSize = TEXT_SIZE_PX[sizeKey] || '16px';
    document.documentElement.classList.toggle(
      'reduce-motion',
      Boolean(state.user.preferences.reducedMotion)
    );
  }, [state.user.preferences.textSize, state.user.preferences.reducedMotion]);

  useEffect(() => {
    applyThemeTokens(themeTokens);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(themeTokens));
    } catch {
      // ignore
    }
  }, [themeTokens]);

  useEffect(() => {
    const effective = applyAppearanceClass(appearanceMode);
    setResolvedTheme(effective);
    try {
      localStorage.setItem(APPEARANCE_STORAGE_KEY, appearanceMode);
    } catch {
      // ignore
    }

    if (appearanceMode !== 'system' || typeof window === 'undefined' || !window.matchMedia) {
      return;
    }

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      const next = applyAppearanceClass('system');
      setResolvedTheme(next);
    };
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, [appearanceMode]);

  const notify = (text: string) => {
    const id = String(Date.now());
    setToastMessage({ id, text });
    window.setTimeout(() => {
      setToastMessage((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  };

  const setAppearanceMode = (mode: AppearanceMode) => {
    setAppearanceModeState(mode);
    const label = mode === 'system' ? 'System Default' : mode === 'dark' ? 'Dark Mode' : 'Light Mode';
    notify(`Appearance set to ${label}`);
  };

  const navigateTo = (primary: PrimaryNav, sub?: string) => {
    setPrimaryNav(primary);
    if (sub) {
      if (primary === 'planner') setPlannerSection(sub as PlannerSection);
      if (primary === 'growth') setGrowthSection(sub as GrowthSection);
      if (primary === 'library') setLibrarySection(sub as LibrarySection);
      if (primary === 'profile') setProfileSection(sub as ProfileSection);
    }
    window.scrollTo({
      top: 0,
      behavior: state.user.preferences.reducedMotion ? 'auto' : 'smooth',
    });
  };

  const openShortcut = (shortcut: ShortcutId) => {
    switch (shortcut) {
      case 'calendar':
        navigateTo('planner', 'calendar');
        break;
      case 'water':
        navigateTo('growth', 'water');
        break;
      case 'food':
        navigateTo('growth', 'food');
        break;
      case 'notepad':
        navigateTo('planner', 'notepad');
        break;
      case 'student':
        navigateTo('planner', 'student');
        break;
      case 'finance':
        navigateTo('planner', 'finance');
        break;
      case 'bible':
        navigateTo('library', 'bible');
        break;
      case 'fitness':
        navigateTo('growth', 'fitness');
        break;
      case 'podcast':
        navigateTo('library', 'podcast');
        break;
      case 'focus':
        navigateTo('growth', 'focus');
        break;
      case 'maps':
        navigateTo('planner', 'maps');
        break;
      case 'tguide':
        navigateTo('tguide');
        break;
    }
  };

  const updateThemeTokens = (tokens: ThemeTokens) => {
    setThemeTokens(tokens);
    notify('Design system colour tokens updated');
  };

  const restoreDefaultDashboard = () => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        dashboardSections: [...INITIAL_STATE.user.dashboardSections],
        enabledShortcuts: [...INITIAL_STATE.user.enabledShortcuts],
      },
    }));
    notify('Home dashboard layout restored to default');
  };

  const resetDemoData = () => {
    setState(INITIAL_STATE);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_STATE));
    } catch {
      // ignore
    }
    notify('Demo workspace restored to initial sample state');
  };

  const clearLocalWorkspaceData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(THEME_STORAGE_KEY);
      localStorage.removeItem(APPEARANCE_STORAGE_KEY);
    } catch {
      // ignore
    }
    setThemeTokens(DEFAULT_THEME_TOKENS);
    setAppearanceModeState('system');
    setState({
      ...INITIAL_STATE,
      showWelcomeFlow: true,
    });
    notify('Local prototype data cleared; returned to Welcome screen');
  };

  const exportUserData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transformation-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Personal workspace data exported as JSON');
  };

  return (
    <AppContext.Provider
      value={{
        state,
        setState,
        primaryNav,
        setPrimaryNav,
        plannerSection,
        setPlannerSection,
        growthSection,
        setGrowthSection,
        librarySection,
        setLibrarySection,
        profileSection,
        setProfileSection,
        navigateTo,
        openShortcut,
        toastMessage,
        notify,
        themeTokens,
        updateThemeTokens,
        appearanceMode,
        resolvedTheme,
        setAppearanceMode,
        restoreDefaultDashboard,
        resetDemoData,
        clearLocalWorkspaceData,
        exportUserData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
