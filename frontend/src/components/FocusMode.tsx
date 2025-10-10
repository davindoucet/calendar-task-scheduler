import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Coffee, Zap, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

interface FocusModeProps {
  onSessionComplete?: () => void;
}

const FocusMode: React.FC<FocusModeProps> = ({ onSessionComplete }) => {
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes in seconds
  const [isBreak, setIsBreak] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const [mode, setMode] = useState<'pomodoro' | 'short-break' | 'long-break'>('pomodoro');
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const durations = {
    pomodoro: 25 * 60,
    'short-break': 5 * 60,
    'long-break': 15 * 60,
  };

  useEffect(() => {
    if (isActive && !isPaused) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, isPaused]);

  const handleTimerComplete = () => {
    setIsActive(false);
    
    // Play notification sound
    playNotificationSound();
    
    if (mode === 'pomodoro') {
      setSessionsCompleted(prev => prev + 1);
      toast.success('🎉 Focus session complete! Time for a break!', { duration: 5000 });
      
      // Auto-switch to break
      if ((sessionsCompleted + 1) % 4 === 0) {
        setMode('long-break');
        setTimeLeft(durations['long-break']);
        setIsBreak(true);
      } else {
        setMode('short-break');
        setTimeLeft(durations['short-break']);
        setIsBreak(true);
      }
      
      onSessionComplete?.();
    } else {
      toast.success('Break over! Ready for another focus session?');
      setMode('pomodoro');
      setTimeLeft(durations.pomodoro);
      setIsBreak(false);
    }
  };

  const playNotificationSound = () => {
    // Simple beep sound (you can replace with actual audio file)
    const context = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = context.createOscillator();
    const gainNode = context.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(context.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, context.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.5);
    
    oscillator.start(context.currentTime);
    oscillator.stop(context.currentTime + 0.5);
  };

  const handleStart = () => {
    setIsActive(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    setIsPaused(!isPaused);
  };

  const handleReset = () => {
    setIsActive(false);
    setIsPaused(false);
    setTimeLeft(durations[mode]);
  };

  const handleModeChange = (newMode: 'pomodoro' | 'short-break' | 'long-break') => {
    setMode(newMode);
    setTimeLeft(durations[newMode]);
    setIsActive(false);
    setIsPaused(false);
    setIsBreak(newMode !== 'pomodoro');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((durations[mode] - timeLeft) / durations[mode]) * 100;

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Zap className="w-5 h-5 text-orange-500" />
          Focus Mode {isBreak && '(Break Time)'}
        </h3>
      </div>
      
      <div className="card-body">
        {/* Mode Selection */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => handleModeChange('pomodoro')}
            className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              mode === 'pomodoro'
                ? 'bg-red-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Zap className="w-4 h-4 inline mr-1" />
            Focus (25m)
          </button>
          <button
            onClick={() => handleModeChange('short-break')}
            className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              mode === 'short-break'
                ? 'bg-green-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Coffee className="w-4 h-4 inline mr-1" />
            Break (5m)
          </button>
          <button
            onClick={() => handleModeChange('long-break')}
            className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              mode === 'long-break'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Coffee className="w-4 h-4 inline mr-1" />
            Long (15m)
          </button>
        </div>

        {/* Timer Display */}
        <div className="text-center mb-6">
          <div className={`text-6xl font-bold mb-4 ${
            isBreak ? 'text-green-600' : 'text-red-600'
          }`}>
            {formatTime(timeLeft)}
          </div>
          
          {/* Progress Circle */}
          <div className="relative w-48 h-48 mx-auto mb-4">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="96"
                cy="96"
                r="88"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                className="text-gray-200"
              />
              <circle
                cx="96"
                cy="96"
                r="88"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 88}`}
                strokeDashoffset={`${2 * Math.PI * 88 * (1 - progress / 100)}`}
                className={`transition-all duration-1000 ${
                  isBreak ? 'text-green-500' : 'text-red-500'
                }`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <Clock className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                <p className="text-sm text-gray-600">
                  {isActive ? (isPaused ? 'Paused' : isBreak ? 'Break Time' : 'Focus Time') : 'Ready'}
                </p>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-3">
            {!isActive ? (
              <button
                onClick={handleStart}
                className="btn btn-primary btn-lg flex items-center gap-2"
              >
                <Play className="w-5 h-5" />
                Start
              </button>
            ) : (
              <>
                <button
                  onClick={handlePause}
                  className="btn btn-secondary btn-lg flex items-center gap-2"
                >
                  <Pause className="w-5 h-5" />
                  {isPaused ? 'Resume' : 'Pause'}
                </button>
                <button
                  onClick={handleReset}
                  className="btn btn-secondary btn-lg flex items-center gap-2"
                >
                  <RotateCcw className="w-5 h-5" />
                  Reset
                </button>
              </>
            )}
          </div>
        </div>

        {/* Session Counter */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <p className="text-sm text-gray-600">Sessions Completed Today</p>
            <p className="text-2xl font-bold text-gray-900">{sessionsCompleted}</p>
          </div>
          <div className="flex gap-1">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className={`w-3 h-3 rounded-full ${
                  i < sessionsCompleted % 4 ? 'bg-red-500' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Tips */}
        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <p className="text-xs text-blue-800">
            <strong>🧠 Pomodoro Technique:</strong> Work for 25 minutes, then take a 5-minute break. 
            After 4 sessions, take a longer 15-minute break.
          </p>
        </div>
      </div>
    </div>
  );
};

export default FocusMode;

