import React, { useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Auth } from './pages/Auth';
import { Community } from './pages/Community';
import { Audiobooks } from './pages/Audiobooks';
import { AudiobookDetail } from './pages/AudiobookDetail';
import { AudiobookEditor } from './pages/AudiobookEditor';
import { Calendar } from './pages/Calendar';
import { EventEditor } from './pages/EventEditor';
import { Dashboard } from './pages/Dashboard';
import { Settings } from './pages/Settings';
import { Livestream } from './pages/Livestream';
import { LivestreamEditor } from './pages/LivestreamEditor';
import { Messages } from './pages/Messages';
import { Membership } from './pages/Membership';
import { FirebaseProvider, useAuth } from './components/FirebaseProvider';
import ErrorBoundary from './components/ErrorBoundary';
import { auth } from './firebase';
import { signOut } from 'firebase/auth';

const AppContent: React.FC = () => {
  const { user, loading, isAuthReady } = useAuth();
  const [showAuthFlow, setShowAuthFlow] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  if (loading || !isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-elenchus-green"></div>
      </div>
    );
  }

  if (user) {
    const hasMembership = user.membershipLevel !== 'none';
    const isPremium = user.membershipLevel === 'premium' || user.membershipLevel === 'diamond' || user.role === 'admin';
    const isDiamond = user.membershipLevel === 'diamond' || user.role === 'admin';
    const isMobile = window.innerWidth < 768;
    const membershipPath = isMobile ? "/settings?tab=membership" : "/membership";

    return (
      <HashRouter>
        <Layout onLogout={handleLogout}>
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/community" element={<Community />} />
            <Route path="/membership" element={isMobile ? <Navigate to="/settings?tab=membership" replace /> : <Membership />} />
            
            {/* Audiobooks: Viewable by all, but detail/listen might need premium */}
            <Route path="/audiobooks" element={<Audiobooks />} />
            <Route path="/audiobooks/:bookId" element={isPremium ? <AudiobookDetail /> : <Navigate to={membershipPath} replace />} />
            <Route path="/audiobooks/new" element={user.role === 'admin' ? <AudiobookEditor /> : <Navigate to="/dashboard" replace />} />
            <Route path="/audiobooks/edit/:bookId" element={user.role === 'admin' ? <AudiobookEditor /> : <Navigate to="/dashboard" replace />} />
            
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/calendar/new" element={user.role === 'admin' ? <EventEditor /> : <Navigate to="/dashboard" replace />} />
            <Route path="/calendar/edit/:eventId" element={user.role === 'admin' ? <EventEditor /> : <Navigate to="/dashboard" replace />} />
            
            <Route path="/livestream" element={<Livestream />} />
            <Route path="/livestream/new" element={user.role === 'admin' ? <LivestreamEditor /> : <Navigate to="/dashboard" replace />} />
            <Route path="/livestream/edit/:recordingId" element={user.role === 'admin' ? <LivestreamEditor /> : <Navigate to="/dashboard" replace />} />
            
            {/* Messages: Viewable by all, but interaction might need membership */}
            <Route path="/messages" element={hasMembership || user.role === 'admin' ? <Messages /> : <Navigate to={membershipPath} replace />} />
            
            <Route path="/settings" element={<Settings />} />
            {/* Default to dashboard when logged in */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Layout>
      </HashRouter>
    );
  }

  if (showAuthFlow) {
    return <Auth onSuccess={() => setShowAuthFlow(false)} onBack={() => setShowAuthFlow(false)} />;
  }

  return <Home onLogin={() => setShowAuthFlow(true)} />;
};

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <AppContent />
      </FirebaseProvider>
    </ErrorBoundary>
  );
};

export default App;
