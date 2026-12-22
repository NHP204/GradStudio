import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'
import { homeFor } from '../auth/roles.js'
import DataState from '../components/DataState.jsx'
import MessageForm from '../components/MessageForm.jsx'
import { formatDate, formatDuration, formatPrice, initialOf } from '../format.js'
import { useApiData } from '../useApiData.js'
import { usePageTitle } from '../usePageTitle.js'

// G1 — trang chủ và catalogue, công khai. Dữ liệu: đúng một GET /api/catalogue (docs/api/02-catalogue.md).
export default function Home() {
  usePageTitle(null)
  const catalogue = useApiData('/api/catalogue')

  return (
    <div className="home">
      <section className="home-intro" aria-labelledby="home-title">
        <h1 id="home-title">Ảnh tốt nghiệp, kỷ yếu và chân dung tại GradStudio</h1>
        <p className="page__lead">
          Xem các gói và giá ngay dưới đây, hỏi studio trong chat hoặc gửi yêu cầu đặt chụp. Studio tìm giờ có đủ người
          và phòng, rồi bạn đặt cọc 30% để giữ lịch.
        </p>
        <CallToAction />
      </section>

      <AskStudio />

      <DataState {...catalogue} loadingMessage="Đang tải dịch vụ và bảng giá…">
        {(data) => <CatalogueSections data={data} />}
      </DataState>

      <ProcessSection />
    </div>
  )
}

function CallToAction() {
  const { user } = useAuth()
  if (user && user.role !== 'customer') {
    return (
      <p className="cta">
        <Link to={homeFor(user.role)} className="btn btn--primary">
          Tới trang của bạn
        </Link>
      </p>
    )
  }
  return (
    <ul className="cta">
      <li>
        <Link to="/chat" className="btn btn--primary">
          Chat với studio
        </Link>
      </li>
      <li>
        <Link to="/booking-request" className="btn btn--outline">
          Gửi yêu cầu đặt chụp
        </Link>
      </li>
    </ul>
  )
}

/**
 * G3 — khách đã đăng nhập nhắn studio ngay trên trang dịch vụ: POST /api/messages (không gửi conversationId);
 * máy chủ chọn hội thoại (A5, B2, C6) và trả về `conversation` → mở hội thoại đó.
 */
function AskStudio() {
  const { user } = useAuth()
  const navigate = useNavigate()
  if (user?.role !== 'customer') return null
  return (
    <section className="home-ask" aria-labelledby="ask-title">
      <h2 id="ask-title">Hỏi studio</h2>
      <p>
        Hỏi về gói, ngày giờ còn trống, makeup hay thuê áo. Tin của bạn vào hội thoại đang tư vấn, hoặc mở hội thoại
        mới.
      </p>
      <MessageForm
        label="Câu hỏi của bạn"
        submitLabel="Gửi cho studio"
        onSent={(result) =>
          navigate(`/chat/${encodeURIComponent(result.conversation.id)}`, {
            state: { notice: 'Đã gửi tin cho studio.' },
          })
        }
      />
    </section>
  )
}

