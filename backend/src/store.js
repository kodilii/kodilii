import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { lessonContent } from './lessonContent.js';

export function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}

export function createStore(path, now = Date.now) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');
  const version = db.prepare('PRAGMA user_version').get().user_version;
  if (version > 4) { db.close(); throw new Error('Banco criado por uma versão mais recente.'); }
  if (version === 0) {
    db.exec(`
      BEGIN IMMEDIATE;
      CREATE TABLE visitors (
        token_hash TEXT PRIMARY KEY,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) STRICT;
      CREATE TABLE completions (
        visitor TEXT NOT NULL REFERENCES visitors(token_hash) ON DELETE CASCADE,
        lesson_id INTEGER NOT NULL CHECK (lesson_id BETWEEN 1 AND 4),
        xp INTEGER NOT NULL CHECK (xp >= 0),
        source TEXT NOT NULL CHECK (source IN ('lesson', 'legacy')),
        completed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (visitor, lesson_id)
      ) STRICT;
      CREATE TABLE answers (
        visitor TEXT NOT NULL REFERENCES visitors(token_hash) ON DELETE CASCADE,
        lesson_id INTEGER NOT NULL,
        question_index INTEGER NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 0,
        correct INTEGER NOT NULL DEFAULT 0 CHECK (correct IN (0, 1)),
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (visitor, lesson_id, question_index)
      ) STRICT;
      PRAGMA user_version = 1;
      COMMIT;
    `);
  }

  if (version < 2) db.exec(`
    BEGIN IMMEDIATE;
    CREATE TABLE mission_completions (
      visitor TEXT PRIMARY KEY REFERENCES visitors(token_hash) ON DELETE CASCADE,
      xp INTEGER NOT NULL CHECK(xp = 40), completed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) STRICT;
    CREATE TABLE tutor_usage (
      id INTEGER PRIMARY KEY, visitor TEXT NOT NULL REFERENCES visitors(token_hash) ON DELETE CASCADE,
      requested_at INTEGER NOT NULL
    ) STRICT;
    CREATE INDEX tutor_usage_time ON tutor_usage(requested_at);
    PRAGMA user_version = 2;
    COMMIT;
  `);

  if (version < 3) db.exec(`
    BEGIN IMMEDIATE;
    CREATE TABLE tutor_learning (
      visitor TEXT PRIMARY KEY REFERENCES visitors(token_hash) ON DELETE CASCADE,
      started_at INTEGER NOT NULL, failures INTEGER NOT NULL DEFAULT 0, last_hash TEXT
    ) STRICT;
    PRAGMA user_version = 3;
    COMMIT;
  `);

  if (version < 4) db.exec(`
    BEGIN IMMEDIATE;
    CREATE TABLE completions_v4 (
      visitor TEXT NOT NULL REFERENCES visitors(token_hash) ON DELETE CASCADE,
      lesson_id INTEGER NOT NULL CHECK (lesson_id IN (1, 2, 3, 4, 6)),
      xp INTEGER NOT NULL CHECK (xp >= 0),
      source TEXT NOT NULL CHECK (source IN ('lesson', 'legacy')),
      completed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (visitor, lesson_id)
    ) STRICT;
    INSERT INTO completions_v4 SELECT visitor, lesson_id, xp, source, completed_at FROM completions;
    DROP TABLE completions;
    ALTER TABLE completions_v4 RENAME TO completions;
    PRAGMA user_version = 4;
    COMMIT;
  `);

  function transaction(fn) {
    db.exec('BEGIN IMMEDIATE');
    try { const result = fn(); db.exec('COMMIT'); return result; }
    catch (error) { db.exec('ROLLBACK'); throw error; }
  }
  function progress(visitor) {
    const rows = db.prepare('SELECT lesson_id, xp FROM completions WHERE visitor = ? UNION ALL SELECT 5 AS lesson_id, xp FROM mission_completions WHERE visitor = ? ORDER BY lesson_id').all(visitor, visitor);
    return { completed: rows.map(row => row.lesson_id), xp: rows.reduce((sum, row) => sum + row.xp, 0) };
  }
  function available(visitor, id) {
    const lesson = lessonContent[id];
    if (!lesson) fail(404, 'Lição não encontrada.');
    const completed = progress(visitor).completed;
    if (id !== 1 && !completed.includes(id - 1)) fail(409, 'Conclua a lição anterior primeiro.');
    return lesson;
  }

  return {
    close: () => db.close(),
    exists: visitor => Boolean(db.prepare('SELECT 1 FROM visitors WHERE token_hash = ?').get(visitor)),
    progress,
    resetTutorLearning(visitor) {
      db.prepare('DELETE FROM tutor_learning WHERE visitor = ?').run(visitor);
    },
    tutorGuidance(visitor) {
      const row = db.prepare('SELECT * FROM tutor_learning WHERE visitor = ?').get(visitor);
      const elapsed = row ? Math.max(0, now() - row.started_at) : 0;
      const failures = row?.failures || 0;
      return { level: failures >= 4 && elapsed >= 180000 ? 3 : failures >= 2 && elapsed >= 60000 ? 2 : 1, failures };
    },
    recordDifficulty(visitor, promptHash) {
      db.prepare(`INSERT INTO tutor_learning(visitor, started_at, failures, last_hash) VALUES (?, ?, 1, ?)
        ON CONFLICT(visitor) DO UPDATE SET failures = failures + CASE WHEN last_hash != excluded.last_hash THEN 1 ELSE 0 END,
        last_hash = excluded.last_hash`).run(visitor, now(), promptHash);
    },
    missionAvailable(visitor) {
      if (!progress(visitor).completed.includes(4)) fail(409, 'Conclua as quatro descobertas da unidade 1 primeiro.');
    },
    reserveTutor(visitor, { retry = false } = {}) {
      transaction(() => {
        const now = Date.now();
        db.prepare('DELETE FROM tutor_usage WHERE requested_at < ?').run(now - 86400000);
        if (db.prepare('SELECT COUNT(*) AS n FROM tutor_usage').get().n >= 20 ||
            db.prepare('SELECT COUNT(*) AS n FROM tutor_usage WHERE requested_at > ?').get(now - 60000).n >= 5)
          fail(429, 'Limite local de demonstração atingido. Aguarde antes de tentar novamente.');
        if (!retry && db.prepare('SELECT 1 FROM tutor_usage WHERE visitor = ? AND requested_at > ?').get(visitor, now - 10000))
          fail(429, 'Espere 10 segundos entre as tentativas com o Kodi.');
        db.prepare('INSERT INTO tutor_usage(visitor, requested_at) VALUES (?, ?)').run(visitor, now);
      });
    },
    completeMission(visitor) {
      return transaction(() => {
        if (!progress(visitor).completed.includes(4)) fail(409, 'Conclua a unidade 1 primeiro.');
        const result = db.prepare('INSERT OR IGNORE INTO mission_completions(visitor, xp) VALUES (?, 40)').run(visitor);
        return { progress: progress(visitor), awardedXp: result.changes ? 40 : 0 };
      });
    },
    createVisitor(visitor, legacy) {
      transaction(() => {
        db.prepare('INSERT INTO visitors(token_hash) VALUES (?)').run(visitor);
        // Importação única: apenas sequência válida, sem aceitar XP enviado pelo cliente.
        for (const lesson of Object.values(lessonContent)) {
          if (lesson.id > 4) continue;
          if (!legacy.includes(lesson.id)) break;
          db.prepare("INSERT INTO completions(visitor, lesson_id, xp, source) VALUES (?, ?, ?, 'legacy')")
            .run(visitor, lesson.id, lesson.xp);
        }
      });
    },
    lesson(visitor, id) {
      const lesson = available(visitor, id);
      const rows = db.prepare('SELECT question_index FROM answers WHERE visitor = ? AND lesson_id = ? AND correct = 1 ORDER BY question_index').all(visitor, id);
      const completed = progress(visitor).completed.includes(id);
      let resumeIndex = 0;
      while (rows.some(row => row.question_index === resumeIndex)) resumeIndex++;
      return {
        ...lesson,
        questions: lesson.questions.map(({ title, options, context }) => ({ title, options, ...(context ? { context } : {}) })),
        resumeIndex: completed ? 0 : Math.min(resumeIndex, lesson.questions.length - 1),
      };
    },
    answer(visitor, id, index, option) {
      const lesson = available(visitor, id);
      if (!Number.isInteger(index) || !lesson.questions[index] || !Number.isInteger(option) ||
          option < 0 || option >= lesson.questions[index].options.length) fail(400, 'Resposta inválida.');
      if (index > 0 && !db.prepare('SELECT 1 FROM answers WHERE visitor = ? AND lesson_id = ? AND question_index = ? AND correct = 1').get(visitor, id, index - 1))
        fail(409, 'Responda à pergunta anterior primeiro.');
      const question = lesson.questions[index];
      const correct = option === question.correct;
      db.prepare(`
        INSERT INTO answers(visitor, lesson_id, question_index, attempts, correct) VALUES (?, ?, ?, 1, ?)
        ON CONFLICT(visitor, lesson_id, question_index) DO UPDATE SET
          attempts = attempts + 1, correct = MAX(answers.correct, excluded.correct), updated_at = CURRENT_TIMESTAMP
      `).run(visitor, id, index, correct ? 1 : 0);
      return { correct, message: correct ? question.explanation : question.hint };
    },
    complete(visitor, id, { skip = false } = {}) {
      return transaction(() => {
        const lesson = available(visitor, id);
        if (progress(visitor).completed.includes(id)) return { progress: progress(visitor), awardedXp: 0 };
        const count = db.prepare('SELECT COUNT(*) AS count FROM answers WHERE visitor = ? AND lesson_id = ? AND correct = 1').get(visitor, id).count;
        if (!skip && count !== lesson.questions.length) fail(409, 'Responda corretamente a todas as perguntas antes de concluir.');
        db.prepare("INSERT INTO completions(visitor, lesson_id, xp, source) VALUES (?, ?, ?, 'lesson')").run(visitor, id, lesson.xp);
        return { progress: progress(visitor), awardedXp: lesson.xp };
      });
    },
  };
}
