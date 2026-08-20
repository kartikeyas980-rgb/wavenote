import { useState } from 'react';
import {
  getItemsByKey, createItem, updateItem, deleteItem, KEYS
} from '../lib/storage';
import { Plus, Trash2, Edit, MessageSquare, Music, Sparkles } from 'lucide-react';

export default function RegionPanel({ audioFile, selectedRegion, onSelectRegion }) {
  const [showNewNote, setShowNewNote] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteBody, setNewNoteBody] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [activeTab, setActiveTab] = useState('regions');

  if (!audioFile) {
    return (
      <div className="bg-dark-900 border border-dark-800 rounded-2xl p-6 h-full flex items-center justify-center">
        <p className="text-dark-500 text-sm">Select an audio file to view regions</p>
      </div>
    );
  }

  const regions = getItemsByKey(KEYS.REGIONS).filter(r => r.audioFileId === audioFile.id);
  const notes = getItemsByKey(KEYS.NOTES).filter(n => n.audioFileId === audioFile.id);
  const allLabels = getItemsByKey(KEYS.LABELS);
  const analyses = getItemsByKey(KEYS.ANALYSES);

  const selectedRegionData = selectedRegion ? regions.find(r => r.id === selectedRegion.id) : null;
  const regionNotes = selectedRegionData
    ? getItemsByKey(KEYS.NOTES).filter(n => n.regionId === selectedRegionData.id)
    : [];
  const regionLabels = selectedRegionData
    ? allLabels.filter(l => l.regionId === selectedRegionData.id)
    : [];
  const regionAnalysis = selectedRegionData
    ? analyses.find(a => a.regionId === selectedRegionData.id)
    : null;

  const handleSaveNote = () => {
    if (!newNoteTitle.trim()) return;
    createItem(KEYS.NOTES, {
      projectId: audioFile.projectId,
      audioFileId: audioFile.id,
      regionId: selectedRegionData?.id || null,
      title: newNoteTitle,
      body: newNoteBody,
      noteType: selectedRegionData ? 'region' : 'file',
    });
    setNewNoteTitle('');
    setNewNoteBody('');
    setShowNewNote(false);
  };

  const handleAddLabel = (regionId) => {
    if (!newLabel.trim()) return;
    createItem(KEYS.LABELS, {
      regionId,
      labelName: newLabel,
      labelGroup: 'custom',
      confidence: 1.0,
      approved: false,
      suggestedBy: 'user',
    });
    setNewLabel('');
  };

  const formatTime = (time) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getLabelColor = (label) => {
    const colors = { vocals: '#6366f1', guitar: '#f59e0b', drums: '#ef4444', harmonic: '#10b981', other: '#64748b' };
    return colors[label?.toLowerCase()] || '#64748b';
  };

  return (
    <div className="bg-dark-900 border border-dark-800 rounded-2xl h-full flex flex-col overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-dark-800">
        {['regions', 'notes', 'analysis'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-3 text-xs font-medium uppercase tracking-wider transition-colors ${
              activeTab === tab
                ? 'text-accent border-b-2 border-accent'
                : 'text-dark-500 hover:text-dark-300'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {/* Regions Tab */}
        {activeTab === 'regions' && (
          <div className="space-y-3">
            {regions.map(region => (
              <div
                key={region.id}
                onClick={() => onSelectRegion(region)}
                className={`p-3 rounded-lg cursor-pointer transition-all ${
                  selectedRegion?.id === region.id
                    ? 'bg-accent/20 border border-accent/50'
                    : 'bg-dark-800 border border-dark-700 hover:border-dark-600'
                }`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: region.color }} />
                  <span className="text-sm font-medium">{region.title}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-dark-500">
                  <span>{formatTime(region.startTime)} - {formatTime(region.endTime)}</span>
                  <span className="px-1.5 py-0.5 rounded bg-dark-700" style={{ color: getLabelColor(region.label) }}>
                    {region.label}
                  </span>
                </div>
                {/* Region Labels */}
                {allLabels.filter(l => l.regionId === region.id).length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {allLabels.filter(l => l.regionId === region.id).map(label => (
                      <span key={label.id} className="text-xs px-2 py-0.5 rounded-full bg-dark-700 text-dark-300">
                        {label.labelName}
                        {label.suggestedBy === 'ai' && <Sparkles className="w-3 h-3 inline ml-1 text-accent" />}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {regions.length === 0 && (
              <div className="text-center py-8 text-dark-500">
                <Music className="w-8 h-8 mx-auto mb-2 text-dark-700" />
                <p className="text-sm">No regions yet</p>
                <p className="text-xs mt-1">Select a region on the waveform to create one</p>
              </div>
            )}
          </div>
        )}

        {/* Notes Tab */}
        {activeTab === 'notes' && (
          <div className="space-y-3">
            <button
              onClick={() => setShowNewNote(true)}
              className="w-full py-2 border border-dark-700 border-dashed rounded-lg text-dark-400 hover:text-dark-200 hover:border-dark-600 transition-all text-sm flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Note
            </button>

            {/* New Note Modal */}
            {showNewNote && (
              <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <div className="bg-dark-900 border border-dark-800 rounded-2xl p-6 w-full max-w-md animate-fade-in">
                  <h3 className="text-lg font-semibold mb-4">Add Note</h3>
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={newNoteTitle}
                      onChange={(e) => setNewNoteTitle(e.target.value)}
                      className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-accent"
                      placeholder="Note title"
                      autoFocus
                    />
                    <textarea
                      value={newNoteBody}
                      onChange={(e) => setNewNoteBody(e.target.value)}
                      className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-accent resize-none"
                      rows="4"
                      placeholder="Write your note..."
                    />
                  </div>
                  <div className="flex gap-3 justify-end mt-4">
                    <button onClick={() => setShowNewNote(false)} className="px-4 py-2 text-sm text-dark-400">Cancel</button>
                    <button onClick={handleSaveNote} className="px-4 py-2 bg-accent rounded-lg text-sm font-medium">Save</button>
                  </div>
                </div>
              </div>
            )}

            {notes.map(note => (
              <div key={note.id} className="bg-dark-800 border border-dark-700 rounded-lg p-3">
                <h4 className="text-sm font-medium mb-1">{note.title}</h4>
                {note.body && <p className="text-xs text-dark-400">{note.body}</p>}
              </div>
            ))}
          </div>
        )}

        {/* Analysis Tab */}
        {activeTab === 'analysis' && (
          <div className="space-y-4">
            {regionAnalysis ? (
              (() => {
                const data = JSON.parse(regionAnalysis.resultJson);
                return (
                  <>
                    {/* Summary Card */}
                    <div className="bg-dark-800 border border-dark-700 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <Sparkles className="w-4 h-4 text-accent" />
                        <span className="text-sm font-medium">AI Analysis Summary</span>
                      </div>
                      <p className="text-xs text-dark-300 leading-relaxed">{data.summary}</p>
                    </div>

                    {/* Frequency Card */}
                    <div className="bg-dark-800 border border-dark-700 rounded-xl p-4">
                      <h4 className="text-sm font-medium mb-3">Dominant Frequencies</h4>
                      <div className="flex gap-2">
                        {data.dominantFrequencies.map((freq, i) => (
                          <div key={i} className="flex-1 bg-dark-900 rounded-lg p-2 text-center">
                            <p className="text-lg font-bold text-accent">{freq}</p>
                            <p className="text-xs text-dark-500">Hz</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Energy Distribution */}
                    <div className="bg-dark-800 border border-dark-700 rounded-xl p-4">
                      <h4 className="text-sm font-medium mb-3">Energy Distribution</h4>
                      <div className="space-y-2">
                        {Object.entries(data.energyDistribution).map(([band, value]) => (
                          <div key={band} className="flex items-center gap-3">
                            <span className="text-xs text-dark-400 w-10 capitalize">{band}</span>
                            <div className="flex-1 bg-dark-900 rounded-full h-2">
                              <div
                                className="h-full rounded-full bg-accent"
                                style={{ width: `${value * 100}%` }}
                              />
                            </div>
                            <span className="text-xs text-dark-500 w-10 text-right">{(value * 100).toFixed(0)}%</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Harmonic/Percussive */}
                    <div className="bg-dark-800 border border-dark-700 rounded-xl p-4">
                      <h4 className="text-sm font-medium mb-3">Source Classification</h4>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-dark-900 rounded-lg p-3 text-center">
                          <p className="text-xs text-dark-500 mb-1">Harmonic</p>
                          <p className="text-lg font-bold text-emerald-400">{(data.harmonicPercussive.harmonic * 100).toFixed(0)}%</p>
                        </div>
                        <div className="bg-dark-900 rounded-lg p-3 text-center">
                          <p className="text-xs text-dark-500 mb-1">Percussive</p>
                          <p className="text-lg font-bold text-red-400">{(data.harmonicPercussive.percussive * 100).toFixed(0)}%</p>
                        </div>
                      </div>
                    </div>

                    {/* Additional Info */}
                    {data.key && (
                      <div className="bg-dark-800 border border-dark-700 rounded-xl p-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs text-dark-500">Key</p>
                            <p className="text-sm font-medium">{data.key}</p>
                          </div>
                          {data.bpm && (
                            <div>
                              <p className="text-xs text-dark-500">BPM</p>
                              <p className="text-sm font-medium">{data.bpm}</p>
                            </div>
                          )}
                          <div>
                            <p className="text-xs text-dark-500">Confidence</p>
                            <p className="text-sm font-medium text-accent">{(data.confidence * 100).toFixed(0)}%</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                );
              })()
            ) : (
              <div className="text-center py-8 text-dark-500">
                <Sparkles className="w-8 h-8 mx-auto mb-2 text-dark-700" />
                <p className="text-sm">No analysis yet</p>
                <p className="text-xs mt-1">Select a region and use AI chat to analyze</p>
              </div>
            )}

            {/* Spectrogram Placeholder */}
            <div className="bg-dark-800 border border-dark-700 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-medium">Spectrogram</h4>
                <span className="text-xs text-dark-500 px-2 py-1 bg-dark-900 rounded">Placeholder</span>
              </div>
              <div className="bg-dark-950 rounded-lg h-32 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-xs text-dark-600">Spectrogram View</p>
                  <p className="text-xs text-dark-700 mt-1">Ready for backend integration</p>
                </div>
              </div>
            </div>

            {/* Source Separation */}
            <div className="bg-dark-800 border border-dark-700 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-medium">Source Separation</h4>
                <button className="text-xs px-3 py-1 bg-accent/20 text-accent rounded-lg hover:bg-accent/30 transition-colors">
                  Separate Sources
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {['vocals', 'drums', 'bass', 'other'].map(stem => {
                  const stemData = getItemsByKey(KEYS.STEMS).find(s => s.stemType === stem);
                  return (
                    <div key={stem} className="bg-dark-900 rounded-lg p-3 flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${stemData?.status === 'ready' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                      <span className="text-xs capitalize">{stem}</span>
                      {stemData?.status === 'processing' && (
                        <span className="text-xs text-dark-500 ml-auto">Processing...</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
