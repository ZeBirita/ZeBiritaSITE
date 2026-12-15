import { motion } from 'motion/react';
import { useState } from 'react';

export function SplashScreen() {
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);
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
