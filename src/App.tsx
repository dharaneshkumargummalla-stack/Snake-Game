/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import SnakeGame from './components/game/SnakeGame';
import GameUI from './components/ui/GameUI';
import { useStore } from './store/useStore';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

export default function App() {
  const { theme, mapTheme, videoBackground } = useStore();

  const videoSrc = useMemo(() => {
    switch (mapTheme) {
      case 'cyberpunk':
        return 'https://cdn.pixabay.com/video/2020/05/25/40131-424917415_large.mp4';
      case 'nature':
        return 'https://cdn.pixabay.com/video/2019/11/04/28744-371500072_large.mp4';
      case 'futuristic':
        return 'https://cdn.pixabay.com/video/2023/06/20/168019-838618032_large.mp4';
      case 'retro':
        return 'https://cdn.pixabay.com/video/2020/04/17/36407-411479782_large.mp4'; // space
      default:
        return 'https://cdn.pixabay.com/video/2020/05/25/40131-424917415_large.mp4';
    }
  }, [mapTheme]);

  return (
    <div className={clsx(
      "relative w-full h-screen overflow-hidden font-sans selection:bg-cyan-500/30 transition-colors duration-1000",
      theme === 'dark' ? 'bg-black text-white' :
      theme === 'light' ? 'bg-white text-black' :
      theme === 'grey' ? 'bg-gray-900 text-gray-100' :
      'bg-[#f4ebd8] text-[#3d3326]' // almond
    )}>
      {/* Video Background */}
      <AnimatePresence mode="wait">
        {videoBackground && (
          <motion.video
            key={videoSrc}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            src={videoSrc}
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover -z-20 mix-blend-screen"
          />
        )}
      </AnimatePresence>

      <SnakeGame />
      <GameUI />
    </div>
  );
}
