import { useEffect, useRef, useState } from "react";
import { Music2, Pause, Play, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import gardenTrack from "@/assets/botanical-garden.mp3.asset.json";

export function GardenAudio() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [volume, setVolume] = useState(25);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      const saved = Number(localStorage.getItem("sehltech-garden-volume") ?? "25");
      if (Number.isFinite(saved) && saved >= 0 && saved <= 100) {
        audio.volume = saved / 100;
        setVolume(saved);
      }
    } catch { audio.volume = 0.25; }
    return () => audio.pause();
  }, []);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio || loading) return;
    if (!audio.paused) { audio.pause(); return; }
    setFailed(false);
    setLoading(true);
    try { await audio.play(); } catch { setFailed(true); } finally { setLoading(false); }
  };

  const adjustVolume = (values: number[]) => {
    const next = values[0];
    if (next === undefined) return;
    setVolume(next);
    if (audioRef.current) audioRef.current.volume = next / 100;
    try { localStorage.setItem("sehltech-garden-volume", String(next)); } catch { /* Optional preference. */ }
  };

  return <>
    <audio ref={audioRef} src={gardenTrack.url} preload="none" loop
      onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onError={() => { setPlaying(false); setLoading(false); setFailed(true); }} />
    <Popover>
      <PopoverTrigger asChild>
        <Button variant={playing ? "secondary" : "ghost"} size="icon"
          className="shrink-0" aria-label="Garden music" title="Garden music">
          <Music2 className={playing ? "text-primary" : "text-muted-foreground"} />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64">
        <div className="flex items-center justify-between gap-3">
          <div><p className="font-display text-base font-semibold">Garden stillness</p>
            <p className="mt-1 text-xs text-muted-foreground">Piano, birdsong & rustling leaves</p></div>
          <Button size="icon" variant="secondary" disabled={loading}
            aria-label={playing ? "Pause garden music" : "Play garden music"}
            title={playing ? "Pause garden music" : "Play garden music"} onClick={() => void toggle()}>
            {playing ? <Pause /> : <Play />}
          </Button>
        </div>
        <div className="mt-5 flex items-center gap-3">
          <Volume2 className="h-4 w-4 shrink-0 text-muted-foreground" />
          <Slider aria-label="Music volume" value={[volume]} min={0} max={100} step={1} onValueChange={adjustVolume} />
          <span className="w-8 text-right text-xs tabular-nums text-muted-foreground">{volume}%</span>
        </div>
        {failed && <p role="alert" className="mt-3 text-xs text-destructive">Music couldn't start. Please try again.</p>}
      </PopoverContent>
    </Popover>
  </>;
}