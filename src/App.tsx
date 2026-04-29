import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion, useScroll, useTransform, useSpring, useMotionValue, useMotionValueEvent } from 'framer-motion';
import { Flame, Clock, Award, Leaf, Droplets, Hexagon, ArrowUpRight, MapPin, Phone, Mail } from 'lucide-react';

/* ─── Noise Texture (Atmosphere) ─── */
const StaticNoise = () => (
  <div
    className="pointer-events-none fixed inset-0 z-0 opacity-[0.035]"
    style={{
      backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
    }}
  />
);

/* ─── Dynamic Lighting (follows mouse) ─── */
function DynamicLighting({ mouseX, mouseY }: { mouseX: any; mouseY: any }) {
  const [bg, setBg] = useState(
    'radial-gradient(ellipse 60% 60% at 50% 50%, rgba(0,240,255,0.12) 0%, rgba(255,0,85,0.04) 40%, transparent 70%)'
  );

  useMotionValueEvent(mouseX, 'change', () => {
    const mx = mouseX.get();
    const my = mouseY.get();
    const px = ((mx + 0.5) * 100).toFixed(1);
    const py = ((my + 0.5) * 100).toFixed(1);
    setBg(
      `radial-gradient(ellipse 60% 60% at ${px}% ${py}%, rgba(0,240,255,0.12) 0%, rgba(255,0,85,0.04) 40%, transparent 70%)`
    );
  });

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 mix-blend-screen transition-none"
      style={{ background: bg }}
    />
  );
}

/* ═══════════════════════════════════════
   MAIN APP / HERO SECTION
   ═══════════════════════════════════════ */
