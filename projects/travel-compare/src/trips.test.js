import test from 'node:test';
import assert from 'node:assert/strict';
import { rank, searchTrips } from './trips.js';

test('平日價格：機票 × 人數 + 房價 × 晚數 × 房間數', () => {
  // 2026-06-01 是星期一
  const trip = searchTrips({ destination: 'tokyo', date: '2026-06-01', nights: 2, people: 3 })[0];
  assert.equal(trip.rooms, 2);
  assert.equal(trip.flightTotal, 13800 * 3);
  assert.equal(trip.hotelTotal, 2600 * 2 * 2);
  assert.equal(trip.total, trip.flightTotal + trip.hotelTotal);
});

test('週末加價', () => {
  // 2026-06-05 是星期五
  const trip = searchTrips({ destination: 'tokyo', date: '2026-06-05', nights: 1, people: 1 })[0];
  assert.equal(trip.flightTotal, 16560);
  assert.equal(trip.hotelTotal, 3380);
});

test('排序與篩選，並保留自訂報價', () => {
  const trips = searchTrips({ destination: 'seoul', date: '2026-06-01', nights: 2, people: 1 });
  const list = rank([...trips, { id: 'x', custom: true, total: 1 }], { sort: 'price', nonstop: true });
  assert.equal(list[0].id, 'x');
  assert.equal(list.length, 7);
  assert.ok(list.slice(1).every((t) => t.stops === 0));
  assert.equal(rank(trips, { sort: 'price', budget: 1 }).length, 0);
});
