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
  corporate: { name: 'Corporate', addr: '1313 Orchard Way, Frederick, MD 21703' },

  // Times rebuilt Dec 16 (Brice): leave Corporate 7:30, 15 min per shop, drive times from OpenStreetMap
  // routing (no traffic), each arrival rounded up to the next 5 min. #8 Germantown Auto Spa added to Day 2.
  days: [
    {
      date: '2026-12-17', label: 'Day 1', depart: '07:30', return: '17:10',
      stops: [
        { nums: [7],          arrive: '08:35', leave: '08:50' },
        { nums: [31],         arrive: '08:55', leave: '09:10' },
        { nums: [27],         arrive: '09:25', leave: '09:40' },
        { nums: [10, 11, 14], arrive: '09:55', leave: '10:40', name: 'Gambrills' },
        { nums: [26],         arrive: '11:05', leave: '11:20' },
        { nums: [35],         arrive: '11:45', leave: '12:00' },
        { nums: [19],         arrive: '12:45', leave: '13:00' },
        { nums: [16],         arrive: '13:50', leave: '14:05' },
        { nums: [20],         arrive: '14:30', leave: '14:45' },
        { nums: [17],         arrive: '14:55', leave: '15:10' },
        { nums: [24],         arrive: '15:15', leave: '15:30' },
      ],
    },
    {
      date: '2026-12-18', label: 'Day 2', depart: '07:30', return: '18:10',
      stops: [
        { nums: [28],         arrive: '08:25', leave: '08:40' },
        { nums: [32],         arrive: '09:05', leave: '09:20' },
        { nums: [6],          arrive: '09:55', leave: '10:10' },
        { nums: [4],          arrive: '10:15', leave: '10:30' },
        { nums: [1],          arrive: '10:35', leave: '10:50' },
        { nums: [23],         arrive: '11:05', leave: '11:20' },
        { nums: [12],         arrive: '11:30', leave: '11:45' },
        { nums: [2],          arrive: '11:55', leave: '12:10' },
        { nums: [21],         arrive: '12:15', leave: '12:30' },
        { nums: [8],          arrive: '12:55', leave: '13:10' },
        { nums: [9],          arrive: '13:15', leave: '13:30' },
        { nums: [5],          arrive: '13:45', leave: '14:00' },
        { nums: [22],         arrive: '14:40', leave: '14:55' },
        { nums: [25],         arrive: '15:10', leave: '15:25' },
        { nums: [15],         arrive: '15:55', leave: '16:10' },
        { nums: [3],          arrive: '16:30', leave: '16:45' },
        { nums: [33],         arrive: '17:05', leave: '17:20' },
      ],
    },
  ],
};
