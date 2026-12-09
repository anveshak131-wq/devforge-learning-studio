-- D1 Exam Question Bank Schema for DevForge
-- Enables sub-millisecond indexed random sampling (~12 KB RAM per exam vs parsing full static arrays).

CREATE TABLE IF NOT EXISTS exam_questions (
  id TEXT PRIMARY KEY,
  track_id TEXT NOT NULL,
  domain TEXT NOT NULL,
  seq_idx INTEGER NOT NULL,
  type TEXT NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'medium',
  prompt TEXT NOT NULL,
  code_snippet TEXT,
  code_language TEXT,
  options_json TEXT NOT NULL,
  correct_option_index INTEGER NOT NULL,
  explanation TEXT NOT NULL,
  skill_category TEXT,
  source TEXT NOT NULL DEFAULT 'seed',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_exam_q_track_domain_seq
  ON exam_questions(track_id, domain, seq_idx);

CREATE INDEX IF NOT EXISTS idx_exam_q_track_id
  ON exam_questions(track_id, id);
