/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Moon, 
  Sun, 
  Clock, 
  Bell, 
  BellOff, 
  Volume2, 
  Play, 
  Square, 
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
type Sound = 'Gentle Breeze' | 'Morning Birds' | 'Digital Beep' | 'Zen Garden';

interface AppState {
  cycles: number;
  selectedSound: Sound;
  isAlarmSet: boolean;
  alarmTime: string | null;
}

// --- Constants ---
const CYCLE_MINUTES = 90;
const SOUNDS: Sound[] = ['Gentle Breeze', 'Morning Birds', 'Digital Beep', 'Zen Garden'];

export default function App() {
  // --- State ---
  const [cycles, setCycles] = useState<number>(5);
  const [selectedSound, setSelectedSound] = useState<Sound>('Gentle Breeze');
  const [isAlarmSet, setIsAlarmSet] = useState<boolean>(false);
  const [alarmTime, setAlarmTime] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [isPreviewing, setIsPreviewing] = useState<boolean>(false);
  const [showToast, setShowToast] = useState<string | null>(null);
  const [audioCtx, setAudioCtx] = useState<AudioContext | null>(null);
  const [oscillator, setOscillator] = useState<OscillatorNode | null>(null);
  const [gainNode, setGainNode] = useState<GainNode | null>(null);

  // --- Effects ---
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Load state from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('sleep_cycle_state');
    if (saved) {
      const parsed: AppState = JSON.parse(saved);
      setCycles(parsed.cycles);
      setSelectedSound(parsed.selectedSound);
      setIsAlarmSet(parsed.isAlarmSet);
      setAlarmTime(parsed.alarmTime);
    }
  }, []);

  // Save state to localStorage
  useEffect(() => {
    const state: AppState = { cycles, selectedSound, isAlarmSet, alarmTime };
    localStorage.setItem('sleep_cycle_state', JSON.stringify(state));
  }, [cycles, selectedSound, isAlarmSet, alarmTime]);

  // --- Calculations ---
  const calculateWakeUpTime = useCallback((baseTime: Date, cycleCount: number) => {
    const wakeTime = new Date(baseTime.getTime() + cycleCount * CYCLE_MINUTES * 60000);
    return wakeTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  }, []);

  const currentWakeUpTime = calculateWakeUpTime(currentTime, cycles);

  // --- Handlers ---
  const handleToggleAlarm = () => {
    if (isAlarmSet) {
      setIsAlarmSet(false);
      setAlarmTime(null);
      triggerToast('Alarm Cancelled');
    } else {
      setIsAlarmSet(true);
      setAlarmTime(currentWakeUpTime);
      triggerToast(`Alarm set for ${currentWakeUpTime}`);
    }
  };

  const handlePreviewSound = () => {
    // Initialize AudioContext on first interaction
    let ctx = audioCtx;
    if (!ctx) {
      ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      setAudioCtx(ctx);
    }

    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    stopPreview();
    setIsPreviewing(true);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.1);
    gain.connect(ctx.destination);
    setGainNode(gain);

    if (selectedSound === 'Digital Beep') {
      const osc = ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.connect(gain);
      osc.start();
      setOscillator(osc);
      
      // Beeping effect
      const interval = setInterval(() => {
        if (gain.gain.value > 0) {
          gain.gain.setValueAtTime(0, ctx.currentTime);
        } else {
          gain.gain.setValueAtTime(0.2, ctx.currentTime);
        }
      }, 200);
      (osc as any)._beepInterval = interval;
    } else if (selectedSound === 'Morning Birds') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.connect(gain);
      osc.start();
      setOscillator(osc);

      const playBird = () => {
        const now = ctx!.currentTime;
        osc.frequency.setValueAtTime(2000 + Math.random() * 1000, now);
        osc.frequency.exponentialRampToValueAtTime(3000 + Math.random() * 1000, now + 0.1);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
      };

      const interval = setInterval(playBird, 300);
      (osc as any)._beepInterval = interval;
    } else if (selectedSound === 'Zen Garden') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.connect(gain);
      osc.start();
      setOscillator(osc);
      gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 2);
    } else { // Gentle Breeze (Noise)
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(400, ctx.currentTime);
      
      whiteNoise.connect(filter);
      filter.connect(gain);
      whiteNoise.start();
      (whiteNoise as any)._isNoise = true;
      setOscillator(whiteNoise as any);
    }
  };

  const stopPreview = () => {
    if (oscillator) {
      if ((oscillator as any)._beepInterval) {
        clearInterval((oscillator as any)._beepInterval);
      }
      try {
        oscillator.stop();
      } catch (e) {}
      oscillator.disconnect();
      setOscillator(null);
    }
    if (gainNode) {
      gainNode.disconnect();
      setGainNode(null);
    }
    setIsPreviewing(false);
  };

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const handleStartSleep = () => {
    setCurrentTime(new Date());
    triggerToast('Sleep cycle started!');
  };

  // --- UI Components ---
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-purple-500/30">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#121212]/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-md mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
              <Moon className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">SleepCycle</span>
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-12 px-6 max-w-md mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {/* Wake Up Display */}
          <section className="relative overflow-hidden bg-[#1e1e1e] rounded-3xl p-8 border border-white/5 shadow-2xl">
            <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-purple-600/20 blur-3xl rounded-full" />
            <div className="relative z-10 flex flex-col items-center text-center space-y-2">
              <p className="text-gray-400 text-sm font-medium uppercase tracking-widest">You should wake up at</p>
              <h1 className="text-7xl font-black tracking-tighter text-white">
                {currentWakeUpTime}
              </h1>
              {isAlarmSet && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-2 px-4 py-1.5 bg-purple-600/20 text-purple-400 rounded-full text-sm font-semibold border border-purple-500/20"
                >
                  <Bell className="w-4 h-4" />
                  Alarm set for {alarmTime}
                </motion.div>
              )}
            </div>
          </section>

          {/* Cycle Selector */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Clock className="w-5 h-5 text-purple-500" />
                Sleep Cycles
              </h2>
              <span className="text-purple-400 font-mono text-sm">{cycles * 90} min</span>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((c) => (
                <button
                  key={c}
                  onClick={() => setCycles(c)}
                  className={`h-12 rounded-xl font-bold transition-all border ${
                    cycles === c 
                      ? 'bg-purple-600 border-purple-400 text-white shadow-lg shadow-purple-600/20 scale-105' 
                      : 'bg-[#1e1e1e] border-white/5 text-gray-400 hover:border-white/20'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-500 text-center italic">
              Each cycle is approximately 90 minutes. 5-6 cycles is recommended.
            </p>
          </section>

          {/* Sound Picker */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-purple-500" />
              Alarm Sound
            </h2>
            <div className="bg-[#1e1e1e] rounded-2xl p-4 border border-white/5 space-y-3">
              <select 
                value={selectedSound}
                onChange={(e) => setSelectedSound(e.target.value as Sound)}
                className="w-full bg-[#121212] border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-600 transition-all appearance-none"
              >
                {SOUNDS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <div className="flex gap-2">
                <button 
                  onClick={handlePreviewSound}
                  disabled={isPreviewing}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-sm font-medium transition-all disabled:opacity-50"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Preview
                </button>
                <button 
                  onClick={stopPreview}
                  disabled={!isPreviewing}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-sm font-medium transition-all disabled:opacity-50"
                >
                  <Square className="w-4 h-4 fill-current" />
                  Stop
                </button>
              </div>
            </div>
          </section>

          {/* Actions */}
          <section className="pt-4 space-y-3">
            <button 
              onClick={handleStartSleep}
              className="w-full py-4 bg-[#2a2a2a] hover:bg-[#333] rounded-2xl font-bold text-lg transition-all active:scale-95 flex items-center justify-center gap-3"
            >
              <Sun className="w-6 h-6 text-yellow-500" />
              Start Sleep Now
            </button>
            <button 
              onClick={handleToggleAlarm}
              className={`w-full py-4 rounded-2xl font-bold text-lg transition-all active:scale-95 flex items-center justify-center gap-3 shadow-xl ${
                isAlarmSet 
                  ? 'bg-red-500/20 text-red-500 border border-red-500/20 hover:bg-red-500/30' 
                  : 'bg-purple-600 text-white hover:bg-purple-500 shadow-purple-600/20'
              }`}
            >
              {isAlarmSet ? <BellOff className="w-6 h-6" /> : <Bell className="w-6 h-6" />}
              {isAlarmSet ? 'Cancel Alarm' : 'Set Alarm'}
            </button>
          </section>
        </motion.div>
      </main>

      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 bg-[#2a2a2a] border border-white/10 rounded-full shadow-2xl flex items-center gap-3"
          >
            <AlertCircle className="w-5 h-5 text-purple-500" />
            <span className="text-sm font-medium">{showToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="max-w-md mx-auto px-6 py-8 text-center space-y-2">
        <p className="text-xs text-gray-600">Built with Kotlin, Jetpack Compose & React</p>
        <div className="flex justify-center gap-4 text-gray-500">
          <Moon className="w-4 h-4" />
        </div>
      </footer>
    </div>
  );
}
