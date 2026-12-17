// ── DM ORGANIZATIONAL CHART ─────────────────────────────────
// Regions and districts, from the region section of HR's Location Management
// Listing (Corporate Office/Management Listing). Last checked against the
// 12/16/2026 Listing.
//
// Only what team.js doesn't already hold lives here: each district's code
// and DM, each region's Managing Partner, and the HR business partners.
// Which stores sit in a district is NOT listed here. The chart takes every
// open store whose team.js `dm` matches the district's DM, so a roster edit
// in team.js moves a store between districts on its own. Spell `dm` exactly
// as team.js does (the data check flags a DM with no stores, and a store
// whose DM is in no district).
//
// hrbp: a district's HR business partner(s). Where the Listing splits a
// district's stores between two, both are listed.
// top: the leadership boxes above the regions, highest first, from the WLR
// Executive Board on washluberepair.com/teams/ (checked 12/16/2026).
export const ORG = {
  top: [
    { title: 'President & CEO',         name: 'Randall S. Simpson' },
    { title: 'Chief Operating Officer', name: 'John Bohn' },
  ],
  regions: [
    {
      name: 'Region 1', brands: 'The Lube Centers · The Auto Repairs', mp: null,
      districts: [
        { code: '1A', dm: 'Michael Mastrangelo', hrbp: ['Julia Curry'] },
        { code: '1B', dm: 'James "JT" Kelley',   hrbp: ['Julia Curry'] },
        { code: '1C', dm: 'Mike Clark',          hrbp: ['Julia Curry'] },
      ],
    },
    {
      name: 'Region 2', brands: 'The Auto Spas', mp: 'Megan Solomon',
      districts: [
        { code: '2',  dm: 'Roy Whitehead',       hrbp: ['Kira Abbs'] },
      ],
    },
    {
      name: 'Region 3', brands: 'The Auto Spa Expresses', mp: 'Megan Solomon',
      districts: [
        { code: '3A', dm: 'Megan Monroe',        hrbp: ['Kira Abbs', 'Brad Tomaski'] },
        { code: '3B', dm: 'Katrina Paynter',     hrbp: ['Brad Tomaski', 'Kira Abbs'] },
        { code: '3C', dm: 'Chanelle Noray',      hrbp: ['Brad Tomaski'] },
      ],
    },
  ],
};
