import { getItemsByKey, deleteItem, KEYS } from '../lib/storage';
import { Music, Mic, Trash2, Download, Sparkles, FolderOpen } from 'lucide-react';

export default function Library() {
  const audioFiles = getItemsByKey(KEYS.AUDIO_FILES);
  const regions = getItemsByKey(KEYS.REGIONS);
  const notes = getItemsByKey(KEYS.NOTES);
  const labels = getItemsByKey(KEYS.LABELS);
  const stems = getItemsByKey(KEYS.STEMS);
  const projects = getItemsByKey(KEYS.PROJECTS);

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProjectName = (projectId) => {
    const project = projects.find(p => p.id === projectId);
    return project?.title || 'Unknown';
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Library</h1>
        <p className="text-dark-400">Manage your clips, stems, labels, and notes</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Audio Files', value: audioFiles.length, icon: Music },
          { label: 'Regions', value: regions.length, icon: Sparkles },
          { label: 'Notes', value: notes.length, icon: Mic },
          { label: 'Stems', value: stems.length, icon: Download },
        ].map((stat, i) => (
          <div key={i} className="bg-dark-900 border border-dark-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-dark-500 uppercase">{stat.label}</span>
              <stat.icon className="w-4 h-4 text-accent" />
            </div>
            <p className="text-2xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Audio Files */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Audio Files</h2>
        <div className="space-y-3">
          {audioFiles.map(file => (
            <div key={file.id} className="bg-dark-900 border border-dark-800 rounded-xl p-4 hover:border-dark-700 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Music className="w-5 h-5 text-accent" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{file.filename}</p>
                  <div className="flex items-center gap-3 text-xs text-dark-500 mt-0.5">
                    <span>{getProjectName(file.projectId)}</span>
                    <span>•</span>
                    <span>{formatDuration(file.duration)}</span>
                    <span>•</span>
                    <span>{file.sampleRate}Hz</span>
                  </div>
                </div>
                <button
                  onClick={() => deleteItem(KEYS.AUDIO_FILES, file.id)}
                  className="p-2 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          {audioFiles.length === 0 && (
            <div className="text-center py-8 text-dark-500">
              <Music className="w-8 h-8 mx-auto mb-2 text-dark-700" />
              <p>No audio files yet</p>
            </div>
          )}
        </div>
      </section>

      {/* Saved Regions */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Saved Regions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {regions.map(region => (
            <div key={region.id} className="bg-dark-900 border border-dark-800 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: region.color }} />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{region.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-dark-800 text-dark-300">
                      {region.label}
                    </span>
                    <span className="text-xs text-dark-500">
                      {formatDuration(region.startTime)} - {formatDuration(region.endTime)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Labels */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Labels</h2>
        <div className="flex flex-wrap gap-2">
          {labels.map(label => (
            <span
              key={label.id}
              className={`text-xs px-3 py-1.5 rounded-full border ${
                label.approved
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : label.suggestedBy === 'ai'
                  ? 'bg-accent/10 border-accent/30 text-accent'
                  : 'bg-dark-800 border-dark-700 text-dark-300'
              }`}
            >
              {label.labelName}
              {label.suggestedBy === 'ai' && ' ✨'}
            </span>
          ))}
          {labels.length === 0 && (
            <p className="text-dark-500 text-sm">No labels yet. AI will suggest labels when you analyze regions.</p>
          )}
        </div>
      </section>
    </div>
  );
}
