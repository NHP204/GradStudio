// npm run seed — xoá sạch schema public, tạo bảng từ db/schema.sql, nạp dữ liệu ban đầu của docs/api.
// Chạy bao nhiêu lần cũng cho cùng một trạng thái. Test gọi chính hàm seed() này để đặt lại CSDL.
//
// Nguồn dữ liệu: docs/api/README.md mục 5, các mục "Dữ liệu ban đầu" / ví dụ của 02–11, FRONTEND.md mục 3.
// Mã sinh theo thứ tự (README mục 5): bảng counters — đề xuất p-1…, booking GS-1024…, PAY-1…, br-1…;
// tin nhắn m-<x>-<n> theo conversations.message_seq; ảnh p-<n> theo bookings.photo_seq.
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import bcrypt from 'bcryptjs';
import config from '../src/config.js';
import { transaction, closePool } from '../src/db/pool.js';
import { illustrationPng } from './png.js';

const SCHEMA_FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../db/schema.sql');
// Tên file do máy chủ tạo (UUID + đuôi) — chỉ những file khớp mẫu này trong UPLOAD_DIR bị seed dọn.
const SERVER_FILE_NAME = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg)$/;
const BCRYPT_ROUNDS = 10;
const ACCOUNT_CREATED_AT = '2026-09-01T09:00:00+07:00';

// ------------------------------------------------------------------ dữ liệu

// FRONTEND.md mục 3 (7 tài khoản demo) + khách trong ví dụ không có tài khoản đăng nhập.
const USERS = [
  {
    id: 'u-linh',
    email: 'linh@gradstudio.test',
    password: 'linh-demo',
    name: 'Linh',
    fullName: 'Nguyễn Thùy Linh',
    role: 'customer',
    note: null,
  },
  {
    id: 'u-bao',
    email: 'bao@gradstudio.test',
    password: 'bao-demo',
    name: 'Bảo',
    fullName: 'Hồ Gia Bảo',
    role: 'customer',
    note: 'Lớp 12A3',
  },
  { id: 'u-khoa', email: null, password: null, name: 'Khoa', fullName: 'Trần Minh Khoa', role: 'customer', note: null },
  { id: 'u-han', email: null, password: null, name: 'Hân', fullName: 'Lê Ngọc Hân', role: 'customer', note: null },
  { id: 'u-trang', email: null, password: null, name: 'Trang', fullName: 'Đỗ Thu Trang', role: 'customer', note: null },
  {
    id: 'u-hoanganh',
    email: null,
    password: null,
    name: 'Hoàng Anh',
    fullName: 'Phạm Hoàng Anh',
    role: 'customer',
    note: null,
  },
  {
    id: 'u-thao',
    email: 'thao@gradstudio.test',
    password: 'thao-demo',
    name: 'Thảo',
    fullName: 'Thảo',
    role: 'admin',
    note: null,
  },
  {
    id: 'u-mai',
    email: 'mai@gradstudio.test',
    password: 'mai-demo',
    name: 'Mai',
    fullName: 'Mai',
    role: 'staff',
    note: null,
  },
  {
    id: 'u-tuan',
    email: 'tuan@gradstudio.test',
    password: 'tuan-demo',
    name: 'Tuấn',
    fullName: 'Tuấn',
    role: 'staff',
    note: null,
  },
  {
    id: 'u-ha',
    email: 'ha@gradstudio.test',
    password: 'ha-demo',
    name: 'Hà',
    fullName: 'Hà',
    role: 'staff',
    note: null,
  },
  {
    id: 'u-superadmin',
    email: 'superadmin@gradstudio.test',
    password: 'superadmin-demo',
    name: 'Superadmin',
    fullName: 'Superadmin',
    role: 'superadmin',
    note: null,
  },
];

const SKILLS = [
  { id: 'makeup', name: 'Makeup' },
  { id: 'photographer', name: 'Thợ chụp' },
];

// Thứ tự như GET /api/schedule (04-schedule.md).
const STAFF = [
  { userId: 'u-mai', skillId: 'makeup' },
  { userId: 'u-tuan', skillId: 'photographer' },
  { userId: 'u-ha', skillId: 'photographer' },
];