export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothMouseX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const smoothMouseY = useSpring(mouseY, { stiffness: 50, damping: 20 });

  /* Scroll */
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  /* 1. First the screen tilts to the other side (backwards) on scroll */
  const scrollRotateX = useTransform(scrollYProgress, [0, 0.3], [0, 60]);
  
  /* 2. Titles fade out slightly as it tilts */
  const titleOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0.3]);
  const titleY = useTransform(scrollYProgress, [0, 0.3], [0, -40]);

  /* 3. Pizza scales up ONLY AFTER the screen is fully tilted */
  const pizzaScale = useTransform(scrollYProgress, [0.3, 1], [1, 1.4]);
  
  /* 4. The explosion of ingredients happens ONLY AFTER the tilt */
  const explodeDistance = useTransform(scrollYProgress, [0.3, 1], [0, 1]);

  /* Mouse tilt - Amplificado para mais movimento */
  const mouseRotateX = useTransform(smoothMouseY, [-0.5, 0.5], [35, -35]);
  const mouseRotateY = useTransform(smoothMouseX, [-0.5, 0.5], [-35, 35]);

  /* Parallax Extra de Movimento no eixo X e Y */
  const mouseMoveX = useTransform(smoothMouseX, [-0.5, 0.5], [-50, 50]);
  const mouseMoveY = useTransform(smoothMouseY, [-0.5, 0.5], [-50, 50]);

  /* Combined: mouse tilt + scroll tilt */
  const rotateX = useTransform(() => mouseRotateX.get() + scrollRotateX.get());
  const rotateY = mouseRotateY;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      mouseX.set(e.clientX / window.innerWidth - 0.5);
      mouseY.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener('mousemove', handler);
    return () => window.removeEventListener('mousemove', handler);
  }, [mouseX, mouseY]);

  return (
    <main className="relative bg-background selection:bg-accent selection:text-black">
      <StaticNoise />
      <DynamicLighting mouseX={smoothMouseX} mouseY={smoothMouseY} />

      {/* ─── HERO SECTION ─── */}
      <div
        ref={containerRef}
        className="relative min-h-[110vh] overflow-hidden"
      >
        {/* ─── Sticky Hero Viewport ─── */}
        <div className="sticky top-0 h-screen w-full flex items-center justify-center overflow-hidden"
             style={{ perspective: '1800px' }}>
        
        {/* ─── 3D Screen Wrapper ─── */}
        <motion.div 
          className="w-full h-full absolute inset-0 flex items-center justify-center"
          style={{
            rotateX,
            rotateY,
            x: mouseMoveX,
            y: mouseMoveY,
            transformStyle: 'preserve-3d',
            transformOrigin: 'center center'
          }}
        >
          {/* ─── Titles at the Top ─── */}
          <motion.div
            className="absolute top-8 md:top-12 left-0 right-0 z-20 flex flex-col items-center pointer-events-none overflow-hidden"
            style={{ opacity: titleOpacity, y: titleY, transform: 'translateZ(50px)' }}
          >
            {/* Serif Title */}
            <motion.h1
              initial={{ y: 80, opacity: 0, filter: 'blur(16px)' }}
              animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="font-serif italic text-[clamp(3rem,10vw,10rem)] font-bold text-white/[0.06] whitespace-nowrap tracking-tighter select-none leading-none"
            >
              Cyber Tradição
            </motion.h1>
            {/* Outline Title */}
            <motion.h1
              initial={{ y: 60, opacity: 0, filter: 'blur(16px)' }}
              animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
              transition={{ duration: 1.2, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-[clamp(3rem,10vw,10rem)] font-black text-transparent whitespace-nowrap tracking-tighter uppercase select-none leading-none -mt-[0.35em]"
              style={{ WebkitTextStroke: '1.5px rgba(255,255,255,0.7)' }}
            >
              CYBER TRADIÇÃO
            </motion.h1>
          </motion.div>

          {/* ─── 3D Pizza Scene (bigger, centered-lower) ─── */}
          <motion.div
            className="relative z-10 w-[min(70vw,700px)] h-[min(70vw,700px)] mt-12 flex items-center justify-center"
            style={{
              scale: pizzaScale,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Pizza */}
            <motion.img
              src="/pizza.png"
              alt="Pizza Artesanal"
              className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_0_80px_rgba(255,120,0,0.3)]"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1.2, delay: 0.15, type: 'spring', bounce: 0.3 }}
              style={{
                transform: 'translateZ(20px)',
                maskImage: 'radial-gradient(circle at center, black 40%, transparent 72%)',
                WebkitMaskImage: 'radial-gradient(circle at center, black 40%, transparent 72%)',
              }}
            />

            {/* Exploding Cyber Nodes */}
            <CyberNode icon={<Droplets size={20} className="text-primary" />} angle={30} baseDistance={90} explodeDistance={explodeDistance} />
            <CyberNode icon={<Leaf size={20} className="text-emerald-400" />} angle={100} baseDistance={80} explodeDistance={explodeDistance} />
            <CyberNode icon={<Hexagon size={20} className="text-accent" />} angle={180} baseDistance={95} explodeDistance={explodeDistance} />
            <CyberNode icon={<Flame size={20} className="text-orange-500" />} angle={250} baseDistance={85} explodeDistance={explodeDistance} />
            <CyberNode icon={<Leaf size={20} className="text-emerald-400" />} angle={320} baseDistance={100} explodeDistance={explodeDistance} />

            {/* Orbiting Badges */}
            <OrbitingBadge icon={<Clock size={14} className="text-accent" />} label="48h Fermentação" offsetDeg={0} />
            <OrbitingBadge icon={<Flame size={14} className="text-primary" />} label="🔥 450°C" offsetDeg={120} />
            <OrbitingBadge icon={<Award size={14} className="text-yellow-400" />} label="Artesanal" offsetDeg={240} />
          </motion.div>

          {/* CTA */}
          <div className="absolute bottom-16 z-30 flex justify-center w-full" style={{ transform: 'translateZ(80px)' }}>
            <MagneticCTA />
          </div>

          {/* Scroll Indicator */}
          <motion.div
            className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2 }}
            style={{ transform: 'translateZ(80px)' }}
          >
            <span className="text-[10px] font-mono text-white/30 uppercase tracking-[0.3em]">Scroll</span>
            <motion.div
              className="w-px h-6 bg-gradient-to-b from-white/40 to-transparent"
              animate={{ scaleY: [1, 0.4, 1] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            />
          </motion.div>
        </motion.div>
      </div>
      </div>

      {/* ─── NEXT SECTIONS ─── */}
      <ExperienceSection />
      <SignatureMenuSection />
      <RitualSection />
      <FireWallSeparator />
      <ImpactFooter />
    </main>
  );
}

/* ═══════════════════════════════════════
   SUBCOMPONENTS
   ═══════════════════════════════════════ */

/* ─── Exploding Cyber Node (Replaces Emojis) ─── */
function CyberNode({
  icon,
  angle,
  baseDistance,
  explodeDistance,
}: {
  icon: React.ReactNode;
  angle: number;
  baseDistance: number;
  explodeDistance: any;
}) {
  const rad = (angle * Math.PI) / 180;
  const distance = useTransform(explodeDistance, [0, 1], [baseDistance, baseDistance + 150]);

  const x = useTransform(distance, (d) => Math.cos(rad) * d);
  const y = useTransform(distance, (d) => Math.sin(rad) * d);
  const scale = useTransform(explodeDistance, [0, 1], [1, 1.3]);

  return (
    <motion.div
      className="absolute flex items-center justify-center w-12 h-12 rounded-full glass border-[0.5px] border-white/20 shadow-[0_0_20px_rgba(0,240,255,0.15)]"
      style={{ x, y, scale, transform: 'translateZ(80px)' }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.6, type: 'spring', bounce: 0.5 }}
    >
      {icon}
    </motion.div>
  );
}

