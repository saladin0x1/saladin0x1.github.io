import React, { useState, useEffect, useRef, memo } from 'react';
import ReactDOM from 'react-dom/client';
import { FaInstagram, FaLinkedin, FaGithub, FaEnvelope, FaPaypal } from 'react-icons/fa';
import { FiDisc } from 'react-icons/fi';
import { FaXTwitter } from 'react-icons/fa6';
import { SiCircle, SiHackerone } from 'react-icons/si';
import { initAnalytics } from './analytics';

// Analytics is split from the startup bundle and loaded during browser idle.
initAnalytics();

// --- Constants ---
const BIRTHDAY = new Date('2003-09-29T00:00:00');

interface SocialLink {
  label: string;
  url: string;
  icon: React.ComponentType;
}
const SOCIAL_LINKS: SocialLink[] = [
  { label: 'LINKEDIN', url: 'https://linkedin.com/in/saladin0x1', icon: FaLinkedin },
  { label: 'GITHUB', url: 'https://github.com/saladin0x1', icon: FaGithub },
  { label: 'HACKERONE', url: 'https://hackerone.com/saladin0x1', icon: SiHackerone },
  { label: 'MAIL', url: 'mailto:0x1@saladin.su', icon: FaEnvelope },
  { label: 'INSTA', url: 'https://instagram.com/selouali01', icon: FaInstagram },
  { label: 'X', url: 'https://x.com/selouali01', icon: FaXTwitter },
];

// --- Hooks ---

