import React, { useState } from 'react';
import { ArrowRight, Check, KeyRound, Mail, Monitor, Moon, Sun, UserPlus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ActionButton, BrandLogo, PrototypeNotice, SurfaceCard } from '../../components/ui/Primitives';
import { ALL_SHORTCUTS } from '../../data/shortcutsMeta';
import { DashboardSectionId, DivisionId, ShortcutId } from '../../types/transformation';

type AuthScreen = 'welcome' | 'login' | 'register' | 'recovery' | 'onboarding';

const DIVISIONS: { id: DivisionId; title: string; summary: string }[] = [
  { id: 'life', title: 'Life Management', summary: 'Calendar, alarms, tasks, notepad, and daily planner' },
  { id: 'health', title: 'Health & Wellness', summary: 'Water, estimated food diary, fitness, sleep, and health journal' },
  { id: 'academic', title: 'Academic Development', summary: 'Student timetable, assignments, exams, and study timer' },
  { id: 'financial', title: 'Financial Wellbeing', summary: 'Income, expenses, budgets, savings goals, and bills' },
  { id: 'spiritual', title: 'Spiritual Development', summary: 'Bible reader, daily verse, confessions, prayers, and devotionals' },
  { id: 'personal', title: 'Personal Development', summary: 'Habits, goals, focus timer, digital wellbeing, and reflection' },
  { id: 'knowledge', title: 'Knowledge & Media', summary: 'Daily Transformation with Neco and Ebook Library' },
  { id: 'legacy', title: 'Legacy & Leadership', summary: 'The Legacy Centre dedicated to Pastor Daniel Onuoha' },
];

