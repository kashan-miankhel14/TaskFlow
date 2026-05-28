import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const { user, login, register, error } = useAuth();
  const navigate = useNavigate();
  
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [localError, setLocalError] = useState('');
  const [loading, setLoading] = useState(false);

  const canvasRef = useRef(null);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  // Particle micro-interaction animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let particles = [];

    const handleResize = () => {
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = canvas.parentElement.clientHeight;
    };
    
    window.addEventListener('resize', handleResize);
    handleResize();

    // Create particles
    for (let i = 0; i < 40; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 1,
        speed: Math.random() * 0.4 + 0.1,
        opacity: Math.random() * 0.5
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.y -= p.speed;
        if (p.y < 0) p.y = canvas.height;
        ctx.fillStyle = `rgba(183, 196, 255, ${p.opacity})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setLoading(true);

    if (!email || !password || (isRegistering && !name)) {
      setLocalError('All fields are required.');
      setLoading(false);
      return;
    }

    try {
      if (isRegistering) {
        await register(email, password, name);
      } else {
        await login(email, password);
      }
      navigate('/');
    } catch (err) {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-full flex overflow-hidden bg-background">
      {/* Left Column: Authentication Form */}
      <main className="w-full lg:w-1/2 h-full flex flex-col justify-center items-center px-6 lg:px-24 bg-surface z-10 relative">
        <div className="absolute top-10 left-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-secondary-container rounded-lg flex items-center justify-center shadow-lg shadow-secondary-container/20">
              <span className="material-symbols-outlined text-on-secondary-container select-none" style={{ fontVariationSettings: "'FILL' 1" }}>
                layers
              </span>
            </div>
            <h1 className="font-headline-md text-headline-md text-on-surface font-bold tracking-tight">TaskMaster Pro</h1>
          </div>
        </div>

        <div className="w-full max-w-md space-y-8">
          <header className="space-y-2 text-left">
            <h2 className="font-headline-lg text-headline-lg text-on-surface">
              {isRegistering ? 'Create your account' : 'Welcome back'}
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant">
              {isRegistering
                ? 'Join your team and coordinate enterprise tasks.'
                : 'Access your enterprise dashboard and team tasks.'}
            </p>
          </header>

          {/* Form Error Display */}
          {(localError || error) && (
            <div className="p-4 bg-error/10 border border-error/20 text-error rounded-xl text-sm text-left">
              {localError || error}
            </div>
          )}

          {/* Main Auth Form */}
          <form onSubmit={handleSubmit} className="space-y-5 text-left">
            {isRegistering && (
              <div className="space-y-1">
                <label className="font-label-md text-label-md text-on-surface-variant ml-1">Full Name</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px] select-none">
                    person
                  </span>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-surface-container-low border-none rounded-xl py-3 pl-12 pr-4 font-body-md text-body-md focus:ring-2 focus:ring-secondary-container transition-all placeholder:text-outline-variant text-on-surface outline-none"
                    placeholder="John Doe"
                    type="text"
                    required
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="font-label-md text-label-md text-on-surface-variant ml-1">Work Email</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px] select-none">
                  mail
                </span>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-surface-container-low border-none rounded-xl py-3 pl-12 pr-4 font-body-md text-body-md focus:ring-2 focus:ring-secondary-container transition-all placeholder:text-outline-variant text-on-surface outline-none"
                  placeholder="name@company.com"
                  type="email"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center px-1">
                <label className="font-label-md text-label-md text-on-surface-variant">Password</label>
              </div>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px] select-none">
                  lock
                </span>
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-surface-container-low border-none rounded-xl py-3 pl-12 pr-4 font-body-md text-body-md focus:ring-2 focus:ring-secondary-container transition-all placeholder:text-outline-variant text-on-surface outline-none"
                  placeholder="••••••••"
                  type="password"
                  required
                />
              </div>
            </div>

            <button
              disabled={loading}
              type="submit"
              className="w-full bg-secondary-container text-on-secondary-container py-4 rounded-xl font-headline-md text-headline-md font-bold hover:brightness-110 active:scale-[0.99] transition-all shadow-xl shadow-secondary-container/20 mt-4 disabled:opacity-50"
            >
              {loading
                ? 'Processing...'
                : isRegistering
                ? 'Register Enterprise Account'
                : 'Sign In to Dashboard'}
            </button>
          </form>

          <footer className="text-center">
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {isRegistering ? 'Already have an account?' : "Don't have an enterprise account?"}{' '}
              <button
                type="button"
                onClick={() => {
                  setIsRegistering(!isRegistering);
                  setLocalError('');
                }}
                className="text-secondary-fixed font-bold hover:text-on-secondary-container underline focus:outline-none"
              >
                {isRegistering ? 'Sign In' : 'Register now'}
              </button>
            </p>
          </footer>
        </div>

        {/* Security Badges */}
        <div className="absolute bottom-10 flex items-center gap-6 opacity-60 grayscale hover:grayscale-0 hover:opacity-100 transition-all cursor-default text-on-surface-variant">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] select-none">verified_user</span>
            <span className="font-label-md text-label-md uppercase">SOC2 Type II</span>
          </div>
          <div className="h-4 w-px bg-outline-variant"></div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] select-none">security</span>
            <span className="font-label-md text-label-md uppercase">AES-256 Encrypted</span>
          </div>
        </div>
      </main>

      {/* Right Column: Visual Hero (Mesh Gradient) */}
      <section className="hidden lg:flex w-1/2 h-full mesh-gradient relative items-center justify-center p-20 overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-primary-container/30 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-[-5%] left-[-5%] w-80 h-80 bg-secondary-container/20 rounded-full blur-[80px]"></div>
        
        <div className="relative z-20 w-full max-w-xl space-y-12 text-left">
          {/* Card Mockup */}
          <div className="floating-element">
            <div className="glass-card inner-glow p-8 rounded-2xl space-y-6 relative overflow-hidden group">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-secondary-container/10 rounded-full blur-2xl group-hover:bg-secondary-container/20 transition-all"></div>
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <span className="font-label-md text-label-md text-tertiary-fixed uppercase tracking-widest px-2 py-1 bg-tertiary-container rounded">
                    Active Sprint
                  </span>
                  <h3 className="font-headline-md text-headline-md font-bold mt-2">TaskFlow Enterprise Release</h3>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <div className="space-y-1">
                    <p className="font-label-md text-label-md text-on-surface-variant">Resource Allocation</p>
                    <p className="font-headline-md text-headline-md">84% Capacity</p>
                  </div>
                  <div className="h-12 w-32 flex items-end gap-1">
                    <div className="w-2 bg-secondary-container/40 h-[40%] rounded-t-sm"></div>
                    <div className="w-2 bg-secondary-container/60 h-[60%] rounded-t-sm"></div>
                    <div className="w-2 bg-secondary-container/80 h-[90%] rounded-t-sm"></div>
                    <div className="w-2 bg-secondary-container h-[75%] rounded-t-sm"></div>
                    <div className="w-2 bg-secondary-container h-[100%] rounded-t-sm"></div>
                  </div>
                </div>
                <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                  <div className="bg-secondary-container h-full w-[84%] shadow-[0_0_12px_rgba(0,82,255,0.5)]"></div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-display-lg text-display-lg leading-tight text-white">
              Scale with <span className="text-secondary">Absolute Confidence.</span>
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface/80 max-w-md">
              Join the world's most productive teams in unifying complex workflows under one intelligent system.
            </p>
          </div>
        </div>

        {/* Canvas for atmospheric animation */}
        <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none opacity-30"></canvas>
      </section>
    </div>
  );
};

export default Login;
