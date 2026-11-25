import { Link, useParams } from 'react-router-dom'
import { usePageTitle } from '../usePageTitle.js'

// Trang tạm cho /admin/bookings/:code — màn chi tiết booking của Admin làm ở bước G10 (Prompt 16).
export default function AdminBookingPending() {
  const { code } = useParams()
  usePageTitle(`Booking ${code}`)
  return (
    <section className="page">
      <h1>Booking {code}</h1>
      <p>Màn chi tiết booking của Admin làm ở bước G10.</p>
      <p>
        <Link to="/admin/conversations" className="btn btn--outline">
          Về danh sách hội thoại
        </Link>
      </p>
    </section>
  )
}