function useUptime(birthDate: Date): string {
  const [uptime, setUptime] = useState('');

  useEffect(() => {
    const calculate = () => {
      const now = new Date();
      const diff = now.getTime() - birthDate.getTime();

      const years = Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
      const days = Math.floor((diff % (1000 * 60 * 60 * 24 * 365.25)) / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setUptime(`${years}Y ${days}D ${hours}H ${minutes}M ${seconds}S`);
    };

    calculate();
    const interval = setInterval(calculate, 1000);
    return () => clearInterval(interval);
  }, [birthDate]);

  return uptime;
}

function useDialogFocus<T extends HTMLElement>(isOpen: boolean, onClose: () => void) {
  const initialFocusRef = useRef<T>(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    initialFocusRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return initialFocusRef;
}

// --- Components ---

const Avatar = memo(function Avatar({ lampOn }: { lampOn: boolean }) {
  const a = lampOn ? 1 : 0;
  return (
    <div className="avatar-sq" aria-hidden="true" style={lampOn ? { borderColor: 'rgba(255,255,255,0.35)', boxShadow: '0 0 20px rgba(200,210,220,0.06)' } : undefined}>
      <svg width="100%" height="100%" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <rect width="100" height="100" fill={lampOn ? '#0a0a0a' : '#050505'} />
        <circle cx="50" cy="40" r="20" fill={lampOn ? '#0d0d0d' : '#0a0a0a'} stroke={`rgba(255,255,255,${0.3 + a * 0.5})`} strokeWidth={0.2 + a * 0.5} />
        <path d="M20 90C20 70 30 60 50 60C70 60 80 70 80 90" fill={lampOn ? '#0d0d0d' : '#0a0a0a'} stroke={`rgba(255,255,255,${0.3 + a * 0.5})`} strokeWidth={0.2 + a * 0.5} />
      </svg>
    </div>
  );
});

const Bio = memo(function Bio() {
  const age = Math.floor(
    (Date.now() - BIRTHDAY.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
  );
  return (
    <div className="bio-lines">
      <h1 className="bio-name">Salah-Eddine Elouali</h1>
      <p className="bio-role">Security Researcher</p>
      <p className="bio-quote">"Illusion is the first of all pleasures - Voltaire".</p>
      <h2 className="bio-heading">Who am I?</h2>
      <p className="bio-text">
        <span className="verse">Part-time {age}-year-old, also stuck between fleeting desires</span>{' '}
        <span className="verse">and a yet unproven vision of who I should be.</span>
      </p>
      <p className="bio-text" style={{ marginTop: '12px' }}>
        <span className="verse">I've been told I live in the past,</span>{' '}
        <span className="verse">and my social life won't tell you otherwise.</span>
      </p>
      <p className="bio-text" style={{ marginTop: '12px', fontStyle: 'italic', color: 'var(--text-muted)' }}>
        Reluctantly, I am here.
      </p>
    </div>
  );
});

const ProfileRow = memo(function ProfileRow({ lampOn }: { lampOn: boolean }) {
  return (
    <header className="profile-row">
      <Avatar lampOn={lampOn} />
      <Bio />
    </header>
  );
});

const ARTICLES = [
  {
    index: '01',
    name: 'CleanseMeMaybe',
    meta: 'CVE-2026-78416 · RCE',
    url: '/articles/cleanse-me-maybe/',
  },
  {
    index: '02',
    name: 'Flat-Pack Security',
    meta: 'SQLi → RCE · CASE FILE',
    url: '/articles/flat-pack-security/',
  },
  {
    index: '03',
    name: 'Origin of Evil',
    meta: 'DOM XSS · postMessage',
    url: '/articles/origin-of-evil/',
  },
  {
    index: '04',
    name: 'Working on It',
    meta: 'API KEY · SCOPE',
    url: '/articles/working-on-it/',
  },
  {
    index: '05',
    name: 'The Crowd Leech',
    meta: 'GRAYWARE · SCRAPING',
    url: '/articles/the-crowd-leech/',
  },
  {
    index: '06',
    name: 'No Light',
    meta: 'LIBC HOOK · RASP BYPASS',
    url: '/articles/no-light/',
  },
  {
    index: '07',
    name: 'MA-INDAR',
    meta: 'CELL BROADCAST · TRUST',
    url: '/articles/can-ma-indar-alerts-be-faked/',
  },
  {
    index: '08',
    name: 'Unversioned',
    meta: 'CVE-2026-79361 · RBP',
    url: '/articles/unversioned/',
  },
];

const SelectedWork = memo(function SelectedWork() {
  return (
    <section className="content-block work-block" aria-labelledby="blogs-heading">
      <div className="work-wrapper">
        <h2 className="work-header" id="blogs-heading">BLOGS</h2>
        {ARTICLES.map((article) => (
          <a key={article.url} className="work-row" href={article.url}>
            <div className="work-line">
              <span className="work-index">{article.index}</span>
              <span className="work-name">{article.name}</span>
              <span className="work-leader"></span>
              <span className="work-meta">{article.meta}</span>
            </div>
          </a>
        ))}
        <a className="work-row" href="/articles/">
          <div className="work-line">
            <span className="work-index">··</span>
            <span className="work-name">All case files</span>
            <span className="work-leader"></span>
            <span className="work-meta">INDEX · RSS</span>
          </div>
        </a>
      </div>
    </section>
  );
});

const ReadingCorner = memo(function ReadingCorner({ lampOn, setLampOn }: { lampOn: boolean; setLampOn: (v: boolean) => void }) {
  const [catPhase, setCatPhase] = useState<'sitstart' | 'stand' | 'walk' | 'sitdown' | 'sit'>('sitstart');
  const b = lampOn ? 1 : 0;
  // Physics: the lamp lights ONLY what light can reach. No global boost —
  // moon, stars, window stay night-dim whether the lamp is on or off.
  const s = (o: number) => `rgba(255,255,255,${o})`;
  // Objects inside the beam get lit (open book); brightness ~2.4x, capped.
  const lit = (o: number) => (lampOn ? Math.min(1, o * 2.4) : o);

  // preload + decode both strips BEFORE first paint of the cat —
  // otherwise she pops in a beat after the scene renders (the glitch)
  const [stripsReady, setStripsReady] = useState(false);
  // Choreography: sit (0.5s) -> stand up -> walk (8s) -> sit down -> sit.
  // Timer fallbacks guard against missed onAnimationEnd events.
  useEffect(() => {
    if (!stripsReady) return;
    const timings: Record<string, [string, number]> = {
      sitstart: ['stand', 500],
      stand: ['walk', 1100],
      walk: ['sitdown', 8600],
      sitdown: ['sit', 1100],
    };
    const next = timings[catPhase];
    if (!next) return;
    const t = setTimeout(() => setCatPhase(next[0] as typeof catPhase), next[1]);
    return () => clearTimeout(t);
  }, [catPhase, stripsReady]);
  useEffect(() => {
    Promise.all(['/cat/walk-start2.png', '/cat/sitting.png', '/cat/standup.png', '/cat/sitdown.png'].map((src) => new Promise<void>((res) => {
      const i = new Image();
      i.src = src;
      i.onload = i.onerror = () => res();
      if (i.decode) i.decode().then(() => res(), () => res());
    }))).then(() => setStripsReady(true));
  }, []);

  const armClass = `lamp-arm${lampOn ? ' lamp-arm--lit' : ''}`;

  return (
    <div className="content-block reading-corner">
      <style>{`
        /* One continuous Pixar-style motion: anticipation -> sweep ->
           overshoot -> damped spring settle. No phase swaps, no restarts. */
        @keyframes lampMove {
          0%, 8%   { transform: rotate(0deg); }
          15%      { transform: rotate(-4.5deg); }   /* anticipation: pull back */
          21%      { transform: rotate(-2deg); }     /* release into the sweep */
          52%      { transform: rotate(34deg); }     /* main sweep, accelerating */
          59%      { transform: rotate(39deg); }     /* overshoot past target */
          68%      { transform: rotate(32deg); }     /* spring back */
          76%      { transform: rotate(36deg); }     /* damped oscillation */
          84%      { transform: rotate(34.5deg); }
          100%     { transform: rotate(35deg); }     /* rest, lamp aimed at desk */
        }
        /* The pool lives ON the desk and slides to where the beam points —
           it never rotates through the air. Mirrors the arm timeline. */
        @keyframes poolMove {
          0%, 8%   { transform: translateX(0px); }
          15%      { transform: translateX(5px); }
          21%      { transform: translateX(2px); }
          52%      { transform: translateX(-40px); }
          59%      { transform: translateX(-45px); }
          68%      { transform: translateX(-37px); }
          76%      { transform: translateX(-42px); }
          84%      { transform: translateX(-40px); }
          100%     { transform: translateX(-41px); }
        }
        .pool {
          will-change: transform;
          transition: transform 0.9s cubic-bezier(0.34, 1.3, 0.64, 1);
        }
        .pool--lit {
          animation: poolMove 5.5s cubic-bezier(0.33, 0, 0.2, 1) forwards;
          transition: none;
        }
        /* Filament breathing: subtle, alive, not a strobe */
        .cone--lit {
          animation: coneFlicker 7s ease-in-out infinite;
        }
        @keyframes coneFlicker {
          0%, 100% { opacity: 1; }
          31% { opacity: 0.96; }
          34% { opacity: 1; }
          67% { opacity: 0.93; }
          69% { opacity: 0.99; }
          71% { opacity: 0.97; }
        }
        /* Dust drifts upward through the beam */
        .dust circle {
          animation: dustDrift 6s ease-in-out infinite;
        }
        .dust circle:nth-child(2) { animation-duration: 4.5s; animation-delay: -1.2s; }
        .dust circle:nth-child(3) { animation-duration: 7.5s; animation-delay: -3s; }
        .dust circle:nth-child(4) { animation-duration: 5.2s; animation-delay: -2s; }
        .dust circle:nth-child(5) { animation-duration: 6.8s; animation-delay: -4s; }
        @keyframes dustDrift {
          0%   { transform: translate(0, 0); opacity: 0.2; }
          50%  { transform: translate(2px, -14px); opacity: 1; }
          100% { transform: translate(-1px, -28px); opacity: 0; }
        }
        .lamp-arm {
          transform-origin: 360px 175px;
          transform: rotate(0deg);
          will-change: transform;
          transition: transform 0.9s cubic-bezier(0.34, 1.3, 0.64, 1); /* springy return on off */
        }
        .lamp-arm--lit {
          animation: lampMove 5.5s cubic-bezier(0.33, 0, 0.2, 1) forwards;
          transition: none;
        }
        /* Shadow cat — CPU-baked silhouette from DreamNoms "Somali Cat Animated v1.2" (CC BY 4.0) */
        .cat-walker {
          will-change: transform;
          transform: translateX(-16.5px);
        }
        .cat-walker.playing {
          animation: catCross 8s linear both;
        }
        @keyframes catCross {
          from { transform: translateX(-16.5px); }
          to { transform: translateX(188.5px); }
        }
        /* Hard cuts only — poses at seams are minimized by frame choice
           (walk starts at the frame closest to standing, ends at the frame
           closest to sitdown's first pose). No fades: a crossfade reads
           as a translucent double cat. */
        .cat-sprite.off { opacity: 0; }
        /* The reordered walk strip starts on the gait pose closest to the
           final stand pose. Infinite loops may wrap -756px back to 0px. */
        .cat-sprite--walk.playing {
          will-change: transform;
          animation: catWalkFrames 0.95049s steps(12) infinite;
        }
        @keyframes catWalkFrames {
          from { transform: translateX(0); }
          to { transform: translateX(-756px); }
        }
        /* One-shot strips must NOT finish at -756px: that is one frame past
           a 12-frame sheet. Explicit step-end frames hold the valid final
           frame (-693px) instead of rendering a blank frame. */
        .cat-sprite--stand.playing {
          will-change: transform;
          animation: catStandFrames 0.9s step-end forwards;
        }
        .cat-sprite--sitdown.playing {
          will-change: transform;
          animation: catSitdownFrames 0.9s step-end forwards;
        }
        .cat-sprite--sit.playing {
          will-change: transform;
          animation: catSitFrames 1.5s steps(12) infinite;
        }
        @keyframes catStandFrames {
          0%      { transform: translateX(0); }
          8.333%  { transform: translateX(-63px); }
          16.667% { transform: translateX(-126px); }
          25%     { transform: translateX(-189px); }
          33.333% { transform: translateX(-252px); }
          41.667% { transform: translateX(-315px); }
          50%     { transform: translateX(-378px); }
          58.333% { transform: translateX(-441px); }
          66.667% { transform: translateX(-504px); }
          75%     { transform: translateX(-567px); }
          83.333% { transform: translateX(-630px); }
          91.667%, 100% { transform: translateX(-693px); }
        }
        @keyframes catSitdownFrames {
          0%      { transform: translateX(0); }
          8.333%  { transform: translateX(-63px); }
          16.667% { transform: translateX(-126px); }
          25%     { transform: translateX(-189px); }
          33.333% { transform: translateX(-252px); }
          41.667% { transform: translateX(-315px); }
          50%     { transform: translateX(-378px); }
          58.333% { transform: translateX(-441px); }
          66.667% { transform: translateX(-504px); }
          75%     { transform: translateX(-567px); }
          83.333% { transform: translateX(-630px); }
          91.667%, 100% { transform: translateX(-693px); }
        }
        @keyframes catSitFrames {
          from { transform: translateX(0); }
          to { transform: translateX(-756px); }
        }
        /* The beam redirects at ~1/3 of the arm angle: the pool slides
           along the desk, it never lifts off the surface. */
      `}</style>
      <svg
        viewBox="0 0 400 300"
        xmlns="http://www.w3.org/2000/svg"
        className="rc-svg"
        fill="none"
      >
        <defs>
            {/* Light physics: one radial gradient anchored at the bulb (325,152)
                handles BOTH inverse-square distance falloff AND feathered cone
                edges — the widening cone samples wider gradient rings. */}
            <radialGradient id="distFade" cx="325" cy="152" r="115" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="rgba(215,225,235,0.34)" />
              <stop offset="8%" stopColor="rgba(210,220,230,0.26)" />
              <stop offset="20%" stopColor="rgba(205,215,225,0.15)" />
              <stop offset="40%" stopColor="rgba(200,210,220,0.07)" />
              <stop offset="70%" stopColor="rgba(195,205,215,0.025)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
            {/* Desk pool: brightest at impact point, dissolving outward */}
            <radialGradient id="poolGrad" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="rgba(210,220,230,0.22)" />
              <stop offset="45%" stopColor="rgba(200,210,220,0.09)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
            {/* Volumetric scatter at the shade opening: stacked blurs */}
            <filter id="softGlow" x="-120%" y="-120%" width="340%" height="340%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="bloom" />
              <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="core" />
              <feMerge>
                <feMergeNode in="bloom" />
                <feMergeNode in="core" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            {/* Shade interior: underside catches the bulb light */}
            <linearGradient id="shadeGrad" x1="0.5" y1="1" x2="0.5" y2="0">
              <stop offset="0%" stopColor="rgba(210,220,230,0.28)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </linearGradient>
            {/* Right page catchlight: where the pool light lands on paper */}
            <linearGradient id="pageGlow" x1="0" y1="0.5" x2="1" y2="0.5">
              <stop offset="0%" stopColor="rgba(200,210,220,0)" />
              <stop offset="100%" stopColor="rgba(200,210,220,0.07)" />
            </linearGradient>
            <clipPath id="lightCone">
              <path d="M313 155 L288 258 L362 258 L343 155 Z" />
            </clipPath>
            {/* Local ambient: a faint sphere of light AROUND the lamp only,
                not a scene-wide wash */}
            <radialGradient id="irGlow" cx="330" cy="205" r="130" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="rgba(200,210,220,0.05)" />
              <stop offset="55%" stopColor="rgba(150,160,170,0.014)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
          </defs>
          {lampOn && <rect x="0" y="0" width="400" height="300" fill="url(#irGlow)" />}

        {/* Window frame */}
        <rect x="110" y="10" width="180" height="110" rx="4" stroke={s(0.3)} strokeWidth={1.2 + b * 0.3} />
        <line x1="200" y1="10" x2="200" y2="120" stroke={s(0.2)} strokeWidth={0.6 + b * 0.2} />
        <line x1="110" y1="65" x2="290" y2="65" stroke={s(0.2)} strokeWidth={0.6 + b * 0.2} />

        {/* Moon */}
        <circle cx="155" cy="42" r="18" stroke={s(0.35)} strokeWidth={1 + b * 0.4} />
        <circle cx="162" cy="37" r="15" fill="rgba(0,0,0,0.9)" stroke="none" />

        {/* Stars */}
        <circle cx="128" cy="28" r={1.5 + b * 0.5} fill={s(0.25)} stroke="none" />
        <circle cx="230" cy="25" r={1.2 + b * 0.5} fill={s(0.2)} stroke="none" />
        <circle cx="258" cy="48" r={1.5 + b * 0.5} fill={s(0.18)} stroke="none" />
        <circle cx="275" cy="32" r={1 + b * 0.5} fill={s(0.2)} stroke="none" />
        <circle cx="188" cy="35" r={1.5 + b * 0.5} fill={s(0.3)} stroke="none">
          <animate attributeName="opacity" values={lampOn ? "0.75;0.2;0.75" : "0.3;0.08;0.3"} dur="3s" repeatCount="indefinite" />
        </circle>
        <circle cx="245" cy="52" r={1.2 + b * 0.5} fill={s(0.25)} stroke="none">
          <animate attributeName="opacity" values={lampOn ? "0.7;0.15;0.7" : "0.25;0.06;0.25"} dur="4s" repeatCount="indefinite" />
        </circle>

        {/* Desk surface */}
        <line x1="10" y1="255" x2="390" y2="255" stroke={s(0.35)} strokeWidth={1.2 + b * 0.3} />

        {/* Plant */}
        <rect x="18" y="238" width="18" height="17" rx="1.5" stroke={s(0.2)} strokeWidth={0.8 + b * 0.3} />
        <line x1="27" y1="238" x2="27" y2="218" stroke={s(0.2)} strokeWidth={0.8 + b * 0.3} />
        <circle cx="27" cy="213" r="7" stroke={s(0.18)} strokeWidth={0.8 + b * 0.3} />
        <circle cx="20" cy="221" r="5.5" stroke={s(0.14)} strokeWidth={0.8 + b * 0.3} />
        <circle cx="34" cy="219" r="5" stroke={s(0.16)} strokeWidth={0.8 + b * 0.3} />

        {/* Stacked books — physical stack: exact contact (no sinking into
            each other), each volume tilted ~1° and offset like real wear */}
        <g transform="rotate(-0.8 102 245)">
          <rect x="70" y="237" width="65" height="16" rx="1.5" stroke={s(0.35)} strokeWidth={1 + b * 0.4} fill="none" />
          <line x1="82" y1="240" x2="82" y2="250" stroke={s(0.15)} strokeWidth={0.5 + b * 0.3} />
          <line x1="95" y1="240" x2="95" y2="250" stroke={s(0.15)} strokeWidth={0.5 + b * 0.3} />
          <line x1="108" y1="240" x2="108" y2="250" stroke={s(0.15)} strokeWidth={0.5 + b * 0.3} />
        </g>
        <g transform="rotate(0.6 101 229)">
          <rect x="65" y="221" width="72" height="16" rx="1.5" stroke={s(0.3)} strokeWidth={1 + b * 0.4} fill="none" />
          <line x1="88" y1="224" x2="88" y2="234" stroke={s(0.15)} strokeWidth={0.5 + b * 0.3} />
          <line x1="102" y1="224" x2="102" y2="234" stroke={s(0.15)} strokeWidth={0.5 + b * 0.3} />
        </g>
        <g transform="rotate(-1.1 97 213)">
          <rect x="68" y="205" width="58" height="16" rx="1.5" stroke={s(0.25)} strokeWidth={1 + b * 0.4} fill="none" />
          <line x1="85" y1="208" x2="85" y2="218" stroke={s(0.15)} strokeWidth={0.5 + b * 0.3} />
          <line x1="97" y1="208" x2="97" y2="218" stroke={s(0.15)} strokeWidth={0.5 + b * 0.3} />
          <line x1="109" y1="208" x2="109" y2="218" stroke={s(0.15)} strokeWidth={0.5 + b * 0.3} />
        </g>
        <g transform="rotate(0.9 99 197)">
          <rect x="63" y="189" width="72" height="16" rx="1.5" stroke={s(0.35)} strokeWidth={1 + b * 0.4} fill="none" />
          <line x1="88" y1="192" x2="88" y2="202" stroke={s(0.15)} strokeWidth={0.5 + b * 0.3} />
          <line x1="102" y1="192" x2="102" y2="202" stroke={s(0.15)} strokeWidth={0.5 + b * 0.3} />
        </g>

        {/* Coffee mug */}
        <rect x="170" y="240" width="24" height="15" rx="2.5" stroke={s(0.3)} strokeWidth={1 + b * 0.4} />
        <path d="M194 244 Q201 244 201 249 Q201 254 194 255" stroke={s(0.25)} strokeWidth={1 + b * 0.3} />

        {/* Steam */}
        <path d="M178 238 Q175 224 180 208" stroke={s(0.4)} strokeWidth={1 + b * 0.3}>
          <animate attributeName="opacity" values={lampOn ? "0.85;0.3;0.85" : "0.4;0.1;0.4"} dur="3s" repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values="0 0;-1 -5;0 0" dur="3s" repeatCount="indefinite" />
        </path>
        <path d="M186 236 Q183 222 188 206" stroke={s(0.35)} strokeWidth={1 + b * 0.3}>
          <animate attributeName="opacity" values={lampOn ? "0.8;0.25;0.8" : "0.35;0.08;0.35"} dur="3.5s" repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values="0 0;1 -6;0 0" dur="3.5s" repeatCount="indefinite" />
        </path>
        <path d="M182 237 Q185 226 181 210" stroke={s(0.3)} strokeWidth={0.8 + b * 0.3}>
          <animate attributeName="opacity" values={lampOn ? "0.75;0.15;0.75" : "0.3;0.05;0.3"} dur="4s" repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values="0 0;-2 -4;0 0" dur="4s" repeatCount="indefinite" />
        </path>

        {/* Open book — the one object inside the beam, so it gets lit;
            the right page additionally catches the desk pool glow */}
        <path d="M228 253 Q248 225 268 253" stroke={s(lit(0.35))} strokeWidth={1.2 + b * 0.4} fill="none" />
        <path d="M268 253 Q288 225 308 253" stroke={s(lit(0.35))} strokeWidth={1.2 + b * 0.4}
          fill={lampOn ? 'url(#pageGlow)' : 'none'} />
        <line x1="228" y1="253" x2="308" y2="253" stroke={s(lit(0.25))} strokeWidth={1 + b * 0.3} />
        <path d="M243 241 Q248 239.2 253 241" stroke={s(lit(0.2))} strokeWidth={0.5 + b * 0.3} fill="none" />
        <path d="M241 243 Q248 240.9 255 243" stroke={s(lit(0.18))} strokeWidth={0.5 + b * 0.3} fill="none" />
        <path d="M239 245 Q248 242.6 257 245" stroke={s(lit(0.16))} strokeWidth={0.5 + b * 0.3} fill="none" />
        <path d="M237 247 Q248 244.4 259 247" stroke={s(lit(0.14))} strokeWidth={0.5 + b * 0.3} fill="none" />
        <path d="M235 249 Q248 246.3 261 249" stroke={s(lit(0.12))} strokeWidth={0.5 + b * 0.3} fill="none" />
        <path d="M233 251 Q248 248.2 263 251" stroke={s(lit(0.1))} strokeWidth={0.5 + b * 0.3} fill="none" />
        <path d="M283 241 Q288 239.2 293 241" stroke={s(lit(0.2))} strokeWidth={0.5 + b * 0.3} fill="none" />
        <path d="M281 243 Q288 240.9 295 243" stroke={s(lit(0.18))} strokeWidth={0.5 + b * 0.3} fill="none" />
        <path d="M279 245 Q288 242.6 297 245" stroke={s(lit(0.16))} strokeWidth={0.5 + b * 0.3} fill="none" />
        <path d="M277 247 Q288 244.4 299 247" stroke={s(lit(0.14))} strokeWidth={0.5 + b * 0.3} fill="none" />
        <path d="M275 249 Q288 246.3 301 249" stroke={s(lit(0.12))} strokeWidth={0.5 + b * 0.3} fill="none" />
        <path d="M273 251 Q288 248.2 303 251" stroke={s(lit(0.1))} strokeWidth={0.5 + b * 0.3} fill="none" />

        {/* Shadow cat — silhouette sprite from DreamNoms "Somali Cat Animated v1.2", CC BY 4.0
            https://sketchfab.com/3d-models/somali-cat-animated-ver-12-e185c3fd92b64c32b4515a32b29252fc
            Walks the front desk edge, then sits between mug and open book */}
        <defs>
          <clipPath id="catWindow">
            <rect x="0" y="208" width="63" height="48" />
          </clipPath>
        </defs>
        {/* All five sprites mount ONCE and never unmount — phases flip
            visibility only, so no transition ever re-composites an image
            (that one-frame blank was the flash). */}
        {stripsReady && (
          <>
            <g transform="translate(-16.4,0)">
              <g clipPath="url(#catWindow)">
                <image className={`cat-sprite cat-sprite--sit${catPhase === 'sitstart' ? ' on' : ' off'}`} href="/cat/sitting.png" x="0" y="215.8" width="756" height="42" />
              </g>
            </g>
            <g className={`cat-walker${catPhase === 'walk' ? ' playing' : ''}`}
              onAnimationEnd={(e) => { if (e.animationName === 'catCross') setCatPhase('sitdown'); }}>
              <g clipPath="url(#catWindow)">
                {/* standup lives INSIDE the walker: at walk start its ghost
                    dissolves WHILE MOVING with her — a stationary ghost
                    lingering behind was the flicker */}
                <image
                  className={`cat-sprite cat-sprite--stand${catPhase === 'stand' ? ' playing on' : ' off'}`}
                  href="/cat/standup.png" x="0" y="215.8" width="756" height="42"
                  onAnimationEnd={(e) => { if (e.animationName === 'catStandFrames') setCatPhase('walk'); }}
                />
                <image className={`cat-sprite cat-sprite--walk${catPhase === 'walk' ? ' playing on' : ' off'}`} href="/cat/walk-start2.png" x="0" y="215.8" width="756" height="42" />
              </g>
            </g>
            <g transform="translate(188.5,0)">
              <g clipPath="url(#catWindow)">
                <image
                  className={`cat-sprite cat-sprite--sitdown${catPhase === 'sitdown' ? ' playing on' : ' off'}`}
                  href="/cat/sitdown.png" x="0" y="215.8" width="756" height="42"
                  onAnimationEnd={(e) => { if (e.animationName === 'catSitdownFrames') setCatPhase('sit'); }}
                />
                <image className={`cat-sprite cat-sprite--sit${catPhase === 'sit' ? ' playing on' : ' off'}`} href="/cat/sitting.png" x="0" y="215.8" width="756" height="42" />
              </g>
            </g>
          </>
        )}

        {/* Lamp */}
        <g
          role="button"
          tabIndex={0}
          aria-label={lampOn ? 'Turn reading lamp off' : 'Turn reading lamp on'}
          aria-pressed={lampOn}
          onClick={() => setLampOn(!lampOn)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setLampOn(!lampOn);
            }
          }}
          style={{ cursor: 'pointer' }}
        >
          <rect x="300" y="140" width="60" height="120" fill="transparent" stroke="none" />
          <ellipse cx="360" cy="253" rx="18" ry="3" stroke={s(0.4)} strokeWidth={1 + b * 0.4} />
          <line x1="360" y1="250" x2="360" y2="175" stroke={s(0.3)} strokeWidth={1 + b * 0.3} />
          <circle cx="360" cy="175" r="3" stroke={s(0.4)} strokeWidth={1 + b * 0.3} />
          {/* Physical arm + shade — the only parts that rotate */}
          <g className={armClass}>
            <line x1="360" y1="175" x2="325" y2="145" stroke={s(0.3)} strokeWidth={1 + b * 0.3} />
            <path d="M313 145 L338 145 L343 155 L308 155 Z" stroke={s(0.4)} strokeWidth={1 + b * 0.3}
              fill={lampOn ? 'url(#shadeGrad)' : 'none'}
            />
            {/* Diffuse scatter at the shade mouth — rides with the shade */}
            {lampOn && (
              <ellipse cx="325" cy="155" rx="16" ry="4"
                fill="rgba(210,220,230,0.14)" filter="url(#softGlow)"
                style={{ mixBlendMode: 'screen' }}
              />
            )}
            {/* Bulb line + IR dot at the shade opening */}
            <line x1="311" y1="155" x2="339" y2="155"
              stroke={lampOn ? "rgba(200,210,220,0.25)" : s(0.03)}
              strokeWidth={0.5 + b * 0.5}
            />
            {lampOn && (
              <circle cx="325" cy="150" r="2" fill="rgba(220,230,240,0.9)" stroke="none">
                <animate attributeName="opacity" values="0.9;0.3;0.9" dur="2s" repeatCount="indefinite" />
              </circle>
            )}
            {/* The cone hangs off the shade at FULL rotation — light comes
                from where the shade actually is. Ray texture + flicker
                keep it alive; dust drifts through it. */}
            <g clipPath="url(#lightCone)" style={{ mixBlendMode: 'screen' }}
              className={lampOn ? 'cone cone--lit' : 'cone'}>
              <path d="M308 155 L277 258 L374 258 L343 155 Z"
                fill={lampOn ? "url(#distFade)" : s(0.008)}
              />
              {lampOn && (
                <g className="dust">
                  <circle cx="318" cy="190" r="0.9" fill="rgba(220,228,238,0.5)" />
                  <circle cx="330" cy="215" r="0.6" fill="rgba(220,228,238,0.4)" />
                  <circle cx="322" cy="238" r="1.1" fill="rgba(220,228,238,0.35)" />
                  <circle cx="335" cy="248" r="0.7" fill="rgba(220,228,238,0.45)" />
                  <circle cx="312" cy="205" r="0.5" fill="rgba(220,228,238,0.4)" />
                </g>
              )}
            </g>
          </g>
          {/* The pool stays ON the desk surface, sliding to where the
              beam lands — separate from the rotating arm. */}
          <ellipse className={`pool${lampOn ? ' pool--lit' : ''}`} cx="325" cy="256" rx="46" ry="6"
            fill={lampOn ? "url(#poolGrad)" : s(0.012)} stroke="none"
            style={{ mixBlendMode: 'screen' }}
          >
            <animate attributeName="opacity" values="1;0.75;1" dur="5s" repeatCount="indefinite" />
          </ellipse>
        </g>
      </svg>
    </div>
  );
});

function isSleepTime(): boolean {
  const hour = new Date().getHours();
  return hour >= 23 || hour < 6;
}

function StatusWidget() {
  const uptime = useUptime(BIRTHDAY);
  // Deterministic initial value keeps prerendered HTML hydration-safe.
  const [isNightTime, setIsNightTime] = useState(false);

  useEffect(() => {
    const checkTime = () => setIsNightTime(isSleepTime());
    checkTime();
    const interval = setInterval(checkTime, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="widget-box sm status-widget">
      <div className="status-row">
        STATUS: {isNightTime ? (
          <span className="status-sleeping">SLEEPING</span>
        ) : (
          <span className="status-online">ONLINE</span>
        )}
      </div>
      <div className="status-row">
        UPTIME: <span className="uptime-value">{uptime}</span>
      </div>
    </div>
  );
}

// Listening widget, parked. Last.fm gated its read API behind Pro on
// 2026-12-01, so the live scrobble feed stays offline until access is
// sorted upstream. The box remains as an honest marker: no polling,
// no calls to the dead endpoint.
const FrequencyWidget = memo(function FrequencyWidget() {
  return (
    <div
      className="widget-box sm frequency-widget"
      title="Last.fm read API is Pro-gated since Dec 2026. Live feed returns when access is restored."
    >
      <div className="track-container">
        <div className="track-art-placeholder">
          <FiDisc aria-hidden="true" />
        </div>
        <div className="track-info">
          <div className="track-label">LAST.FM</div>
          <div className="track-status">MAINTENANCE</div>
        </div>
      </div>
    </div>
  );
});

const USDC_ADDRESS = '0x1b5f469149ca8118cd8f1c4ec2265fda9e7a8cd6';

const CryptoModal = memo(function CryptoModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const closeButtonRef = useDialogFocus<HTMLButtonElement>(isOpen, onClose);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) setCopied(false);
  }, [isOpen]);

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(USDC_ADDRESS);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="crypto-modal-header"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal-content crypto-modal">
        <div className="crypto-modal-topline">
          <div className="modal-header" id="crypto-modal-header">CRYPTO</div>
          <button ref={closeButtonRef} className="crypto-close" type="button" onClick={onClose} aria-label="Close crypto payment details">×</button>
        </div>

        <section className="crypto-qr-panel" aria-labelledby="binance-pay-label">
          <div className="crypto-label" id="binance-pay-label">BINANCE PAY QR</div>
          <img src="/binance-pay-qr.png" width="660" height="660" alt="Binance Pay QR code for saladin0x1" />
          <div className="crypto-hint">scan with the Binance app</div>
        </section>

        <div className="crypto-divider"><span>OR SEND DIRECTLY</span></div>

        <section className="crypto-wallet" aria-label="Direct USDC transfer details">
          <div className="crypto-fact"><span>ASSET</span><strong>USDC ONLY</strong></div>
          <div className="crypto-fact"><span>NETWORK</span><strong>BNB SMART CHAIN · BEP20</strong></div>
          <code className="crypto-address">
            <span className="crypto-address-edge">{USDC_ADDRESS.slice(0, 6)}</span>
            {USDC_ADDRESS.slice(6, -6)}
            <span className="crypto-address-edge">{USDC_ADDRESS.slice(-6)}</span>
          </code>
          <button className="crypto-copy" type="button" onClick={copyAddress}>{copied ? 'COPIED' : 'COPY ADDRESS'}</button>
        </section>
      </div>
    </div>
  );
});

