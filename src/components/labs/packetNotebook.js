import { messageRoutes } from '../../data/messageRoutes';

export const HOP = 8;
export const STAGGER = 4;
export const RETRY_WAIT = 4;

const routes = new Map(messageRoutes.map(route => [route.id, route]));
export const emptyNotebook = { message: 'سلام پارسا!', tryLoss: false, trips: {}, last: null };

const splitter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter('fa', { granularity: 'grapheme' })
  : null;

function pieces(text) {
  const letters = splitter ? Array.from(splitter.segment(text.trim()), ({ segment }) => segment) : Array.from(text.trim());
  const size = Math.max(2, Math.ceil(letters.length / 4));
  const result = [];
  for (let i = 0; i < letters.length; i += size) result.push(letters.slice(i, i + size).join(''));
  return result;
}

export function arrivalTime(index, lostIndex, distance) {
  const retryTicks = index === lostIndex ? Math.floor(distance / 2) + RETRY_WAIT : 0;
  return index * STAGGER + distance + retryTicks;
}

export function finishTime(chunks, lostIndex, distance) {
  return chunks.reduce((last, _, i) => Math.max(last, arrivalTime(i, lostIndex, distance)), 0);
}

export function beginTrip(book, routeId) {
  const chunks = pieces(book.message);
  const message = chunks.join('');
  const previous = book.last;
  const comparedWith = previous && previous.routeId !== routeId && previous.message === message && previous.retried === book.tryLoss
    ? previous.routeId : null;
  const trip = { chunks, tick: 0, lostIndex: book.tryLoss ? Math.min(1, chunks.length - 1) : -1, comparedWith };
  return { ...book, trips: { ...book.trips, [routeId]: trip } };
}

const boundedText = value => typeof value === 'string' && value.length <= 32;

function validTrip([routeId, trip]) {
  const route = routes.get(routeId);
  if (!route || !Array.isArray(trip?.chunks) || trip.chunks.length < 1 || trip.chunks.length > 4) return false;
  if (!trip.chunks.every(chunk => boundedText(chunk) && chunk.length > 0)) return false;
  const message = trip.chunks.join('');
  if (!boundedText(message) || !message.trim()) return false;
  if (trip.lostIndex !== -1 && trip.lostIndex !== Math.min(1, trip.chunks.length - 1)) return false;
  if (trip.comparedWith !== null && (!routes.has(trip.comparedWith) || trip.comparedWith === routeId)) return false;
  const finish = finishTime(trip.chunks, trip.lostIndex, (route.stops.length - 1) * HOP);
  return Number.isInteger(trip.tick) && trip.tick >= 0 && trip.tick <= finish;
}

export function validNotebook(book) {
  if (!boundedText(book?.message) || typeof book.tryLoss !== 'boolean' || !book.trips || typeof book.trips !== 'object' || Array.isArray(book.trips)) return false;
  const last = book.last;
  if (last !== null && (!routes.has(last?.routeId) || !boundedText(last.message) || typeof last.retried !== 'boolean')) return false;
  const trips = Object.entries(book.trips);
  return trips.length <= routes.size && trips.every(validTrip);
}
