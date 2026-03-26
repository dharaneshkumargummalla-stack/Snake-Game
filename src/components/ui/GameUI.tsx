import React, { useState, useEffect } from 'react';
import { useStore, Theme } from '../../store/useStore';
import { Play, Settings, Trophy, RotateCcw, Pause, Music, Moon, Sun, Monitor, Coffee } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';

const ThemeSwitcher = () => {
  const { theme, setTheme } = useStore();
  
  const themes: { id: Theme; icon: React.ReactNode; label: string }[] = [
    { id: 'dark', icon: <Moon size={16} />, label: 'Dark' },
    { id: 'light', icon: <Sun size={16} />, label: 'Light' },
    { id: 'grey', icon: <Monitor size={16} />, label: 'Grey' },
    { id: 'almond', icon: <Coffee size={16} />, label: 'Almond' },
  ];

  return (
    <div className="absolute top-4 right-4 flex gap-2 bg-black/40 backdrop-blur-md border border-white/10 p-2 rounded-2xl z-50 pointer-events-auto">
      {themes.map((t) => (
        <button
          key={t.id}
          onClick={() => setTheme(t.id)}
          className={clsx(
            "p-2 rounded-xl transition-all flex items-center gap-2",
            theme === t.id ? "bg-cyan-500 text-black shadow-[0_0_15px_rgba(0,255,255,0.5)]" : "text-white/50 hover:text-white hover:bg-white/10"
          )}
          title={t.label}
        >
          {t.icon}
        </button>
      ))}
    </div>
  );
};

const SpotifyPlayer = () => {
  const playlistId = '363U7YVV6rDmUKeOKIFfjr';

  return (
    <motion.div 
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      className="absolute bottom-4 right-4 w-80 rounded-xl overflow-hidden shadow-2xl shadow-black/50 border border-white/10 backdrop-blur-md bg-black/40 z-50 pointer-events-auto"
    >
      <iframe
        title="Spotify Embed: Recommendation Playlist"
        src={`https://open.spotify.com/embed/playlist/${playlistId}?utm_source=generator&theme=0`}
        width="100%"
        height="152"
        frameBorder="0"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
        className="block"
      />
    </motion.div>
  );
};