// Spider jar: clicking the jar drops a coin for the resident spider. The
// payment tiles open PayPal or the QR plus direct USDC transfer details.
const SpiderJarWidget = memo(function SpiderJarWidget() {
  const MAX_COINS = 12;
  const [coins, setCoins] = useState<{ id: number; x: number; y: number }[]>([]);
  const [startled, setStartled] = useState(false);
  const [isCryptoOpen, setIsCryptoOpen] = useState(false);
  const startleTimer = useRef<number | undefined>(undefined);
  const cryptoTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => () => {
    if (startleTimer.current) clearTimeout(startleTimer.current);
  }, []);

  const closeCryptoModal = () => {
    setIsCryptoOpen(false);
    cryptoTriggerRef.current?.focus();
  };

  const dropCoin = () => {
    setStartled(true);
    if (startleTimer.current) clearTimeout(startleTimer.current);
    startleTimer.current = window.setTimeout(() => setStartled(false), 700);
    setCoins((prev) => {
      if (prev.length >= MAX_COINS) return prev;
      const id = prev.length === 0 ? 1 : Math.max(...prev.map((c) => c.id)) + 1;
      const x = 62 + Math.random() * 28;
      const y = 71 - prev.length * 2.4;
      return [...prev, { id, x, y }];
    });
  };

  return (
    <>
      <div className="widget-box md spider-jar">
      <h2 className="work-header">SPIDER JAR</h2>
      <svg
        viewBox="0 0 160 84"
        className="jar-svg"
        role="button"
        tabIndex={0}
        aria-label="Drop a coin into the spider jar"
        onClick={dropCoin}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            dropCoin();
          }
        }}
      >
        <defs>
          <clipPath id="jar-interior-clip">
            <path d="M52 13 V20 Q48 25 48 32 V68 Q48 76 56 76 H96 Q104 76 104 68 V32 Q104 25 100 20 V13 Z" />
          </clipPath>
        </defs>

        {/* Mason jar: screw band with thread ridges, open mouth so
            coins can enter, curved shoulder into the body, hairline glass */}
        <path
          d="M44 4H108 M44 4V13 M108 4V13 M44 13H52 M108 13H100 M52 13V20Q48 25 48 32V68Q48 76 56 76H96Q104 76 104 68V32Q104 25 100 20V13"
          fill="none"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="1"
        />
        <path d="M47 7H105 M47 10H105" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="0.5" />
        <line x1="56" y1="36" x2="56" y2="52" stroke="rgba(255,255,255,0.09)" strokeWidth="1" />
        <line x1="61" y1="58" x2="61" y2="70" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />

        {/* Corner-fan web: six supports and fifteen woven silk courses,
            clipped to the jar interior so no strand crosses the glass. */}
        <g clipPath="url(#jar-interior-clip)" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M91 29Q85 21 78 14 M91 29Q88 21 85 14 M91 29Q92 21 93 14 M91 29Q96 23 100 19 M91 29Q97 28 102.5 28 M91 29Q98 34 103 39"
            stroke="rgba(255,255,255,0.21)"
            strokeWidth="0.48"
          />
          <path
            d="M86.3 23.6Q87.5 22.8 88.8 23.6Q90.2 22.8 91.7 23.6Q93.1 23.7 94.2 25.4Q95.4 26.6 95.1 28.6Q96 30.6 95.3 32.6 M84.2 21.2Q86 20.2 87.9 21.2Q89.9 20.1 92 21.2Q94 21.5 95.7 23.8Q97.2 25.7 97 28.5Q98 31.4 97.2 34.2 M82.2 18.8Q84.5 17.7 86.9 18.8Q89.6 17.6 92.4 18.8Q95 19.2 97.1 22.2Q99.1 24.7 98.8 28.3Q100.1 32.1 99.2 35.8 M80.1 16.4Q83 14.9 86 16.4Q89.2 14.8 92.7 16.4Q96 16.9 98.6 20.6Q101 23.7 100.7 28.2Q102.2 33 101.1 37.4"
            stroke="rgba(255,255,255,0.17)"
            strokeWidth="0.34"
          />
          <path
            d="M87.4 24.8Q88.4 24.1 89.3 24.8Q90.4 24.1 91.6 24.8Q92.7 25 93.5 26.2Q94.4 27.2 94.3 28.7Q94.9 30 94.4 31.8 M85.3 22.4Q86.8 21.5 88.4 22.4Q90.1 21.4 91.9 22.4Q93.5 22.7 95 24.6Q96.3 26.2 96.1 28.6Q97 31 96.3 33.4 M83.2 20Q85.2 18.9 87.4 20Q89.7 18.8 92.2 20Q94.5 20.4 96.4 23Q98.1 25.2 97.9 28.4Q99 31.7 98.2 35 M81.1 17.6Q83.8 16.3 86.4 17.6Q89.4 16.2 92.5 17.6Q95.4 18.1 97.8 21.4Q100 24.2 99.7 28.2Q101.1 32.5 100.1 36.6"
            stroke="rgba(255,255,255,0.11)"
            strokeWidth="0.22"
          />
          <path
            d="M86.8 24.2Q88 23.5 89.1 24.2Q90.3 23.4 91.6 24.2Q92.9 24.4 93.9 25.8Q94.8 27 94.7 28.7Q95.4 30.4 94.8 32.2 M85.8 23Q87.2 22.2 88.6 23Q90.1 22.1 91.8 23Q93.3 23.3 94.6 25Q95.8 26.4 95.6 28.6Q96.4 30.8 95.8 33 M84.8 21.8Q86.4 20.9 88.1 21.8Q90 20.8 92 21.8Q93.8 22.1 95.3 24.2Q96.7 25.9 96.5 28.5Q97.5 31.1 96.8 33.8 M83.7 20.6Q85.7 19.5 87.6 20.6Q89.8 19.4 92.1 20.6Q94.3 21 96 23.4Q97.7 25.4 97.4 28.4Q98.6 31.5 97.7 34.6 M82.7 19.4Q84.9 18.2 87.2 19.4Q89.6 18.1 92.3 19.4Q94.7 19.8 96.8 22.6Q98.6 24.9 98.4 28.4Q99.7 31.8 98.7 35.4 M81.6 18.2Q84.2 16.9 86.7 18.2Q89.5 16.8 92.4 18.2Q95.2 18.7 97.5 21.8Q99.6 24.4 99.3 28.3Q100.7 32.2 99.6 36.2 M80.6 17Q83.4 15.6 86.2 17Q89.4 15.5 92.6 17Q95.7 17.5 98.2 21Q100.5 23.9 100.2 28.2Q101.7 32.6 100.6 37"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="0.18"
          />
        </g>

        {/* Spider on his thread, swaying; startles when a coin lands */}
        <g className={`jar-sway${startled ? ' jar-startle' : ''}`}>
          <line x1="76" y1="13" x2="76" y2="42" stroke="rgba(255,255,255,0.3)" strokeWidth="0.6" />
          <g fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="0.7">
            <circle cx="76" cy="46" r="3" fill="#0a0a0a" />
            <path d="M73 45L69 42L66 44 M73 46L68 45L64 48 M73 47L69 48L65 51 M74 48L71 52L68 55 M79 45L83 42L86 44 M79 46L84 45L88 48 M79 47L83 48L87 51 M78 48L81 52L84 55" />
          </g>
        </g>

        {/* Coins: dropped by hand, stacked from the jar floor */}
        {coins.map((c) => (
          <circle
            key={c.id}
            className="jar-coin"
            cx={c.x}
            cy={c.y}
            r="3.4"
            style={{ '--from': `${-(c.y + 14)}px` } as React.CSSProperties}
          />
        ))}
      </svg>
      <div className="jar-links">click the jar · he keeps what lands</div>
      <div className="jar-tiles">
        <a className="jar-tile" href="https://paypal.me/saladin0x1" target="_blank" rel="noopener noreferrer">
          <FaPaypal aria-hidden="true" />
          <span>PAYPAL</span>
        </a>
        <button ref={cryptoTriggerRef} className="jar-tile" type="button" onClick={() => setIsCryptoOpen(true)}>
          <SiCircle aria-hidden="true" />
          <span>USDC</span>
        </button>
      </div>
      </div>
      <CryptoModal isOpen={isCryptoOpen} onClose={closeCryptoModal} />
    </>
  );
});

