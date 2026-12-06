import { useCallback, useRef, useState } from 'react'
import { apiFetch } from './api.js'

/** Chữ hiển thị của khoản (07-payments.md: kind). */
export const KIND_LABEL = { deposit: 'Cọc 30%', remainder: 'Phần còn lại 70%' }

/**
 * Câu báo thanh toán thất bại theo loại khoản (PO #7, cùng câu với `message` của 07-payments.md).
 * Cố định để trang mở thẳng / reload (chỉ có GET /api/payments/:id, không có `message`) vẫn hiện đúng câu.
 */
export function failedPaymentText(kind) {
  if (kind === 'deposit') return 'Thanh toán không thành công, booking vẫn chờ cọc.'
  if (kind === 'remainder') return 'Thanh toán không thành công, booking vẫn chờ thanh toán 70%.'
  return 'Thanh toán không thành công.'
}

/**
 * Tạo một lần thanh toán và chuyển trình duyệt tới trang VNPay sandbox (07-payments.md, POST /api/bookings/:code/payments):
 * redirectUrl là URL tuyệt đối của VNPay kèm tham số đã ký → window.location.assign.
 */
export function useStartPayment(code) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const pendingRef = useRef(false)

  const start = useCallback(
    async (kind) => {
      if (pendingRef.current) return
      pendingRef.current = true
      setPending(true)
      setError('')
      try {
        const res = await apiFetch(`/api/bookings/${encodeURIComponent(code)}/payments`, {
          method: 'POST',
          body: { kind },
        })
        window.location.assign(res.redirectUrl)
      } catch (err) {
        setError(err.message || 'Không mở được cổng thanh toán. Hãy thử lại.')
        pendingRef.current = false
        setPending(false)
      }
    },
    [code],
  )

  return { start, pending, error }
}
