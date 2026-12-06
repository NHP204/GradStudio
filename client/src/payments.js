import { useCallback, useEffect, useRef, useState } from 'react'
import { apiFetch } from './api.js'
import { useApiData } from './useApiData.js'

/** Chữ hiển thị của khoản (07-payments.md: kind). */
export const KIND_LABEL = { deposit: 'Cọc 30%', remainder: 'Phần còn lại 70%' }

// Lần thanh toán vừa tạo của tab này, theo booking + loại khoản: hợp đồng không có endpoint liệt kê lần thanh toán
// của một booking, nên app nhớ `id` từ câu trả lời 201 để khi khách quay lại (Back từ VNPay, tải lại) đọc
// GET /api/payments/:id và khoá nút tới `expiresAt` (07-payments.md, C2). Chỉ là id, không phải bí mật.
function storageKey(code, kind) {
  return `gradstudio.payment.${code}.${kind}`
}

function readStored(code, kind) {
  try {
    return sessionStorage.getItem(storageKey(code, kind))
  } catch {
    return null
  }
}

function writeStored(code, kind, id) {
  try {
    if (id) sessionStorage.setItem(storageKey(code, kind), id)
    else sessionStorage.removeItem(storageKey(code, kind))
  } catch {
    // trình duyệt chặn sessionStorage: nút vẫn chạy, máy chủ trả 409 nếu đang có lần còn hạn
  }
}

/**
 * Lần thanh toán `Chờ thanh toán` còn hạn của khoản này (tab này đã tạo), hoặc null.
 * Máy chủ trả `Thất bại` khi lần đó quá `expiresAt` (C2): app đọc lại đúng lúc hết hạn để mở khoá nút.
 */
export function usePendingPayment(code, kind) {
  const [storedId] = useState(() => readStored(code, kind))
  const { data, error, loading, retry } = useApiData(storedId ? `/api/payments/${encodeURIComponent(storedId)}` : null)
  const p = data?.payment
  const pending = p && p.status === 'Chờ thanh toán' && p.bookingCode === code && p.kind === kind ? p : null

  useEffect(() => {
    if (!storedId || loading) return undefined
    if (pending) {
      const ms = Date.parse(pending.expiresAt) - Date.now()
      // Hết hạn thì đọc lại (máy chủ trả Thất bại) → nút mở. Giới hạn 1 giờ để setTimeout không tràn.
      const timer = setTimeout(retry, Math.min(Math.max(ms, 0) + 1000, 3600 * 1000))
      return () => clearTimeout(timer)
    }
    // Đã có kết quả, không thuộc khoản này, hoặc 403/404 (seed lại): quên id.
    if (p || (error && [403, 404].includes(error.status))) writeStored(code, kind, null)
    return undefined
  }, [storedId, loading, pending, p, error, retry, code, kind])

  return { pending, checking: Boolean(storedId) && loading }
}

/**
 * Tạo một lần thanh toán và chuyển cả trang tới VNPay sandbox (07-payments.md, POST /api/bookings/:code/payments):
 * redirectUrl là URL tuyệt đối của VNPay kèm tham số đã ký → window.location.assign. Body chỉ có `kind`
 * (không gửi số tiền, README mục 3 *Trường giá*).
 * 409 (đang có lần còn hạn, chưa đủ điều kiện trả 70%…) → `conflict` = câu của máy chủ, nút khoá kèm câu đó.
 */
export function useStartPayment(code) {
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState('')
  const [conflict, setConflict] = useState('')
  const startingRef = useRef(false)

  const start = useCallback(
    async (kind) => {
      if (startingRef.current) return
      startingRef.current = true
      setStarting(true)
      setError('')
      setConflict('')
      try {
        const res = await apiFetch(`/api/bookings/${encodeURIComponent(code)}/payments`, {
          method: 'POST',
          body: { kind },
        })
        writeStored(code, kind, res.payment?.id)
        window.location.assign(res.redirectUrl)
      } catch (err) {
        if (err.status === 409) setConflict(err.message)
        else setError(err.message || 'Không mở được cổng thanh toán. Hãy thử lại.')
        startingRef.current = false
        setStarting(false)
      }
    },
    [code],
  )

  return { start, starting, error, conflict }
}