function CatalogueSections({ data }) {
  const services = Array.isArray(data?.services) ? data.services : []
  const extras = Array.isArray(data?.extras) ? data.extras : []
  const reviews = Array.isArray(data?.reviews) ? data.reviews : []
  const samples = services.flatMap((s) => (s.samples || []).map((sample) => ({ ...sample, serviceName: s.name })))
  const serviceName = Object.fromEntries(services.map((s) => [s.id, s.name]))

  return (
    <>
      <HomeSection id="services" title="Dịch vụ">
        <ListOrEmpty items={services} emptyMessage="Studio chưa có dịch vụ nào.">
          <ul className="service-grid">
            {services.map((service) => (
              <li key={service.id}>
                <ServiceCard service={service} />
              </li>
            ))}
          </ul>
        </ListOrEmpty>
      </HomeSection>

      <HomeSection id="extras" title="Dịch vụ thêm">
        <ListOrEmpty items={extras} emptyMessage="Chưa có dịch vụ thêm nào.">
          <p className="page__lead">Chọn kèm khi gửi yêu cầu đặt chụp.</p>
          <ul className="extra-list">
            {extras.map((extra) => (
              <li key={extra.id} className="card extra">
                <p className="extra__name">{extra.name}</p>
                <p>{extra.description}</p>
                {extra.minutesBefore != null && (
                  <p className="extra__note">Bắt đầu {formatDuration(extra.minutesBefore)} trước giờ chụp.</p>
                )}
              </li>
            ))}
          </ul>
        </ListOrEmpty>
      </HomeSection>

      <HomeSection id="samples" title="Ảnh mẫu">
        <ListOrEmpty items={samples} emptyMessage="Chưa có ảnh mẫu nào.">
          <ul className="sample-grid">
            {samples.map((sample) => (
              <li key={sample.id}>
                <figure className="sample">
                  <img src={sample.src} alt={sample.alt} width="400" height="300" loading="lazy" />
                  <figcaption>{sample.serviceName}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </ListOrEmpty>
      </HomeSection>

      <HomeSection id="reviews" title="Đánh giá">
        <ListOrEmpty items={reviews} emptyMessage="Chưa có đánh giá nào.">
          <ul className="review-grid">
            {reviews.map((review) => (
              <li key={review.id} className="card review">
                <p className="review__head">
                  <span className="review__avatar" aria-hidden="true">
                    {initialOf(review.author)}
                  </span>
                  <span className="review__author">{review.author}</span>
                </p>
                <p className="review__meta">
                  <span className="review__stars" aria-hidden="true">
                    {'★'.repeat(review.rating)}
                    {'☆'.repeat(Math.max(0, 5 - review.rating))}
                  </span>
                  <span className="visually-hidden">{review.rating} trên 5 sao</span>
                  {serviceName[review.serviceId] && <span> · {serviceName[review.serviceId]}</span>}
                  <span>
                    {' · '}
                    <time dateTime={review.date}>{formatDate(review.date)}</time>
                  </span>
                </p>
                <blockquote className="review__text">
                  <p>{review.text}</p>
                </blockquote>
              </li>
            ))}
          </ul>
        </ListOrEmpty>
      </HomeSection>
    </>
  )
}

function ServiceCard({ service }) {
  const packages = Array.isArray(service.packages) ? service.packages : []
  return (
    <article className="card service" aria-labelledby={`svc-${service.id}`}>
      {service.image?.src && (
        <img
          className="service__image"
          src={service.image.src}
          alt={service.image.alt || ''}
          width="400"
          height="300"
        />
      )}
      <h3 id={`svc-${service.id}`}>{service.name}</h3>
      <p className="service__from">từ {formatPrice(service.fromPrice, service.priceUnit)}</p>
      <p>{service.description}</p>
      {packages.length === 0 ? (
        <p className="state state--empty">Dịch vụ này chưa có gói nào.</p>
      ) : (
        <ul className="package-list" aria-label={`Các gói ${service.name}`}>
          {packages.map((pkg) => (
            <li key={pkg.id} className="package">
              <p className="package__name">{pkg.name}</p>
              <p className="package__facts">
                {formatDuration(pkg.durationMinutes)} chụp · {pkg.editedPhotos} ảnh chỉnh
              </p>
              <p className="package__price">{formatPrice(pkg.price, pkg.priceUnit)}</p>
              {pkg.description && <p className="package__desc">{pkg.description}</p>}
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}

function HomeSection({ id, title, children }) {
  return (
    <section className="home-section" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      {children}
    </section>
  )
}

/** Mỗi danh sách rỗng có câu riêng (dùng lại <DataState> với dữ liệu đã tải). */
function ListOrEmpty({ items, emptyMessage, children }) {
  return (
    <DataState data={items} isEmpty={(list) => list.length === 0} emptyMessage={emptyMessage}>
      {children}
    </DataState>
  )
}

const STEPS = [
  {
    title: 'Hỏi',
    text: 'Chat với studio hoặc gửi yêu cầu đặt chụp: loại chụp, ngày giờ mong muốn, có cần makeup hay thuê áo cử nhân.',
  },
  {
    title: 'Chốt giờ trong chat',
    text: 'Studio kiểm tra nhân viên và phòng, đề xuất giờ; bạn đồng ý ngay trong chat. Studio tạo booking để bạn đặt cọc.',
  },
  {
    title: 'Đặt cọc 30% để giữ lịch',
    text: 'Khi cọc thành công, studio giữ lịch cho bạn và booking chuyển sang Đã đặt lịch.',
  },
  {
    title: 'Chụp',
    text: 'Đến studio đúng giờ; nếu chọn makeup, phần trang điểm bắt đầu trước giờ chụp.',
  },
  {
    title: 'Chọn ảnh, trả 70%',
    text: 'Xem ảnh xem trước, chọn ảnh để chỉnh và thanh toán 70% còn lại.',
  },
  {
    title: 'Nhận ảnh',
    text: 'Tải ảnh đã chỉnh và bấm Nhận ảnh để hoàn thành.',
  },
]

function ProcessSection() {
  return (
    <HomeSection id="process" title="Quy trình">
      <ol className="steps">
        {STEPS.map((step, i) => (
          <li key={step.title} className="step">
            <span className="step__num" aria-hidden="true">
              {i + 1}
            </span>
            <div>
              <p className="step__title">{step.title}</p>
              <p>{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </HomeSection>
  )
}
