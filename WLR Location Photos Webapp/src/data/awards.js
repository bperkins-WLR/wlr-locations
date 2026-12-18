// Awards Day: the year-end tour of every location. The gallery shows an
// "Awards Day" banner (and its route panel) from showFrom through showUntil,
// Eastern time, then hides it by itself — no redeploy needed to take it down.
// For next year: change the dates and the stops, and the banner comes back.
//
// Each stop lists the location number(s) it covers, in route order; times are
// 24-hour "HH:MM". Addresses come from locations.js, so they can't drift.

export const AWARDS = {
  title: 'Awards Day',
  showFrom: '2026-12-08',
  showUntil: '2026-12-18',

  // Corporate is where each day starts and ends.
  corporate: { name: 'Corporate', addr: '1313 Orchard Way, Frederick, MD 21703', coords: [39.41533, -77.45380] },

  // Times rebuilt Dec 16 (Brice): leave Corporate 7:30, 15 min per shop, drive times from OpenStreetMap
  // routing (no traffic), each arrival rounded up to the next 5 min. #8 Germantown Auto Spa added to Day 2.
  // drive / mi on a stop = the drive from the stop before it (or from Corporate); backDrive / backMi = home.
  days: [
    {
      date: '2026-12-17', label: 'Day 1', depart: '07:30', return: '17:10', backDrive: 96, backMi: 63.5,
      stops: [
        { nums: [7],          arrive: '08:35', leave: '08:50', drive: 62, mi: 49.8 },
        { nums: [31],         arrive: '08:55', leave: '09:10', drive: 2, mi: 0.6 },
        { nums: [27],         arrive: '09:25', leave: '09:40', drive: 11, mi: 5.1 },
        { nums: [10, 11, 14], arrive: '09:55', leave: '10:40', name: 'Gambrills', drive: 12, mi: 5.1 },
        { nums: [26],         arrive: '11:05', leave: '11:20', drive: 21, mi: 15.5 },
        { nums: [35],         arrive: '11:45', leave: '12:00', drive: 21, mi: 11.2 },
        { nums: [19],         arrive: '12:45', leave: '13:00', drive: 41, mi: 27.4 },
        { nums: [16],         arrive: '13:50', leave: '14:05', drive: 47, mi: 29.2 },
        { nums: [20],         arrive: '14:30', leave: '14:45', drive: 25, mi: 16.6 },
        { nums: [17],         arrive: '14:55', leave: '15:10', drive: 8, mi: 3.8 },
        { nums: [24],         arrive: '15:15', leave: '15:30', drive: 3, mi: 1.3 },
      ],
    },
    {
      // Dec 18 morning (Brice): site visit at 8801 Annapolis Rd, Lanham added between #22 and #25; later stops +20 min.
      date: '2026-12-18', label: 'Day 2', depart: '07:30', return: '18:30', backDrive: 47, backMi: 39.3,
      stops: [
        { nums: [28],         arrive: '08:25', leave: '08:40', drive: 52, mi: 42.9 },
        { nums: [32],         arrive: '09:05', leave: '09:20', drive: 24, mi: 19.2 },
        { nums: [6],          arrive: '09:55', leave: '10:10', drive: 32, mi: 25.4 },
        { nums: [4],          arrive: '10:15', leave: '10:30', drive: 2, mi: 0.5 },
        { nums: [1],          arrive: '10:35', leave: '10:50', drive: 0, mi: 0.0 },
        { nums: [23],         arrive: '11:05', leave: '11:20', drive: 11, mi: 5.5 },
        { nums: [12],         arrive: '11:30', leave: '11:45', drive: 8, mi: 4.8 },
        { nums: [2],          arrive: '11:55', leave: '12:10', drive: 6, mi: 3.1 },
        { nums: [21],         arrive: '12:15', leave: '12:30', drive: 1, mi: 0.1 },
        { nums: [8],          arrive: '12:55', leave: '13:10', drive: 25, mi: 18.1 },
        { nums: [9],          arrive: '13:15', leave: '13:30', drive: 3, mi: 1.7 },
        { nums: [5],          arrive: '13:45', leave: '14:00', drive: 11, mi: 6.3 },
        { nums: [22],         arrive: '14:40', leave: '14:55', drive: 36, mi: 26.7 },
        // A visit stop (not a WLR shop): nums is empty and visit says where it is.
        { nums: [], visit: { name: 'Site visit · 8801 Annapolis Rd', addr: '8801 Annapolis Road, Lanham, MD 20706', coords: [38.96086, -76.86351] },
                              arrive: '15:00', leave: '15:15', drive: 2, mi: 1.0 },
        { nums: [25],         arrive: '15:30', leave: '15:45', drive: 15, mi: 8.3 },
        { nums: [15],         arrive: '16:15', leave: '16:30', drive: 29, mi: 17.1 },
        { nums: [3],          arrive: '16:50', leave: '17:05', drive: 18, mi: 8.5 },
        { nums: [33],         arrive: '17:25', leave: '17:40', drive: 16, mi: 9.3 },
      ],
    },
  ],
};
