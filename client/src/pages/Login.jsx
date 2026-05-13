import { useAuth } from '../contexts/useAuth';
import { Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

export default function Login() {
  const { user, login } = useAuth();
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    const video = document.getElementById('bg-video');
    if (video) {
      const handleCanPlay = () => setVideoLoaded(true);
      const handleError = () => {
        setVideoError(true);
        setVideoLoaded(true);
      };
      
      video.addEventListener('canplay', handleCanPlay);
      video.addEventListener('error', handleError);
      
      return () => {
        video.removeEventListener('canplay', handleCanPlay);
        video.removeEventListener('error', handleError);
      };
    }
  }, []);

  if (user) {
    return <Navigate to={user.role === 'Manager' ? '/dashboard' : '/portal'} />;
  }

  return (
    <div className="relative min-h-screen overflow-hidden flex items-center justify-center p-4">
      {/* Background Video Layer */}
      <video
        id="bg-video"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-1000"
        style={{ opacity: videoLoaded && !videoError ? 1 : 0 }}
      >
        <source src="/videos/layoutsync-bg.mp4" type="video/mp4" />
      </video>

      {/* Fallback Gradient Background */}
      <div 
        className="absolute inset-0 transition-opacity duration-1000"
        style={{
          background: 'linear-gradient(135deg, #08111F 0%, #101826 25%, #162336 50%, #1B2435 75%, #08111F 100%)',
          opacity: videoLoaded && !videoError ? 0 : 1,
        }}
      />

      {/* Premium Dark Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950/60 via-slate-900/50 to-blue-950/60 opacity-70" />

      {/* Vignette Effect - Subtle */}
      <div className="absolute inset-0 bg-radial-gradient pointer-events-none opacity-40" 
        style={{
          backgroundImage: 'radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.4) 100%)'
        }}
      />

      {/* Premium Blur Overlay */}
      <div className="absolute inset-0 backdrop-blur-sm opacity-30" />

      {/* Content Layer - Premium Login Card */}
      <div className="relative w-full max-w-lg z-10 animate-fade-in">
        {/* Glowing Border Effect */}
        <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500/20 via-blue-500/10 to-violet-500/20 rounded-2xl blur-2xl opacity-50 group-hover:opacity-75 transition duration-1000" />
        
        {/* Main Card - Glassmorphism */}
        <div className="relative bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 p-10 hover:border-white/30 transition-all duration-500 hover:shadow-cyan-500/20">
          {/* Logo */}
          <div className="flex flex-col items-center mb-8 animate-fade-in-delay-100">
            {/* Glowing Logo Background */}
            <div className="relative mb-5">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl blur-lg opacity-30" />
              <div className="relative w-16 h-16 bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl flex items-center justify-center shadow-2xl border border-white/10">
                <svg className="w-8 h-8 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                </svg>
              </div>
            </div>
            <h1 className="text-4xl font-bold text-white tracking-tight text-center">LayoutSync</h1>
            <p className="text-cyan-300/80 text-sm mt-2 tracking-wide text-center">Analog IC Layout Workflow Automation</p>
          </div>

          {/* Feature Pills - Premium Styling */}
          <div className="flex flex-wrap justify-center gap-2 mb-10 animate-fade-in-delay-200">
            {['Google OAuth', 'Capacity Guard', 'What-If Analysis', 'Pipeline Tracking'].map(f => (
              <span 
                key={f} 
                className="text-[11px] px-3 py-1.5 rounded-full bg-white/10 text-cyan-300 font-medium border border-white/20 backdrop-blur hover:bg-white/20 transition-all duration-300"
              >
                {f}
              </span>
            ))}
          </div>

          {/* Login Buttons - Premium Enhanced */}
          <div className="grid gap-4 mb-8 animate-fade-in-delay-300">
            <button
              onClick={() => login('Manager')}
              className="group w-full text-left rounded-xl border border-amber-400/30 bg-amber-500/10 hover:bg-amber-500/20 px-6 py-5 transition-all duration-300 hover:shadow-lg hover:shadow-amber-500/20 hover:-translate-y-1 backdrop-blur"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 text-amber-400 flex items-center justify-center flex-shrink-0 border border-amber-400/30 group-hover:shadow-lg group-hover:shadow-amber-500/30 transition-all">
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 2.25 2.25 7.5 12 12.75 21.75 7.5 12 2.25Z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 9.75v4.5c0 1.24 3.35 3.75 7.5 3.75s7.5-2.51 7.5-3.75v-4.5" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-sm font-semibold text-white">Login as Manager</h2>
                    <span className="text-[9px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/20 px-2.5 py-1 rounded-full border border-amber-400/30">Manager</span>
                  </div>
                  <p className="text-xs text-gray-300 mt-1.5">Manage engineers, approve layouts, monitor workload</p>
                  <div className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-amber-300 group-hover:text-amber-200 transition-colors">
                    <span>Continue as Manager</span>
                    <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m9 18 6-6-6-6" />
                    </svg>
                  </div>
                </div>
              </div>
            </button>

            <button
              onClick={() => login('Engineer')}
              className="group w-full text-left rounded-xl border border-teal-400/30 bg-teal-500/10 hover:bg-teal-500/20 px-6 py-5 transition-all duration-300 hover:shadow-lg hover:shadow-teal-500/20 hover:-translate-y-1 backdrop-blur"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500/20 to-emerald-500/10 text-teal-400 flex items-center justify-center flex-shrink-0 border border-teal-400/30 group-hover:shadow-lg group-hover:shadow-teal-500/30 transition-all">
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 6.75h15M6.75 3.75l-2.25 3 2.25 3" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 12.75h7.5M6.75 15.75h10.5M9 18.75h6" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3.75V7.5" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-sm font-semibold text-white">Login as Engineer</h2>
                    <span className="text-[9px] font-bold uppercase tracking-wider text-teal-400 bg-teal-500/20 px-2.5 py-1 rounded-full border border-teal-400/30">Engineer</span>
                  </div>
                  <p className="text-xs text-gray-300 mt-1.5">Execute assigned layout blocks and workflow tasks</p>
                  <div className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-teal-300 group-hover:text-teal-200 transition-colors">
                    <span>Continue as Engineer</span>
                    <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m9 18 6-6-6-6" />
                    </svg>
                  </div>
                </div>
              </div>
            </button>
          </div>

          {/* Footer Text */}
          <p className="text-center text-[11px] text-gray-400 mt-8 animate-fade-in-delay-400 border-t border-white/10 pt-8">
            <span className="block text-cyan-400/70 font-medium mb-2">🚀 Premium Semiconductor Enterprise Platform</span>
            Google OAuth only • JWT cookie session • Live MongoDB data
          </p>
        </div>
      </div>

      {/* Custom Styles */}
      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes float-glow {
          0%, 100% {
            box-shadow: 0 0 20px rgba(47, 214, 255, 0.3);
          }
          50% {
            box-shadow: 0 0 40px rgba(47, 214, 255, 0.5);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.8s ease-out;
        }

        .animate-fade-in-delay-100 {
          animation: fade-in 0.8s ease-out 0.1s backwards;
        }

        .animate-fade-in-delay-200 {
          animation: fade-in 0.8s ease-out 0.2s backwards;
        }

        .animate-fade-in-delay-300 {
          animation: fade-in 0.8s ease-out 0.3s backwards;
        }

        .animate-fade-in-delay-400 {
          animation: fade-in 0.8s ease-out 0.4s backwards;
        }

        .bg-radial-gradient {
          background-image: radial-gradient(ellipse at center, transparent 0%, rgba(0, 0, 0, 0.4) 100%);
        }
      `}</style>
    </div>
  );
}