const ROOMS = [
  { id: 'room-a', name: 'Phòng A' },
  { id: 'room-b', name: 'Phòng B' },
];

// 11-admin.md, Dữ liệu ban đầu.
const SETTINGS = {
  weekdayOpen: '08:00',
  weekdayClose: '20:00',
  weekendOpen: '07:30',
  weekendClose: '20:00',
  reminderHoursBefore: 24,
};

// Khung bận không phải booking — 04-schedule.md, ví dụ ngày 24/10/2026.
const BUSY_BLOCKS = [
  { date: '2026-10-24', staffId: 'u-ha', roomId: null, start: '09:00', end: '11:00', label: 'Gia đình · Nguyễn' },
  { date: '2026-10-24', staffId: null, roomId: 'room-a', start: '15:00', end: '17:00', label: 'Cặp đôi' },
];

// 02-catalogue.md, ví dụ GET /api/catalogue.
const SERVICES = [
  {
    id: 'svc-ky-yeu',
    name: 'Kỷ yếu lớp',
    shootTypes: ['Kỷ yếu lớp'],
    fromPrice: 350000,
    priceUnit: 'người',
    description: 'Chụp kỷ yếu cho cả lớp, một người đại diện quản lý booking.',
    image: { src: '/illustrations/ky-yeu.svg', alt: 'Hình minh hoạ một nhóm học sinh tung mũ trước cổng trường' },
    packages: [
      {
        id: 'pkg-ky-yeu-lop',
        name: 'Gói Kỷ yếu lớp · 35 học sinh',
        durationMinutes: 120,
        editedPhotos: 30,
        price: 12250000,
        priceUnit: 'gói',
        description: 'Trọn gói cho lớp 35 học sinh: 2 giờ chụp, 30 ảnh chỉnh.',
      },
    ],
    samples: [
      { id: 'smp-ky-yeu-1', src: '/illustrations/ky-yeu-1.svg', alt: 'Hình minh hoạ cả lớp xếp hàng trên bậc thềm' },
      { id: 'smp-ky-yeu-2', src: '/illustrations/ky-yeu-2.svg', alt: 'Hình minh hoạ bạn bè khoác vai dưới sân trường' },
    ],
  },
  {
    id: 'svc-tot-nghiep',
    name: 'Tốt nghiệp',
    shootTypes: ['Tốt nghiệp cá nhân', 'Tốt nghiệp nhóm'],
    fromPrice: 1800000,
    priceUnit: 'gói',
    description: 'Chụp tốt nghiệp trong phòng chụp, có thể kèm makeup và thuê áo cử nhân.',
    image: { src: '/illustrations/tot-nghiep.svg', alt: 'Hình minh hoạ tân cử nhân cầm bằng tốt nghiệp' },
    packages: [
      {
        id: 'pkg-tn-premium',
        name: 'Gói Tốt nghiệp Premium',
        durationMinutes: 120,
        editedPhotos: 30,
        price: 1800000,
        priceUnit: 'gói',
        description: '2 giờ chụp, 30 ảnh chỉnh, đã gồm makeup.',
      },
    ],
    samples: [
      {
        id: 'smp-tot-nghiep-1',
        src: '/illustrations/tot-nghiep-1.svg',
        alt: 'Hình minh hoạ áo cử nhân và mũ tốt nghiệp trên ghế',
      },
      {
        id: 'smp-tot-nghiep-2',
        src: '/illustrations/tot-nghiep-2.svg',
        alt: 'Hình minh hoạ bó hoa và cuộn bằng tốt nghiệp',
      },
    ],
  },
  {
    id: 'svc-chan-dung',
    name: 'Chân dung/CV',
    shootTypes: ['Chân dung CV'],
    fromPrice: 690000,
    priceUnit: 'gói',
    description: 'Ảnh chân dung chuyên nghiệp cho CV và hồ sơ.',
    image: { src: '/illustrations/chan-dung.svg', alt: 'Hình minh hoạ khung ảnh chân dung trên nền xám' },
    packages: [
      {
        id: 'pkg-cv-co-ban',
        name: 'Gói Chân dung CV',
        durationMinutes: 60,
        editedPhotos: 5,
        price: 690000,
        priceUnit: 'gói',
        description: '1 giờ chụp, 5 ảnh chỉnh.',
      },
    ],
    samples: [
      { id: 'smp-chan-dung-1', src: '/illustrations/chan-dung-1.svg', alt: 'Hình minh hoạ áo vest và cà vạt trên móc' },
      {
        id: 'smp-chan-dung-2',
        src: '/illustrations/chan-dung-2.svg',
        alt: 'Hình minh hoạ đèn chiếu và phông nền phòng chụp',
      },
    ],
  },
];

