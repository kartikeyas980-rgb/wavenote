import { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, ZoomIn, ZoomOut, Save, MousePointer, Crop } from 'lucide-react';
import { getItemsByKey, createItem, updateItem, KEYS } from '../lib/storage';

export default function WaveformEditor({ audioFile, selectedRegion, onSelectRegion }) {
  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(audioFile?.duration || 180);
  const [zoom, setZoom] = useState(1);
  const [isSelecting, setIsSelecting] = useState(false);
  const [selection, setSelection] = useState(null);
  const [regions, setRegions] = useState([]);
  const [showSaveRegion, setShowSaveRegion] = useState(false);
  const [newRegionTitle, setNewRegionTitle] = useState('');
  const [newRegionLabel, setNewRegionLabel] = useState('');

  useEffect(() => {
    if (audioFile) {
      const storedRegions = getItemsByKey(KEYS.REGIONS).filter(r => r.audioFileId === audioFile.id);
      setRegions(storedRegions);
    }
  }, [audioFile]);

  // Draw waveform
  useEffect(() => {
    if (!canvasRef.current || !audioFile) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    canvas.width = canvas.offsetWidth * dpr;
    canvas.height = canvas.offsetHeight * dpr;
    ctx.scale(dpr, dpr);

    const width = canvas.offsetWidth;
    const height = canvas.offsetHeight;
    const centerY = height / 2;

    ctx.clearRect(0, 0, width, height);

    // Background
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, width, height);

    // Draw regions
    regions.forEach(region => {
      const x1 = (region.startTime / duration) * width * zoom;
      const x2 = (region.endTime / duration) * width * zoom;
      ctx.fillStyle = region.color + '30';
      ctx.fillRect(x1, 0, x2 - x1, height);
      ctx.fillStyle = region.color;
      ctx.fillRect(x1, 0, 2, height);
      ctx.fillRect(x2, 0, 2, height);

      // Label
      ctx.fillStyle = region.color;
      ctx.font = '11px system-ui';
      ctx.fillText(region.title, x1 + 6, 20);
    });

    // Draw waveform (simulated)
    const barWidth = 2;
    const gap = 1;
    const numBars = Math.floor((width * zoom) / (barWidth + gap));

    for (let i = 0; i < numBars; i++) {
      const x = i * (barWidth + gap);
      const t = i / numBars;
      const seed = Math.sin(i * 0.1) * 0.5 + Math.sin(i * 0.03) * 0.3 + Math.sin(i * 0.01) * 0.2;
      const amp = Math.abs(seed) * (centerY - 10) + 5;

      // Color based on region or default
      let color = '#6366f1';
      if (selection && x >= selection.startX && x <= selection.endX) {
        color = '#f59e0b';
      }
      ctx.fillStyle = color + '80';

      ctx.fillRect(x, centerY - amp, barWidth, amp * 2);
    }

    // Playhead
    if (duration > 0) {
      const playheadX = (currentTime / duration) * width * zoom;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(playheadX, 0);
      ctx.lineTo(playheadX, height);
      ctx.stroke();
    }

    // Selection rectangle
    if (selection && isSelecting) {
      const x = Math.min(selection.startX, selection.currentX);
      const w = Math.abs(selection.currentX - selection.startX);
      ctx.fillStyle = '#f59e0b30';
      ctx.fillRect(x, 0, w, height);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, 0, w, height);
    }

    // Time ruler
    ctx.fillStyle = '#475569';
    ctx.font = '10px monospace';
    const timeStep = duration / 10;
    for (let i = 0; i <= 10; i++) {
      const x = (i * timeStep / duration) * width * zoom;
      const time = i * timeStep;
      ctx.fillText(`${Math.floor(time / 60)}:${(time % 60).toFixed(0).padStart(2, '0')}`, x + 4, height - 8);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x, 0, 1, height);
      ctx.fillStyle = '#475569';
    }
  }, [audioFile, regions, currentTime, duration, zoom, selection, isSelecting]);

  const handleMouseDown = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    setIsSelecting(true);
    setSelection({ startX: x, currentX: x, startTime: (x / (rect.width * zoom)) * duration });
  };

  const handleMouseMove = (e) => {
    if (!isSelecting) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    setSelection(prev => ({ ...prev, currentX: x }));
  };

  const handleMouseUp = () => {
    if (isSelecting && selection) {
      const startX = Math.min(selection.startX, selection.currentX);
      const endX = Math.max(selection.startX, selection.currentX);
      const startTime = (startX / (canvasRef.current.offsetWidth * zoom)) * duration;
      const endTime = (endX / (canvasRef.current.offsetWidth * zoom)) * duration;

      if (endTime - startTime > 0.5) {
        setSelection({ ...selection, startTime, endTime });
        setShowSaveRegion(true);
      } else {
        setSelection(null);
      }
    }
    setIsSelecting(false);
  };

  const handleSaveRegion = () => {
    if (!newRegionTitle.trim() || !audioFile) return;

    const region = createItem(KEYS.REGIONS, {
      audioFileId: audioFile.id,
      projectId: audioFile.projectId,
      title: newRegionTitle,
      label: newRegionLabel || 'unlabeled',
      startTime: selection.startTime,
      endTime: selection.endTime,
      color: getLabelColor(newRegionLabel),
      sourceType: newRegionLabel || 'other',
    });

    setRegions(prev => [...prev, region]);
    setNewRegionTitle('');
    setNewRegionLabel('');
    setShowSaveRegion(false);
    setSelection(null);
  };

  const handlePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const getLabelColor = (label) => {
    const colors = { vocals: '#6366f1', guitar: '#f59e0b', drums: '#ef4444', harmonic: '#10b981', other: '#64748b' };
    return colors[label] || '#64748b';
  };

  const formatTime = (time) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!audioFile) return null;

  return (
    <div className="flex-1 flex flex-col bg-dark-900/50 border border-dark-800 rounded-2xl overflow-hidden">
      {/* Toolbar */}
      <div className="h-12 border-b border-dark-800 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <button
            onClick={handlePlayPause}
            className="p-1.5 hover:bg-dark-800 rounded-lg transition-colors"
            title="Play/Pause (Space)"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <span className="text-sm text-dark-400 font-mono">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoom(Math.max(1, zoom - 0.5))}
            className="p-1.5 hover:bg-dark-800 rounded-lg transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs text-dark-500 w-12 text-center">{zoom.toFixed(1)}x</span>
          <button
            onClick={() => setZoom(zoom + 0.5)}
            className="p-1.5 hover:bg-dark-800 rounded-lg transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <div className="w-px h-6 bg-dark-800 mx-2" />
          <Crop className="w-4 h-4 text-dark-400" title="Select region" />
        </div>
      </div>

      {/* Waveform Canvas */}
      <div className="flex-1 relative cursor-crosshair">
        <canvas
          ref={canvasRef}
          className="w-full h-full"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />
      </div>

      {/* Save Region Modal */}
      {showSaveRegion && (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-10">
          <div className="bg-dark-900 border border-dark-800 rounded-2xl p-6 w-full max-w-sm animate-fade-in">
            <h3 className="text-lg font-semibold mb-4">Save Region</h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm text-dark-400 mb-1 block">Title</label>
                <input
                  type="text"
                  value={newRegionTitle}
                  onChange={(e) => setNewRegionTitle(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-accent"
                  placeholder="e.g., Intro Vocal Phrase"
                  autoFocus
                />
              </div>
              <div>
                <label className="text-sm text-dark-400 mb-1 block">Label</label>
                <select
                  value={newRegionLabel}
                  onChange={(e) => setNewRegionLabel(e.target.value)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-accent"
                >
                  <option value="">Select label...</option>
                  <option value="vocals">Vocals</option>
                  <option value="guitar">Guitar</option>
                  <option value="drums">Drums</option>
                  <option value="bass">Bass</option>
                  <option value="harmonic">Harmonic</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <p className="text-xs text-dark-500">
                {selection ? `${formatTime(selection.startTime)} - ${formatTime(selection.endTime)}` : ''}
              </p>
            </div>
            <div className="flex gap-3 justify-end mt-4">
              <button
                onClick={() => { setShowSaveRegion(false); setSelection(null); }}
                className="px-4 py-2 text-sm text-dark-400 hover:text-dark-100"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveRegion}
                className="px-4 py-2 bg-accent hover:bg-accent-dark rounded-lg text-sm font-medium"
              >
                Save Region
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hidden audio element */}
      <audio
        ref={audioRef}
        onTimeUpdate={(e) => setCurrentTime(e.target.currentTime)}
        onEnded={() => setIsPlaying(false)}
      />
    </div>
  );
}