// Research wishlist.
const WISHLIST_ITEMS = [
  { name: 'RF bench', detail: 'shielding · SDRs · TX/RX hardware' },
  { name: 'Apple test hardware', detail: 'Macs · devices across Apple platforms' },
  { name: 'Android test hardware', detail: 'phones · debugging equipment' },
  { name: 'Open-source time', detail: 'fixes · tools · upstream contributions' },
];

const WishlistWidget = memo(function WishlistWidget() {
  return (
    <div className="widget-box md wishlist-widget">
      <h2 className="work-header">WISHLIST</h2>
      {WISHLIST_ITEMS.map((item) => (
        <div key={item.name} className="wishlist-item">
          <span className="wishlist-marker" aria-hidden="true"></span>
          <div>
            <div className="wishlist-name">{item.name}</div>
            <div className="wishlist-detail">{item.detail}</div>
          </div>
        </div>
      ))}
    </div>
  );
});

// State of Sec Morocco 2026: the project row goes to stateofsec.ma,
// the two outputs under it go to their Zenodo DOIs.
const RESEARCH_SITE_URL = 'https://stateofsec.ma';
const RESEARCH_PAPER_URL = 'https://doi.org/10.5281/zenodo.23947850';
const RESEARCH_DATA_URL = 'https://doi.org/10.5281/zenodo.24337485';

