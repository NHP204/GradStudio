/**
 * Ba trạng thái của mọi màn tải dữ liệu: đang tải, lỗi + Thử lại, rỗng.
 *
 * <DataState {...useApiData('/api/bookings')}
 *            isEmpty={(d) => d.bookings.length === 0}
 *            emptyMessage="Bạn chưa có lịch chụp nào.">
 *   {(data) => <BookingList bookings={data.bookings} />}
 * </DataState>
 */
export default function DataState({
  data,
  loading,
  error,
  retry,
  isEmpty,
  emptyMessage = 'Chưa có dữ liệu.',
  loadingMessage = 'Đang tải…',
  children,
}) {
  if (loading) {
    return (
      <p className="state state--loading" role="status">
        <span className="state__spinner" aria-hidden="true" />
        {loadingMessage}
      </p>
    )
  }

  if (error) {
    return (
      <div className="state state--error" role="alert">
        <p>{error.message}</p>
        {retry && (
          <button type="button" className="btn btn--primary" onClick={retry}>
            Thử lại
          </button>
        )}
      </div>
    )
  }

  if (isEmpty && isEmpty(data)) {
    return <p className="state state--empty">{emptyMessage}</p>
  }

  return typeof children === 'function' ? children(data) : children
}
