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

  // Corporate is where each day starts and ends. Fill in the street address to
  // give those rows navigation buttons too.
  corporate: { name: 'Corporate', addr: '' },

  days: [
    {
      date: '2026-12-17', label: 'Day 1', depart: '07:30', return: '17:10',
      stops: [
        { nums: [7],          arrive: '08:30', leave: '08:45' },
        { nums: [31],         arrive: '08:45', leave: '09:00' },
        { nums: [27],         arrive: '09:15', leave: '09:30' },
        { nums: [10, 11, 14], arrive: '09:45', leave: '10:30', name: 'Gambrills' },
        { nums: [26],         arrive: '10:50', leave: '11:05' },
        { nums: [35],         arrive: '11:35', leave: '11:50' },
        { nums: [19],         arrive: '12:35', leave: '13:00' },
        { nums: [16],         arrive: '13:45', leave: '14:00' },
        { nums: [20],         arrive: '14:30', leave: '14:45' },
        { nums: [17],         arrive: '15:00', leave: '15:15' },
        { nums: [24],         arrive: '15:25', leave: '15:40' },
      ],
    },
    {
      date: '2026-12-18', label: 'Day 2', depart: '07:30', return: '17:45',
      stops: [
        { nums: [28], arrive: '08:15', leave: '08:30' },
        { nums: [32], arrive: '09:00', leave: '09:15' },
        { nums: [6],  arrive: '09:45', leave: '10:00' },
        { nums: [4],  arrive: '10:00', leave: '10:15' },
        { nums: [1],  arrive: '10:15', leave: '10:30' },
        { nums: [23], arrive: '10:45', leave: '11:00' },
        { nums: [12], arrive: '11:15', leave: '11:30' },
        { nums: [2],  arrive: '11:45', leave: '12:00' },
        { nums: [21], arrive: '12:00', leave: '12:15' },
        { nums: [9],  arrive: '12:45', leave: '13:00' },
        { nums: [5],  arrive: '13:10', leave: '13:25' },
        { nums: [22], arrive: '14:10', leave: '14:25' },
        { nums: [25], arrive: '14:45', leave: '15:00' },
        { nums: [15], arrive: '15:30', leave: '15:45' },
        { nums: [3],  arrive: '16:10', leave: '16:25' },
        { nums: [33], arrive: '16:45', leave: '17:00' },
      ],
    },
  ],
};
