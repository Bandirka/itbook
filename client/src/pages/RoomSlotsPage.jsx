import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../store/auth.js';

function localDate(date = new Date()) {
  const pad = (part) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function RoomSlotsPage() {
  const { id } = useParams();
  return <RoomSchedule key={id} id={id} />;
}

function RoomSchedule({ id }) {
  const [today] = useState(() => new Date());
  const [date, setDate] = useState(() => localDate(today));
  const lastDay = new Date(today);
  lastDay.setDate(lastDay.getDate() + 14);

  return (
    <section>
      <Link to="/">← К аудиториям</Link>
      <h1>Слоты комнаты</h1>
      <label className="date-field">
        Дата
        <input type="date" value={date} min={localDate(today)} max={localDate(lastDay)}
          onChange={(event) => setDate(event.target.value)} />
      </label>
      {date ? <SlotTable key={date} id={id} date={date} /> : <p>Выберите дату.</p>}
    </section>
  );
}

function SlotTable({ id, date }) {
  const token = useAuth((state) => state.token);
  const [result, setResult] = useState(null);
  const [revision, setRevision] = useState(0);
  const [pending, setPending] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let current = true;
    const search = new URLSearchParams({ date });
    api(`/api/rooms/${id}/slots?${search}`, { token })
      .then((slots) => { if (current) setResult({ slots, revision, loadedAt: new Date() }); })
      .catch((error) => { if (current) setResult({ error: error.message, revision }); });
    return () => { current = false; };
  }, [id, date, token, revision]);

  async function book(slot) {
    setPending(slot);
    setFeedback(null);
    try {
      await api('/api/bookings', { method: 'POST', token, body: { roomId: Number(id), date, slot } });
      setFeedback({ message: 'Бронь создана' });
      setRevision((value) => value + 1);
    } catch (error) {
      setFeedback({ error: error.message });
      if (error.status === 409) setRevision((value) => value + 1);
    } finally {
      setPending(null);
    }
  }

  return (
    <>
      {feedback?.message && <p role="status">{feedback.message}</p>}
      {feedback?.error && <p role="alert">{feedback.error}</p>}
      {result?.revision !== revision ? <p role="status">Загружаем слоты…</p> :
        result.error ? (
          <div>
            <p role="alert">{result.error}</p>
            <button type="button" onClick={() => setRevision((value) => value + 1)}>Повторить</button>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="slots">
              <thead><tr><th>Слот</th><th>Время</th><th>Статус</th><th>Действие</th></tr></thead>
              <tbody>
                {result.slots.map((slot) => {
                  const past = date === localDate(result.loadedAt) && slot.slot <= result.loadedAt.getHours();
                  const state = slot.isMine ? 'mine' : slot.status === 'busy' ? 'busy' : past ? 'past' : 'free';
                  const label = { mine: 'Моя бронь', busy: 'Занят', past: 'Время прошло', free: 'Свободен' }[state];
                  return (
                    <tr key={slot.slot} className={`slots__row--${state}`}>
                      <td>{slot.slot}</td><td>{slot.label}</td><td className="slots__status">{label}</td>
                      <td>{state === 'free' && (
                        <button type="button" disabled={pending !== null} onClick={() => book(slot.slot)}
                          aria-label={`Забронировать ${slot.label}`}>
                          {pending === slot.slot ? 'Сохраняем…' : 'Забронировать'}
                        </button>
                      )}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
    </>
  );
}
