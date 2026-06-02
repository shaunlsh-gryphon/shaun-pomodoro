import { shaunProfileStats, shaunStudyHistory } from '@/data/shaunStudyHistory';

const STUDY_SESSIONS_KEY = 'local-study-sessions';
const OWNER_UNLOCK_KEY = 'local-owner-unlocked';
const HISTORY_KEY = 'pomodoro-daily-history';
const XP_KEY = 'pomodoro-xp';
const TASK_COUNT_KEY = 'pomodoro-task-count';

function readJson(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function readNumber(key, fallback = 0) {
  const value = Number(localStorage.getItem(key));
  return Number.isFinite(value) ? value : fallback;
}

function writeMaxNumber(key, value) {
  localStorage.setItem(key, String(Math.max(readNumber(key), value)));
}

function matchesFilter(record, filters = {}) {
  return Object.entries(filters).every(([key, value]) => record[key] === value);
}

function createLocalEntity(storageKey) {
  return {
    async filter(filters = {}) {
      return readJson(storageKey, []).filter((record) => matchesFilter(record, filters));
    },
    async get(id) {
      return readJson(storageKey, []).find((record) => record.id === id) || null;
    },
    async create(data) {
      const records = readJson(storageKey, []);
      const record = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        createdAt: new Date().toISOString(),
        ...data,
      };
      records.push(record);
      writeJson(storageKey, records);
      return record;
    },
    async update(id, data) {
      const records = readJson(storageKey, []);
      const index = records.findIndex((record) => record.id === id);
      if (index === -1) return null;
      records[index] = { ...records[index], ...data, updatedAt: new Date().toISOString() };
      writeJson(storageKey, records);
      return records[index];
    },
    async delete(id) {
      const records = readJson(storageKey, []);
      writeJson(storageKey, records.filter((record) => record.id !== id));
      return { id };
    },
  };
}

function mergeSeedRecords(records, seedRecords) {
  const merged = [...records];

  for (const seed of seedRecords) {
    const index = merged.findIndex(
      (record) => record.date === seed.date && (!record.profile_code || record.profile_code === seed.profile_code)
    );

    if (index >= 0) {
      merged[index] = {
        ...merged[index],
        ...seed,
        updatedAt: new Date().toISOString(),
      };
    } else {
      merged.push({
        id: crypto.randomUUID ? crypto.randomUUID() : `shaun-${seed.date}`,
        createdAt: new Date().toISOString(),
        ...seed,
      });
    }
  }

  return merged;
}

function sortHistory(records) {
  return [...records].sort((a, b) => new Date(`${a.date} 2026`) - new Date(`${b.date} 2026`));
}

function seedShaunHistory() {
  if (typeof localStorage === 'undefined') return;

  const records = readJson(STUDY_SESSIONS_KEY, []);
  const merged = sortHistory(mergeSeedRecords(records, shaunStudyHistory));
  writeJson(STUDY_SESSIONS_KEY, merged);
  writeJson(HISTORY_KEY, sortHistory(mergeSeedRecords(readJson(HISTORY_KEY, []), shaunStudyHistory)));

  writeMaxNumber(TASK_COUNT_KEY, shaunProfileStats.tasksCompleted);
  writeMaxNumber(XP_KEY, shaunProfileStats.xp);

}

seedShaunHistory();

const fallbackNotes = [
  'Curiosity compounds. Let it run today.',
  'Mastery is focus repeated until it becomes instinct.',
  'Trust the work you have already done.',
  'Small deliberate efforts still move the whole machine.',
];

function localLLMResponse(prompt = '') {
  const nameMatch = prompt.match(/for ([A-Z][\w -]+?) starting a study session/i);
  const examMatch = prompt.match(/"([^"]+)" exam/i);

  if (examMatch) {
    return `You are ready for ${examMatch[1]}. Breathe, think clearly, and begin.`;
  }

  if (prompt.includes('Productivity Insight')) {
    return [
      '• Your session data shows deliberate follow-through.',
      '• Add one concrete task before the next timer starts.',
      '• Momentum grows fastest when you review immediately.',
    ].join('\n');
  }

  if (prompt.includes('finished studying')) {
    return 'That was a real session, with the numbers to prove it. Bank the focus, reset cleanly, and keep the streak alive.';
  }

  if (nameMatch) {
    return `${nameMatch[1].trim()}, attention is a skill, and today you are training it.`;
  }

  return fallbackNotes[Math.floor(Math.random() * fallbackNotes.length)];
}

export const localAuth = {
  async isAuthenticated() {
    return localStorage.getItem(OWNER_UNLOCK_KEY) === 'true';
  },
  async me() {
    if (!(await this.isAuthenticated())) {
      throw Object.assign(new Error('Owner access is locked'), { status: 401 });
    }
    return { id: 'local-owner', role: 'admin', name: 'Local Owner' };
  },
  async unlockOwner(code) {
    const expectedCode = import.meta.env.VITE_OWNER_ACCESS_CODE;
    if (!expectedCode || code !== expectedCode) return false;
    localStorage.setItem(OWNER_UNLOCK_KEY, 'true');
    return true;
  },
  logout() {
    localStorage.removeItem(OWNER_UNLOCK_KEY);
  },
  redirectToLogin() {
    localStorage.removeItem(OWNER_UNLOCK_KEY);
  },
};

export const db = {
  auth: localAuth,
  entities: {
    StudySession: createLocalEntity(STUDY_SESSIONS_KEY),
  },
  integrations: {
    Core: {
      async InvokeLLM({ prompt } = {}) {
        return localLLMResponse(prompt);
      },
      async UploadFile() {
        throw new Error('Local uploads should use browser file inputs and object URLs.');
      },
    },
  },
};

export default db;
