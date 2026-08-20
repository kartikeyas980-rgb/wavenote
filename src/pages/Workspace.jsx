import { useState, useRef, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getItemsByKey, getItemById, createItem, updateItem, deleteItem, KEYS
} from '../lib/storage';
import { Play, Pause, Upload, Mic, ZoomIn, ZoomOut, Save, Trash2, FolderOpen, MessageSquare } from 'lucide-react';
import WaveformEditor from '../components/WaveformEditor';
import RegionPanel from '../components/RegionPanel';
import AIChatPanel from '../components/AIChatPanel';

export default function Workspace() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [audioFiles, setAudioFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [showUpload, setShowUpload] = useState(false);
  const [showChat, setShowChat] = useState(true);
  const [selectedRegion, setSelectedRegion] = useState(null);

  useEffect(() => {
    const proj = getItemById(KEYS.PROJECTS, projectId);
    if (!proj) {
      navigate('/');
      return;
    }
    setProject(proj);

    const files = getItemsByKey(KEYS.AUDIO_FILES).filter(f => f.projectId === projectId);
    setAudioFiles(files);
    if (files.length > 0 && !selectedFile) {
      setSelectedFile(files[0]);
    }
  }, [projectId, navigate]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const audioFile = createItem(KEYS.AUDIO_FILES, {
      projectId,
      filename: file.name,
      url: URL.createObjectURL(file),
      duration: 180,
      sampleRate: 44100,
      channels: 2,
      fileSize: file.size,
    });

    setAudioFiles(prev => [...prev, audioFile]);
    setSelectedFile(audioFile);
    setShowUpload(false);
  };

  const handleDeleteFile = (fileId) => {
    deleteItem(KEYS.AUDIO_FILES, fileId);
    setAudioFiles(prev => prev.filter(f => f.id !== fileId));
    if (selectedFile?.id === fileId) {
      setSelectedFile(audioFiles.find(f => f.id !== fileId) || null);
    }
  };

  if (!project) return null;

  return (
    <div className="h-full flex flex-col">
      {/* Project Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <button onClick={() => navigate('/')} className="p-1.5 hover:bg-dark-800 rounded-lg transition-colors">
            <FolderOpen className="w-5 h-5 text-dark-400" />
          </button>
          <h1 className="text-2xl font-bold">{project.title}</h1>
        </div>
        {project.description && (
          <p className="text-dark-400 text-sm ml-9">{project.description}</p>
        )}
      </div>

      <div className="flex-1 flex gap-6 min-h-0">
        {/* Left Panel - Files */}
        <div className="w-64 flex-shrink-0 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-dark-400 uppercase tracking-wider">Files</h3>
            <button
              onClick={() => setShowUpload(true)}
              className="p-1.5 hover:bg-dark-800 rounded-lg transition-colors"
              title="Upload audio"
            >
              <Upload className="w-4 h-4 text-dark-400" />
            </button>
          </div>

          {/* Upload Modal */}
          {showUpload && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="bg-dark-900 border border-dark-800 rounded-2xl p-6 w-full max-w-md animate-fade-in">
                <h3 className="text-lg font-semibold mb-4">Upload Audio File</h3>
                <input
                  type="file"
                  accept="audio/*"
                  onChange={handleFileUpload}
                  className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-3 text-dark-100 file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-accent file:text-white file:text-sm"
                />
                <div className="flex gap-3 justify-end mt-4">
                  <button onClick={() => setShowUpload(false)} className="px-4 py-2 text-dark-400 hover:text-dark-100">
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* File List */}
          <div className="space-y-2 flex-1 overflow-y-auto">
            {audioFiles.map(file => (
              <div
                key={file.id}
                onClick={() => setSelectedFile(file)}
                className={`p-3 rounded-lg cursor-pointer transition-all duration-200 group ${
                  selectedFile?.id === file.id
                    ? 'bg-accent/20 border border-accent/50'
                    : 'bg-dark-900 border border-dark-800 hover:border-dark-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium truncate flex-1">{file.filename}</p>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeleteFile(file.id); }}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-dark-500 mt-1">
                  {Math.floor(file.duration / 60)}:{(file.duration % 60).toFixed(0).padStart(2, '0')}
                </p>
              </div>
            ))}

            {audioFiles.length === 0 && (
              <div className="text-center py-8 text-dark-500">
                <Upload className="w-8 h-8 mx-auto mb-2 text-dark-700" />
                <p className="text-sm">No audio files yet</p>
                <button
                  onClick={() => setShowUpload(true)}
                  className="text-accent text-sm mt-2 hover:underline"
                >
                  Upload your first file
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Center - Waveform Editor */}
        <div className="flex-1 flex flex-col min-w-0">
          {selectedFile ? (
            <WaveformEditor
              audioFile={selectedFile}
              selectedRegion={selectedRegion}
              onSelectRegion={setSelectedRegion}
            />
          ) : (
            <div className="flex-1 flex items-center justify-center bg-dark-900/50 border border-dark-800 rounded-2xl">
              <div className="text-center">
                <Music className="w-16 h-16 mx-auto text-dark-700 mb-4" />
                <p className="text-dark-400 mb-2">No audio file selected</p>
                <button
                  onClick={() => setShowUpload(true)}
                  className="px-4 py-2 bg-accent hover:bg-accent-dark rounded-lg text-sm font-medium"
                >
                  Upload Audio
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel - Region Details */}
        <div className="w-80 flex-shrink-0">
          <RegionPanel
            audioFile={selectedFile}
            selectedRegion={selectedRegion}
            onSelectRegion={setSelectedRegion}
          />
        </div>
      </div>

      {/* Bottom - AI Chat */}
      {showChat ? (
        <div className="h-80 mt-6 border-t border-dark-800 pt-4">
          <AIChatPanel
            projectId={projectId}
            audioFileId={selectedFile?.id}
            regionId={selectedRegion?.id}
            onClose={() => setShowChat(false)}
          />
        </div>
      ) : (
        <button
          onClick={() => setShowChat(true)}
          className="fixed bottom-6 right-6 p-4 bg-accent hover:bg-accent-dark rounded-full shadow-lg shadow-accent/30 transition-all duration-200 z-40"
        >
          <MessageSquare className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}

function Music(props) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  );
}
