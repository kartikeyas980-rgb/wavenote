import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getItemsByKey, createItem, KEYS } from '../lib/storage';
import { Music, FolderOpen, Plus, Clock, Mic, Upload, Sparkles } from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const [showNewProject, setShowNewProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');

  const projects = getItemsByKey(KEYS.PROJECTS);
  const audioFiles = getItemsByKey(KEYS.AUDIO_FILES);
  const regions = getItemsByKey(KEYS.REGIONS);

  const handleCreateProject = (e) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;

    const project = createItem(KEYS.PROJECTS, {
      title: newProjectName,
      description: newProjectDesc,
      userId: JSON.parse(localStorage.getItem(KEYS.CURRENT_USER))?.id,
    });

    setNewProjectName('');
    setNewProjectDesc('');
    setShowNewProject(false);
    navigate(`/project/${project.id}`);
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-dark-400">Manage your audio projects and recordings</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Projects', value: projects.length, icon: FolderOpen, color: 'text-accent' },
          { label: 'Audio Files', value: audioFiles.length, icon: Music, color: 'text-amber-400' },
          { label: 'Regions', value: regions.length, icon: Sparkles, color: 'text-emerald-400' },
        ].map((stat, i) => (
          <div key={i} className="bg-dark-900 border border-dark-800 rounded-xl p-5 hover:border-dark-700 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <span className="text-dark-400 text-sm">{stat.label}</span>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <p className="text-3xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Projects */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Projects</h2>
          <button
            onClick={() => setShowNewProject(true)}
            className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-dark rounded-lg text-sm font-medium transition-all duration-200"
          >
            <Plus className="w-4 h-4" />
            New Project
          </button>
        </div>

        {/* New Project Modal */}
        {showNewProject && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-dark-900 border border-dark-800 rounded-2xl p-6 w-full max-w-md animate-fade-in">
              <h3 className="text-lg font-semibold mb-4">Create New Project</h3>
              <form onSubmit={handleCreateProject} className="space-y-4">
                <div>
                  <label className="text-sm text-dark-400 mb-1.5 block">Project Name</label>
                  <input
                    type="text"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-2.5 text-dark-100 focus:outline-none focus:border-accent"
                    placeholder="My Audio Project"
                    autoFocus
                  />
                </div>
                <div>
                  <label className="text-sm text-dark-400 mb-1.5 block">Description (optional)</label>
                  <textarea
                    value={newProjectDesc}
                    onChange={(e) => setNewProjectDesc(e.target.value)}
                    className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-2.5 text-dark-100 focus:outline-none focus:border-accent resize-none"
                    rows="3"
                    placeholder="Describe your project..."
                  />
                </div>
                <div className="flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowNewProject(false)}
                    className="px-4 py-2 text-dark-400 hover:text-dark-100 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-accent hover:bg-accent-dark rounded-lg text-sm font-medium"
                  >
                    Create Project
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Project List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map(project => {
            const projectFiles = audioFiles.filter(f => f.projectId === project.id);
            return (
              <div
                key={project.id}
                onClick={() => navigate(`/project/${project.id}`)}
                className="bg-dark-900 border border-dark-800 rounded-xl p-5 hover:border-accent/50 hover:shadow-lg hover:shadow-accent/5 transition-all duration-200 cursor-pointer group"
              >
                <div className="flex items-start justify-between mb-3">
                  <FolderOpen className="w-8 h-8 text-accent/70 group-hover:text-accent transition-colors" />
                  <span className="text-xs text-dark-500">
                    {projectFiles.length} file{projectFiles.length !== 1 ? 's' : ''}
                  </span>
                </div>
                <h3 className="font-semibold mb-1 group-hover:text-accent transition-colors">{project.title}</h3>
                {project.description && (
                  <p className="text-sm text-dark-400 line-clamp-2">{project.description}</p>
                )}
                <div className="flex items-center gap-1.5 mt-3 text-xs text-dark-500">
                  <Clock className="w-3 h-3" />
                  {new Date(project.updatedAt || project.createdAt).toLocaleDateString()}
                </div>
              </div>
            );
          })}

          {/* Empty State */}
          {projects.length === 0 && (
            <div className="col-span-full text-center py-12 text-dark-500">
              <FolderOpen className="w-12 h-12 mx-auto mb-3 text-dark-700" />
              <p>No projects yet. Create your first project to get started!</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      {audioFiles.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Recent Recordings</h2>
          <div className="space-y-3">
            {audioFiles.slice(0, 5).map(file => (
              <div key={file.id} className="bg-dark-900 border border-dark-800 rounded-xl p-4 flex items-center gap-4 hover:border-dark-700 transition-colors">
                <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Music className="w-5 h-5 text-accent" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{file.filename}</p>
                  <p className="text-sm text-dark-400">
                    {formatDuration(file.duration)} • {file.sampleRate}Hz • {file.channels}ch
                  </p>
                </div>
                <button
                  onClick={() => {
                    const project = projects.find(p => p.id === file.projectId);
                    if (project) navigate(`/project/${project.id}`);
                  }}
                  className="px-3 py-1.5 text-sm bg-dark-800 hover:bg-dark-700 rounded-lg transition-colors"
                >
                  Open
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
