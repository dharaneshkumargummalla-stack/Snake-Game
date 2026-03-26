import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type GameStatus = 'idle' | 'playing' | 'paused' | 'gameover';
export type Difficulty = 'easy' | 'medium' | 'hard' | 'insane';
export type Theme = 'dark' | 'light' | 'grey' | 'almond';
export type Skin = 'neon' | 'chrome' | 'fire' | 'holographic' | 'glass';
export type MapTheme = 'cyberpunk' | 'nature' | 'futuristic' | 'retro';

interface GameState {
  status: GameStatus;
  score: number;
  highScore: number;
  lastScore: number;
  totalGames: number;
  totalScore: number;
  
  // Settings
  difficulty: Difficulty;
  theme: Theme;
  skin: Skin;
  mapTheme: MapTheme;
  cameraMode: 'follow' | 'cinematic' | 'topdown';
  musicVolume: number;
  showLyrics: boolean;
  videoBackground: boolean;
  activePowerup: 'speed' | 'slow' | 'shield' | 'magnet' | null;
  
  // Actions
  setStatus: (status: GameStatus) => void;
  setScore: (score: number | ((prev: number) => number)) => void;
  gameOver: () => void;
  setActivePowerup: (powerup: 'speed' | 'slow' | 'shield' | 'magnet' | null) => void;
  
  setDifficulty: (diff: Difficulty) => void;
  setTheme: (theme: Theme) => void;
  setSkin: (skin: Skin) => void;
  setMapTheme: (map: MapTheme) => void;
  setCameraMode: (mode: 'follow' | 'cinematic' | 'topdown') => void;
  setMusicVolume: (vol: number) => void;
  toggleLyrics: () => void;
  toggleVideoBackground: () => void;
}

export const useStore = create<GameState>()(
  persist(
    (set, get) => ({
      status: 'idle',
      score: 0,
      highScore: 0,
      lastScore: 0,
      totalGames: 0,
      totalScore: 0,
      
      difficulty: 'medium',
      theme: 'dark',
      skin: 'neon',
      mapTheme: 'cyberpunk',
      cameraMode: 'follow',
      musicVolume: 50,
      showLyrics: false,
      videoBackground: true,
      activePowerup: null,
      
      setStatus: (status) => set({ status }),
      setScore: (score) => set((state) => {
        const newScore = typeof score === 'function' ? score(state.score) : score;
        return { 
          score: newScore,
          highScore: Math.max(state.highScore, newScore)
        };
      }),
      gameOver: () => set((state) => ({
        status: 'gameover',
        lastScore: state.score,
        totalGames: state.totalGames + 1,
        totalScore: state.totalScore + state.score,
        highScore: Math.max(state.highScore, state.score),
        activePowerup: null
      })),
      setActivePowerup: (activePowerup) => set({ activePowerup }),
      
      setDifficulty: (difficulty) => set({ difficulty }),
      setTheme: (theme) => set({ theme }),
      setSkin: (skin) => set({ skin }),
      setMapTheme: (mapTheme) => set({ mapTheme }),
      setCameraMode: (cameraMode) => set({ cameraMode }),
      setMusicVolume: (musicVolume) => set({ musicVolume }),
      toggleLyrics: () => set((state) => ({ showLyrics: !state.showLyrics })),
      toggleVideoBackground: () => set((state) => ({ videoBackground: !state.videoBackground })),
    }),
    {
      name: 'snake-game-storage',
      partialize: (state) => ({
        highScore: state.highScore,
        lastScore: state.lastScore,
        totalGames: state.totalGames,
        totalScore: state.totalScore,
        difficulty: state.difficulty,
        theme: state.theme,
        skin: state.skin,
        mapTheme: state.mapTheme,
        cameraMode: state.cameraMode,
        musicVolume: state.musicVolume,
        showLyrics: state.showLyrics,
        videoBackground: state.videoBackground,
      }),
    }
  )
);
