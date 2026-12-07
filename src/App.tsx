/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { AuthOnboardingFlow } from './features/auth/AuthOnboardingFlow';
import { HomeDashboard } from './features/home/HomeDashboard';
import { PlannerHub } from './features/planner/PlannerHub';
import { GrowthHub } from './features/growth/GrowthHub';
import { LibraryHub } from './features/library/LibraryHub';
import { ProfileHub } from './features/profile/ProfileHub';
import { TGuideAIView } from './features/tguide/TGuideAIView';
import { AdminDashboard } from './features/admin/AdminDashboard';

function AppRouter() {
  const { state, primaryNav } = useApp();

  if (!state.isAuthenticated || state.showWelcomeFlow) {
    return <AuthOnboardingFlow />;
  }

  if (primaryNav === 'admin') {
    return <AdminDashboard />;
  }

  return (
    <Layout>
      {primaryNav === 'home' && <HomeDashboard />}
      {primaryNav === 'planner' && <PlannerHub />}
      {primaryNav === 'growth' && <GrowthHub />}
      {primaryNav === 'library' && <LibraryHub />}
      {primaryNav === 'profile' && <ProfileHub />}
      {primaryNav === 'tguide' && <TGuideAIView />}
    </Layout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
