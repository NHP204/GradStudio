import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiFetch } from '../api.js'
import { useAuth } from '../auth/useAuth.js'
import BookingForm from '../components/admin/BookingForm.jsx'
import ResourceCalendar from '../components/admin/ResourceCalendar.jsx'
import ScheduleCheck from '../components/admin/ScheduleCheck.jsx'
import DataState from '../components/DataState.jsx'
import MessageForm from '../components/MessageForm.jsx'
import MessageList from '../components/MessageList.jsx'
import StatusTag from '../components/StatusTag.jsx'
import { extraNamesOf, latestRequestOf, proposalsOf, withSentMessage } from '../conversation.js'
import { useApiData } from '../useApiData.js'
import { usePageTitle } from '../usePageTitle.js'

// Ngày xem lịch khi hội thoại chưa có yêu cầu hay đề xuất nào: hôm nay theo giờ máy, dạng YYYY-MM-DD giờ địa phương
// (không dùng toISOString — đổi sang UTC sẽ lệch ngày ở múi giờ +07:00 trước 07:00 sáng).
function todayLocal() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// G4–G6 — Admin mở một hội thoại: chat + trả lời (03), kiểm tra trùng và đề xuất giờ (04, 05),
// Booking mới (06), lịch tài nguyên (04). Trạng thái hội thoại chỉ đọc, tự chuyển theo API (PO #4).
// Cả trang cuộn bình thường; không cột nào cuộn riêng (chỉ bảng lịch có khung cuộn ngang khi màn hẹp).
export default function AdminConversation() {
  const { id } = useParams()
  const { user } = useAuth()
  const detailPath = `/api/conversations/${encodeURIComponent(id)}`
  const detail = useApiData(detailPath)
  const { setData: setDetail } = detail
  // Đề xuất mới thay đề xuất cũ (B3, C5) nhưng câu trả lời 201 không chứa đề xuất bị thay (05-proposals.md):
  // đọc lại hội thoại (không về trạng thái đang tải) để tin đề xuất cũ hiện "Đã thay thế" và Tạo booking khoá lại.
  const refresh = useCallback(() => {
    apiFetch(detailPath).then(
      (d) => setDetail(d),
      () => {}, // giữ dữ liệu đã gộp; 401 đã được api.js xử lý
    )
  }, [detailPath, setDetail])
  const catalogue = useApiData('/api/catalogue')
  const conversation = detail.data?.conversation
  usePageTitle(conversation ? `Hội thoại với ${conversation.customer?.name}` : 'Hội thoại')

  const proposals = proposalsOf(conversation)
  const request = latestRequestOf(conversation)
  const lastProposal = proposals.length ? proposals[proposals.length - 1] : null
  const defaultDate = lastProposal?.date || request?.date || todayLocal()

  const [calendarDate, setCalendarDate] = useState(null)
  const calDate = conversation ? calendarDate || defaultDate : null
  const schedule = useApiData(calDate ? `/api/schedule?date=${encodeURIComponent(calDate)}` : null)

  // Danh sách nhân viên/phòng cho form kiểm tra: lấy từ lần tải lịch thành công đầu tiên và giữ lại,
  // để đổi ngày xem lịch không làm mất form đang điền.
  const [resources, setResources] = useState(null)
  if (!resources && schedule.data && !schedule.loading) setResources(schedule.data)

  const extraNames = extraNamesOf(catalogue.data)
  // Hội thoại đã có booking (kể cả Đã hủy) không nhận đề xuất mới (A2, C5) → máy chủ 409; khoá nút kèm lý do.
  const proposeBlocked = conversation?.bookingId
    ? `Hội thoại đã có booking ${conversation.bookingId} — không gửi đề xuất mới được. Đổi giờ ở trang booking.`
    : ''

  // 403/404: thử lại không giúp gì, chỉ hiện thông báo và link về danh sách.
  const canRetry = !detail.error || ![403, 404].includes(detail.error.status)

  return (
    <section className="page workspace-page" aria-labelledby="conv-detail-title">
      <p>
        <Link to="/admin/conversations" className="back-link">
          ← Tất cả hội thoại
        </Link>
      </p>
      <div className="chat-page__head">
        <h1 id="conv-detail-title">
          {conversation ? `Hội thoại với ${conversation.customer?.name}` : 'Hội thoại'}
        </h1>
        {conversation && (
          <p className="chat-page__status">
            Trạng thái: <StatusTag status={conversation.status} />
          </p>
        )}
      </div>
      {conversation && (
        <p className="page__lead">
          {conversation.customer?.note && <>{conversation.customer.note} · </>}
          {conversation.bookingId ? `Booking ${conversation.bookingId}` : 'Chưa có booking'}
          {' · '}Trạng thái tự chuyển theo chat: trả lời lần đầu → Đang tư vấn, khách đồng ý giờ → Đã chốt lịch.
        </p>
      )}

      <DataState {...detail} retry={canRetry ? detail.retry : undefined} loadingMessage="Đang tải hội thoại…">
        {(data) => (
          <div className="workspace">
            <section className="workspace__chat" aria-labelledby="ws-chat">
              <h2 id="ws-chat">Tin nhắn</h2>
              {data.conversation.messages.length === 0 ? (
                <p className="state state--empty">Hội thoại chưa có tin nhắn nào.</p>
              ) : (
                <MessageList messages={data.conversation.messages} viewerId={user?.id} extraNames={extraNames} />
              )}
              <MessageForm
                conversationId={data.conversation.id}
                submitLabel="Gửi trả lời"
                onSent={(result) => detail.setData((d) => withSentMessage(d, result))}
              />
            </section>

            <section className="workspace__check" aria-labelledby="ws-check">
              <h2 id="ws-check">Kiểm tra trùng lịch và gợi ý giờ</h2>
              <DataState {...catalogue} loadingMessage="Đang tải các gói…">
                {(cat) =>
                  resources ? (
                    resources.staff.length && resources.rooms.length ? (
                      <ScheduleCheck
                        key={data.conversation.id}
                        conversationId={data.conversation.id}
                        catalogue={cat}
                        schedule={resources}
                        defaults={{
                          date: defaultDate,
                          shootStart: lastProposal?.shootStart || request?.shootStart,
                          packageId: lastProposal?.packageId || request?.packageId,
                          extras: lastProposal?.extras || request?.extras,
                        }}
                        blockedReason={proposeBlocked}
                        onChecked={(date) => setCalendarDate(date)}
                        onProposed={(result) => {
                          detail.setData((d) => withSentMessage(d, result))
                          refresh()
                        }}
                      />
                    ) : (
                      <p className="state state--empty">Chưa có nhân viên hay phòng nào để xếp lịch.</p>
                    )
                  ) : (
                    <DataState {...schedule} loadingMessage="Đang tải nhân viên và phòng…" />
                  )
                }
              </DataState>
            </section>

            <section className="workspace__booking" aria-labelledby="ws-booking">
              <h2 id="ws-booking">Booking mới</h2>
              <DataState {...catalogue} loadingMessage="Đang tải bảng giá…">
                {(cat) =>
                  resources ? (
                    <BookingForm
                      conversation={data.conversation}
                      catalogue={cat}
                      extraNames={extraNames}
                      resources={resources}
                      onCreated={(booking) =>
                        detail.setData((d) =>
                          d?.conversation ? { conversation: { ...d.conversation, bookingId: booking.code } } : d,
                        )
                      }
                    />
                  ) : (
                    <DataState {...schedule} loadingMessage="Đang tải nhân viên và phòng…" />
                  )
                }
              </DataState>
            </section>

            <section className="workspace__calendar" aria-labelledby="ws-calendar">
              <h2 id="ws-calendar">Lịch tài nguyên</h2>
              <ResourceCalendar date={calDate} onDateChange={setCalendarDate} schedule={schedule} />
            </section>
          </div>
        )}
      </DataState>
    </section>
  )
}
