"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Maximize, Minimize, Pause, Play, RotateCcw, RotateCw, Volume2, VolumeX, X } from "lucide-react";
import type { Language } from "@/data/catalog";
import type { Messages } from "@/lib/i18n";

const SAMPLE_VIDEO = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

type Props = {
  title: string;
  language: Language;
  t: Messages;
  initialProgress: number;
  onProgress: (percent: number) => void;
  onClose: () => void;
  hasNextEpisode?: boolean;
  episodeNumber?: number;
  onNextEpisode?: () => void;
};

function formatTime(value: number) {
  if (!Number.isFinite(value)) return "0:00";
  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export default function PlayerDialog({ title, language, t, initialProgress, onProgress, onClose, hasNextEpisode, episodeNumber, onNextEpisode }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const latestPropsRef = useRef({ onProgress, onClose });
  const lastSaveRef = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [captionMode, setCaptionMode] = useState<"off" | Language>("off");
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    latestPropsRef.current = { onProgress, onClose };
  }, [onProgress, onClose]);

  const savePlayback = useCallback((completed = false) => {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    const percent = completed ? 100 : Math.min(99, Math.round((video.currentTime / video.duration) * 100));
    latestPropsRef.current.onProgress(percent);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const handleLoaded = () => {
      setDuration(video.duration);
      if (initialProgress > 0) {
        video.currentTime = video.duration * Math.min(initialProgress, 95) / 100;
        setCurrentTime(video.currentTime);
      }
      void video.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    };
    video.addEventListener("loadedmetadata", handleLoaded);
    return () => video.removeEventListener("loadedmetadata", handleLoaded);
  }, [initialProgress]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    Array.from(video.textTracks).forEach((track, index) => {
      track.mode = captionMode === "off" ? "disabled" : index === (captionMode === "en" ? 0 : 1) ? "showing" : "disabled";
    });
  }, [captionMode]);

  useEffect(() => {
    if (!videoRef.current) return;
    videoRef.current.volume = volume;
    videoRef.current.muted = muted;
  }, [volume, muted]);

  useEffect(() => {
    function handleKeys(event: KeyboardEvent) {
      if (event.key === "Escape") latestPropsRef.current.onClose();
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
      const video = videoRef.current;
      if (!video) return;
      if (event.code === "Space") {
        event.preventDefault();
        if (video.paused) void video.play(); else video.pause();
      } else if (event.key === "ArrowLeft") video.currentTime = Math.max(0, video.currentTime - 10);
      else if (event.key === "ArrowRight") video.currentTime = Math.min(video.duration || 0, video.currentTime + 10);
      else if (event.key.toLowerCase() === "m") setMuted((value) => !value);
    }
    function handleFullscreen() {
      setFullscreen(document.fullscreenElement === surfaceRef.current);
    }
    window.addEventListener("keydown", handleKeys);
    document.addEventListener("fullscreenchange", handleFullscreen);
    return () => {
      window.removeEventListener("keydown", handleKeys);
      document.removeEventListener("fullscreenchange", handleFullscreen);
      savePlayback();
    };
  }, [savePlayback]);

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play().catch(() => setPlaying(false)); else video.pause();
  }

  function seek(offset: number) {
    const video = videoRef.current;
    if (video) video.currentTime = Math.max(0, Math.min(video.duration || 0, video.currentTime + offset));
  }

  async function toggleFullscreen() {
    const surface = surfaceRef.current;
    if (!surface) return;
    if (document.fullscreenElement) await document.exitFullscreen();
    else await surface.requestFullscreen();
  }

  function updateTime() {
    const video = videoRef.current;
    if (!video) return;
    setCurrentTime(video.currentTime);
    setDuration(video.duration || 0);
    if (video.currentTime - lastSaveRef.current > 3) {
      lastSaveRef.current = video.currentTime;
      savePlayback();
    }
  }

  function nextEpisode() {
    if (!hasNextEpisode) return;
    const video = videoRef.current;
    if (video) {
      video.currentTime = 0;
      void video.play().catch(() => setPlaying(false));
    }
    onNextEpisode?.();
  }

  return (
    <div className="player-backdrop" role="dialog" aria-modal="true" aria-label={`${t.playPreview}: ${title}`}>
      <div className="player-surface" ref={surfaceRef}>
        <video
          ref={videoRef}
          className="player-video"
          src={SAMPLE_VIDEO}
          playsInline
          preload="metadata"
          onTimeUpdate={updateTime}
          onDurationChange={(event) => setDuration(event.currentTarget.duration || 0)}
          onPlay={() => setPlaying(true)}
          onPause={() => { setPlaying(false); savePlayback(); }}
          onEnded={() => { setPlaying(false); savePlayback(true); }}
          onClick={togglePlay}
        >
          <track kind="captions" src="/captions/en.vtt" srcLang="en" label={t.english} />
          <track kind="captions" src="/captions/de.vtt" srcLang="de" label={t.german} />
        </video>
        <div className="player-topbar"><div><span className="player-brand">CINERA</span><span className="player-title">{title}{episodeNumber ? <span className="player-episode"> · {t.episode} {episodeNumber}</span> : null}</span><span className="player-preview-note">{t.sampleNotice}</span></div><button className="player-close" onClick={onClose} aria-label={t.close}><X size={24} /></button></div>
        <div className="player-center-controls">
          <button className="player-skip" onClick={() => seek(-10)} aria-label={t.back10}><RotateCcw size={21} /><small>10</small></button>
          <button className="player-toggle" onClick={togglePlay} aria-label={playing ? t.pause : t.play}>{playing ? <Pause size={26} fill="currentColor" /> : <Play size={26} fill="currentColor" />}</button>
          <button className="player-skip" onClick={() => seek(10)} aria-label={t.forward10}><RotateCw size={21} /><small>10</small></button>
        </div>
        <div className="player-controls">
          <input className="player-seek" aria-label={t.playbackPosition} type="range" min="0" max={duration || 100} step="0.1" value={Math.min(currentTime, duration || 0)} style={{ "--seek-progress": `${duration ? (currentTime / duration) * 100 : 0}%` } as CSSProperties} onChange={(event) => { const value = Number(event.target.value); if (videoRef.current) videoRef.current.currentTime = value; setCurrentTime(value); }} />
          <div className="player-control-row">
            <div className="player-control-left"><button className="player-small-control" onClick={togglePlay} aria-label={playing ? t.pause : t.play}>{playing ? <Pause size={18} /> : <Play size={18} />}</button><button className="player-small-control" onClick={() => { setMuted((value) => !value); if (videoRef.current) videoRef.current.muted = !videoRef.current.muted; }} aria-label={muted ? t.unmute : t.mute}>{muted || volume === 0 ? <VolumeX size={19} /> : <Volume2 size={19} />}</button><input aria-label={t.volume} className="player-volume" type="range" min="0" max="1" step="0.05" value={muted ? 0 : volume} onChange={(event) => { const value = Number(event.target.value); setVolume(value); setMuted(value === 0); if (videoRef.current) { videoRef.current.volume = value; videoRef.current.muted = value === 0; } }} /><span className="player-time">{formatTime(currentTime)} / {formatTime(duration)}</span></div>
            <div className="player-control-right"><label className="player-select"><span>{t.subtitles}</span><select aria-label={t.subtitles} value={captionMode} onChange={(event) => setCaptionMode(event.target.value as "off" | Language)}><option value="off">{t.off}</option><option value="en">{t.english}</option><option value="de">{t.german}</option></select></label><button className="player-small-control" onClick={() => void toggleFullscreen()} aria-label={fullscreen ? t.exitFullscreen : t.fullscreen}>{fullscreen ? <Minimize size={18} /> : <Maximize size={18} />}</button>{hasNextEpisode && <button className="player-next" onClick={nextEpisode}>{t.nextEpisode}<span> →</span></button>}</div>
          </div>
          <div className="player-key-hint">Space {t.keyPlayPause} · ← → 10s · M {t.keyMute}</div>
        </div>
      </div>
    </div>
  );
}
