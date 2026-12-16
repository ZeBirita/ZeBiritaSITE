import { motion } from 'motion/react';
import { useRef, useState } from 'react';

const SPLASH_DATE_KEY = 'ze-birita-splash-date';

function localDateKey() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function SplashScreen() {
  const [visible, setVisible] = useState(() => {
    try {
      return window.localStorage.getItem(SPLASH_DATE_KEY) !== localDateKey();
    } catch (error) {
      console.warn('Não foi possível verificar a data da abertura:', error);
      return true;
    }
  });
  const [leaving, setLeaving] = useState(false);
  const recorded = useRef(false);
  const [videoSource] = useState(() => {
    const isMobile = /Android|iPhone|iPad|iPod|IEMobile|Windows Phone/i.test(navigator.userAgent)
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    return isMobile ? '/assets/VideoAbertura.mp4' : '/assets/VideoAberturapc.mp4';
  });
  if (!visible) return null;

  return (
    <motion.div
      initial={{ y: 0 }}
      animate={{ y: leaving ? '-100%' : 0 }}
      transition={{ duration: 0.4, ease: [0.76, 0, 0.24, 1] }}
      onAnimationComplete={() => {
        if (leaving) setVisible(false);
      }}
      className="fixed inset-0 z-[100] overflow-hidden bg-[#09090b]"
      aria-label="Zé Birita"
    >
      <video
        src={videoSource}
        autoPlay
        muted
        playsInline
        preload="auto"
        onPlaying={() => {
          if (recorded.current) return;
          recorded.current = true;
          try {
            window.localStorage.setItem(SPLASH_DATE_KEY, localDateKey());
          } catch (error) {
            console.warn('Não foi possível guardar a data da abertura:', error);
          }
        }}
        onTimeUpdate={(event) => {
          const video = event.currentTarget;
          if (video.duration - video.currentTime <= 0.4) setLeaving(true);
        }}
        onEnded={() => setLeaving(true)}
        onError={() => setVisible(false)}
        className="h-full w-full object-contain"
        aria-label="Abertura Zé Birita"
      />
    </motion.div>
  );
}