const EXTRAS = [
  { id: 'makeup', name: 'Makeup', description: 'Trang điểm trước giờ chụp.', minutesBefore: 60 },
  { id: 'costume', name: 'Thuê áo cử nhân', description: 'Áo, mũ cử nhân theo cỡ của bạn.', minutesBefore: null },
];

const REVIEWS = [
  {
    id: 'rv-1',
    author: 'Phạm Hoàng Anh',
    serviceId: 'svc-tot-nghiep',
    rating: 5,
    text: 'Makeup nhẹ nhàng, ảnh chỉnh rất tự nhiên.',
    date: '2026-10-12',
  },
  {
    id: 'rv-2',
    author: 'Đại diện lớp 12A5',
    serviceId: 'svc-ky-yeu',
    rating: 5,
    text: 'Cả lớp 40 bạn mà studio sắp xếp rất nhanh.',
    date: '2026-06-20',
  },
  {
    id: 'rv-3',
    author: 'Quốc Huy',
    serviceId: 'svc-chan-dung',
    rating: 4,
    text: 'Ảnh CV đẹp, nhận file đúng hẹn.',
    date: '2026-09-03',
  },
];

// 03-conversations.md (tin mới nhất của mỗi hội thoại, c-linh đầy đủ); các tin trước lấy từ dữ liệu mock PA#3.
// c-bao-cv: hợp đồng chỉ nêu tin cuối m-bao-cv-4 — ba tin đầu do nhóm đặt.
const CONVERSATIONS = [
  {
    id: 'c-linh',
    customerId: 'u-linh',
    status: 'Đang tư vấn',
    messages: [
      {
        from: 'u-linh',
        at: '2026-10-22T17:20:00+07:00',
        text: 'Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?',
      },
      { from: 'u-thao', at: '2026-10-22T17:25:00+07:00', text: 'Để mình kiểm tra lịch cho bạn nhé' },
    ],
  },
  {
    id: 'c-khoa',
    customerId: 'u-khoa',
    status: 'Chưa trả lời',
    messages: [{ from: 'u-khoa', at: '2026-10-22T16:05:00+07:00', text: 'Chụp chân dung CV mất bao lâu ạ?' }],
  },
  {
    id: 'c-han',
    customerId: 'u-han',
    status: 'Chưa trả lời',
    messages: [{ from: 'u-han', at: '2026-10-22T15:40:00+07:00', text: 'Gói gia đình 4 người giá sao ạ?' }],
  },
  {
    id: 'c-trang',
    customerId: 'u-trang',
    status: 'Đã chốt lịch',
    messages: [
      {
        from: 'u-trang',
        at: '2026-10-20T09:00:00+07:00',
        text: 'Chị ơi em muốn chụp tốt nghiệp có makeup ngày 25/10 ạ.',
      },
      { from: 'u-thao', at: '2026-10-20T09:10:00+07:00', text: 'Chào Trang, mình kiểm tra lịch cho bạn nhé.' },
      {
        from: 'u-thao',
        at: '2026-10-21T09:30:00+07:00',
        text: '10:00 còn lịch nha Trang. Makeup 09:00–10:00, chụp 10:00–12:00. Bạn chốt giờ này không?',
      },
      { from: 'u-trang', at: '2026-10-21T10:00:00+07:00', text: 'Em đồng ý giờ chị đề xuất ạ.' },
    ],
  },
  {
    id: 'c-bao',
    customerId: 'u-bao',
    status: 'Đã chốt lịch',
    messages: [
      { from: 'u-bao', at: '2026-10-18T19:00:00+07:00', text: 'Lớp em 35 bạn muốn chụp kỷ yếu ngày 24/10 ạ.' },
      {
        from: 'u-thao',
        at: '2026-10-18T19:30:00+07:00',
        text: 'Chào Bảo, studio có Gói Kỷ yếu lớp · 35 học sinh nhé.',
      },
      { from: 'u-bao', at: '2026-10-19T08:00:00+07:00', text: 'Lớp em cần makeup cho các bạn nữa ạ.' },
      {
        from: 'u-thao',
        at: '2026-10-20T20:00:00+07:00',
        text: 'Makeup 08:00–12:00 với Mai, chụp 10:00–12:00 ở Phòng A nha Bảo. Bạn chốt giờ này không?',
      },
      { from: 'u-bao', at: '2026-10-20T20:15:00+07:00', text: 'Dạ lớp em đồng ý giờ đó ạ.' },
    ],
  },
  {
    id: 'c-bao-cv',
    customerId: 'u-bao',
    status: 'Đã chốt lịch',
    messages: [
      { from: 'u-bao', at: '2026-10-12T19:00:00+07:00', text: 'Em muốn chụp thêm ảnh chân dung CV ạ.' },
      {
        from: 'u-thao',
        at: '2026-10-12T19:30:00+07:00',
        text: 'Chào Bảo, studio có Gói Chân dung CV: 1 giờ chụp, 5 ảnh chỉnh nhé.',
      },
      {
        from: 'u-thao',
        at: '2026-10-12T20:45:00+07:00',
        text: '09:00 ngày 17/10 còn lịch nha Bảo, chụp 09:00–10:00 ở Phòng A. Bạn chốt giờ này không?',
      },
      { from: 'u-bao', at: '2026-10-12T21:00:00+07:00', text: 'Dạ em chốt lịch 09:00 ạ.' },
    ],
  },
  {
    id: 'c-hoanganh',
    customerId: 'u-hoanganh',
    status: 'Hoàn thành',
    messages: [
      { from: 'u-hoanganh', at: '2026-09-28T10:00:00+07:00', text: 'Em muốn chụp ảnh CV ạ.' },
      { from: 'u-thao', at: '2026-09-28T10:20:00+07:00', text: 'Chào Hoàng Anh, 09:00 ngày 03/10 còn lịch nhé.' },
      { from: 'u-hoanganh', at: '2026-09-28T10:30:00+07:00', text: 'Dạ em chốt giờ đó ạ.' },
      {
        from: 'u-thao',
        at: '2026-10-04T15:00:00+07:00',
        text: 'Ảnh xem trước đã có trong booking GS-1021, bạn chọn ảnh nhé.',
      },
      { from: 'u-thao', at: '2026-10-09T17:00:00+07:00', text: 'Studio đã thêm link file hoàn thiện cho GS-1021.' },
      { from: 'u-hoanganh', at: '2026-10-10T09:00:00+07:00', text: 'Em nhận ảnh rồi, cảm ơn studio nhiều ạ!' },
    ],
  },
];

