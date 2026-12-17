import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from '../store/auth.js';

export function MyBookingsPage() {
  const token = useAuth((state) => state.token);
  const [result, setResult] = useState({});
  const [revision, setRevision] = useState(0);
  const [pending, setPending] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let current = true;
    api('/api/bookings/my', { token })
      .then((bookings) => { if (current) setResult({ bookings, revision }); })
      .catch((error) => { if (current) setResult({ error: error.message, revision }); });
    return () => { current = false; };
  }, [token, revision]);

  async function cancel(id) {
    setPending(id);
    setFeedback(null);
    try {
      await api(`/api/bookings/${id}/cancel`, { method: 'POST', token });
      setFeedback({ message: 'Бронь отменена' });
      setRevision((value) => value + 1);
    } catch (error) {
      setFeedback({ error: error.message });
    } finally {
      setPending(null);
    }
  }

  return (
    <section>
      <h1>Мои брони</h1>
      {feedback?.message && <p role="status">{feedback.message}</p>}
      {feedback?.error && <p role="alert">{feedback.error}</p>}
      {result.revision !== revision ? <p role="status">Загружаем брони…</p> :
        result.error ? <p role="alert">{result.error}</p> :
        !result.bookings.length ? <p>У вас пока нет броней.</p> : (
          <div className="table-scroll">
            <table className="my-bookings">
              <thead><tr><th>Дата</th><th>Слот</th><th>Аудитория</th><th>Цель</th><th>Статус</th><th>Действие</th></tr></thead>
              <tbody>
                {result.bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>{booking.date.slice(0, 10)}</td><td>{booking.slot}:00</td>
                    <td>{booking.roomName}</td><td>{booking.purpose || '—'}</td>
                    <td>{booking.status === 'active' ? 'Активна' : 'Отменена'}</td>
                    <td>{booking.status === 'active' && (
                      <button type="button" disabled={pending !== null} onClick={() => cancel(booking.id)}>
                        {pending === booking.id ? 'Отменяем…' : 'Отменить'}
                      </button>
                    )}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
    </section>
  );
}