const ResearchWidget = memo(function ResearchWidget() {
  return (
    <div className="widget-box md research-widget">
      <h2 className="work-header">RESEARCH</h2>
      <div className="work-line">
        <span className="work-index">01</span>
        <a className="research-name-link" href={RESEARCH_SITE_URL} target="_blank" rel="noopener noreferrer">
          <span className="work-name">SEC MA 2026</span>
        </a>
        <span className="work-leader"></span>
        <span className="work-meta">FIELDWORK · 2026</span>
      </div>
      <div className="work-detail">
        <a href={RESEARCH_PAPER_URL} target="_blank" rel="noopener noreferrer">white paper</a>
        <span className="work-detail-sep">·</span>
        <a href={RESEARCH_DATA_URL} target="_blank" rel="noopener noreferrer">data</a>
      </div>
    </div>
  );
});

// Email picker: Esc and backdrop close; focus moves to the first option on
// open and returns to the MAIL trigger on close, so keyboard users never
// lose their place. Dialog semantics per WAI-ARIA.
const EmailModal = memo(function EmailModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const firstOptionRef = useDialogFocus<HTMLAnchorElement>(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="email-modal-header"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal-content">
        <div className="modal-header" id="email-modal-header">SELECT EMAIL TYPE</div>
        <div className="modal-options">
          <a ref={firstOptionRef} href="mailto:0x1@saladin.su" className="modal-option">
            <div className="modal-option-label">PERSONAL</div>
            <div className="modal-option-value">0x1@saladin.su</div>
          </a>
          <a href="mailto:salaheddine.elouali@emsi-edu.ma" className="modal-option">
            <div className="modal-option-label">ACADEMIC</div>
            <div className="modal-option-value">salaheddine.elouali@emsi-edu.ma</div>
          </a>
        </div>
      </div>
    </div>
  );
});

