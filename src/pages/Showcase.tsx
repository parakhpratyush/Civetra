import React, { useState, useEffect, Suspense, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../ThemeContext';
import { 
  ArrowRight, MapPin, Shield, Activity, Users, 
  Zap, Star, Box, Layout, MousePointer2, 
  Search, Bell, Plus, Menu, User
} from 'lucide-react';
import { HeroModel } from '../components/HeroModel';
import { ThreeDGallery } from '../components/ThreeDGallery';

// Mock data for simulation
const MOCK_ISSUES = [
  { id: '1', title: 'Pothole on 5th Ave', category: 'Infrastructure', status: 'reported', severity: 'Medium', location: { address: '5th Ave' } },
  { id: '2', title: 'Broken Streetlight', category: 'Utility', status: 'verified', severity: 'High', location: { address: 'Main St' } },
  { id: '3', title: 'Illegal Dumping', category: 'Sanitation', status: 'in_progress', severity: 'Critical', location: { address: 'Park Lane' } },
  { id: '4', title: 'Water Leakage', category: 'Utility', status: 'resolved', severity: 'Low', location: { address: 'Sunset Blvd' } },
];

const SHOWCASE_STEPS = [
  {
    id: 'home',
    title: 'The Portal',
    description: 'A cinematic entry point where civic engagement begins. Powered by interactive 3D WebGL.',
    color: 'from-blue-600 to-indigo-900',
    cursorPos: { x: '55%', y: '65%' }
  },
  {
    id: 'dashboard',
    title: 'Spatial Intelligence',
    description: 'Our 3D Gallery visualizes city data as a living, interactive spatial environment.',
    color: 'from-purple-600 to-blue-900',
    cursorPos: { x: '45%', y: '35%' }
  },
  {
    id: 'analytics',
    title: 'Impact Analytics',
    description: 'Real-time telemetry and AI-driven predictive insights for urban management.',
    color: 'from-emerald-600 to-teal-900',
    cursorPos: { x: '70%', y: '50%' }
  },
  {
    id: 'map',
    title: 'Live Mapping',
    description: 'Precise coordinate mapping and status tracking across the entire city domain.',
    color: 'from-orange-600 to-red-900',
    cursorPos: { x: '30%', y: '45%' }
  }
];

export default function Showcase() {
  const [step, setStep] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const { isDark } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAutoPlay) return;
    const timer = setInterval(() => {
      setStep((prev) => (prev + 1) % SHOWCASE_STEPS.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [isAutoPlay]);

  const currentStep = SHOWCASE_STEPS[step];

  return (
    <div className="fixed inset-0 bg-[#020205] text-white z-[9999] overflow-hidden font-sans">
      
      {/* Background Cinematic Gradient */}
      <AnimatePresence mode="wait">
        <motion.div 
          key={step}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.3 }}
          exit={{ opacity: 0 }}
          className={`absolute inset-0 bg-gradient-to-br ${currentStep.color} blur-[120px] pointer-events-none`}
        />
      </AnimatePresence>

      {/* Main Container */}
      <div className="relative h-full flex flex-col p-6 md:p-12 gap-8">
        
        {/* Top Header */}
        <div className="flex justify-between items-center z-50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-2xl">
              <span className="text-xl font-serif font-bold italic">C.</span>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">Civetra Showcase</h1>
              <p className="text-[10px] text-white/40 font-black uppercase tracking-[0.3em]">Director's Cut</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex gap-1 bg-white/5 p-1 rounded-full border border-white/10">
              {SHOWCASE_STEPS.map((_, i) => (
                <button 
                  key={i} 
                  onClick={() => { setStep(i); setIsAutoPlay(false); }}
                  className={`w-3 h-3 rounded-full transition-all ${i === step ? 'bg-white w-8' : 'bg-white/20 hover:bg-white/40'}`}
                />
              ))}
            </div>
            <button 
              onClick={() => setIsAutoPlay(!isAutoPlay)}
              className="px-6 py-2 rounded-full bg-white text-black text-[10px] font-black uppercase tracking-widest hover:bg-gray-200 transition-colors shadow-xl"
            >
              {isAutoPlay ? 'Pause Demo' : 'Play Demo'}
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 grid grid-cols-12 gap-8 items-center min-h-0">
          
          {/* Left Side: Info */}
          <div className="col-span-12 lg:col-span-4 z-40">
            <AnimatePresence mode="wait">
              <motion.div 
                key={step}
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 50 }}
                className="space-y-6"
              >
                <motion.span className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest text-blue-400">
                  Step {step + 1} of {SHOWCASE_STEPS.length}
                </motion.span>
                <h2 className="text-5xl md:text-7xl font-serif font-bold italic tracking-tighter leading-tight">
                  {currentStep.title}
                </h2>
                <p className="text-xl text-white/50 font-light leading-relaxed max-w-sm">
                  {currentStep.description}
                </p>
                <div className="pt-8 flex gap-4">
                  <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center">
                    <Zap className="w-4 h-4 text-white/40" />
                  </div>
                  <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center">
                    <Star className="w-4 h-4 text-white/40" />
                  </div>
                  <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center">
                    <Shield className="w-4 h-4 text-white/40" />
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Side: Device Frame (Simulation) */}
          <div className="col-span-12 lg:col-span-8 h-full relative group">
            <motion.div 
              layout
              className="w-full h-full bg-[#08080c] rounded-[40px] border border-white/10 shadow-[0_50px_100px_rgba(0,0,0,0.8)] overflow-hidden relative"
            >
              {/* Browser Toolbar */}
              <div className="absolute top-0 left-0 right-0 h-12 bg-white/5 border-b border-white/10 flex items-center px-6 justify-between z-50">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/50" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                  <div className="w-3 h-3 rounded-full bg-green-500/50" />
                </div>
                <div className="bg-black/40 px-12 py-1 rounded-md border border-white/5 text-[10px] text-white/30 font-mono">
                  civetra.app/overview
                </div>
                <div className="flex gap-4">
                  <Search className="w-3.5 h-3.5 text-white/30" />
                  <Bell className="w-3.5 h-3.5 text-white/30" />
                </div>
              </div>

              {/* Simulation Content */}
              <div className="absolute inset-0 pt-12 overflow-hidden bg-black">
                <AnimatePresence mode="wait">
                  {currentStep.id === 'home' && (
                    <motion.div 
                      key="home"
                      initial={{ opacity: 0, scale: 1.1 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 1 }}
                      className="h-full flex flex-col items-center justify-center relative px-20 text-center"
                    >
                      <HeroModel />
                      <div className="absolute bottom-1/4 left-0 right-0 z-10 space-y-4">
                        <h1 className="text-6xl font-serif italic tracking-tight">Systemic transparency,</h1>
                        <p className="text-white/40 uppercase tracking-[0.5em] text-[10px] font-black">Mapped elegantly across the domain</p>
                      </div>
                    </motion.div>
                  )}

                  {currentStep.id === 'dashboard' && (
                    <motion.div 
                      key="dashboard"
                      initial={{ opacity: 0, y: 100 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -100 }}
                      className="h-full relative bg-[#030308]"
                    >
                      <ThreeDGallery issues={MOCK_ISSUES} isDark={true} />
                      <div className="absolute top-10 left-10 z-10">
                        <h3 className="text-2xl font-bold tracking-tighter">LIVE FEED</h3>
                        <div className="w-32 h-1 bg-blue-600 mt-2" />
                      </div>
                    </motion.div>
                  )}

                  {currentStep.id === 'analytics' && (
                    <motion.div 
                      key="analytics"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.1 }}
                      className="h-full p-12 bg-black flex flex-col justify-center"
                    >
                      <div className="grid grid-cols-2 gap-8">
                        <div className="p-10 rounded-[40px] border border-white/10 bg-white/5 backdrop-blur-2xl">
                          <Activity className="w-10 h-10 text-blue-500 mb-8" />
                          <div className="text-6xl font-bold tracking-tighter mb-2">1,248</div>
                          <p className="text-white/40 uppercase tracking-widest text-xs font-black">Reports Resolved</p>
                        </div>
                        <div className="p-10 rounded-[40px] border border-white/10 bg-white/5 backdrop-blur-2xl">
                          <Zap className="w-10 h-10 text-emerald-500 mb-8" />
                          <div className="text-6xl font-bold tracking-tighter mb-2">98.2%</div>
                          <p className="text-white/40 uppercase tracking-widest text-xs font-black">Validation Accuracy</p>
                        </div>
                      </div>
                      <div className="mt-8 p-10 rounded-[40px] border-[3px] border-purple-500/30 bg-purple-500/5">
                        <h4 className="text-sm font-black uppercase tracking-widest mb-4 flex items-center gap-3">
                          <Star className="w-5 h-5 text-purple-500 fill-purple-500" />
                          AI Foresight
                        </h4>
                        <p className="text-xl text-purple-200/60 font-serif italic">"Infrastructure decay in Zone 7 detected. Predicted failure within 14 days."</p>
                      </div>
                    </motion.div>
                  )}

                  {currentStep.id === 'map' && (
                    <motion.div 
                      key="map"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="h-full relative overflow-hidden flex items-center justify-center"
                    >
                      {/* Simulated Map Grid */}
                      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_#3b82f6_1px,_transparent_1px)] bg-[length:40px_40px]" />
                      <div className="relative w-full h-full flex items-center justify-center">
                        <motion.div 
                          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
                          transition={{ duration: 4, repeat: Infinity }}
                          className="w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[100px]"
                        />
                        <div className="absolute space-y-12">
                           {[1, 2, 3].map((m) => (
                             <motion.div 
                               key={m}
                               initial={{ scale: 0 }}
                               animate={{ scale: 1 }}
                               transition={{ delay: m * 0.2 }}
                               className="relative"
                             >
                               <div className="w-6 h-6 bg-red-500 rounded-full shadow-[0_0_20px_rgba(239,68,68,0.8)] animate-pulse" />
                               <div className="absolute top-0 left-8 bg-black/80 border border-white/10 px-4 py-2 rounded-xl whitespace-nowrap">
                                 <p className="text-[10px] font-bold uppercase tracking-widest">Active Incident {m}</p>
                               </div>
                             </motion.div>
                           ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Simulated Floating Cursor */}
              <motion.div 
                animate={{ 
                  x: currentStep.cursorPos.x, 
                  y: currentStep.cursorPos.y 
                }}
                transition={{ type: "spring", stiffness: 50, damping: 15 }}
                className="absolute z-[100] pointer-events-none drop-shadow-2xl"
              >
                <MousePointer2 className="w-8 h-8 text-white fill-black stroke-white" />
                <motion.div 
                  animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute inset-0 bg-white/20 rounded-full blur-md"
                />
              </motion.div>
            </motion.div>

            {/* Reflection Effect */}
            <div className="absolute inset-0 pointer-events-none rounded-[40px] shadow-[inset_0_0_100px_rgba(255,255,255,0.02)]" />
          </div>
        </div>

        {/* Footer Meta */}
        <div className="flex justify-between items-center text-[10px] text-white/20 font-black uppercase tracking-[0.4em] z-50">
          <div>© 2026 Civetra Civic Trust Engine</div>
          <div className="flex gap-8">
            <span>Neural Resolution: 8k</span>
            <span>Transmission: Secure</span>
            <span>Uptime: 99.9%</span>
          </div>
        </div>
      </div>

      {/* Global Scanline Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-[99999] bg-[length:100%_2px,3px_100%]" />
    </div>
  );
}
