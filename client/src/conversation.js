import { useMemo } from 'react'
import { useApiData } from './useApiData.js'

/** { makeup: 'Makeup', … } từ dữ liệu GET /api/catalogue (không viết cứng tên dịch vụ thêm). */
export function extraNamesOf(catalogue) {
  return Object.fromEntries((catalogue?.extras || []).map((e) => [e.id, e.name]))
}

/**
 * Tên dịch vụ thêm theo id từ GET /api/catalogue, cho thẻ yêu cầu / đề xuất trong chat.
 * Không chặn màn: catalogue lỗi hoặc đang tải thì thẻ hiện id.
 */
export function useExtraNames() {
  const { data } = useApiData('/api/catalogue')
  return useMemo(() => extraNamesOf(data), [data])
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

/**
 * Gộp câu trả lời 200 của POST /api/proposals/:id/answer ({ proposal, message, conversation }):
 * thay đề xuất trong tin `proposal` tương ứng, thêm tin của khách, cập nhật trạng thái hội thoại.
 */
export function withProposalAnswer(data, result) {
  const next = withSentMessage(data, result)
  if (!next?.conversation || !result?.proposal) return next
  return {
    conversation: {
      ...next.conversation,
      messages: next.conversation.messages.map((m) =>
        m.proposal?.id === result.proposal.id ? { ...m, proposal: result.proposal } : m,
      ),
    },
  }
}

/** Đề xuất trong hội thoại, cũ nhất trước. */
export function proposalsOf(conversation) {
  return (conversation?.messages || []).filter((m) => m.type === 'proposal' && m.proposal).map((m) => m.proposal)
}

/** Yêu cầu đặt chụp mới nhất của khách trong hội thoại, hoặc null. */
export function latestRequestOf(conversation) {
  const reqs = (conversation?.messages || []).filter((m) => m.type === 'request' && m.request)
  return reqs.length ? reqs[reqs.length - 1].request : null
}
