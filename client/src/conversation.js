import { useMemo } from 'react'
import { useApiData } from './useApiData.js'

/**
 * Tên dịch vụ thêm theo id (makeup → "Makeup") từ GET /api/catalogue, để thẻ yêu cầu đặt chụp
 * không phải viết cứng tên. Không chặn màn: catalogue lỗi hoặc đang tải thì thẻ hiện id.
 */
export function useExtraNames() {
  const { data } = useApiData('/api/catalogue')
  return useMemo(
    () => Object.fromEntries((data?.extras || []).map((e) => [e.id, e.name])),
    [data],
  )
}

/**
 * Gộp câu trả lời 201 ({ message, conversation: {id, status, updatedAt} }) vào dữ liệu
 * của GET /api/conversations/:id — màn cập nhật từ API, không tải lại.
 */
export function withSentMessage(data, result) {
  if (!data?.conversation || !result?.message) return data
  const c = data.conversation
  if (c.messages.some((m) => m.id === result.message.id)) return data
  return {
    conversation: {
      ...c,
      status: result.conversation?.status ?? c.status,
      updatedAt: result.conversation?.updatedAt ?? c.updatedAt,
      messages: [...c.messages, result.message],
    },
  }
}