const PAID = 'Đã thanh toán';
const UNPAID = 'Chưa thanh toán';

// 06-bookings.md (ví dụ Admin xem 5 booking, trừ GS-1024), 09-jobs.md, 10-photos.md *Dữ liệu ban đầu*.
// createdAt: lúc khách chốt giờ trong hội thoại. editStaffId của GS-1021, GS-1022: nhóm đặt là thợ chụp (Hà).
const BOOKINGS = [
  {
    code: 'GS-1020',
    number: 1020,
    status: 'Đã đặt lịch',
    customerId: 'u-bao',
    conversationId: 'c-bao-cv',
    packageId: 'pkg-cv-co-ban',
    shootType: 'Chân dung CV',
    extras: [],
    title: null,
    date: '2026-10-17',
    makeup: null,
    shoot: { start: '09:00', end: '10:00', staffId: 'u-ha' },
    roomId: 'room-a',
    editStaffId: 'u-ha',
    price: 690000,
    deposit: 207000,
    remainder: 483000,
    depositStatus: PAID,
    remainderStatus: PAID,
    finalLink: null,
    selectionLocked: true,
    createdAt: '2026-10-12T21:00:00+07:00',
  },
  {
    code: 'GS-1021',
    number: 1021,
    status: 'Hoàn thành',
    customerId: 'u-hoanganh',
    conversationId: 'c-hoanganh',
    packageId: 'pkg-cv-co-ban',
    shootType: 'Chân dung CV',
    extras: [],
    title: null,
    date: '2026-10-03',
    makeup: null,
    shoot: { start: '09:00', end: '10:00', staffId: 'u-ha' },
    roomId: 'room-a',
    editStaffId: 'u-ha',
    price: 690000,
    deposit: 207000,
    remainder: 483000,
    depositStatus: PAID,
    remainderStatus: PAID,
    finalLink: 'https://files.gradstudio.test/GS-1021',
    selectionLocked: true,
    createdAt: '2026-09-28T10:30:00+07:00',
  },
  {
    code: 'GS-1022',
    number: 1022,
    status: 'Chờ cọc 30%',
    customerId: 'u-trang',
    conversationId: 'c-trang',
    packageId: 'pkg-tn-premium',
    shootType: 'Tốt nghiệp cá nhân',
    extras: ['makeup'],
    title: null,
    date: '2026-10-25',
    makeup: { start: '09:00', end: '10:00', staffId: 'u-mai' },
    shoot: { start: '10:00', end: '12:00', staffId: 'u-ha' },
    roomId: 'room-a',
    editStaffId: 'u-ha',
    price: 1800000,
    deposit: 540000,
    remainder: 1260000,
    depositStatus: UNPAID,
    remainderStatus: UNPAID,
    finalLink: null,
    selectionLocked: false,
    createdAt: '2026-10-21T10:00:00+07:00',
  },
  {
    code: 'GS-1023',
    number: 1023,
    status: 'Đã đặt lịch',
    customerId: 'u-bao',
    conversationId: 'c-bao',
    packageId: 'pkg-ky-yeu-lop',
    shootType: 'Kỷ yếu lớp',
    extras: ['makeup'],
    title: 'Kỷ yếu 12A3',
    date: '2026-10-24',
    makeup: { start: '08:00', end: '12:00', staffId: 'u-mai' },
    shoot: { start: '10:00', end: '12:00', staffId: 'u-tuan' },
    roomId: 'room-a',
    editStaffId: 'u-tuan',
    price: 12250000,
    deposit: 3675000,
    remainder: 8575000,
    depositStatus: PAID,
    remainderStatus: UNPAID,
    finalLink: null,
    selectionLocked: false,
    createdAt: '2026-10-20T20:15:00+07:00',
  },
];

