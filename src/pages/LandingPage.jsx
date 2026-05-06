import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';

gsap.registerPlugin(ScrollTrigger);

/* ────────────────────────────────────────────
   DATA
──────────────────────────────────────────── */
const stats = [
  { value: 34, suffix: '%', label: 'Indians skip meals due to indecision' },
  { value: 45, suffix: '%', label: 'Abandon healthy diets within 2 weeks' },
  { value: 3, suffix: ' hrs', label: 'Wasted weekly deciding what to cook' },
  { value: 2400, suffix: '', prefix: '₹', label: 'Avg monthly food waste per household' },
];

const modes = [
  {
    id: 'clinical', label: 'Clinical Mode', tagline: 'HEALTH FIRST',
    description: 'AI-tailored meal plans for medical conditions. Allergen tracking, therapeutic recipes, and FlavorDB flavour replication.',
    features: ['Diabetes, PCOS, Heart conditions', 'Doctor report analysis', 'Allergen-safe filtering', 'FlavorDB flavour replication'],
    gradient: 'linear-gradient(135deg, #1B5E4A 0%, #3AAFA9 100%)', accent: '#3AAFA9',
  },
  {
    id: 'daily', label: 'Family / Daily', tagline: 'BALANCED LIFE',
    description: 'Smart, budget-friendly weekly plans. Variety, quick recipes, and a Cheat Day button for guilt-free indulgence.',
    features: ['Budget-conscious planning', 'Quick 30-min recipes', 'Smart substitutions', 'Cheat Day logic'],
    gradient: 'linear-gradient(135deg, #C4622D 0%, #E8A427 100%)', accent: '#E8A427',
  },
  {
    id: 'fitness', label: 'Fitness Mode', tagline: 'PERFORMANCE',
    description: 'Precision nutrition for athletes. Macro tracking, TDEE calculation, pre/post workout meals.',
    features: ['TDEE & macro calculation', 'Pre/post workout meals', 'Muscle gain / fat loss', 'Calorie optimization'],
    gradient: 'linear-gradient(135deg, #FF4D4D 0%, #FFD700 100%)', accent: '#FF4D4D',
  },
];

const marqueeWords = [
  'Molecular Flavor Science', '◆', '7-Day AI Planning', '◆',
  'Smart Substitutions', '◆', 'Clinical Nutrition', '◆',
  'Macro Optimization', '◆', 'Cheat Day Logic', '◆',
  'FlavorDB Integration', '◆', 'RecipeDB Search', '◆',
];

/* ────────────────────────────────────────────
   THREE.JS PARTICLE SPHERE
──────────────────────────────────────────── */
function useThreeParticles(containerRef) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.z = 4;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Particle sphere
    const count = 2800;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#E8A427'), new THREE.Color('#C4622D'),
      new THREE.Color('#3AAFA9'), new THREE.Color('#FF4D4D'),
      new THREE.Color('#FBF7F0'), new THREE.Color('#7D9B76'),
    ];

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 1.8 + (Math.random() - 0.5) * 0.6;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({ size: 0.025, vertexColors: true, transparent: true, opacity: 0.85, sizeAttenuation: true });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    // Mouse tracking
    const mouse = { x: 0, y: 0 };
    const onMouse = (e) => { mouse.x = (e.clientX / window.innerWidth) * 2 - 1; mouse.y = -(e.clientY / window.innerHeight) * 2 + 1; };
    window.addEventListener('mousemove', onMouse);

    // Resize
    const onResize = () => {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    // Animate
    let frame;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      points.rotation.y += 0.002;
      points.rotation.x += 0.001;
      points.rotation.y += mouse.x * 0.003;
      points.rotation.x += mouse.y * 0.003;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('mousemove', onMouse);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      geo.dispose();
      mat.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, [containerRef]);
}

/* ────────────────────────────────────────────
   COUNTER ANIMATION HOOK
──────────────────────────────────────────── */
function AnimatedCounter({ value, prefix = '', suffix = '' }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obj = { val: 0 };
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to(obj, {
          val: value, duration: 1.8, ease: 'power2.out',
          onUpdate: () => setDisplay(Math.round(obj.val)),
        });
      },
    });
    return () => st.kill();
  }, [value]);

  return <span ref={ref}>{prefix}{display.toLocaleString()}{suffix}</span>;
}

