import { AppError } from '../../shared/errors.js';
import { fail, asInt, asText } from '../../shared/validate.js';
import * as repo from './repo.js';
import { getById as getRoom } from '../rooms/service.js';

const FIRST_SLOT = 8;
const LAST_SLOT = 19;
const MAX_ID = 2147483647;
const pad = (value) => String(value).padStart(2, '0');

function localDate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function validateDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000-')) {
    fail('Укажите дату в формате YYYY-MM-DD');
  }
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    fail('Некорректная календарная дата');
  }
}

function validateBookingDate(value, now) {
  validateDate(value);
  const lastDay = new Date(now);
  lastDay.setDate(lastDay.getDate() + 14);
  if (value < localDate(now) || value > localDate(lastDay)) {
    fail('Дата должна быть в пределах ближайших 14 дней, включая сегодня');
  }
}

function slotTaken() {
  return new AppError(409, 'SLOT_TAKEN', 'Слот уже занят');
}

export async function getSlots(roomId, date, user) {
  validateBookingDate(date, new Date());
  const id = asInt(roomId, 'roomId', { min: 1, max: MAX_ID });
  await getRoom(id);
  const active = await repo.findActiveByRoomDate(id, date);
  const ownersBySlot = new Map(active.map(({ slot, userId }) => [slot, userId]));

  const slots = [];
  for (let slot = FIRST_SLOT; slot <= LAST_SLOT; slot++) {
    slots.push({
      slot,
      label: `${pad(slot)}:00-${pad(slot + 1)}:00`,
      status: ownersBySlot.has(slot) ? 'busy' : 'free',
      isMine: ownersBySlot.get(slot) === user.id,
    });
  }
  return slots;
}

export async function create(user, body) {
  const roomId = asInt(body?.roomId, 'roomId', { min: 1, max: MAX_ID });
  const now = new Date();
  const { date } = body;
  validateBookingDate(date, now);
  const slot = asInt(body.slot, 'slot', { min: FIRST_SLOT, max: LAST_SLOT });
  const purpose = body.purpose === undefined ? '' : asText(body.purpose, 'purpose', { min: 0, max: 200 });

  if (date === localDate(now) && slot <= now.getHours()) {
    fail('Слот уже начался или прошёл');
  }

  await getRoom(roomId);
  if (await repo.existsActive(roomId, date, slot)) throw slotTaken();

  try {
    return await repo.insert({ userId: user.id, roomId, date, slot, purpose });
  } catch (error) {
    // The unique index also catches simultaneous requests that both passed existsActive.
    if (error.code === '23505') throw slotTaken();
    throw error;
  }
}

export function listMy(user, status) {
  if (status !== undefined && status !== 'active' && status !== 'cancelled') {
    fail('Статус должен быть active или cancelled');
  }
  return repo.findByUser(user.id, status);
}

export async function cancel(user, id) {
  const bookingId = asInt(id, 'id', { min: 1, max: MAX_ID });
  const booking = await repo.findById(bookingId);
  if (!booking) throw new AppError(404, 'NOT_FOUND', 'Бронь не найдена');
  if (booking.userId !== user.id && user.role !== 'admin') {
    throw new AppError(403, 'FORBIDDEN', 'Недостаточно прав для отмены брони');
  }
  if (booking.status === 'cancelled') fail('Бронь уже отменена');
  return repo.setStatus(bookingId, 'cancelled');
}

export function listAll({ date, roomId } = {}) {
  if (date !== undefined) validateDate(date);
  const id = roomId === undefined ? undefined : asInt(roomId, 'roomId', { min: 1, max: MAX_ID });
  return repo.findAllWithNames({ date, roomId: id });
}