// 09-jobs.md. Ghi chú việc của GS-1020 do nhóm đặt theo mẫu của GS-1023.
const JOBS = [
  {
    id: 'j-1020-shoot',
    bookingCode: 'GS-1020',
    kind: 'Chụp ảnh',
    staffId: 'u-ha',
    status: 'Hoàn thành',
    note: 'Chụp chân dung CV — Gói Chân dung CV.',
  },
  {
    id: 'j-1020-edit',
    bookingCode: 'GS-1020',
    kind: 'Chỉnh ảnh',
    staffId: 'u-ha',
    status: 'Hoàn thành',
    note: 'Chỉnh 5 ảnh khách chọn, sau khi khách chọn ảnh.',
  },
  {
    id: 'j-1023-makeup',
    bookingCode: 'GS-1023',
    kind: 'Makeup',
    staffId: 'u-mai',
    status: 'Chưa bắt đầu',
    note: 'Makeup cho lớp 12A3 (35 học sinh).',
  },
  {
    id: 'j-1023-shoot',
    bookingCode: 'GS-1023',
    kind: 'Chụp ảnh',
    staffId: 'u-tuan',
    status: 'Hoàn thành',
    note: 'Chụp kỷ yếu lớp 12A3 — Gói Kỷ yếu lớp · 35 học sinh.',
  },
  {
    id: 'j-1023-edit',
    bookingCode: 'GS-1023',
    kind: 'Chỉnh ảnh',
    staffId: 'u-tuan',
    status: 'Chưa bắt đầu',
    note: 'Chỉnh 30 ảnh khách chọn, sau khi khách chọn ảnh.',
  },
];