/* ────────────────────────────────────────────
   MAIN LANDING PAGE
──────────────────────────────────────────── */
export default function LandingPage() {
  const navigate = useNavigate();
  const threeRef = useRef(null);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [loadPercent, setLoadPercent] = useState(0);
  const [activeMode, setActiveMode] = useState(0);

  useThreeParticles(threeRef);

  /* ── PRELOADER ── */
  useEffect(() => {
    const obj = { val: 0 };
    gsap.to(obj, {
      val: 100, duration: 2.2, ease: 'power2.inOut',
      onUpdate: () => setLoadPercent(Math.round(obj.val)),
      onComplete: () => {
        gsap.to('.landing-preloader', {
          opacity: 0, duration: 0.6, ease: 'power2.inOut',
          onComplete: () => setPreloaderDone(true),
        });
      },
    });
  }, []);

  /* ── GSAP SCROLL ANIMATIONS ── */
  useEffect(() => {
    if (!preloaderDone) return;

    const ctx = gsap.context(() => {
      // Hero text reveal
      gsap.from('.l-hero-word', {
        y: 120, opacity: 0, duration: 1.2, stagger: 0.1,
        ease: 'power4.out', delay: 0.2,
      });
      gsap.from('.l-hero-sub', { y: 40, opacity: 0, duration: 0.8, ease: 'power3.out', delay: 1.0 });
      gsap.from('.l-hero-cta', { y: 30, opacity: 0, duration: 0.7, stagger: 0.12, ease: 'back.out(1.7)', delay: 1.3 });
      gsap.from('.l-scroll-hint', { opacity: 0, duration: 0.6, delay: 2 });

      // Hero zoom-out on scroll
      gsap.to('.l-hero-section', {
        scale: 0.88, borderRadius: '40px', opacity: 0.5,
        scrollTrigger: { trigger: '.l-hero-section', start: 'top top', end: 'bottom top', scrub: 1.2 },
      });

      // Stats cards
      gsap.from('.l-stat-card', {
        scrollTrigger: { trigger: '.l-stats-section', start: 'top 80%' },
        y: 80, opacity: 0, stagger: 0.15, duration: 0.9, ease: 'power3.out',
      });

      // Stats section title
      gsap.from('.l-stats-title', {
        scrollTrigger: { trigger: '.l-stats-section', start: 'top 85%' },
        y: 60, opacity: 0, duration: 1, ease: 'power3.out',
      });

      // Mode wheel — pin & rotate
      const wheelSection = document.querySelector('.l-wheel-section');
      if (wheelSection) {
        ScrollTrigger.create({
          trigger: '.l-wheel-section',
          start: 'top top',
          end: '+=300%',
          pin: true,
          scrub: 1,
          onUpdate: (self) => {
            const progress = self.progress;
            const idx = Math.min(Math.floor(progress * 3), 2);
            setActiveMode(idx);
            const rotation = progress * -240;
            gsap.set('.l-wheel-ring', { rotation });
          },
        });
      }

      // CTA parallax
      gsap.from('.l-cta-title', {
        scrollTrigger: { trigger: '.l-cta-section', start: 'top 80%' },
        y: 80, opacity: 0, duration: 1.2, ease: 'power3.out',
      });

      // Marquee
      gsap.to('.l-marquee-inner', { x: '-50%', duration: 25, ease: 'none', repeat: -1 });
    });

    return () => ctx.revert();
  }, [preloaderDone]);

  /* ── RENDER ── */
  return (
    <div className="landing-dark">
      {/* ═══ PRELOADER ═══ */}
      {!preloaderDone && (
        <div className="landing-preloader">
          <div className="lp-pre-content">
            <div className="lp-pre-brand">Palate Planner</div>
            <div className="lp-pre-counter">{loadPercent}%</div>
            <div className="lp-pre-bar">
              <div className="lp-pre-bar-fill" style={{ width: `${loadPercent}%` }} />
            </div>
            <div className="lp-pre-tagline">Preparing something delicious…</div>
          </div>
        </div>
      )}

      {/* ═══ NAV ═══ */}
      <nav className="l-nav">
        <div className="l-nav-brand">
          <span className="l-nav-dot" />
          Palate Planner
        </div>
        <div className="l-nav-links">
          <button className="l-nav-btn l-nav-btn-ghost" onClick={() => navigate('/auth')}>Sign in</button>
          <button className="l-nav-btn l-nav-btn-accent" onClick={() => navigate('/auth')}>Get Started →</button>
        </div>
      </nav>

      {/* ═══ HERO ═══ */}
      <section className="l-hero-section">
        <div className="l-three-container" ref={threeRef} />
        <div className="l-hero-content">
          <div className="l-hero-tag">
            <span className="l-tag-badge">Fork It Challenge 2026 · IIIT Delhi</span>
          </div>
          <h1 className="l-hero-title">
            {'Ending'.split('').map((ch, i) => <span key={`e${i}`} className="l-hero-word">{ch === ' ' ? '\u00A0' : ch}</span>)}
            {'\u00A0'}
            {'Decision'.split('').map((ch, i) => <span key={`d${i}`} className="l-hero-word">{ch}</span>)}
            <br />
            {'Fatigue,'.split('').map((ch, i) => <span key={`f${i}`} className="l-hero-word">{ch}</span>)}
            <br />
            <span className="l-hero-accent-line">
              {'One Meal at a Time.'.split('').map((ch, i) => <span key={`o${i}`} className="l-hero-word l-hero-accent-char">{ch === ' ' ? '\u00A0' : ch}</span>)}
            </span>
          </h1>
          <p className="l-hero-sub">
            AI-powered weekly meal scheduling with constraint-based optimization.<br />
            Personalized for clinical patients, everyday families, and performance athletes.
          </p>
          <div className="l-hero-ctas">
            <button className="l-hero-cta l-btn-primary" onClick={() => navigate('/auth')}>
              Start Planning Free →
            </button>
            <button className="l-hero-cta l-btn-outline" onClick={() => {
              const el = document.getElementById('l-stats');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}>
              See How It Works
            </button>
          </div>
          <p className="l-hero-sub l-scroll-hint" style={{ marginTop: '3rem', fontSize: '0.8rem', opacity: 0.4 }}>
            ↓ Scroll to explore
          </p>
        </div>
      </section>

      {/* ═══ MARQUEE ═══ */}
      <div className="l-marquee">
        <div className="l-marquee-inner">
          {Array(4).fill(marqueeWords).flat().map((w, i) => (
            <span key={i} className={`l-marquee-word ${w === '◆' ? 'l-marquee-dot' : ''}`}>{w}</span>
          ))}
        </div>
      </div>

      {/* ═══ STATS ═══ */}
      <section id="l-stats" className="l-stats-section">
        <div className="l-stats-inner">
          <div className="l-stats-title">
            <span className="l-section-label">The Problem</span>
            <h2>India's silent food crisis<br />costs more than we realize.</h2>
          </div>
          <div className="l-stats-grid">
            {stats.map((s, i) => (
              <div key={i} className="l-stat-card">
                <div className="l-stat-value">
                  <AnimatedCounter value={s.value} prefix={s.prefix || ''} suffix={s.suffix} />
                </div>
                <p className="l-stat-label">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ MODE WHEEL ═══ */}
      <section className="l-wheel-section">
        <div className="l-wheel-bg" />
        <div className="l-wheel-header">
          <span className="l-section-label">The Solution</span>
          <h2 className="l-wheel-title">Three modes.<br /><em>One intelligent planner.</em></h2>
        </div>

        <div className="l-wheel-stage">
          {/* Rotating ring */}
          <div className="l-wheel-ring">
            {modes.map((m, i) => {
              const angle = i * 120;
              return (
                <div key={m.id} className={`l-wheel-node ${activeMode === i ? 'active' : ''}`}
                  style={{ '--angle': `${angle}deg` }}>
                  <div className="l-wheel-node-inner" style={{ background: m.gradient }}>
                    <span className="l-wheel-node-tag">{m.tagline}</span>
                    <span className="l-wheel-node-label">{m.label}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active mode detail */}
          <div className="l-wheel-detail">
            <div className="l-wheel-detail-tag" style={{ color: modes[activeMode].accent }}>
              {modes[activeMode].tagline}
            </div>
            <h3 className="l-wheel-detail-title">{modes[activeMode].label}</h3>
            <p className="l-wheel-detail-desc">{modes[activeMode].description}</p>
            <ul className="l-wheel-detail-features">
              {modes[activeMode].features.map((f, i) => (
                <li key={i}>
                  <span className="l-feat-dot" style={{ background: modes[activeMode].accent }} />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section className="l-cta-section">
        <div className="l-cta-bg-circle l-cta-c1" />
        <div className="l-cta-bg-circle l-cta-c2" />
        <div className="l-cta-content">
          <h2 className="l-cta-title">
            Your perfect week of meals is <span className="l-cta-highlight">one click away.</span>
          </h2>
          <p className="l-cta-sub">Join the revolution in personalized nutrition. Free to start.</p>
          <button className="l-cta-btn" onClick={() => navigate('/auth')}>Begin Your Journey →</button>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer className="l-footer">
        <span className="l-footer-brand">Palate Planner</span>
        <span className="l-footer-credits">IIIT Delhi · Fork It Challenge 2026 · Team Palate Planner</span>
      </footer>
    </div>
  );
}
