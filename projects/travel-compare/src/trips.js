// 範例資料：航班、飯店與價格皆為虛構，僅供操作示範。價格單位為新台幣。
export const DESTINATIONS = {
  tokyo: {
    name: '東京',
    flights: [
      { id: 'A', name: '範例航空 A', price: 13800, stops: 0, hours: 3.3 },
      { id: 'B', name: '範例廉航 B', price: 8600, stops: 0, hours: 3.5 },
      { id: 'C', name: '範例航空 C', price: 7400, stops: 1, hours: 8 },
    ],
    hotels: [
      { id: 'a', name: '範例商旅（上野）', price: 2600, rating: 4.0 },
      { id: 'b', name: '範例飯店（新宿）', price: 4800, rating: 4.5 },
      { id: 'c', name: '範例青旅（淺草）', price: 1300, rating: 3.7 },
    ],
  },
  seoul: {
    name: '首爾',
    flights: [
      { id: 'A', name: '範例航空 A', price: 9800, stops: 0, hours: 2.5 },
      { id: 'B', name: '範例廉航 B', price: 6200, stops: 0, hours: 2.7 },
      { id: 'C', name: '範例航空 C', price: 5600, stops: 1, hours: 6.5 },
    ],
    hotels: [
      { id: 'a', name: '範例飯店（明洞）', price: 3400, rating: 4.3 },
      { id: 'b', name: '範例公寓（弘大）', price: 2100, rating: 4.1 },
      { id: 'c', name: '範例青旅（東大門）', price: 1000, rating: 3.6 },
    ],
  },
  bangkok: {
    name: '曼谷',
    flights: [
      { id: 'A', name: '範例航空 A', price: 11200, stops: 0, hours: 3.8 },
      { id: 'B', name: '範例廉航 B', price: 7300, stops: 0, hours: 4 },
      { id: 'C', name: '範例航空 C', price: 6500, stops: 1, hours: 9 },
    ],
    hotels: [
      { id: 'a', name: '範例飯店（暹羅）', price: 2900, rating: 4.6 },
      { id: 'b', name: '範例商旅（素坤逸）', price: 1700, rating: 4.2 },
      { id: 'c', name: '範例青旅（考山路）', price: 700, rating: 3.8 },
    ],
  },
};

const PEOPLE_PER_ROOM = 2;

/** 以 UTC 計算純日期，避免時區造成誤差。 */
function weekday(date, offset) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + offset);
  return d.getUTCDay();
}

/** 週五、週六、週日出發的機票加價 20%。 */
const flightRate = (date) => ([5, 6, 0].includes(weekday(date, 0)) ? 1.2 : 1);

/** 週五、週六晚上的住宿加價 30%。 */
function hotelNights(date, nights) {
  let units = 0;
  for (let i = 0; i < nights; i++) units += [5, 6].includes(weekday(date, i)) ? 1.3 : 1;
  return units;
}

export function searchTrips({ destination, date, nights, people }) {
  const { flights, hotels } = DESTINATIONS[destination];
  const rooms = Math.ceil(people / PEOPLE_PER_ROOM);
  return flights.flatMap((flight) =>
    hotels.map((hotel) => {
      const flightTotal = Math.round(flight.price * flightRate(date) * people);
      const hotelTotal = Math.round(hotel.price * hotelNights(date, nights) * rooms);
      return {
        id: `${destination}-${flight.id}${hotel.id}`,
        title: `${flight.name}＋${hotel.name}`,
        stops: flight.stops,
        hours: flight.hours,
        rating: hotel.rating,
        flightTotal,
        hotelTotal,
        rooms,
        total: flightTotal + hotelTotal,
      };
    }),
  );
}

const SORTS = {
  price: (a, b) => a.total - b.total,
  // 自己加入的報價沒有評分與飛行時間，排在最後
  rating: (a, b) => (b.rating ?? -1) - (a.rating ?? -1) || a.total - b.total,
  hours: (a, b) => (a.hours ?? 999) - (b.hours ?? 999) || a.total - b.total,
};

export function rank(trips, { sort, nonstop, budget }) {
  return trips
    .filter((t) => !nonstop || t.stops === 0 || t.custom)
    .filter((t) => !budget || t.total <= budget)
    .sort(SORTS[sort]);
}
