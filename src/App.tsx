import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';
import { Bell, Lock } from 'lucide-react';

// Contexts
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider, useTheme } from './ThemeContext';
import { NotificationProvider } from './contexts/NotificationContext';

// Components
import { LoadingScreen } from './components/LoadingScreen';
import Layout from './components/Layout';
import Navigation from './components/Navigation';
import { StatusListener } from './components/StatusListener';

// Pages
import Home from './pages/Home';
import { Dashboard } from './pages/Dashboard';
import { MapPage } from './pages/MapPage';
import { Feed } from './pages/Feed';
import { Leaderboard } from './pages/Leaderboard';
import { Volunteer } from './pages/Volunteer';
import { ReportIssue } from './pages/ReportIssue';
import { MyReports } from './pages/MyReports';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminRoute } from './pages/AdminRoute';
import { Profile } from './pages/Profile';
import { Settings } from './pages/Settings';
import Showcase from './pages/Showcase';

function StitchesEnvironment({ children }: { children: React.ReactNode }) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { damping: 25, stiffness: 450 };
  const cursorX = useSpring(mouseX, springConfig);
  const cursorY = useSpring(mouseY, springConfig);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <>
      <div className="fixed inset-0 pointer-events-none z-[999999] hidden md:block">
        <motion.div 
          className="stitches-dot"
          style={{ left: mouseX, top: mouseY }}
        />
        <motion.div 
          className="stitches-bubble"
          style={{ left: cursorX, top: cursorY }}
        />
      </div>
      {children}
    </>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { currentUser, loading, setIsAuthModalOpen } = useAuth();
  const { isDark } = useTheme();

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDark ? 'bg-black text-white' : 'bg-white text-black'}`}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center p-4 text-center ${isDark ? 'bg-black text-white' : 'bg-white text-black'}`}>
        <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mb-6 border border-white/10">
          <Lock className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Private Access Only</h2>
        <p className="text-white/50 mb-8 max-w-md">This civic infrastructure layer requires authenticated clearance to access. Please log in to continue.</p>
        <button 
          onClick={() => setIsAuthModalOpen(true)}
          className="px-8 py-3 bg-primary text-black font-bold rounded-full hover:bg-primary/90 transition-all"
        >
          Authenticate Identity
        </button>
      </div>
    );
  }

  return <>{children}</>;
}

function CivetraRouter() {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/feed" element={<Feed />} />
        <Route path="/report" element={<ProtectedRoute><ReportIssue /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/my-reports" element={<ProtectedRoute><MyReports /></ProtectedRoute>} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/volunteer" element={<Volunteer />} />
        <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="/c-admin" element={<AdminRoute />} />
        <Route path="/showcase" element={<Showcase />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

function AppContent() {
  const { isDark } = useTheme();
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    // If not in dark mode, skip the loading screen
    if (!isDark) {
      setLoading(false);
    }
  }, [isDark]);

  // Isolate Showcase from the standard layout to prevent UI collapse
  const isShowcase = location.pathname === '/showcase';

  if (isShowcase) {
    return <CivetraRouter />;
  }

  return (
    <>
      <AnimatePresence>
        {isDark && loading && <LoadingScreen onComplete={() => setLoading(false)} />}
      </AnimatePresence>

      <Layout isDark={isDark} header={<Navigation />} isFullScreen={false}>
        <CivetraRouter />
      </Layout>
      
      <StatusListener />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <StitchesEnvironment>
        <ThemeProvider>
          <AuthProvider>
            <NotificationProvider>
              <AppContent />
            </NotificationProvider>
          </AuthProvider>
        </ThemeProvider>
      </StitchesEnvironment>
    </BrowserRouter>
  );
}
