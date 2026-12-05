-- GradStudio — lược đồ PostgreSQL (PA#4).
-- Chạy trên schema public rỗng (scripts/seed.js xoá và tạo lại schema trước khi chạy file này).
-- Tên trạng thái đúng nguyên văn docs/api/README.md mục 4; mã theo thứ tự đúng mục 5 (bảng counters).

-- Giờ trong ngày dạng 'HH:MM' 24 giờ; so sánh chuỗi đúng thứ tự thời gian.
CREATE DOMAIN hhmm AS text CHECK (VALUE ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$');

-- Bộ đếm cho mã sinh theo thứ tự: tăng trong cùng giao dịch tạo bản ghi, nên ROLLBACK không để lại lỗ số.
CREATE TABLE counters (
  name  text PRIMARY KEY CHECK (name IN ('proposal', 'booking', 'payment', 'booking_request', 'conversation')),
  value integer NOT NULL CHECK (value >= 0)
);

-- ---------------------------------------------------------------- người dùng, nhân viên, phòng, cài đặt

CREATE TABLE users (
  id            text PRIMARY KEY CHECK (id ~ '^u-.+$'),
  email         text UNIQUE CHECK (email = lower(email) AND length(email) <= 254),
  password_hash text,                      -- bcrypt; NULL = khách không có tài khoản đăng nhập
  name          text NOT NULL,             -- tên hiển thị ngắn (user.name, from.name của Admin)
  full_name     text NOT NULL,             -- họ tên đầy đủ (customer.name)
  role          text NOT NULL CHECK (role IN ('customer', 'admin', 'staff', 'superadmin')),
  note          text,                      -- customer.note, ví dụ 'Lớp 12A3'
  created_at    timestamptz NOT NULL,
  CHECK (password_hash IS NULL OR email IS NOT NULL)
);

CREATE TABLE skills (
  id   text PRIMARY KEY CHECK (id IN ('makeup', 'photographer')),
  name text NOT NULL                       -- skillName hiển thị
);

CREATE TABLE staff (
  user_id  text PRIMARY KEY REFERENCES users (id),
  skill_id text NOT NULL REFERENCES skills (id),
  position integer NOT NULL UNIQUE
);

CREATE TABLE rooms (
  id       text PRIMARY KEY,
  name     text NOT NULL,
  position integer NOT NULL UNIQUE
);

-- Một dòng duy nhất (id luôn true).
CREATE TABLE settings (
  id                    boolean PRIMARY KEY DEFAULT true CHECK (id),
  weekday_open          hhmm NOT NULL,
  weekday_close         hhmm NOT NULL,
  weekend_open          hhmm NOT NULL,
  weekend_close         hhmm NOT NULL,
  reminder_hours_before integer NOT NULL CHECK (reminder_hours_before BETWEEN 1 AND 168),
  CHECK (weekday_close > weekday_open),
  CHECK (weekend_close > weekend_open)
);

-- Khung bận không phải booking (lịch riêng của nhân viên / phòng), hiện trong GET /api/schedule.
CREATE TABLE busy_blocks (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  date       date NOT NULL,
  staff_id   text REFERENCES staff (user_id),
  room_id    text REFERENCES rooms (id),
  start_time hhmm NOT NULL,
  end_time   hhmm NOT NULL,
  label      text NOT NULL,
  CHECK (num_nonnulls(staff_id, room_id) = 1),
  CHECK (end_time > start_time)
);
CREATE INDEX busy_blocks_date_idx ON busy_blocks (date);

-- ---------------------------------------------------------------- catalogue

CREATE TABLE services (
  id          text PRIMARY KEY,
  name        text NOT NULL,
  shoot_types text[] NOT NULL CHECK (cardinality(shoot_types) >= 1),
  from_price  integer NOT NULL CHECK (from_price > 0),
  price_unit  text NOT NULL CHECK (price_unit IN ('gói', 'người')),
  description text NOT NULL,
  image_src   text NOT NULL,
  image_alt   text NOT NULL,
  position    integer NOT NULL UNIQUE
);

CREATE TABLE packages (
  id               text PRIMARY KEY,
  service_id       text NOT NULL REFERENCES services (id),
  name             text NOT NULL,
  duration_minutes integer NOT NULL CHECK (duration_minutes > 0),
  edited_photos    integer NOT NULL CHECK (edited_photos > 0),
  price            integer NOT NULL CHECK (price > 0),
  price_unit       text NOT NULL CHECK (price_unit IN ('gói', 'người')),
  description      text NOT NULL,
  position         integer NOT NULL,
  UNIQUE (service_id, position)
);

CREATE TABLE extras (
  id             text PRIMARY KEY CHECK (id IN ('makeup', 'costume')),
  name           text NOT NULL,
  description    text NOT NULL,
  minutes_before integer CHECK (minutes_before > 0),
  position       integer NOT NULL UNIQUE
);

CREATE TABLE samples (
  id         text PRIMARY KEY,
  service_id text NOT NULL REFERENCES services (id),
  src        text NOT NULL,
  alt        text NOT NULL,
  position   integer NOT NULL,
  UNIQUE (service_id, position)
);

CREATE TABLE reviews (
  id         text PRIMARY KEY,
  author     text NOT NULL,
  service_id text NOT NULL REFERENCES services (id),
  rating     integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  text       text NOT NULL,
  date       date NOT NULL,
  position   integer NOT NULL UNIQUE
);

-- ---------------------------------------------------------------- hội thoại, yêu cầu, đề xuất, tin nhắn

CREATE TABLE conversations (
  id          text PRIMARY KEY CHECK (id ~ '^c-.+$'),
  customer_id text NOT NULL REFERENCES users (id),
  status      text NOT NULL CHECK (status IN ('Chưa trả lời', 'Đang tư vấn', 'Đã chốt lịch', 'Hoàn thành')),
  message_seq integer NOT NULL DEFAULT 0 CHECK (message_seq >= 0),  -- số của tin cuối: tin mới là m-<x>-<message_seq+1>
  created_at  timestamptz NOT NULL,
  updated_at  timestamptz NOT NULL      -- thời điểm tin mới nhất
);
CREATE INDEX conversations_customer_idx ON conversations (customer_id);

CREATE TABLE booking_requests (
  id              text PRIMARY KEY CHECK (id ~ '^br-[0-9]+$'),
  number          integer NOT NULL UNIQUE,
  customer_id     text NOT NULL REFERENCES users (id),
  conversation_id text NOT NULL REFERENCES conversations (id),
  shoot_type      text NOT NULL,
  package_id      text NOT NULL REFERENCES packages (id),
  package_name    text NOT NULL,          -- tên gói tại lúc gửi
  date            date NOT NULL,
  shoot_start     hhmm NOT NULL,
  makeup_start    hhmm,
  extras          text[] NOT NULL DEFAULT '{}' CHECK (extras <@ ARRAY['makeup', 'costume']::text[]),
  note            text NOT NULL DEFAULT '' CHECK (length(note) <= 500),
  created_at      timestamptz NOT NULL,
  CHECK ((makeup_start IS NOT NULL) = ('makeup' = ANY (extras)))
);

CREATE TABLE proposals (
  id              text PRIMARY KEY CHECK (id ~ '^p-[0-9]+$'),
  number          integer NOT NULL UNIQUE,
  conversation_id text NOT NULL REFERENCES conversations (id),
  status          text NOT NULL CHECK (status IN ('Chờ khách trả lời', 'Đã đồng ý', 'Đã từ chối', 'Đã thay thế')),
  date            date NOT NULL,
  package_id      text NOT NULL REFERENCES packages (id),
  extras          text[] NOT NULL DEFAULT '{}' CHECK (extras <@ ARRAY['makeup', 'costume']::text[]),
  makeup_start    hhmm,
  makeup_end      hhmm,
  makeup_staff_id text REFERENCES staff (user_id),
  shoot_start     hhmm NOT NULL,
  shoot_end       hhmm NOT NULL,
  shoot_staff_id  text NOT NULL REFERENCES staff (user_id),
  room_id         text NOT NULL REFERENCES rooms (id),
  created_at      timestamptz NOT NULL,
  answered_at     timestamptz,
  CHECK (shoot_end > shoot_start),
  CHECK (num_nulls(makeup_start, makeup_end, makeup_staff_id) IN (0, 3)),
  CHECK ((makeup_start IS NOT NULL) = ('makeup' = ANY (extras))),
  CHECK ((answered_at IS NOT NULL) = (status IN ('Đã đồng ý', 'Đã từ chối')) OR status = 'Đã thay thế')
);
CREATE INDEX proposals_conversation_idx ON proposals (conversation_id);

CREATE TABLE messages (
  id              text PRIMARY KEY CHECK (id ~ '^m-.+-[0-9]+$'),
  conversation_id text NOT NULL REFERENCES conversations (id),
  seq             integer NOT NULL CHECK (seq > 0),
  type            text NOT NULL CHECK (type IN ('text', 'request', 'proposal')),
  sender_id       text NOT NULL REFERENCES users (id),
  text            text NOT NULL,
  sent_at         timestamptz NOT NULL,
  request_id      text UNIQUE REFERENCES booking_requests (id),
  proposal_id     text UNIQUE REFERENCES proposals (id),
  UNIQUE (conversation_id, seq),
  CHECK ((type = 'request') = (request_id IS NOT NULL)),
  CHECK ((type = 'proposal') = (proposal_id IS NOT NULL))
);

-- ---------------------------------------------------------------- booking, thanh toán, việc, ảnh, nhắc lịch

CREATE TABLE bookings (
  code             text PRIMARY KEY CHECK (code ~ '^GS-[0-9]+$'),
  number           integer NOT NULL UNIQUE,
  status           text NOT NULL CHECK (status IN ('Chờ cọc 30%', 'Đã đặt lịch', 'Hoàn thành', 'Đã hủy')),
  customer_id      text NOT NULL REFERENCES users (id),
  conversation_id  text NOT NULL UNIQUE REFERENCES conversations (id),  -- mỗi hội thoại tối đa một booking (A2)
  proposal_id      text UNIQUE REFERENCES proposals (id),               -- NULL với booking của dữ liệu ban đầu
  package_id       text NOT NULL REFERENCES packages (id),
  shoot_type       text NOT NULL,
  title            text,                                                -- nhãn ngắn cho lịch bận, ví dụ 'Kỷ yếu 12A3'
  date             date NOT NULL,
  makeup_start     hhmm,
  makeup_end       hhmm,
  makeup_staff_id  text REFERENCES staff (user_id),
  shoot_start      hhmm NOT NULL,
  shoot_end        hhmm NOT NULL,
  shoot_staff_id   text NOT NULL REFERENCES staff (user_id),
  room_id          text NOT NULL REFERENCES rooms (id),
  edit_staff_id    text NOT NULL REFERENCES staff (user_id),            -- người chỉnh ảnh (C11)
  price            integer NOT NULL CHECK (price > 0),
  deposit          integer NOT NULL CHECK (deposit > 0),
  remainder        integer NOT NULL CHECK (remainder > 0),
  deposit_status   text NOT NULL DEFAULT 'Chưa thanh toán' CHECK (deposit_status IN ('Chưa thanh toán', 'Đã thanh toán')),
  remainder_status text NOT NULL DEFAULT 'Chưa thanh toán' CHECK (remainder_status IN ('Chưa thanh toán', 'Đã thanh toán')),
  final_link       text CHECK (final_link LIKE 'https://%' AND length(final_link) <= 500),
  selection_locked boolean NOT NULL DEFAULT false,
  photo_seq        integer NOT NULL DEFAULT 0 CHECK (photo_seq >= 0),   -- số của ảnh cuối: ảnh mới là p-<photo_seq+1>
  created_at       timestamptz NOT NULL,
  CHECK (price = deposit + remainder),
  CHECK (shoot_end > shoot_start),
  CHECK (makeup_end IS NULL OR makeup_end > makeup_start),
  CHECK (num_nulls(makeup_start, makeup_end, makeup_staff_id) IN (0, 3))
);
CREATE INDEX bookings_customer_idx ON bookings (customer_id);
CREATE INDEX bookings_date_idx ON bookings (date);

CREATE TABLE booking_extras (
  booking_code text NOT NULL REFERENCES bookings (code),
  extra_id     text NOT NULL REFERENCES extras (id),
  PRIMARY KEY (booking_code, extra_id)
);

CREATE TABLE payments (
  id                 text PRIMARY KEY CHECK (id ~ '^PAY-[0-9]+$'),
  number             integer NOT NULL UNIQUE,
  booking_code       text NOT NULL REFERENCES bookings (code),
  kind               text NOT NULL CHECK (kind IN ('deposit', 'remainder')),
  amount             integer NOT NULL CHECK (amount > 0),
  -- 'Chờ thanh toán' quá expires_at được đọc là 'Thất bại' (C2); cột chỉ đổi khi có kết quả có chữ ký.
  status             text NOT NULL CHECK (status IN ('Chờ thanh toán', 'Thành công', 'Thất bại')),
  txn_ref            text NOT NULL UNIQUE,     -- vnp_TxnRef, duy nhất toàn cục
  created_at         timestamptz NOT NULL,     -- đồng hồ thật
  expires_at         timestamptz NOT NULL,     -- created_at + PAYMENT_TTL_MINUTES = vnp_ExpireDate
  -- kết quả VNPay đã kiểm chữ ký (NULL khi chưa có); gửi lại cùng kết quả → trả đúng các giá trị này
  vnp_response_code      text,
  vnp_transaction_status text,
  vnp_transaction_no     text,
  vnp_pay_date           timestamptz,
  result_at              timestamptz,
  result_slot_held       boolean,
  result_reason          text,
  result_message         text,
  CHECK (expires_at > created_at),
  CHECK ((result_at IS NULL) = (status = 'Chờ thanh toán'))
);
CREATE INDEX payments_booking_idx ON payments (booking_code);

CREATE TABLE jobs (
  id           text PRIMARY KEY CHECK (id ~ '^j-[0-9]+-(makeup|shoot|edit)$'),
  booking_code text NOT NULL REFERENCES bookings (code),
  kind         text NOT NULL CHECK (kind IN ('Makeup', 'Chụp ảnh', 'Chỉnh ảnh')),
  staff_id     text NOT NULL REFERENCES staff (user_id),
  status       text NOT NULL DEFAULT 'Chưa bắt đầu' CHECK (status IN ('Chưa bắt đầu', 'Đang làm', 'Hoàn thành')),
  note         text NOT NULL,
  created_at   timestamptz NOT NULL,
  updated_at   timestamptz NOT NULL,
  UNIQUE (booking_code, kind)
);
CREATE INDEX jobs_staff_idx ON jobs (staff_id);

CREATE TABLE photos (
  booking_code text NOT NULL REFERENCES bookings (code),
  id           text NOT NULL CHECK (id ~ '^p-[0-9]+(-[0-9]+)?$'),
  seq          integer NOT NULL CHECK (seq > 0),
  file_name    text NOT NULL UNIQUE CHECK (file_name ~ '^[0-9a-f-]+\.(png|jpg)$'),  -- tên do máy chủ tạo, trong UPLOAD_DIR
  mime         text NOT NULL CHECK (mime IN ('image/png', 'image/jpeg')),
  size_bytes   integer NOT NULL CHECK (size_bytes > 0),
  alt          text NOT NULL CHECK (length(alt) <= 200),
  uploaded_by  text REFERENCES staff (user_id),   -- NULL với ảnh của dữ liệu ban đầu
  created_at   timestamptz NOT NULL,
  PRIMARY KEY (booking_code, id),
  UNIQUE (booking_code, seq)
);

CREATE TABLE photo_selections (
  booking_code text NOT NULL,
  photo_id     text NOT NULL,
  position     integer NOT NULL CHECK (position > 0),   -- thứ tự khách gửi
  PRIMARY KEY (booking_code, photo_id),
  UNIQUE (booking_code, position),
  FOREIGN KEY (booking_code, photo_id) REFERENCES photos (booking_code, id)  -- chỉ ảnh của chính booking đó (R5)
);

CREATE TABLE reminders (
  id           text PRIMARY KEY CHECK (id ~ '^r-GS-[0-9]+(-[0-9]+)?$'),
  booking_code text NOT NULL REFERENCES bookings (code) ON DELETE CASCADE,
  seq          integer NOT NULL CHECK (seq > 0),    -- 1 → r-<mã>, 2 → r-<mã>-2, …
  milestone    text NOT NULL,                       -- 'Makeup 13:00 · 24/10/2026'
  send_at      timestamptz NOT NULL,
  channels     text[] NOT NULL DEFAULT ARRAY['email', 'account'],
  email_status text NOT NULL DEFAULT 'Đã lên lịch' CHECK (email_status IN ('Đã lên lịch', 'Đã gửi', 'Gửi lỗi')),
  sent_at      timestamptz,
  last_error   text,
  created_at   timestamptz NOT NULL,
  UNIQUE (booking_code, seq),
  CHECK ((sent_at IS NOT NULL) = (email_status = 'Đã gửi'))
);
CREATE INDEX reminders_send_idx ON reminders (email_status, send_at);
