-- DevForge Commerce, Entitlements, Receipts, Refunds, Learning Records & Audit Schema

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'student',
  provider TEXT NOT NULL DEFAULT 'google',
  avatar_url TEXT,
  has_promo_access INTEGER NOT NULL DEFAULT 0,
  promo_note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_login_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

CREATE TABLE IF NOT EXISTS pricing_config (
  code TEXT PRIMARY KEY,
  item_type TEXT NOT NULL,
  title TEXT NOT NULL,
  price_inr INTEGER NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  metadata_json TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR REPLACE INTO pricing_config (code, item_type, title, price_inr, active, metadata_json) VALUES
  ('single_course', 'course', 'Single Course Lifetime Pass (incl. Course Projects + 1 Exam Attempt)', 199, 1, '{"includesProjects":true,"includesExam":true}'),
  ('single_course_with_projects', 'course_with_projects', 'Single Course + All Projects Add-on Bundle', 348, 1, '{"coursePrice":199,"addonPrice":149,"includesAllProjects":true,"includesExam":true}'),
  ('two_courses', 'two_courses', 'Any 2 Courses Bundle (incl. Courses Projects + Exam Attempts)', 349, 1, '{"courseCount":2,"includesProjects":true,"includesExam":true}'),
  ('all_access_founder', 'all_access_founder', 'All-Access Founder Pass (First 100 Buyers)', 499, 1, '{"founderLimit":100,"regularPrice":999,"includesAllCourses":true,"includesAllProjects":true}'),
  ('all_access', 'all_access', 'All-Access Pass (All 20 Courses + All 39 Projects)', 999, 1, '{"includesAllCourses":true,"includesAllProjects":true}'),
  ('projects_bundle', 'bundle', 'All Guided Projects Bundle (All 39 Projects)', 249, 1, '{"includesAllProjects":true}'),
  ('single_project_t1', 'project', 'Guided Project Pass (Tier 1)', 49, 1, '{"tier":1}'),
  ('single_project_t2', 'project', 'Guided Project Pass (Tier 2)', 99, 1, '{"tier":2}'),
  ('single_project_t3', 'project', 'Guided Project Pass (Tier 3/4)', 149, 1, '{"tier":3}'),
  ('exam_retake', 'retake', 'Certification Exam Retake Pass', 49, 1, '{"validityHours":72}'),
  ('upgrade_single_to_all', 'upgrade', '30-Day Upgrade: Single Course to All-Access', 300, 1, '{"windowDays":30,"requiredPrior":"single_course"}'),
  ('upgrade_two_to_all', 'upgrade', '30-Day Upgrade: 2-Course Bundle to All-Access', 150, 1, '{"windowDays":30,"requiredPrior":"two_courses"}');

CREATE TABLE IF NOT EXISTS counters (
  name TEXT PRIMARY KEY,
  val INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  user_email TEXT NOT NULL,
  product_code TEXT NOT NULL,
  item_type TEXT NOT NULL,
  item_id TEXT NOT NULL,
  selected_courses_json TEXT,
  item_title TEXT NOT NULL,
  amount_inr INTEGER NOT NULL,
  amount_paise INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  is_founder INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'created',
  razorpay_order_id TEXT UNIQUE,
  notes_json TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  paid_at TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status, is_founder);
CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(user_email);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  razorpay_order_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  user_email TEXT NOT NULL,
  amount_inr INTEGER NOT NULL,
  amount_paise INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  method TEXT,
  status TEXT NOT NULL,
  error_description TEXT,
  signature_verified INTEGER NOT NULL DEFAULT 0,
  webhook_verified INTEGER NOT NULL DEFAULT 0,
  raw_payload_json TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_payments_order ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_user ON payments(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status, created_at DESC);

CREATE TABLE IF NOT EXISTS entitlements (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  scope_type TEXT NOT NULL,
  scope_id TEXT NOT NULL,
  source_order_id TEXT,
  source_payment_id TEXT,
  includes_projects INTEGER NOT NULL DEFAULT 0,
  includes_exam_attempt INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  expires_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_entitlements_user ON entitlements(user_id, status);
CREATE INDEX IF NOT EXISTS idx_entitlements_order ON entitlements(source_order_id);

CREATE TABLE IF NOT EXISTS receipts (
  receipt_number TEXT PRIMARY KEY,
  seq_num INTEGER NOT NULL,
  year INTEGER NOT NULL,
  payment_id TEXT NOT NULL UNIQUE,
  order_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  user_email TEXT NOT NULL,
  buyer_name TEXT NOT NULL,
  product_code TEXT NOT NULL,
  item_title TEXT NOT NULL,
  selected_courses_json TEXT,
  amount_inr INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  payment_method TEXT,
  status TEXT NOT NULL DEFAULT 'paid',
  verification_hash TEXT NOT NULL,
  issued_at_ist TEXT NOT NULL,
  issued_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_receipts_user ON receipts(user_id, issued_at DESC);
CREATE INDEX IF NOT EXISTS idx_receipts_payment ON receipts(payment_id);

CREATE TABLE IF NOT EXISTS refund_requests (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  payment_id TEXT NOT NULL,
  receipt_number TEXT NOT NULL,
  user_id TEXT NOT NULL,
  user_email TEXT NOT NULL,
  reason TEXT NOT NULL,
  completion_percent REAL NOT NULL DEFAULT 0,
  eligible INTEGER NOT NULL DEFAULT 0,
  source TEXT NOT NULL DEFAULT 'self_service',
  status TEXT NOT NULL DEFAULT 'pending',
  admin_email TEXT,
  admin_note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_refund_req_order ON refund_requests(order_id);
CREATE INDEX IF NOT EXISTS idx_refund_req_status ON refund_requests(status, created_at DESC);

CREATE TABLE IF NOT EXISTS refunds (
  id TEXT PRIMARY KEY,
  razorpay_refund_id TEXT UNIQUE,
  refund_request_id TEXT,
  order_id TEXT NOT NULL,
  payment_id TEXT NOT NULL,
  receipt_number TEXT,
  user_id TEXT NOT NULL,
  user_email TEXT NOT NULL,
  amount_inr INTEGER NOT NULL,
  amount_paise INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  reason TEXT,
  processed_by_admin TEXT,
  raw_payload_json TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  processed_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_refunds_payment ON refunds(payment_id);
CREATE INDEX IF NOT EXISTS idx_refunds_status ON refunds(status, created_at DESC);

CREATE TABLE IF NOT EXISTS lesson_progress (
  user_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  track_id TEXT NOT NULL,
  completed_at TEXT NOT NULL DEFAULT (datetime('now')),
  content_version INTEGER NOT NULL DEFAULT 1,
  xp_awarded INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, lesson_id)
);
CREATE INDEX IF NOT EXISTS idx_lesson_prog_user ON lesson_progress(user_id, track_id);

CREATE TABLE IF NOT EXISTS xp_events (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  ref_id TEXT NOT NULL,
  xp_delta INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(user_id, event_type, ref_id)
);
CREATE INDEX IF NOT EXISTS idx_xp_events_user ON xp_events(user_id);

CREATE TABLE IF NOT EXISTS exam_attempts (
  id TEXT PRIMARY KEY,
  exam_session_id TEXT UNIQUE,
  user_id TEXT NOT NULL,
  track_id TEXT NOT NULL,
  attempt_number INTEGER NOT NULL,
  score_percent REAL NOT NULL,
  correct_count INTEGER NOT NULL,
  total_questions INTEGER NOT NULL,
  passed INTEGER NOT NULL DEFAULT 0,
  grade TEXT NOT NULL,
  time_taken_seconds INTEGER NOT NULL,
  integrity_status TEXT NOT NULL,
  focus_violations INTEGER NOT NULL DEFAULT 0,
  signature_hash TEXT NOT NULL,
  completed_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_exam_attempts_user ON exam_attempts(user_id, track_id, completed_at DESC);

CREATE TABLE IF NOT EXISTS project_progress (
  user_id TEXT NOT NULL,
  project_id TEXT NOT NULL,
  milestone_id TEXT NOT NULL,
  completed_at TEXT NOT NULL DEFAULT (datetime('now')),
  xp_awarded INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, milestone_id)
);
CREATE INDEX IF NOT EXISTS idx_project_prog_user ON project_progress(user_id, project_id);

CREATE TABLE IF NOT EXISTS certificates (
  credential_id TEXT PRIMARY KEY,
  id TEXT NOT NULL,
  certificate_type TEXT NOT NULL DEFAULT 'course',
  user_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  track_id TEXT NOT NULL,
  track_title TEXT NOT NULL,
  language TEXT NOT NULL,
  exam_score REAL,
  grade TEXT NOT NULL,
  skills_json TEXT,
  verification_hash TEXT NOT NULL,
  issued_at TEXT NOT NULL,
  revoked INTEGER NOT NULL DEFAULT 0,
  revoked_reason TEXT,
  revoked_by TEXT,
  revoked_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_certs_user ON certificates(user_id, revoked);

CREATE TABLE IF NOT EXISTS admin_audit_log (
  id TEXT PRIMARY KEY,
  admin_email TEXT NOT NULL,
  action TEXT NOT NULL,
  target_user_id TEXT,
  target_email TEXT,
  reference_id TEXT,
  details TEXT NOT NULL,
  metadata_json TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_admin_audit_created ON admin_audit_log(created_at DESC);
