import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../store/auth.js';

const emptyFilters = { q: '', capacity: '', floor: '' };

export function RoomsPage() {
  const token = useAuth((state) => state.token);
  const [filters, setFilters] = useState(emptyFilters);
  const [request, setRequest] = useState({ query: '' });
  const [result, setResult] = useState(null);

  useEffect(() => {
    let current = true;
    const url = request.query ? `/api/rooms?${request.query}` : '/api/rooms';
    api(url, { token })
      .then((rooms) => { if (current) setResult({ request, rooms }); })
      .catch((error) => { if (current) setResult({ request, error: error.message }); });
    return () => { current = false; };
  }, [token, request]);

  function search(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    for (const [name, value] of Object.entries(filters)) {
      if (value.trim()) params.set(name, value.trim());
    }
    setRequest({ query: params.toString() });
  }

  function reset() {
    setFilters(emptyFilters);
    setRequest({ query: '' });
  }

  function update(event) {
    const { name, value } = event.target;
    setFilters((previous) => ({ ...previous, [name]: value }));
  }

  return (
    <section>
      <h1>Аудитории и переговорные</h1>
      <form className="room-filters" onSubmit={search}>
        <label className="room-filters__search">
          Поиск по названию или описанию
          <input type="search" name="q" maxLength={100} value={filters.q} onChange={update} />
        </label>
        <label>
          Мест от
          <input type="number" name="capacity" min="0" max="2147483647" value={filters.capacity} onChange={update} />
        </label>
        <label>
          Этаж
          <input type="number" name="floor" min="0" max="2147483647" value={filters.floor} onChange={update} />
        </label>
        <div className="room-filters__actions">
          <button type="submit">Найти</button>
          <button type="button" className="button--secondary" onClick={reset}>Сбросить</button>
        </div>
      </form>
      {result?.request !== request ? <p role="status">Загружаем аудитории…</p> :
        result.error ? <p role="alert">{result.error}</p> :
        !result.rooms.length ? <p role="status">Аудитории не найдены.</p> : (
          <ul className="rooms">
            {result.rooms.map((room) => (
              <li key={room.id} className="rooms__item">
                {room.photoUrl && <img className="rooms__photo" src={room.photoUrl} alt="" loading="lazy" />}
                <Link to={`/rooms/${room.id}`}>{room.name}</Link>
                <p className="rooms__meta">Этаж {room.floor} · мест {room.capacity}</p>
                {room.description && <p className="rooms__description">{room.description}</p>}
              </li>
            ))}
          </ul>
        )}
    </section>
  );
}
