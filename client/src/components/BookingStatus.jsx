import StatusTag from './StatusTag.jsx'

/** "Chờ cọc 30%" hiện kèm bước đã qua: "Đã thống nhất lịch · Chờ cọc 30%" (brief, màn 3). */
export default function BookingStatus({ status }) {
  return (
    <span className="booking-status">
      {status === 'Chờ cọc 30%' && <span className="booking-status__pre">Đã thống nhất lịch · </span>}
      <StatusTag status={status} />
    </span>
  )
}
