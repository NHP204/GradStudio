import { usePageTitle } from '../usePageTitle.js'

// Trang chủ tạm của từng vai trò; mỗi trang được thay bằng màn thật ở bước tương ứng.
export default function Placeholder({ title, step }) {
  usePageTitle(title)
  return (
    <section className="page">
      <h1>{title}</h1>
      <p>Màn này làm ở bước {step}.</p>
    </section>
  )
}