// 10-photos.md: GS-1023 p-01…p-40; GS-1020 p-1020-01…p-1020-08, chọn 01…05 và khoá.
const pad2 = (n) => String(n).padStart(2, '0');
const PHOTO_SETS = [
  { bookingCode: 'GS-1023', count: 40, id: (n) => `p-${pad2(n)}` },
  { bookingCode: 'GS-1020', count: 8, id: (n) => `p-1020-${pad2(n)}` },
];
const SELECTIONS = [
  { bookingCode: 'GS-1020', photoIds: ['p-1020-01', 'p-1020-02', 'p-1020-03', 'p-1020-04', 'p-1020-05'] },
];
const PHOTOS_CREATED_AT = { 'GS-1023': '2026-10-24T14:00:00+07:00', 'GS-1020': '2026-10-17T11:00:00+07:00' };

// 08-reminders.md, ví dụ của Bảo.
const REMINDERS = [
  {
    id: 'r-GS-1020',
    bookingCode: 'GS-1020',
    seq: 1,
    milestone: 'Chụp ảnh 09:00 · 17/10/2026',
    sendAt: '2026-10-16T09:00:00+07:00',
    emailStatus: 'Đã gửi',
    createdAt: '2026-10-12T21:00:00+07:00',
  },
  {
    id: 'r-GS-1023',
    bookingCode: 'GS-1023',
    seq: 1,
    milestone: 'Makeup 08:00 · 24/10/2026',
    sendAt: '2026-10-23T08:00:00+07:00',
    emailStatus: 'Đã gửi',
    createdAt: '2026-10-20T20:15:00+07:00',
  },
];

// README mục 5: giá trị hiện tại của bộ đếm = số lớn nhất đã dùng.
const COUNTERS = [
  { name: 'proposal', value: 0 },
  { name: 'booking', value: 1023 },
  { name: 'payment', value: 0 },
  { name: 'booking_request', value: 0 },
  { name: 'conversation', value: 0 },
];

// ------------------------------------------------------------------ nạp

const hashCache = new Map();
function hashPassword(password) {
  // Mỗi tiến trình băm mỗi mật khẩu một lần (test seed lại nhiều lần); giá trị lưu luôn là bcrypt.
  if (!hashCache.has(password)) hashCache.set(password, bcrypt.hash(password, BCRYPT_ROUNDS));
  return hashCache.get(password);
}

async function clearUploadDir() {
  await fs.mkdir(config.uploadDir, { recursive: true });
  const names = await fs.readdir(config.uploadDir);
  await Promise.all(
    names
      .filter((name) => SERVER_FILE_NAME.test(name))
      .map((name) => fs.rm(path.join(config.uploadDir, name), { force: true })),
  );
}