/* ─── Orbiting Glassmorphism Badge ─── */
function OrbitingBadge({
  icon,
  label,
  offsetDeg,
}: {
  icon: React.ReactNode;
  label: string;
  offsetDeg: number;
}) {
  const ORBIT_DURATION = 24;
  return (
    <motion.div
      className="absolute inset-0"
      style={{ rotate: offsetDeg }}
      animate={{ rotate: offsetDeg + 360 }}
      transition={{ duration: ORBIT_DURATION, repeat: Infinity, ease: 'linear' }}
    >
      {/* Badge positioned at the top of the orbit circle */}
      <motion.div
        className="absolute left-1/2 -translate-x-1/2 -top-10 flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap
                   bg-white/[0.04] backdrop-blur-xl border-[0.5px] border-white/[0.08] shadow-[0_4px_30px_rgba(0,0,0,0.4)]"
        style={{ rotate: -(offsetDeg) }}
        animate={{ rotate: -(offsetDeg + 360) }}
        transition={{ duration: ORBIT_DURATION, repeat: Infinity, ease: 'linear' }}
      >
        {icon}
        <span className="font-mono text-[11px] text-white/80 tracking-wider uppercase">{label}</span>
      </motion.div>
    </motion.div>
  );
}

/* ─── Magnetic Disruptive CTA ─── */
function MagneticCTA() {
  const ref = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const handleMouse = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = ref.current!.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    setPos({ x: dx * 0.35, y: dy * 0.35 });
  }, []);

  return (
    <motion.button
      ref={ref}
      onMouseMove={handleMouse}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setPos({ x: 0, y: 0 }); setHovered(false); }}
      animate={{ x: pos.x, y: pos.y, scale: hovered ? 1.15 : 1 }}
      transition={{ type: 'spring', stiffness: 180, damping: 12, mass: 0.1 }}
      whileTap={{ scale: 0.92 }}
      className="relative w-[120px] h-[120px] md:w-[140px] md:h-[140px] rounded-full flex items-center justify-center cursor-pointer group
                 bg-white/[0.03] backdrop-blur-xl border border-white/[0.08]
                 hover:border-accent/30 transition-colors duration-700"
    >
      {/* Ping pulse ring */}
      <span className="absolute inset-0 rounded-full border border-accent/30 animate-ping opacity-15" />

      {/* Glow on hover */}
      <motion.div
        className="absolute inset-0 rounded-full bg-gradient-to-br from-accent/15 to-primary/10"
        initial={{ opacity: 0 }}
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.4 }}
      />

      <span className="relative z-10 font-display font-bold text-base md:text-lg text-white group-hover:text-accent transition-colors duration-300 leading-tight text-center">
        Peça<br />Agora
      </span>
    </motion.button>
  );
}

/* ═══════════════════════════════════════
   EXPERIENCE SECTION (NEW)
   ═══════════════════════════════════════ */
