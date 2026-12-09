/* BioCAN Grant Awardees — shared data for biocan-awardees.html and the
   preview panel on biocan.html.

   To add an awardee, append an object below. Fields:
     name     company name as it should appear
     city     "City, ST"
     url      website (full https:// address) or "" if none
     logo     path under assets/awardees/ (PNG or SVG with a transparent
              background, dark artwork for the white tiles); "" shows a
              wordmark placeholder until the file arrives
     cycle    grant cycle label, e.g. "Summer 2026" — used for grouping
              and the cycle filter once there are several cycles
     blurb    one paragraph: what the company does and what BioCAN funds
     partner  (optional) the Indiana CDMO / lab partner on the project
     placeholder  true while details are still to be confirmed; renders
              the tile with a dashed outline so drafts are obvious
*/
window.BIOCAN_AWARDEES = [
  {
    name: "LyoWave, Inc.",
    city: "West Lafayette, IN",
    url: "https://www.lyowave.com/",
    logo: "assets/awardees/lyowave.png",
    cycle: "Summer 2026",
    partner: "Simtra BioPharma Solutions",
    blurb: "LyoWave is advancing next-generation lyophilization through its qRF microwave heating technology. BioCAN funding supports a project with Simtra BioPharma Solutions, an Indiana-based CDMO, to evaluate freeze-drying, thawing, and analytical performance, critical steps in scaling the platform for commercial use across multiple therapeutic modalities."
  },
  {
    name: "Robigo",
    city: "City, ST",
    url: "",
    logo: "",
    cycle: "Summer 2026",
    placeholder: true,
    blurb: "Description to come. One paragraph on what the company does and the Indiana CDMO or lab project that BioCAN funding supports."
  },
  {
    name: "BIOMEDIT",
    city: "City, ST",
    url: "",
    logo: "",
    cycle: "Summer 2026",
    placeholder: true,
    blurb: "Description to come. One paragraph on what the company does and the Indiana CDMO or lab project that BioCAN funding supports."
  },
  {
    name: "Haima Therapeutics",
    city: "City, ST",
    url: "",
    logo: "",
    cycle: "Summer 2026",
    placeholder: true,
    blurb: "Description to come. One paragraph on what the company does and the Indiana CDMO or lab project that BioCAN funding supports."
  },
  { name: "Awardee Five",  city: "City, ST", url: "", logo: "", cycle: "Summer 2026", placeholder: true, blurb: "Description to come." },
  { name: "Awardee Six",   city: "City, ST", url: "", logo: "", cycle: "Summer 2026", placeholder: true, blurb: "Description to come." },
  { name: "Awardee Seven", city: "City, ST", url: "", logo: "", cycle: "Summer 2026", placeholder: true, blurb: "Description to come." },
  { name: "Awardee Eight", city: "City, ST", url: "", logo: "", cycle: "Summer 2026", placeholder: true, blurb: "Description to come." }
];