const SocialGrid = memo(function SocialGrid() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const mailRef = useRef<HTMLAnchorElement>(null);
  const closeMailModal = () => {
    setIsModalOpen(false);
    // Return focus to the trigger so the tab order never resets.
    mailRef.current?.focus();
  };

  return (
    <>
      <div className="widget-box social-widget">
        <div className="btn-grid">
          {SOCIAL_LINKS.map((social, index) => {
            const isMail = social.label === 'MAIL';
            return (
              <a
                key={index}
                ref={isMail ? mailRef : undefined}
                href={social.url}
                target={isMail ? undefined : '_blank'}
                rel={isMail ? undefined : 'noopener noreferrer'}
                className="social-link"
                aria-label={social.label === 'INSTA' ? 'Instagram' : social.label}
                onClick={isMail ? (e) => { e.preventDefault(); setIsModalOpen(true); } : undefined}
              >
                <div className="btn-sq">
                  <social.icon aria-hidden="true" />
                  <span>{social.label}</span>
                </div>
              </a>
            );
          })}
        </div>
      </div>
      <EmailModal isOpen={isModalOpen} onClose={closeMailModal} />
    </>
  );
});

// Decorative underscore field: one node, CSS gradient (see .dashfill).
// Same look as the old 18 divs of "_ " text at zero text bytes.
const BottomFiller = memo(function BottomFiller() {
  return <div className="content-block bottom-filler dashfill" aria-hidden="true" />;
});

const Footer = memo(function Footer() {
  return <footer className="footer">2003-2026</footer>;
});

function LeftColumn() {
  const [lampOn, setLampOn] = useState(false);
  return (
    <section className="left-col" aria-label="Profile and writing">
      <ProfileRow lampOn={lampOn} />
      <SelectedWork />
      <ReadingCorner lampOn={lampOn} setLampOn={setLampOn} />
    </section>
  );
}

function RightColumn() {
  return (
    <aside className="right-col" aria-label="Status and links">
      <StatusWidget />
      <FrequencyWidget />
      <ResearchWidget />
      <SocialGrid />
      <SpiderJarWidget />
      <WishlistWidget />
      <BottomFiller />
      <Footer />
    </aside>
  );
}

export function App() {
  return (
    <main className="wireframe-container">
      <LeftColumn />
      <RightColumn />
    </main>
  );
}

// --- Mount / hydrate ---

if (typeof document !== 'undefined') {
  const root = document.getElementById('root');
  if (root) {
    if (root.hasChildNodes()) ReactDOM.hydrateRoot(root, <App />);
    else ReactDOM.createRoot(root).render(<App />);
  }
}
