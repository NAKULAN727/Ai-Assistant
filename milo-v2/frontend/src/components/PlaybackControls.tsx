/**
 * PlaybackControls
 *
 * Buttons: Previous | Replay step | Play/Pause | Next | Replay lesson
 * Speed selector: 0.5x | 1x | 1.5x | 2x
 * Volume slider: 0–1
 */

import { SPEED_OPTIONS, UI } from '../constants';
import type { SpeedOption } from '../types/lesson';

interface Props {
  isPlaying:      boolean;
  canPrev:        boolean;
  canNext:        boolean;
  speed:          SpeedOption;
  volume:         number;
  onPlay:         () => void;
  onPause:        () => void;
  onPrev:         () => void;
  onNext:         () => void;
  onReplayStep:   () => void;
  onReplayLesson: () => void;
  onSpeedChange:  (s: SpeedOption) => void;
  onVolumeChange: (v: number) => void;
}

/** Small icon button used throughout controls */
function IconBtn({
  onClick,
  disabled = false,
  label,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="w-10 h-10 flex items-center justify-center rounded-full
                 text-gray-600 hover:bg-gray-100 active:bg-gray-200
                 disabled:opacity-30 disabled:cursor-not-allowed
                 transition-colors duration-150 text-xl"
    >
      {children}
    </button>
  );
}

export function PlaybackControls({
  isPlaying,
  canPrev,
  canNext,
  speed,
  volume,
  onPlay,
  onPause,
  onPrev,
  onNext,
  onReplayStep,
  onReplayLesson,
  onSpeedChange,
  onVolumeChange,
}: Props) {
  return (
    <div className="flex flex-col gap-3 w-full">
      {/* ── Main transport row ── */}
      <div className="flex items-center justify-center gap-1 flex-wrap">
        {/* Previous step */}
        <IconBtn onClick={onPrev} disabled={!canPrev} label="Previous step">
          ⏮
        </IconBtn>

        {/* Replay current step */}
        <IconBtn onClick={onReplayStep} label="Replay step">
          🔁
        </IconBtn>

        {/* Play / Pause — larger */}
        <button
          onClick={isPlaying ? onPause : onPlay}
          aria-label={isPlaying ? 'Pause' : 'Play'}
          className="w-14 h-14 flex items-center justify-center rounded-full
                     bg-primary text-white text-2xl shadow-md
                     hover:bg-blue-700 active:bg-blue-800
                     transition-colors duration-150"
        >
          {isPlaying ? '⏸' : '▶'}
        </button>

        {/* Next step */}
        <IconBtn onClick={onNext} disabled={!canNext} label="Next step">
          ⏭
        </IconBtn>

        {/* Replay full lesson */}
        <IconBtn onClick={onReplayLesson} label={UI.REPLAY_LABEL}>
          🔄
        </IconBtn>
      </div>

      {/* ── Speed + Volume row ── */}
      <div className="flex items-center justify-center gap-4 flex-wrap">
        {/* Speed pills */}
        <div className="flex items-center gap-1" role="group" aria-label="Playback speed">
          {SPEED_OPTIONS.map((s) => (
            <button
              key={s}
              onClick={() => onSpeedChange(s)}
              aria-pressed={speed === s}
              className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors duration-150
                ${
                  speed === s
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
              {s}x
            </button>
          ))}
        </div>

        {/* Volume */}
        <label className="flex items-center gap-2 text-sm font-medium text-gray-600">
          <span aria-hidden="true">{volume === 0 ? '🔇' : volume < 0.5 ? '🔉' : '🔊'}</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            aria-label="Volume"
            className="w-24 accent-primary cursor-pointer"
          />
        </label>
      </div>
    </div>
  );
}