export function AuthOnboardingFlow() {
  const { state, setState, notify, navigateTo, appearanceMode, setAppearanceMode } = useApp();
  const [screen, setScreen] = useState<AuthScreen>(
    state.user.onboardingCompleted ? 'welcome' : 'onboarding'
  );

  // Login state
  const [loginEmail, setLoginEmail] = useState(state.user.email);
  const [loginPassword, setLoginPassword] = useState('demo-password');
  const [rememberMe, setRememberMe] = useState(true);
  const [recoverySent, setRecoverySent] = useState(false);
  const [recoveryError, setRecoveryError] = useState('');

  // Register state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Onboarding state
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState(state.user.fullName);
  const [roleTitle, setRoleTitle] = useState(state.user.roleTitle);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(state.user.interests);
  const [selectedDivisions, setSelectedDivisions] = useState<DivisionId[]>(state.user.preferredDivisions);
  const [selectedShortcuts, setSelectedShortcuts] = useState<ShortcutId[]>(state.user.enabledShortcuts);
  const [selectedSections, setSelectedSections] = useState<DashboardSectionId[]>(state.user.dashboardSections);
  const [waterTarget, setWaterTarget] = useState(state.user.preferences.waterTargetMl);

  const enterAsDemo = () => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      showWelcomeFlow: false,
    }));
    navigateTo('home');
    notify(`Signed in as ${state.user.fullName}`);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!loginEmail.trim() || !loginPassword.trim()) {
      setErrorMsg('Please enter your email address and password.');
      return;
    }
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      showWelcomeFlow: false,
      user: {
        ...prev.user,
        email: loginEmail.trim(),
      },
    }));
    navigateTo('home');
    notify('Welcome back to Transformation');
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!regName.trim() || !regEmail.trim() || regPassword.length < 6) {
      setErrorMsg('Provide your full name, a valid email, and a password of at least 6 characters.');
      return;
    }
    if (regPassword !== regConfirm) {
      setErrorMsg('Password confirmation does not match.');
      return;
    }
    const initials = regName
      .trim()
      .split(/\s+/)
      .map((p) => p[0]?.toUpperCase() || '')
      .slice(0, 2)
      .join('');
    setFullName(regName.trim());
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        fullName: regName.trim(),
        email: regEmail.trim(),
        avatarInitials: initials || 'TR',
        onboardingCompleted: false,
      },
    }));
    setScreen('onboarding');
    setStep(1);
    notify('Account created in prototype storage — let’s personalise your setup');
  };

  const finishOnboarding = () => {
    const initials = fullName
      .trim()
      .split(/\s+/)
      .map((p) => p[0]?.toUpperCase() || '')
      .slice(0, 2)
      .join('');

    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      showWelcomeFlow: false,
      user: {
        ...prev.user,
        fullName: fullName.trim() || prev.user.fullName,
        roleTitle: roleTitle.trim() || prev.user.roleTitle,
        avatarInitials: initials || prev.user.avatarInitials,
        interests: selectedInterests,
        preferredDivisions: selectedDivisions.length > 0 ? selectedDivisions : prev.user.preferredDivisions,
        enabledShortcuts: selectedShortcuts.length > 0 ? selectedShortcuts : prev.user.enabledShortcuts,
        dashboardSections: selectedSections.length > 0 ? selectedSections : prev.user.dashboardSections,
        onboardingCompleted: true,
        preferences: {
          ...prev.user.preferences,
          waterTargetMl: Number(waterTarget) || 2500,
        },
      },
    }));
    navigateTo('home');
    notify('Your Transformation workspace is personalised and ready');
  };

  const toggleItem = <T,>(arr: T[], item: T, setter: React.Dispatch<React.SetStateAction<T[]>>) => {
    setter(arr.includes(item) ? arr.filter((i) => i !== item) : [...arr, item]);
  };

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-sm text-[#263229] dark:text-[#F5F7F2] focus:outline-none focus:border-[#398B18] dark:focus:border-[#70B92C]';

  return (
    <div className="min-h-screen bg-[#FFFBEA] dark:bg-[#111A14] text-[#263229] dark:text-[#F5F7F2] flex flex-col t-auth-shell transition-colors">
      <div className="w-full max-w-4xl mx-auto my-auto min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 mb-6">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <BrandLogo size={44} />
            <div className="min-w-0">
              <h1 className="text-xl font-semibold text-[#174B24] dark:text-[#F5F7F2] truncate">Transformation</h1>
              <p className="text-xs text-[#263229]/65 dark:text-[#B5C1B5]">
                A unified environment for intentional living and continuous personal growth
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#19251C] border border-[#263229]/10 dark:border-[#354439]">
              {(
                [
                  { id: 'light', icon: Sun, label: 'Light' },
                  { id: 'dark', icon: Moon, label: 'Dark' },
                  { id: 'system', icon: Monitor, label: 'System' },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                const active = appearanceMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setAppearanceMode(m.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                      active
                        ? 'bg-[#398B18] dark:bg-[#70B92C] text-white dark:text-[#111A14]'
                        : 'text-[#263229]/70 dark:text-[#B5C1B5] hover:bg-[#EEF5E7] dark:hover:bg-[#2B3A30]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{m.label}</span>
                  </button>
                );
              })}
            </div>

            {screen !== 'welcome' && (
              <ActionButton variant="ghost" size="sm" onClick={() => setScreen('welcome')}>
                Back to Welcome
              </ActionButton>
            )}
          </div>
        </div>

        {screen === 'welcome' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <SurfaceCard className="lg:col-span-7 flex flex-col justify-between" padding="p-6 sm:p-8">
              <div>
                <p className="text-xs font-medium text-[#398B18] dark:text-[#A5D977] mb-2">
                  Website Interface Prototype · Version 1.0
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold text-[#174B24] dark:text-[#F5F7F2] leading-tight text-balance">
                  One calm, connected companion for everyday structure and lifelong growth.
                </h2>
                <p className="mt-3 text-sm text-[#263229]/75 dark:text-[#B5C1B5] leading-relaxed">
                  Transformation brings together eight core divisions—life planning, health and wellness, academic management, personal budgeting, spiritual resources, habit building, learning media, and The Legacy Centre—guided by T-Guide AI.
                </p>

                <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
                  {DIVISIONS.map((d) => (
                    <div key={d.id} className="rounded-xl bg-[#EEF5E7]/70 dark:bg-[#19251C] border border-transparent dark:border-[#354439] px-3 py-2.5">
                      <div className="font-semibold text-[#174B24] dark:text-[#F5F7F2]">{d.title}</div>
                      <div className="text-[#263229]/65 dark:text-[#89988B] mt-0.5 line-clamp-1">{d.summary}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-[#263229]/10 dark:border-[#354439] flex flex-wrap gap-3">
                <ActionButton onClick={enterAsDemo}>
                  Continue as {state.user.fullName} (Demo)
                  <ArrowRight className="w-4 h-4" />
                </ActionButton>
                <ActionButton variant="secondary" onClick={() => setScreen('onboarding')}>
                  Run Onboarding Wizard
                </ActionButton>
              </div>
            </SurfaceCard>

            <SurfaceCard tone="sage" className="lg:col-span-5 flex flex-col justify-between" padding="p-6">
              <div>
                <h3 className="text-lg font-semibold text-[#174B24] dark:text-[#F5F7F2]">Account Access</h3>
                <p className="mt-1 text-xs text-[#263229]/75 dark:text-[#B5C1B5] leading-relaxed">
                  Create a local prototype profile or sign in to personalise which divisions and modules appear on your dashboard.
                </p>

                <div className="mt-5 space-y-3">
                  <ActionButton className="w-full" onClick={() => setScreen('register')}>
                    <UserPlus className="w-4 h-4" />
                    Create New Account
                  </ActionButton>
                  <ActionButton
                    variant="secondary"
                    className="w-full bg-white dark:bg-[#223027]"
                    onClick={() => setScreen('login')}
                  >
                    <Mail className="w-4 h-4" />
                    Sign In with Email
                  </ActionButton>
                </div>
              </div>

              <PrototypeNotice>
                Prototype notice: Authentication and user profiles are stored locally in your browser via localStorage. Real server-side authentication will be connected in production.
              </PrototypeNotice>
            </SurfaceCard>
          </div>
        )}

        {screen === 'login' && (
          <SurfaceCard className="max-w-md mx-auto" padding="p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-[#174B24] dark:text-[#F5F7F2]">Sign in to Transformation</h2>
            <p className="mt-1 text-xs text-[#263229]/70 dark:text-[#B5C1B5]">
              Use the demo credentials or enter your prototype email.
            </p>
            <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
              {errorMsg && (
                <div className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 px-3 py-2 text-xs text-red-700 dark:text-red-300">
                  {errorMsg}
                </div>
              )}
              <div>
                <label htmlFor="login-email" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Email Address</label>
                <input
                  id="login-email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className={inputCls}
                  required
                />
              </div>
              <div>
                <label htmlFor="login-password" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Password</label>
                <input
                  id="login-password"
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className={inputCls}
                  required
                />
              </div>
              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 cursor-pointer text-[#263229] dark:text-[#B5C1B5]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="accent-[#398B18] dark:accent-[#70B92C]"
                  />
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setRecoverySent(false);
                    setScreen('recovery');
                  }}
                  className="text-[#398B18] dark:text-[#A5D977] font-medium hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <ActionButton type="submit" className="w-full">
                Sign In
              </ActionButton>
            </form>
          </SurfaceCard>
        )}

        {screen === 'register' && (
          <SurfaceCard className="max-w-md mx-auto" padding="p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-[#174B24] dark:text-[#F5F7F2]">Create Prototype Account</h2>
            <p className="mt-1 text-xs text-[#263229]/70 dark:text-[#B5C1B5]">
              After registering, you can tailor your divisions and dashboard layout.
            </p>
            <form onSubmit={handleRegisterSubmit} className="mt-5 space-y-4">
              {errorMsg && (
                <div className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 px-3 py-2 text-xs text-red-700 dark:text-red-300">
                  {errorMsg}
                </div>
              )}
              <div>
                <label htmlFor="reg-name" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Full Name</label>
                <input
                  id="reg-name"
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="e.g., Jordan Taylor"
                  className={inputCls}
                  required
                />
              </div>
              <div>
                <label htmlFor="reg-email" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Email Address</label>
                <input
                  id="reg-email"
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="jordan@example.org"
                  className={inputCls}
                  required
                />
              </div>
              <div>
                <label htmlFor="reg-password" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Password</label>
                <input
                  id="reg-password"
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className={inputCls}
                  required
                />
              </div>
              <div>
                <label htmlFor="reg-confirm" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Confirm Password</label>
                <input
                  id="reg-confirm"
                  type="password"
                  value={regConfirm}
                  onChange={(e) => setRegConfirm(e.target.value)}
                  className={inputCls}
                  required
                />
              </div>
              <ActionButton type="submit" className="w-full">
                Continue to Onboarding
              </ActionButton>
            </form>
          </SurfaceCard>
        )}

        {screen === 'recovery' && (
          <SurfaceCard className="max-w-md mx-auto" padding="p-6 sm:p-8">
            <div className="w-10 h-10 rounded-xl bg-[#EEF5E7] dark:bg-[#2B3A30] text-[#398B18] dark:text-[#A5D977] flex items-center justify-center mb-3">
              <KeyRound className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-semibold text-[#174B24] dark:text-[#F5F7F2]">Password Recovery</h2>
            <p className="mt-1 text-xs text-[#263229]/70 dark:text-[#B5C1B5]">
              In production, a secure password reset link is sent via email.
            </p>
            {recoverySent ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-xl bg-[#EEF5E7] dark:bg-[#2B3A30] p-4 text-xs text-[#174B24] dark:text-[#F5F7F2]">
                  Prototype confirmation: If an account exists for <strong>{loginEmail}</strong>, a recovery link would be dispatched.
                </div>
                <ActionButton className="w-full" onClick={() => setScreen('login')}>
                  Return to Sign In
                </ActionButton>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setRecoveryError('');
                  if (!loginEmail.trim() || !loginEmail.includes('@')) {
                    setRecoveryError('Please enter a valid account email address.');
                    return;
                  }
                  setRecoverySent(true);
                }}
                className="mt-5 space-y-4"
              >
                {recoveryError && (
                  <div role="alert" className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 px-3 py-2 text-xs text-red-700 dark:text-red-300">
                    {recoveryError}
                  </div>
                )}
                <div>
                  <label htmlFor="rec-email" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Account Email</label>
                  <input
                    id="rec-email"
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className={inputCls}
                    required
                  />
                </div>
                <ActionButton type="submit" className="w-full">
                  Send Recovery Instructions
                </ActionButton>
              </form>
            )}
          </SurfaceCard>
        )}

        {screen === 'onboarding' && (
          <SurfaceCard padding="p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#263229]/10 dark:border-[#354439]">
              <div>
                <p className="text-xs font-medium text-[#398B18] dark:text-[#A5D977]">Step {step} of 4 · Personalise Transformation</p>
                <h2 className="text-xl font-semibold text-[#174B24] dark:text-[#F5F7F2] mt-0.5">
                  {step === 1 && 'Profile Basics & Interests'}
                  {step === 2 && 'Choose Your Active Divisions'}
                  {step === 3 && 'Select Home Dashboard Shortcuts & Sections'}
                  {step === 4 && 'Initial Goals & Preferences'}
                </h2>
              </div>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4].map((s) => (
                  <span
                    key={s}
                    className={`w-7 h-1.5 rounded-full ${
                      s <= step ? 'bg-[#398B18] dark:bg-[#70B92C]' : 'bg-[#EEF5E7] dark:bg-[#2B3A30]'
                    }`}
                  />
                ))}
              </div>
            </div>

            {step === 1 && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="ob-fullname" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Full Name</label>
                    <input
                      id="ob-fullname"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor="ob-role" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">Role / Life Stage</label>
                    <input
                      id="ob-role"
                      type="text"
                      value={roleTitle}
                      onChange={(e) => setRoleTitle(e.target.value)}
                      placeholder="e.g., Undergraduate Student, Young Professional"
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-2">Focus Interests</label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      'Deep Work',
                      'Academic Excellence',
                      'Hydration & Fitness',
                      'Spiritual Growth',
                      'Personal Finance',
                      'Leadership & Legacy',
                      'Digital Wellbeing',
                      'Reading & Media',
                    ].map((interest) => {
                      const active = selectedInterests.includes(interest);
                      return (
                        <button
                          key={interest}
                          type="button"
                          onClick={() => toggleItem(selectedInterests, interest, setSelectedInterests)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#398B18] dark:bg-[#70B92C] text-white dark:text-[#111A14] border-[#398B18] dark:border-[#70B92C]'
                              : 'bg-white dark:bg-[#19251C] text-[#263229]/80 dark:text-[#B5C1B5] border-[#263229]/15 dark:border-[#354439] hover:bg-[#EEF5E7] dark:hover:bg-[#2B3A30]'
                          }`}
                        >
                          {interest}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DIVISIONS.map((div) => {
                  const active = selectedDivisions.includes(div.id);
                  return (
                    <button
                      key={div.id}
                      type="button"
                      onClick={() => toggleItem(selectedDivisions, div.id, setSelectedDivisions)}
                      className={`text-left p-4 rounded-xl border transition-colors flex items-start justify-between gap-3 cursor-pointer ${
                        active
                          ? 'bg-[#EEF5E7] dark:bg-[#2B3A30] border-[#398B18] dark:border-[#70B92C]'
                          : 'bg-white dark:bg-[#19251C] border-[#263229]/10 dark:border-[#354439] hover:bg-[#FFFBEA] dark:hover:bg-[#223027]'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2]">{div.title}</div>
                        <div className="text-xs text-[#263229]/70 dark:text-[#B5C1B5] mt-0.5">{div.summary}</div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                          active
                            ? 'bg-[#398B18] dark:bg-[#70B92C] text-white dark:text-[#111A14]'
                            : 'border border-[#263229]/25 dark:border-[#354439]'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-2">Quick-Access Shortcuts</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                    {ALL_SHORTCUTS.map((sc) => {
                      const active = selectedShortcuts.includes(sc.id);
                      const Icon = sc.icon;
                      return (
                        <button
                          key={sc.id}
                          type="button"
                          onClick={() => toggleItem(selectedShortcuts, sc.id, setSelectedShortcuts)}
                          className={`p-3 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer ${
                            active
                              ? 'bg-[#EEF5E7] dark:bg-[#2B3A30] border-[#398B18] dark:border-[#70B92C] text-[#174B24] dark:text-[#F5F7F2]'
                              : 'bg-white dark:bg-[#19251C] border-[#263229]/10 dark:border-[#354439] text-[#263229]/70 dark:text-[#B5C1B5]'
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          <span className="text-xs font-medium truncate">{sc.shortLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-2">Dashboard Sections</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[
                      { id: 'quick_access' as DashboardSectionId, label: 'Quick-Access Feature Grid' },
                      { id: 'today_overview' as DashboardSectionId, label: 'Today’s Overview (Events, Tasks, Priorities)' },
                      { id: 'personal_progress' as DashboardSectionId, label: 'Personal Progress (Water, Habits, Study, Goals)' },
                      { id: 'spiritual_daily' as DashboardSectionId, label: 'Daily Spiritual Content & Confession' },
                      { id: 'featured_media' as DashboardSectionId, label: 'Featured Daily Transformation Episode' },
                      { id: 'tguide_entry' as DashboardSectionId, label: 'T-Guide AI Assistant Card' },
                    ].map((sec) => {
                      const active = selectedSections.includes(sec.id);
                      return (
                        <button
                          key={sec.id}
                          type="button"
                          onClick={() => toggleItem(selectedSections, sec.id, setSelectedSections)}
                          className={`p-3 rounded-xl border text-left flex items-center justify-between text-xs font-medium cursor-pointer ${
                            active
                              ? 'bg-[#EEF5E7] dark:bg-[#2B3A30] border-[#398B18] dark:border-[#70B92C] text-[#174B24] dark:text-[#F5F7F2]'
                              : 'bg-white dark:bg-[#19251C] border-[#263229]/10 dark:border-[#354439] text-[#263229]/70 dark:text-[#B5C1B5]'
                          }`}
                        >
                          <span>{sec.label}</span>
                          {active && <Check className="w-4 h-4 text-[#398B18] dark:text-[#A5D977]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4 max-w-md">
                <div>
                  <label htmlFor="ob-water" className="block text-xs font-medium text-[#174B24] dark:text-[#F5F7F2] mb-1">
                    Daily Hydration Goal (ml)
                  </label>
                  <input
                    id="ob-water"
                    type="number"
                    min={1000}
                    max={5000}
                    step={250}
                    value={waterTarget}
                    onChange={(e) => setWaterTarget(Number(e.target.value))}
                    className={`${inputCls} font-mono-num`}
                  />
                </div>
                <PrototypeNotice>
                  You can adjust all divisions, shortcuts, goals, appearance theme, and notification rules anytime in Profile & Settings.
                </PrototypeNotice>
              </div>
            )}

            <div className="mt-8 pt-5 border-t border-[#263229]/10 dark:border-[#354439] flex items-center justify-between">
              <ActionButton
                variant="secondary"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
              >
                Previous
              </ActionButton>
              {step < 4 ? (
                <ActionButton onClick={() => setStep((s) => Math.min(4, s + 1))}>
                  Next Step
                  <ArrowRight className="w-4 h-4" />
                </ActionButton>
              ) : (
                <ActionButton onClick={finishOnboarding}>
                  Enter My Workspace
                  <Check className="w-4 h-4" />
                </ActionButton>
              )}
            </div>
          </SurfaceCard>
        )}
      </div>
    </div>
  );
}