async function loadReference(tx) {
  for (const c of COUNTERS) {
    await tx.query('INSERT INTO counters (name, value) VALUES ($1, $2)', [c.name, c.value]);
  }
  for (const u of USERS) {
    const hash = u.password ? await hashPassword(u.password) : null;
    await tx.query(
      `INSERT INTO users (id, email, password_hash, name, full_name, role, note, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [u.id, u.email, hash, u.name, u.fullName, u.role, u.note, ACCOUNT_CREATED_AT],
    );
  }
  for (const s of SKILLS) {
    await tx.query('INSERT INTO skills (id, name) VALUES ($1, $2)', [s.id, s.name]);
  }
  for (const [i, s] of STAFF.entries()) {
    await tx.query('INSERT INTO staff (user_id, skill_id, position) VALUES ($1, $2, $3)', [s.userId, s.skillId, i + 1]);
  }
  for (const [i, r] of ROOMS.entries()) {
    await tx.query('INSERT INTO rooms (id, name, position) VALUES ($1, $2, $3)', [r.id, r.name, i + 1]);
  }
  await tx.query(
    `INSERT INTO settings (weekday_open, weekday_close, weekend_open, weekend_close, reminder_hours_before)
     VALUES ($1, $2, $3, $4, $5)`,
    [
      SETTINGS.weekdayOpen,
      SETTINGS.weekdayClose,
      SETTINGS.weekendOpen,
      SETTINGS.weekendClose,
      SETTINGS.reminderHoursBefore,
    ],
  );
  for (const b of BUSY_BLOCKS) {
    await tx.query(
      'INSERT INTO busy_blocks (date, staff_id, room_id, start_time, end_time, label) VALUES ($1, $2, $3, $4, $5, $6)',
      [b.date, b.staffId, b.roomId, b.start, b.end, b.label],
    );
  }
}

async function loadCatalogue(tx) {
  for (const [i, s] of SERVICES.entries()) {
    await tx.query(
      `INSERT INTO services (id, name, shoot_types, from_price, price_unit, description, image_src, image_alt, position)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [s.id, s.name, s.shootTypes, s.fromPrice, s.priceUnit, s.description, s.image.src, s.image.alt, i + 1],
    );
    for (const [j, p] of s.packages.entries()) {
      await tx.query(
        `INSERT INTO packages (id, service_id, name, duration_minutes, edited_photos, price, price_unit, description, position)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [p.id, s.id, p.name, p.durationMinutes, p.editedPhotos, p.price, p.priceUnit, p.description, j + 1],
      );
    }
    for (const [j, smp] of s.samples.entries()) {
      await tx.query('INSERT INTO samples (id, service_id, src, alt, position) VALUES ($1, $2, $3, $4, $5)', [
        smp.id,
        s.id,
        smp.src,
        smp.alt,
        j + 1,
      ]);
    }
  }
  for (const [i, e] of EXTRAS.entries()) {
    await tx.query('INSERT INTO extras (id, name, description, minutes_before, position) VALUES ($1, $2, $3, $4, $5)', [
      e.id,
      e.name,
      e.description,
      e.minutesBefore,
      i + 1,
    ]);
  }
  for (const [i, r] of REVIEWS.entries()) {
    await tx.query(
      'INSERT INTO reviews (id, author, service_id, rating, text, date, position) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [r.id, r.author, r.serviceId, r.rating, r.text, r.date, i + 1],
    );
  }
}

async function loadConversations(tx) {
  for (const c of CONVERSATIONS) {
    const first = c.messages[0];
    const last = c.messages[c.messages.length - 1];
    await tx.query(
      `INSERT INTO conversations (id, customer_id, status, message_seq, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [c.id, c.customerId, c.status, c.messages.length, first.at, last.at],
    );
    const suffix = c.id.slice('c-'.length);
    for (const [i, m] of c.messages.entries()) {
      await tx.query(
        `INSERT INTO messages (id, conversation_id, seq, type, sender_id, text, sent_at)
         VALUES ($1, $2, $3, 'text', $4, $5, $6)`,
        [`m-${suffix}-${i + 1}`, c.id, i + 1, m.from, m.text, m.at],
      );
    }
  }
}

async function loadBookings(tx) {
  const photoCount = Object.fromEntries(PHOTO_SETS.map((s) => [s.bookingCode, s.count]));
  for (const b of BOOKINGS) {
    await tx.query(
      `INSERT INTO bookings (code, number, status, customer_id, conversation_id, proposal_id, package_id, shoot_type, title, date,
         makeup_start, makeup_end, makeup_staff_id, shoot_start, shoot_end, shoot_staff_id, room_id, edit_staff_id,
         price, deposit, remainder, deposit_status, remainder_status, final_link, selection_locked, photo_seq, created_at)
       VALUES ($1, $2, $3, $4, $5, NULL, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17,
         $18, $19, $20, $21, $22, $23, $24, $25, $26)`,
      [
        b.code,
        b.number,
        b.status,
        b.customerId,
        b.conversationId,
        b.packageId,
        b.shootType,
        b.title,
        b.date,
        b.makeup?.start ?? null,
        b.makeup?.end ?? null,
        b.makeup?.staffId ?? null,
        b.shoot.start,
        b.shoot.end,
        b.shoot.staffId,
        b.roomId,
        b.editStaffId,
        b.price,
        b.deposit,
        b.remainder,
        b.depositStatus,
        b.remainderStatus,
        b.finalLink,
        b.selectionLocked,
        photoCount[b.code] ?? 0,
        b.createdAt,
      ],
    );
    for (const extra of b.extras) {
      await tx.query('INSERT INTO booking_extras (booking_code, extra_id) VALUES ($1, $2)', [b.code, extra]);
    }
  }
  const bookingCreated = Object.fromEntries(BOOKINGS.map((b) => [b.code, b.createdAt]));
  for (const j of JOBS) {
    await tx.query(
      `INSERT INTO jobs (id, booking_code, kind, staff_id, status, note, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $7)`,
      [j.id, j.bookingCode, j.kind, j.staffId, j.status, j.note, bookingCreated[j.bookingCode]],
    );
  }
  for (const r of REMINDERS) {
    await tx.query(
      `INSERT INTO reminders (id, booking_code, seq, milestone, send_at, email_status, sent_at, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        r.id,
        r.bookingCode,
        r.seq,
        r.milestone,
        r.sendAt,
        r.emailStatus,
        r.emailStatus === 'Đã gửi' ? r.sendAt : null,
        r.createdAt,
      ],
    );
  }
}

// Ghi PNG minh hoạ vào UPLOAD_DIR dưới tên máy chủ tạo; thêm đường dẫn file đã ghi vào written.
async function loadPhotos(tx, written) {
  let index = 0;
  for (const set of PHOTO_SETS) {
    for (let n = 1; n <= set.count; n += 1) {
      index += 1;
      const png = illustrationPng(index);
      const fileName = `${randomUUID()}.png`;
      const filePath = path.join(config.uploadDir, fileName);
      await fs.writeFile(filePath, png, { flag: 'wx' });
      written.push(filePath);
      await tx.query(
        `INSERT INTO photos (booking_code, id, seq, file_name, mime, size_bytes, alt, uploaded_by, created_at)
         VALUES ($1, $2, $3, $4, 'image/png', $5, $6, NULL, $7)`,
        [
          set.bookingCode,
          set.id(n),
          n,
          fileName,
          png.length,
          `Ảnh xem trước số ${pad2(n)} của ${set.bookingCode} (hình minh hoạ)`,
          PHOTOS_CREATED_AT[set.bookingCode],
        ],
      );
    }
  }
  for (const s of SELECTIONS) {
    for (const [i, photoId] of s.photoIds.entries()) {
      await tx.query('INSERT INTO photo_selections (booking_code, photo_id, position) VALUES ($1, $2, $3)', [
        s.bookingCode,
        photoId,
        i + 1,
      ]);
    }
  }
}

/**
 * Đặt CSDL (trong DATABASE_URL) và UPLOAD_DIR về dữ liệu ban đầu. Cả phần CSDL chạy trong một giao dịch:
 * lỗi giữa chừng thì CSDL giữ nguyên trạng thái trước đó.
 */
export async function seed() {
  const schemaSql = await fs.readFile(SCHEMA_FILE, 'utf8');
  await clearUploadDir();
  const written = [];
  try {
    await transaction(async (tx) => {
      await tx.query('DROP SCHEMA IF EXISTS public CASCADE', []);
      await tx.query('CREATE SCHEMA public', []);
      await tx.query(schemaSql, []);
      await loadReference(tx);
      await loadCatalogue(tx);
      await loadConversations(tx);
      await loadBookings(tx);
      await loadPhotos(tx, written);
    });
  } catch (err) {
    await Promise.all(written.map((file) => fs.rm(file, { force: true })));
    throw err;
  }
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  try {
    await seed();
    console.log('Seed xong: dữ liệu ban đầu của docs/api đã nạp; ảnh xem trước nằm trong', config.uploadDir);
  } catch (err) {
    console.error('Seed thất bại:', err.message);
    process.exitCode = 1;
  } finally {
    await closePool();
  }
}
