import { useCallback, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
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
 * Tạo một lần thanh toán và chuyển tới cổng (07-payments.md, POST /api/bookings/:code/payments).
 * redirectUrl là route của app ở PA#3 (/test-payment/<id>) → useNavigate, không reload;
 * ở PA#4 là địa chỉ cổng thật (URL tuyệt đối) → chuyển trang. Chỉ đổi đích, không đổi luồng.
 */
export function useStartPayment(code) {
  const navigate = useNavigate()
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
        const url = res.redirectUrl
        if (typeof url === 'string' && url.startsWith('/') && !url.startsWith('//')) navigate(url)
        else window.location.assign(url)
      } catch (err) {
        setError(err.message || 'Không mở được cổng thanh toán. Hãy thử lại.')
        pendingRef.current = false
        setPending(false)
      }
    },
    [code, navigate],
  )

  return { start, pending, error }
}
