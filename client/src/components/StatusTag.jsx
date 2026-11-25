import { statusTone } from '../statuses.js'

/** Trạng thái hiển thị bằng chữ đúng tên của API; màu chỉ là phần thêm. */
export default function StatusTag({ status }) {
  return <span className={`status-tag status-tag--${statusTone(status)}`}>{status}</span>
}
