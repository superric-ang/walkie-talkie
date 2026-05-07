import { useEffect, useCallback, useState } from 'react';
import { useStore } from '../store/useStore';
import { Mic, MicOff } from 'lucide-react';

export default function PTTButton() {
  const isTransmitting = useStore((state) => state.isTransmitting);
  const isConnected = useStore((state) => state.isConnected);
  const activeCall = useStore((state) => state.activeCall);
  const startTransmitting = useStore((state) => state.startTransmitting);
  const stopTransmitting = useStore((state) => state.stopTransmitting);
  const [isPressing, setIsPressing] = useState(false);

  const handleStart = useCallback(async () => {
    if (!isConnected || !activeCall) return;
    setIsPressing(true);
    await startTransmitting();
  }, [isConnected, activeCall, startTransmitting]);

  const handleStop = useCallback(async () => {
    setIsPressing(false);
    await stopTransmitting();
  }, [stopTransmitting]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat && isConnected && activeCall) {
        e.preventDefault();
        handleStart();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' && isConnected && activeCall) {
        e.preventDefault();
        handleStop();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isConnected, activeCall, handleStart, handleStop]);

  const canUse = isConnected && activeCall;

  return (
    <div className="flex flex-col items-center">
      <button
        className={`ptt-button w-32 h-32 rounded-full flex items-center justify-center transition-all ${
          canUse
            ? isTransmitting || isPressing
              ? 'bg-walkie-green transmitting'
              : 'bg-gray-700 hover:bg-gray-600 walkie-glow'
            : 'bg-gray-800 cursor-not-allowed opacity-50'
        }`}
        onMouseDown={handleStart}
        onMouseUp={handleStop}
        onMouseLeave={handleStop}
        onTouchStart={(e) => { e.preventDefault(); handleStart(); }}
        onTouchEnd={(e) => { e.preventDefault(); handleStop(); }}
        disabled={!canUse}
      >
        {isTransmitting || isPressing ? (
          <Mic className="w-12 h-12 text-black" />
        ) : (
          <MicOff className="w-12 h-12 text-gray-400" />
        )}
      </button>

      <p className="mt-4 text-gray-400 text-sm text-center">
        {canUse ? (
          <>
            <span className="text-walkie-green font-medium">Hold</span> spacebar or button to talk
          </>
        ) : (
          'Join a group or start a private call'
        )}
      </p>
    </div>
  );
}
