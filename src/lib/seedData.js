import { v4 as uuidv4 } from 'uuid';
import { KEYS } from './storage';

export function seedDemoData() {
  const userId = uuidv4();

  const user = {
    id: userId,
    email: 'demo@wavenote.ai',
    password: 'demo123',
    name: 'Alex Rivera',
    avatar: null,
    createdAt: new Date().toISOString(),
  };

  const projectId = uuidv4();
  const project = {
    id: projectId,
    userId,
    title: 'Midnight Sessions EP',
    description: 'Demo project for testing vocal phrases, guitar riffs, and drum patterns',
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const audioFileId = uuidv4();
  const audioFile = {
    id: audioFileId,
    userId,
    projectId,
    filename: 'midnight_session_01.wav',
    url: '/demo-audio.mp3',
    duration: 180.5,
    sampleRate: 44100,
    channels: 2,
    fileSize: 25700000,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  };

  const regions = [
    {
      id: uuidv4(),
      userId,
      audioFileId,
      projectId,
      title: 'Intro Vocal Phrase',
      label: 'vocals',
      startTime: 2.5,
      endTime: 18.3,
      color: '#6366f1',
      sourceType: 'vocals',
      createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: uuidv4(),
      userId,
      audioFileId,
      projectId,
      title: 'Guitar Riff Main',
      label: 'guitar',
      startTime: 25.0,
      endTime: 52.8,
      color: '#f59e0b',
      sourceType: 'guitar',
      createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: uuidv4(),
      userId,
      audioFileId,
      projectId,
      title: 'Drum Fill Transition',
      label: 'drums',
      startTime: 60.0,
      endTime: 75.5,
      color: '#ef4444',
      sourceType: 'drums',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: uuidv4(),
      userId,
      audioFileId,
      projectId,
      title: 'Harmonic Layer Pad',
      label: 'harmonic',
      startTime: 80.0,
      endTime: 140.0,
      color: '#10b981',
      sourceType: 'harmonic',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ];

  const notes = [
    {
      id: uuidv4(),
      userId,
      projectId,
      audioFileId,
      regionId: regions[0].id,
      title: 'Vocal Take Notes',
      body: 'Strong delivery on the chorus hook. Consider layering harmony in the second half. Pitch is slightly sharp around 12s mark.',
      noteType: 'region',
      createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: uuidv4(),
      userId,
      projectId,
      audioFileId,
      regionId: regions[1].id,
      title: 'Guitar Tone Settings',
      body: 'Using neck pickup with slight overdrive. Reverb at 30%, delay at 1/4 note. EQ: cut 200Hz, boost 2kHz.',
      noteType: 'region',
      createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ];

  const labels = [
    {
      id: uuidv4(),
      userId,
      regionId: regions[0].id,
      labelName: 'lead vocal',
      labelGroup: 'vocals',
      confidence: 0.95,
      approved: true,
      suggestedBy: 'user',
      createdAt: new Date().toISOString(),
    },
    {
      id: uuidv4(),
      userId,
      regionId: regions[0].id,
      labelName: 'verse',
      labelGroup: 'structure',
      confidence: 0.88,
      approved: false,
      suggestedBy: 'ai',
      createdAt: new Date().toISOString(),
    },
    {
      id: uuidv4(),
      userId,
      regionId: regions[1].id,
      labelName: 'riff',
      labelGroup: 'guitar',
      confidence: 0.92,
      approved: true,
      suggestedBy: 'user',
      createdAt: new Date().toISOString(),
    },
    {
      id: uuidv4(),
      userId,
      regionId: regions[2].id,
      labelName: 'fill',
      labelGroup: 'drums',
      confidence: 0.90,
      approved: true,
      suggestedBy: 'ai',
      createdAt: new Date().toISOString(),
    },
  ];

  const analyses = [
    {
      id: uuidv4(),
      userId,
      regionId: regions[0].id,
      audioFileId: null,
      analysisType: 'frequency',
      resultJson: JSON.stringify({
        dominantFrequencies: [220, 440, 880],
        energyDistribution: { low: 0.15, mid: 0.60, high: 0.25 },
        harmonicPercussive: { harmonic: 0.85, percussive: 0.15 },
        confidence: 0.91,
        bpm: null,
        key: 'A minor',
        summary: 'Clear vocal presence with strong midrange energy. Fundamental at 220Hz (A3). Good harmonic content.',
      }),
      createdAt: new Date().toISOString(),
    },
  ];

  const stems = [
    {
      id: uuidv4(),
      userId,
      audioFileId,
      stemType: 'vocals',
      fileUrl: '/stems/vocals.mp3',
      status: 'ready',
      createdAt: new Date().toISOString(),
    },
    {
      id: uuidv4(),
      userId,
      audioFileId,
      stemType: 'drums',
      fileUrl: '/stems/drums.mp3',
      status: 'ready',
      createdAt: new Date().toISOString(),
    },
    {
      id: uuidv4(),
      userId,
      audioFileId,
      stemType: 'bass',
      fileUrl: '/stems/bass.mp3',
      status: 'processing',
      createdAt: new Date().toISOString(),
    },
    {
      id: uuidv4(),
      userId,
      audioFileId,
      stemType: 'other',
      fileUrl: '/stems/other.mp3',
      status: 'ready',
      createdAt: new Date().toISOString(),
    },
  ];

  const chatThreadId = uuidv4();
  const chatThread = {
    id: chatThreadId,
    userId,
    projectId,
    audioFileId,
    regionId: null,
    title: 'Midnight Session Analysis',
    createdAt: new Date().toISOString(),
  };

  const chatMessages = [
    {
      id: uuidv4(),
      userId,
      threadId: chatThreadId,
      role: 'assistant',
      content: "Hello! I'm your WaveNote AI assistant. I can help you label audio regions, suggest classifications, and analyze your recordings. What would you like to work on?",
      metadata: null,
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: uuidv4(),
      userId,
      threadId: chatThreadId,
      role: 'user',
      content: "Can you analyze the intro vocal phrase and suggest some labels?",
      metadata: JSON.stringify({ regionId: regions[0].id }),
      createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: uuidv4(),
      userId,
      threadId: chatThreadId,
      role: 'assistant',
      content: "Based on the analysis of 'Intro Vocal Phrase' (2.5s - 18.3s):\n\n**Suggested Labels:**\n• lead vocal (confidence: 95%)\n• verse (confidence: 88%)\n• male vocal (confidence: 82%)\n\n**Observations:**\n• Strong midrange presence (600-3000Hz)\n• Consistent energy throughout phrase\n• Slight pitch variance detected around 12s\n\nWould you like me to auto-apply these labels?",
      metadata: JSON.stringify({ regionId: regions[0].id, suggestions: ['lead vocal', 'verse', 'male vocal'] }),
      createdAt: new Date(Date.now() - 55 * 60 * 1000).toISOString(),
    },
  ];

  localStorage.setItem(KEYS.USERS, JSON.stringify([user]));
  localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
  localStorage.setItem(KEYS.PROJECTS, JSON.stringify([project]));
  localStorage.setItem(KEYS.AUDIO_FILES, JSON.stringify([audioFile]));
  localStorage.setItem(KEYS.REGIONS, JSON.stringify(regions));
  localStorage.setItem(KEYS.NOTES, JSON.stringify(notes));
  localStorage.setItem(KEYS.LABELS, JSON.stringify(labels));
  localStorage.setItem(KEYS.ANALYSES, JSON.stringify(analyses));
  localStorage.setItem(KEYS.STEMS, JSON.stringify(stems));
  localStorage.setItem(KEYS.CHAT_THREADS, JSON.stringify([chatThread]));
  localStorage.setItem(KEYS.CHAT_MESSAGES, JSON.stringify(chatMessages));

  return { user, project, audioFile };
}