function ExperienceSection() {
  return (
    <section className="relative w-full pt-12 pb-32 px-6 md:px-20 z-10 flex flex-col items-center bg-background min-h-screen">
      {/* Background massive text */}
      <div className="absolute inset-0 flex items-center justify-center overflow-hidden pointer-events-none opacity-[0.02]">
        <h2 className="font-display text-[25vw] font-black whitespace-nowrap">PROTOCOLO</h2>
      </div>

      <div className="max-w-7xl w-full relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          className="mb-24 md:w-1/2"
        >
          <h2 className="font-serif italic text-5xl md:text-7xl text-white mb-6">A Física do Sabor</h2>
          <p className="font-mono text-white/50 text-sm leading-relaxed uppercase tracking-widest">
            Não fazemos apenas pizzas. Nós re-engenheiramos a molécula da massa italiana através de precisão absoluta e tecnologia disruptiva.
          </p>
        </motion.div>

        {/* Disruptive Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          <FeatureCard 
            delay={0.1}
            title="Fermentação Algorítmica"
            desc="48 horas de maturação em câmara anecoica, com umidade e temperatura micro-ajustadas a cada 10ms por Inteligência Artificial."
            number="01"
            color="border-accent/40"
            yOffset="md:mt-0"
          />
          <FeatureCard
            delay={0.3}
            title="Fogo Quântico"
            desc="Fornos de lastro hiper-aquecidos a 450°C estabilizados com plasma térmico, projetados para leopard-spots perfeitos."
            number="02"
            color="border-primary/40"
            yOffset="md:mt-24"
          >
            <FlameEffect />
          </FeatureCard>
          <FeatureCard 
            delay={0.5}
            title="Colheita Sintética"
            desc="Manjericão e tomates San Marzano cultivados em fazendas verticais hidropônicas banhadas por luz neon-esmeralda contínua."
            number="03"
            color="border-white/20"
            yOffset="md:mt-48"
          />
        </div>
      </div>
    </section>
  );
}

function FeatureCard({ title, desc, number, color, delay, yOffset, children }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 80 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, delay, type: "spring" }}
      className={`relative glass p-10 rounded-3xl border ${color} hover:bg-white/[0.05] transition-colors duration-500 group ${yOffset} overflow-hidden`}
    >
      {children}
      <div className="absolute top-6 right-6 z-10 font-display font-black text-6xl text-white/[0.04] group-hover:text-white/10 transition-colors duration-500">
        {number}
      </div>
      <div className="relative z-10">
        <div className="w-12 h-px bg-white/30 mb-8 group-hover:bg-accent transition-colors duration-500" />
        <h3 className="font-display font-bold text-2xl text-white mb-4">{title}</h3>
        <p className="font-sans text-white/50 leading-relaxed text-sm">
          {desc}
        </p>
      </div>
    </motion.div>
  );
}

/* ─── Animated Fire Effect (CSS + Motion) ─── */
function FlameEffect() {
  const particles = [
    { left: '18%', delay: 0.0, duration: 2.4, size: 64 },
    { left: '32%', delay: 0.5, duration: 2.7, size: 80 },
    { left: '50%', delay: 0.2, duration: 2.2, size: 96 },
    { left: '68%', delay: 0.8, duration: 2.6, size: 72 },
    { left: '82%', delay: 0.35, duration: 2.5, size: 60 },
    { left: '42%', delay: 1.1, duration: 2.3, size: 70 },
  ];

  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      {/* Heat base glow */}
      <motion.div
        className="absolute inset-x-0 bottom-0 h-2/3"
        style={{
          background:
            'radial-gradient(ellipse at 50% 100%, rgba(255,120,0,0.55) 0%, rgba(255,40,0,0.18) 40%, transparent 70%)',
        }}
        animate={{ opacity: [0.7, 1, 0.65, 1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Hot white core */}
      <motion.div
        className="absolute left-1/2 -translate-x-1/2 bottom-0 w-40 h-28"
        style={{
          background:
            'radial-gradient(ellipse at 50% 100%, rgba(255,250,200,0.7) 0%, rgba(255,170,50,0.35) 40%, transparent 75%)',
          filter: 'blur(8px)',
        }}
        animate={{
          scaleY: [1, 1.18, 0.92, 1.12, 1],
          scaleX: [1, 0.94, 1.06, 0.97, 1],
        }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Rising flame particles */}
      {particles.map((p, i) => (
        <motion.div
          key={i}
          className="absolute bottom-0 rounded-full"
          style={{
            left: p.left,
            width: p.size,
            height: p.size,
            transform: 'translateX(-50%)',
            background:
              'radial-gradient(circle, rgba(255,225,140,0.95) 0%, rgba(255,120,30,0.55) 35%, rgba(255,40,0,0.2) 60%, transparent 75%)',
            filter: 'blur(10px)',
            mixBlendMode: 'screen',
          }}
          animate={{
            y: [0, -260],
            scale: [1.2, 0.35],
            opacity: [0, 1, 0.7, 0],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: 'easeOut',
          }}
        />
      ))}

      {/* Subtle smoke top */}
      <motion.div
        className="absolute inset-x-0 top-0 h-1/3"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.05) 0%, transparent 70%)',
        }}
        animate={{ opacity: [0.3, 0.6, 0.4] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}

/* ═══════════════════════════════════════
   SECTION 3 — SIGNATURE MENU (Horizontal Scroll-Jacking)
   ═══════════════════════════════════════ */
const PIZZAS = [
  {
    code: 'MGT-001',
    name: 'Margherita',
    tagline: 'Protocolo Original',
    desc: 'A tradição italiana reescrita em base molecular. Massa de 48h, mussarela de búfala fresca e manjericão hidropônico colhido sob luz neon.',
    price: '89',
    accent: 'from-emerald-400/25 via-emerald-400/5 to-transparent',
    dot: 'bg-emerald-400',
    image: '/pizza-margherita.png',
  },
  {
    code: 'DVL-002',
    name: 'Diavola',
    tagline: 'Algoritmo Picante',
    desc: 'Calabresa artesanal sobre fior di latte, finalizada com mel trufado e flocos de pimenta calabresa. Calibrada para 7.4 SHU.',
    price: '119',
    accent: 'from-primary/25 via-primary/5 to-transparent',
    dot: 'bg-primary',
    image: '/pizza-diavola.png',
  },
  {
    code: 'QTR-003',
    name: 'Quattro',
    tagline: 'Quatro Camadas Quânticas',
    desc: 'Mussarela, gorgonzola, provolone e parmesão fundidos em estratos térmicos a 450°C. Densidade láctea estabilizada.',
    price: '109',
    accent: 'from-yellow-300/25 via-yellow-300/5 to-transparent',
    dot: 'bg-yellow-300',
    image: '/pizza-quattro.png',
  },
  {
    code: 'FNG-004',
    name: 'Funghi',
    tagline: 'Coleta Sintética',
    desc: 'Mix de paris, shitake e portobello com lâminas de trufa branca e rúcula colhida na fazenda vertical interna.',
    price: '129',
    accent: 'from-accent/25 via-accent/5 to-transparent',
    dot: 'bg-accent',
    image: '/pizza-funghi.png',
  },
];

function SignatureMenuSection() {
  const ref = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  });

  /* Measure how far the track must travel so the last card's right edge meets viewport right */
  const [maxX, setMaxX] = useState(0);
  useEffect(() => {
    const update = () => {
      if (trackRef.current) {
        setMaxX(trackRef.current.scrollWidth - window.innerWidth);
      }
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  /* Translate flex track horizontally as user scrolls vertically */
  const x = useTransform(scrollYProgress, [0, 1], [0, -maxX]);

  return (
    <section ref={ref} className="relative h-[400vh] bg-background">
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-center">
        {/* Header */}
        <div className="absolute top-12 md:top-16 left-0 right-0 px-6 md:px-20 z-20 flex items-end justify-between pointer-events-none">
          <div>
            <span className="font-mono text-[11px] text-accent/70 tracking-[0.4em] uppercase block mb-3">
              // cardápio.exec
            </span>
            <h2 className="font-serif italic text-4xl md:text-6xl text-white leading-none">
              Assinaturas
            </h2>
          </div>
          <span className="hidden md:flex items-center gap-3 font-mono text-[11px] text-white/30 uppercase tracking-[0.3em] self-end">
            <span className="w-8 h-px bg-white/20" />
            scroll horizontal
          </span>
        </div>

        {/* Horizontal track */}
        <motion.div
          ref={trackRef}
          style={{ x }}
          className="flex gap-8 will-change-transform pl-[8vw] pr-[8vw]"
        >
          {PIZZAS.map((p, i) => (
            <PizzaCard key={p.code} pizza={p} index={i} />
          ))}
        </motion.div>

        {/* Progress bar */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20 flex items-center gap-4">
          <span className="font-mono text-[10px] text-white/30 uppercase tracking-[0.3em]">01</span>
          <div className="w-[260px] h-px bg-white/10 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-accent to-primary origin-left"
              style={{ scaleX: scrollYProgress }}
            />
          </div>
          <span className="font-mono text-[10px] text-white/30 uppercase tracking-[0.3em]">04</span>
        </div>
      </div>
    </section>
  );
}

function PizzaCard({ pizza, index }: { pizza: typeof PIZZAS[number]; index: number }) {
  return (
    <motion.div
      whileHover={{ y: -10 }}
      transition={{ type: 'spring', stiffness: 200, damping: 18 }}
      className="shrink-0 w-[82vw] md:w-[58vw] h-[72vh] relative rounded-[32px] overflow-hidden glass border border-white/10 group"
    >
      {/* Accent gradient backdrop */}
      <div className={`absolute inset-0 bg-gradient-to-br ${pizza.accent} opacity-70 group-hover:opacity-100 transition-opacity duration-700`} />

      {/* Grid lines */}
      <div className="absolute inset-0 opacity-[0.04] [background:repeating-linear-gradient(0deg,transparent_0_60px,white_60px_61px),repeating-linear-gradient(90deg,transparent_0_60px,white_60px_61px)]" />

      {/* Pizza Image */}
      <div className="absolute -right-[15%] md:-right-[5%] top-1/2 -translate-y-1/2 w-[75%] md:w-[50%] h-[100%] pointer-events-none flex items-center justify-center">
        <motion.img 
          src={pizza.image}
          alt={pizza.name}
          className="w-full h-full object-contain mix-blend-screen opacity-90 group-hover:scale-110 group-hover:rotate-[15deg] transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{
            maskImage: 'radial-gradient(circle at center, black 40%, transparent 72%)',
            WebkitMaskImage: 'radial-gradient(circle at center, black 40%, transparent 72%)',
          }}
        />
      </div>

      {/* Content */}
      <div className="relative h-full p-8 md:p-14 flex flex-col justify-between">
        {/* Top row */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className={`w-2 h-2 rounded-full ${pizza.dot} shadow-[0_0_12px_currentColor]`} />
            <span className="font-mono text-[11px] text-white/50 tracking-[0.25em] uppercase">{pizza.code}</span>
          </div>
          <span className="font-display font-black text-7xl md:text-[10rem] text-white/[0.05] leading-none -mt-2 select-none">
            0{index + 1}
          </span>
        </div>

        {/* Center: name */}
        <div className="max-w-xl">
          <span className="font-mono text-[10px] text-white/60 tracking-[0.3em] uppercase block mb-3">
            {pizza.tagline}
          </span>
          <h3 className="font-serif italic text-6xl md:text-8xl text-white leading-[0.9] mb-6 tracking-tight">
            {pizza.name}
          </h3>
          <p className="font-sans text-white/55 leading-relaxed text-sm md:text-base max-w-md">
            {pizza.desc}
          </p>
        </div>

        {/* Bottom: price + CTA */}
        <div className="flex items-end justify-between">
          <div>
            <span className="font-mono text-[10px] text-white/40 uppercase tracking-[0.25em] block mb-1">
              a partir de
            </span>
            <span className="font-display font-black text-4xl md:text-5xl text-white">
              R$ {pizza.price}
            </span>
          </div>
          <button className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-white/60 hover:text-accent transition-colors duration-300">
            adicionar
            <ArrowUpRight size={14} className="group-hover:rotate-12 transition-transform" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════
   SECTION 4 — RITUAL (Vertical Timeline)
   ═══════════════════════════════════════ */
const RITUAL_STEPS = [
  {
    num: '01',
    title: 'Inicialize',
    desc: 'Acesse o terminal de pedidos. Selecione seu protocolo de sabor entre quatro assinaturas calibradas.',
  },
  {
    num: '02',
    title: 'Configure',
    desc: 'Personalize cada parâmetro: extras, modificadores, intensidade térmica. Cada escolha é uma variável.',
  },
  {
    num: '03',
    title: 'Compile',
    desc: 'O algoritmo de fermentação inicia. 48 horas de maturação em câmara anecoica antes do plasma a 450°C.',
  },
  {
    num: '04',
    title: 'Receba',
    desc: 'Entrega isotérmica em até 30 minutos, mantida a 60°C exatos. Como saiu do forno de plasma.',
  },
];

function RitualSection() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const lineHeight = useTransform(scrollYProgress, [0.1, 0.85], ['0%', '100%']);

  return (
    <section ref={ref} className="relative w-full px-6 md:px-20 py-32 md:py-44 bg-background overflow-hidden">
      {/* Massive background label */}
      <div className="absolute top-16 left-0 right-0 flex justify-center pointer-events-none opacity-[0.025]">
        <h2 className="font-display text-[22vw] font-black tracking-tighter leading-none whitespace-nowrap">
          RITUAL
        </h2>
      </div>

      <div className="relative max-w-5xl mx-auto z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="mb-32 text-center"
        >
          <span className="font-mono text-[11px] text-primary/80 tracking-[0.4em] uppercase block mb-4">
            /* sequência operacional */
          </span>
          <h2 className="font-serif italic text-5xl md:text-7xl text-white mb-6 leading-tight">
            Quatro Atos.
          </h2>
          <p className="font-sans text-white/50 max-w-md mx-auto leading-relaxed">
            Da seleção à entrega, um protocolo em quatro etapas precisas. Sem improvisos.
          </p>
        </motion.div>

        {/* Timeline */}
        <div className="relative">
          {/* Static rail */}
          <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px bg-white/10 -translate-x-1/2" />
          {/* Animated rail */}
          <motion.div
            className="absolute left-6 md:left-1/2 top-0 w-px bg-gradient-to-b from-accent via-primary to-accent -translate-x-1/2 origin-top shadow-[0_0_18px_rgba(0,240,255,0.5)]"
            style={{ height: lineHeight }}
          />

          <div className="space-y-28 md:space-y-40">
            {RITUAL_STEPS.map((s, i) => (
              <RitualStep key={s.num} step={s} index={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function RitualStep({ step, index }: { step: typeof RITUAL_STEPS[number]; index: number }) {
  const isLeft = index % 2 === 0;
  return (
    <motion.div
      initial={{ opacity: 0, y: 80 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-150px' }}
      transition={{ duration: 0.9, type: 'spring', bounce: 0.18 }}
      className={`relative flex items-start ${isLeft ? 'md:flex-row' : 'md:flex-row-reverse'}`}
    >
      {/* Content card */}
      <div className={`pl-16 md:pl-0 md:w-1/2 ${isLeft ? 'md:pr-24 md:text-right' : 'md:pl-24'}`}>
        <span className="font-mono text-[11px] text-white/40 uppercase tracking-[0.35em] block mb-3">
          Etapa · {step.num}
        </span>
        <h3 className="font-display font-black text-4xl md:text-6xl text-white mb-5 tracking-tight leading-none">
          {step.title}
        </h3>
        <p className={`font-sans text-white/55 leading-relaxed text-base max-w-md ${isLeft ? 'md:ml-auto' : ''}`}>
          {step.desc}
        </p>
      </div>

      {/* Center node */}
      <div className="absolute left-6 md:left-1/2 top-3 -translate-x-1/2 z-10">
        <div className="relative">
          <span className="absolute inset-0 rounded-full bg-accent/30 blur-md animate-ping" />
          <span className="relative block w-3.5 h-3.5 rounded-full bg-accent border border-white/40 shadow-[0_0_18px_rgba(0,240,255,0.7)]" />
        </div>
      </div>

      {/* Spacer for symmetry on desktop */}
      <div className="hidden md:block md:w-1/2" />
    </motion.div>
  );
}

/* ═══════════════════════════════════════
   IMPACT FOOTER
   ═══════════════════════════════════════ */
function ImpactFooter() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end end'],
  });

  const titleY = useTransform(scrollYProgress, [0, 1], [120, -30]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.5], [0.4, 1]);

  return (
    <footer ref={ref} className="relative bg-background border-t border-white/[0.06] overflow-hidden">
      {/* Marquee strip */}
      <div className="border-b border-white/[0.06] py-7 overflow-hidden">
        <motion.div
          className="flex gap-16 whitespace-nowrap"
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
        >
          {Array.from({ length: 14 }).map((_, i) => (
            <span
              key={i}
              className="font-display italic font-bold text-3xl md:text-5xl text-white/[0.06] flex items-center gap-16 select-none"
            >
              Cyber Tradição
              <span className="text-accent text-2xl not-italic">●</span>
            </span>
          ))}
        </motion.div>
      </div>

      {/* Main content */}
      <div className="relative px-6 md:px-20 pt-24 pb-10 max-w-[1600px] mx-auto">
        {/* Top grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8 mb-24">
          {/* Manifesto */}
          <div className="md:col-span-5">
            <span className="font-mono text-[11px] text-accent/70 tracking-[0.4em] uppercase block mb-5">
              // manifesto
            </span>
            <p className="font-serif italic text-2xl md:text-3xl text-white/85 leading-snug max-w-md">
              "A tradição é uma máquina antiga. Nós a religamos com fios novos."
            </p>
            <div className="mt-8 inline-flex items-center gap-3 px-4 py-2 rounded-full glass border border-white/10">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-mono text-[10px] text-white/60 uppercase tracking-[0.3em]">
                Aceitando pedidos agora
              </span>
            </div>
          </div>

          {/* Address */}
          <div className="md:col-span-2 md:col-start-7">
            <h4 className="font-mono text-[10px] text-white/40 uppercase tracking-[0.3em] mb-6">
              Endereço
            </h4>
            <ul className="space-y-2 font-sans text-white/70 text-sm">
              <li className="flex items-start gap-2">
                <MapPin size={14} className="text-accent/60 mt-0.5 shrink-0" />
                <span>Rua das Estrelas, 450 — Vila Madalena, SP</span>
              </li>
              <li className="pt-3 text-white/40 font-mono text-xs uppercase tracking-wider">
                Ter–Dom · 18h às 00h
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-2">
            <h4 className="font-mono text-[10px] text-white/40 uppercase tracking-[0.3em] mb-6">
              Contato
            </h4>
            <ul className="space-y-3 font-sans text-white/70 text-sm">
              <li>
                <a href="tel:+551199999000" className="flex items-center gap-2 hover:text-accent transition-colors">
                  <Phone size={14} className="text-white/30" />
                  +55 11 9 9999-0450
                </a>
              </li>
              <li>
                <a href="mailto:ola@cybertradicao.com" className="flex items-center gap-2 hover:text-accent transition-colors">
                  <Mail size={14} className="text-white/30" />
                  ola@cybertradicao.com
                </a>
              </li>
            </ul>
          </div>

          {/* Channels */}
          <div className="md:col-span-2">
            <h4 className="font-mono text-[10px] text-white/40 uppercase tracking-[0.3em] mb-6">
              Canais
            </h4>
            <ul className="space-y-3 font-sans text-white/70 text-sm">
              {[
                { label: 'Instagram', tag: 'IG' },
                { label: 'TikTok', tag: 'TT' },
                { label: 'iFood', tag: 'iF' },
              ].map((c) => (
                <li key={c.label}>
                  <a href="#" className="flex items-center gap-2 hover:text-accent transition-colors group">
                    <span className="font-mono text-[10px] text-white/30 w-5">{c.tag}</span>
                    <span>{c.label}</span>
                    <ArrowUpRight size={12} className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Massive Title */}
        <motion.div
          style={{ y: titleY, opacity: titleOpacity }}
          className="relative pb-4 select-none pointer-events-none overflow-hidden"
        >
          <h2 className="font-display font-black text-[clamp(3rem,16vw,13rem)] leading-[0.85] tracking-tighter text-center">
            <span className="block text-white">CYBER</span>
            <span
              className="block text-transparent"
              style={{ WebkitTextStroke: '1.5px rgba(255,255,255,0.35)' }}
            >
              TRADIÇÃO
            </span>
          </h2>
        </motion.div>

        {/* Bottom bar */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pt-8 border-t border-white/[0.06]">
          <span className="font-mono text-[11px] text-white/30 uppercase tracking-[0.3em]">
            © 2026 Cyber Tradição · build v.4.7
          </span>
          <div className="flex items-center gap-6 font-mono text-[11px] text-white/30 uppercase tracking-[0.3em]">
            <a href="#" className="hover:text-white transition-colors">Privacidade</a>
            <a href="#" className="hover:text-white transition-colors">Termos</a>
            <span className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_10px_rgba(0,240,255,0.8)] animate-pulse" />
              sistema online
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ═══════════════════════════════════════
   FIREWALL SEPARATOR (NEW)
   ═══════════════════════════════════════ */
function FireWallSeparator() {
  const particles = Array.from({ length: 30 }).map((_, i) => ({
    left: `${(i / 30) * 100 + (Math.random() * 3 - 1.5)}%`,
    delay: Math.random() * 2,
    duration: 1.5 + Math.random() * 2.5,
    size: 40 + Math.random() * 100,
  }));

  return (
    <div 
      className="relative w-[80%] md:w-1/2 mx-auto h-24 md:h-40 bg-background overflow-hidden pointer-events-none border-t border-white/[0.02]"
      style={{
        maskImage: 'linear-gradient(to right, transparent, black 15%, black 85%, transparent)',
        WebkitMaskImage: 'linear-gradient(to right, transparent, black 15%, black 85%, transparent)'
      }}
    >
      {/* Base heat glow spanning the entire width */}
      <motion.div
        className="absolute inset-x-0 bottom-0 h-full"
        style={{
          background:
            'linear-gradient(to top, rgba(255,100,0,0.2) 0%, rgba(255,40,0,0.05) 50%, transparent 100%)',
        }}
        animate={{ opacity: [0.6, 1, 0.5, 0.9] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Intense base core */}
      <motion.div
        className="absolute inset-x-0 bottom-0 h-1/2"
        style={{
          background:
            'linear-gradient(to top, rgba(255,180,50,0.4) 0%, rgba(255,80,0,0.15) 60%, transparent 100%)',
          filter: 'blur(16px)',
        }}
        animate={{ opacity: [0.7, 1, 0.6, 1] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Particles */}
      {particles.map((p, i) => (
        <motion.div
          key={i}
          className="absolute bottom-[-10px] rounded-full"
          style={{
            left: p.left,
            width: p.size,
            height: p.size,
            transform: 'translateX(-50%)',
            background:
              'radial-gradient(circle, rgba(255,225,140,0.95) 0%, rgba(255,100,30,0.6) 35%, rgba(255,30,0,0.2) 60%, transparent 75%)',
            filter: 'blur(12px)',
            mixBlendMode: 'screen',
          }}
          animate={{
            y: [0, -(120 + Math.random() * 250)],
            scale: [1 + Math.random() * 0.5, 0.2],
            opacity: [0, 0.9, 0],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: 'easeOut',
          }}
        />
      ))}
    </div>
  );
}
