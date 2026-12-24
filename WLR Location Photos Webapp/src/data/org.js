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
// hrbp: a district's HR business partner(s). Districts 2, 3A, 3B and 3C follow
// the "Regions 2 & 3 HR Business Partners" slide Brice sent 12/24/2026, one
// partner per district. The 12/23 Listing still splits 3A and 3B between two.
// coming: future stores the district will take on, from the "Regions 2 & 3:
// District Managers" slide (12/24/2026). Their opening dates are the `target`
// in locations.js. A store drops off this list by itself once it opens there;
// from then on its team.js `dm` places it.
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
        { code: '2',  dm: 'Roy Whitehead',       hrbp: ['Kira Abbs'], coming: [43] },
      ],
    },
    {
      name: 'Region 3', brands: 'The Auto Spa Expresses', mp: 'Megan Solomon',
      districts: [
        { code: '3A', dm: 'Megan Monroe',        hrbp: ['Brad Tomaski'], coming: [36, 45] },
        { code: '3B', dm: 'Katrina Paynter',     hrbp: ['Kira Abbs'],    coming: [30, 39, 42] },
        { code: '3C', dm: 'Chanelle Noray',      hrbp: ['Brad Tomaski'], coming: [29, 40] },
      ],
    },
  ],
};