const MainMenu = () => {
  const { setStatus, difficulty, setDifficulty, skin, setSkin, mapTheme, setMapTheme, cameraMode, setCameraMode, toggleVideoBackground, videoBackground, toggleLyrics } = useStore();

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.1 }}
      className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-40 pointer-events-auto"
    >
      <div className="bg-white/10 border border-white/20 p-8 rounded-3xl shadow-2xl max-w-2xl w-full text-white">
        <h1 className="text-6xl font-black mb-2 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500 tracking-tighter uppercase italic text-center">
          Cyber Snake 3D
        </h1>
        <p className="text-center text-white/60 mb-8 uppercase tracking-widest text-sm">A Premium Arcade Experience</p>

        <div className="grid grid-cols-2 gap-8 mb-8">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-2">Difficulty</label>
              <div className="flex gap-2">
                {['easy', 'medium', 'hard', 'insane'].map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d as any)}
                    className={clsx(
                      "flex-1 py-2 rounded-lg text-xs font-bold uppercase transition-all",
                      difficulty === d ? "bg-cyan-500 text-black" : "bg-white/5 hover:bg-white/10 text-white/70"
                    )}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-2">Snake Skin</label>
              <div className="grid grid-cols-3 gap-2">
                {['neon', 'chrome', 'fire', 'holographic', 'glass'].map((s) => (
                  <button
                    key={s}
                    onClick={() => setSkin(s as any)}
                    className={clsx(
                      "py-2 rounded-lg text-xs font-bold uppercase transition-all",
                      skin === s ? "bg-fuchsia-500 text-white" : "bg-white/5 hover:bg-white/10 text-white/70"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-2">Environment</label>
              <div className="grid grid-cols-2 gap-2">
                {['cyberpunk', 'nature', 'futuristic', 'retro'].map((m) => (
                  <button
                    key={m}
                    onClick={() => setMapTheme(m as any)}
                    className={clsx(
                      "py-2 rounded-lg text-xs font-bold uppercase transition-all",
                      mapTheme === m ? "bg-yellow-500 text-black" : "bg-white/5 hover:bg-white/10 text-white/70"
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-2">Camera</label>
              <div className="flex gap-2">
                {['follow', 'cinematic', 'topdown'].map((c) => (
                  <button
                    key={c}
                    onClick={() => setCameraMode(c as any)}
                    className={clsx(
                      "flex-1 py-2 rounded-lg text-xs font-bold uppercase transition-all",
                      cameraMode === c ? "bg-white text-black" : "bg-white/5 hover:bg-white/10 text-white/70"
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                onClick={toggleVideoBackground}
                className={clsx(
                  "flex-1 py-2 rounded-lg text-xs font-bold uppercase transition-all border",
                  videoBackground ? "bg-white/10 border-white/30 text-white" : "bg-black/40 border-white/10 text-white/50"
                )}
              >
                {videoBackground ? "Video BG: ON" : "Video BG: OFF"}
              </button>
              <button
                onClick={toggleLyrics}
                className={clsx(
                  "flex-1 py-2 rounded-lg text-xs font-bold uppercase transition-all border",
                  useStore().showLyrics ? "bg-white/10 border-white/30 text-white" : "bg-black/40 border-white/10 text-white/50"
                )}
              >
                {useStore().showLyrics ? "Lyrics: ON" : "Lyrics: OFF"}
              </button>
            </div>
          </div>
        </div>

        <button
          onClick={() => setStatus('playing')}
          className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-white font-black text-xl uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-transform shadow-[0_0_30px_rgba(0,255,255,0.3)]"
        >
          Start Game
        </button>
      </div>
    </motion.div>
  );
};

const HUD = () => {
  const { score, highScore, setStatus, activePowerup } = useStore();

  return (
    <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-start pointer-events-none z-30">
      <div className="flex gap-8">
        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl px-6 py-3">
          <p className="text-white/50 text-xs font-bold uppercase tracking-widest mb-1">Score</p>
          <p className="text-white text-4xl font-black font-mono leading-none">{score}</p>
        </div>
        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl px-6 py-3">
          <p className="text-yellow-500/80 text-xs font-bold uppercase tracking-widest mb-1 flex items-center gap-1">
            <Trophy size={12} /> High Score
          </p>
          <p className="text-yellow-500 text-2xl font-black font-mono leading-none">{highScore}</p>
        </div>
        
        <AnimatePresence>
          {activePowerup && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={clsx(
                "backdrop-blur-md border rounded-2xl px-6 py-3 flex items-center justify-center",
                activePowerup === 'speed' ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400' :
                activePowerup === 'slow' ? 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400' :
                activePowerup === 'shield' ? 'bg-green-500/20 border-green-500/50 text-green-400' :
                'bg-fuchsia-500/20 border-fuchsia-500/50 text-fuchsia-400'
              )}
            >
              <p className="text-sm font-bold uppercase tracking-widest">{activePowerup} ACTIVE</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <button
        onClick={() => setStatus('paused')}
        className="pointer-events-auto bg-black/40 backdrop-blur-md border border-white/10 p-4 rounded-full text-white hover:bg-white/20 transition-colors"
      >
        <Pause size={24} />
      </button>
    </div>
  );
};

const PauseMenu = () => {
  const { setStatus, toggleVideoBackground, videoBackground, toggleLyrics, showLyrics } = useStore();

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-md z-40 pointer-events-auto"
    >
      <div className="text-center">
        <h2 className="text-5xl font-black text-white uppercase tracking-widest mb-8">Paused</h2>
        <div className="flex flex-col gap-4 w-64 mx-auto">
          <button
            onClick={() => setStatus('playing')}
            className="py-3 rounded-xl bg-white text-black font-bold uppercase tracking-wider hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
          >
            <Play size={20} /> Resume
          </button>
          <div className="flex gap-2">
            <button
              onClick={toggleVideoBackground}
              className={clsx(
                "flex-1 py-3 rounded-xl font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2 border text-xs",
                videoBackground ? "bg-white/10 border-white/30 text-white" : "bg-black/40 border-white/10 text-white/50"
              )}
            >
              Video BG: {videoBackground ? "ON" : "OFF"}
            </button>
            <button
              onClick={toggleLyrics}
              className={clsx(
                "flex-1 py-3 rounded-xl font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2 border text-xs",
                showLyrics ? "bg-white/10 border-white/30 text-white" : "bg-black/40 border-white/10 text-white/50"
              )}
            >
              Lyrics: {showLyrics ? "ON" : "OFF"}
            </button>
          </div>
          <button
            onClick={() => setStatus('idle')}
            className="py-3 rounded-xl bg-white/10 text-white font-bold uppercase tracking-wider hover:bg-white/20 transition-colors flex items-center justify-center gap-2"
          >
            <Settings size={20} /> Main Menu
          </button>
        </div>
      </div>
    </motion.div>
  );
};

const GameOver = () => {
  const { score, highScore, setStatus } = useStore();

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.1 }}
      className="absolute inset-0 flex items-center justify-center bg-red-900/40 backdrop-blur-md z-40 pointer-events-auto"
    >
      <div className="bg-black/80 border border-red-500/30 p-12 rounded-3xl shadow-2xl text-center max-w-md w-full">
        <h2 className="text-6xl font-black text-red-500 uppercase tracking-tighter mb-2">Game Over</h2>
        <p className="text-white/60 uppercase tracking-widest text-sm mb-8">System Failure</p>
        
        <div className="bg-white/5 rounded-2xl p-6 mb-8">
          <p className="text-white/50 text-xs font-bold uppercase tracking-widest mb-1">Final Score</p>
          <p className="text-white text-5xl font-black font-mono mb-4">{score}</p>
          
          <div className="h-px w-full bg-white/10 my-4"></div>
          
          <p className="text-yellow-500/80 text-xs font-bold uppercase tracking-widest mb-1">Best Score</p>
          <p className="text-yellow-500 text-2xl font-black font-mono">{highScore}</p>
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => setStatus('playing')}
            className="flex-1 py-4 rounded-xl bg-red-500 text-white font-black uppercase tracking-wider hover:bg-red-400 transition-colors flex items-center justify-center gap-2"
          >
            <RotateCcw size={20} /> Retry
          </button>
          <button
            onClick={() => setStatus('idle')}
            className="flex-1 py-4 rounded-xl bg-white/10 text-white font-bold uppercase tracking-wider hover:bg-white/20 transition-colors"
          >
            Menu
          </button>
        </div>
      </div>
    </motion.div>
  );
};

const FakeLyrics = () => {
  const { status, showLyrics } = useStore();
  const [lyricIndex, setLyricIndex] = useState(0);
  
  const lyrics = [
    "SYSTEM ONLINE",
    "NEURAL LINK ESTABLISHED",
    "OVERRIDING PROTOCOLS",
    "SYNCHRONIZING BEATS",
    "WARNING: VELOCITY CRITICAL",
    "HACKING MAINFRAME",
    "DATA STREAM CORRUPTED",
    "INITIATING HYPERDRIVE"
  ];

  useEffect(() => {
    if (status !== 'playing' || !showLyrics) return;
    
    const interval = setInterval(() => {
      setLyricIndex(prev => (prev + 1) % lyrics.length);
    }, 4000); // Change lyric every 4 seconds
    
    return () => clearInterval(interval);
  }, [status, showLyrics, lyrics.length]);

  if (status !== 'playing' || !showLyrics) return null;

  return (
    <div className="absolute bottom-32 left-0 right-0 flex justify-center pointer-events-none z-20">
      <AnimatePresence mode="wait">
        <motion.div
          key={lyricIndex}
          initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          <p className="text-4xl font-black text-white/80 uppercase tracking-[0.2em] font-sans" style={{ textShadow: '0 0 20px rgba(255,255,255,0.5)' }}>
            {lyrics[lyricIndex]}
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default function GameUI() {
  const { status } = useStore();

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <ThemeSwitcher />
      
      <AnimatePresence>
        {status === 'idle' && <MainMenu key="main-menu" />}
        {(status === 'playing' || status === 'paused') && <HUD key="hud" />}
        {status === 'paused' && <PauseMenu key="pause-menu" />}
        {status === 'gameover' && <GameOver key="game-over" />}
      </AnimatePresence>
      
      <FakeLyrics />
      <SpotifyPlayer />
    </div>
  );
}
