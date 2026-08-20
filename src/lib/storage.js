import { v4 as uuidv4 } from 'uuid';

const STORAGE_KEYS = {
  USERS: 'wavenote_users',
  CURRENT_USER: 'wavenote_current_user',
  PROJECTS: 'wavenote_projects',
  AUDIO_FILES: 'wavenote_audio_files',
  REGIONS: 'wavenote_regions',
  NOTES: 'wavenote_notes',
  LABELS: 'wavenote_labels',
  ANALYSES: 'wavenote_analyses',
  STEMS: 'wavenote_stems',
  CLIPS: 'wavenote_clips',
  CHAT_THREADS: 'wavenote_chat_threads',
  CHAT_MESSAGES: 'wavenote_chat_messages',
};

export function generateId() {
  return uuidv4();
}

function getItems(key) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function setItems(key, items) {
  localStorage.setItem(key, JSON.stringify(items));
}

export function createItem(key, item) {
  const items = getItems(key);
  const newItem = { ...item, id: generateId(), createdAt: new Date().toISOString() };
  items.push(newItem);
  setItems(key, items);
  return newItem;
}

export function getItemsByKey(key) {
  return getItems(key);
}

export function getItemById(key, id) {
  const items = getItems(key);
  return items.find(item => item.id === id);
}

export function updateItem(key, id, updates) {
  const items = getItems(key);
  const index = items.findIndex(item => item.id === id);
  if (index !== -1) {
    items[index] = { ...items[index], ...updates, updatedAt: new Date().toISOString() };
    setItems(key, items);
    return items[index];
  }
  return null;
}

export function deleteItem(key, id) {
  const items = getItems(key);
  const filtered = items.filter(item => item.id !== id);
  setItems(key, filtered);
}

export function getItemsByField(key, field, value) {
  const items = getItems(key);
  return items.filter(item => item[field] === value);
}

export function getCurrentUser() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function setCurrentUser(user) {
  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
}

export function logout() {
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
}

export function createUser(email, password, name) {
  const users = getItems(STORAGE_KEYS.USERS);
  const existing = users.find(u => u.email === email);
  if (existing) return null;
  const user = { email, password, name, avatar: null };
  users.push({ ...user, id: generateId() });
  setItems(STORAGE_KEYS.USERS, users);
  return user;
}

export function loginUser(email, password) {
  const users = getItems(STORAGE_KEYS.USERS);
  const user = users.find(u => u.email === email && u.password === password);
  if (user) {
    setCurrentUser(user);
    return user;
  }
  return null;
}

export const KEYS = STORAGE_KEYS;
