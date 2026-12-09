/* ============================================================
   Heartland BioWorks — interactive Indiana ecosystem map.
   Mounts into #ecosystem-map. Pins are projected from real
   lat/long onto a vector Indiana outline so they stay aligned
   at any size. Out-of-state resources (Cenetron, TX) appear in
   the resource panel only — never as an Indiana pin.
   ============================================================ */
(function () {
  "use strict";
  var mount = document.getElementById("ecosystem-map");
  if (!mount) return;

  // ---- filter categories (order = chip order) ----
  var CATS = [
    "All Resources",
    "Drug Product Manufacturing",
    "Gene & Cell Therapy",
    "Precision Fermentation",
    "Radiopharmaceuticals",
    "Lab & Clinical Services",
    "Workforce & Training",
    "Commercialization & Innovation"
  ];

  // ---- dataset (real organizations + locations) ----
  // lat/lon are the organization's street address (approximate, block
  // level); addr is shown in tooltips and directory cards. Entries with
  // more than one Indiana site list the extras under `also`.
  var DATA = [
    // Drug Product Development & Manufacturing
    { name: "INCOG BioPharma Services", city: "Fishers", state: "IN", category: "Drug Product Manufacturing", lat: 39.9440, lon: -86.0065, addr: "12050 Exit Five Pkwy", description: "Sterile injectable drug product development and fill-finish manufacturing.", url: "https://www.incogbiopharma.com/" },
    { name: "KP Pharmaceutical Technology", city: "Bloomington", state: "IN", category: "Drug Product Manufacturing", lat: 39.1835, lon: -86.5600, addr: "1212 W. Rappel Ave.", description: "Oral solid dose formulation, development, and manufacturing.", url: "https://kppt.com/" },
    { name: "Labyrinth BioPharma", city: "Bloomington", state: "IN", category: "Drug Product Manufacturing", lat: 39.1630, lon: -86.5805, addr: "694 S. Landmark Ave.", description: "Drug product development and manufacturing services.", url: "https://lab-bp.com/" },
    { name: "MilliporeSigma", city: "Indianapolis", state: "IN", category: "Drug Product Manufacturing", lat: 39.8715, lon: -86.2300, addr: "6925 Guion Rd.", description: "Life science products and contract manufacturing services.", url: "https://www.sigmaaldrich.com/US/en/services/contract-manufacturing/mrna-and-lnp-formulation-ctdmo-services/lipid-nanoparticle-cdmo-services" },
    { name: "Simtra BioPharma Solutions", city: "Bloomington", state: "IN", category: "Drug Product Manufacturing", lat: 39.1605, lon: -86.5745, addr: "927 S. Curry Pike", description: "Sterile contract manufacturing of injectable and specialty drug products.", url: "https://simtra.com/" },
    { name: "Singota Solutions", city: "Bloomington", state: "IN", category: "Drug Product Manufacturing", lat: 39.1850, lon: -86.5805, addr: "4320 W. Zenith Dr.", description: "Aseptic fill-finish and pharmaceutical development services.", url: "https://singota.com/" },

    // Gene & Cell Therapy
    { name: "Genezen", city: "Indianapolis", state: "IN", category: "Gene & Cell Therapy", lat: 39.9275, lon: -86.0455, addr: "9900 Westpoint Dr.", description: "Viral vector and cell therapy contract development and manufacturing.", url: "https://www.genezen.com/" },

    // Precision Fermentation & Bioprocessing
    { name: "EKF Diagnostics", city: "South Bend", state: "IN", category: "Precision Fermentation", lat: 41.7210, lon: -86.3100, addr: "6879 Enterprise Dr.", description: "Precision fermentation and enzyme applications.", url: "https://www.ekfdiagnostics.com/" },
    { name: "Evonik Lipid Innovation Center", city: "Lafayette", state: "IN", category: "Precision Fermentation", lat: 40.3440, lon: -86.8760, addr: "1650 Lilly Rd. (Tippecanoe Laboratories)", description: "Lipid and bioprocessing innovation and manufacturing.", url: "https://healthcare.evonik.com/en/evonik-breaks-ground-on-220-million-lipid-innovation-center-in-lafayette-indiana-197660.html" },
    { name: "Liberation Bioindustries", city: "Richmond", state: "IN", category: "Precision Fermentation", lat: 39.8105, lon: -84.8560, addr: "Midwest Industrial Park", description: "Precision fermentation — facility coming soon.", url: "https://liberation.bio/" },
    { name: "MilliporeSigma Lipid Nanoparticle Manufacturing", city: "Indianapolis", state: "IN", category: "Precision Fermentation", lat: 39.8715, lon: -86.2300, addr: "6925 Guion Rd.", description: "Lipid nanoparticle manufacturing for advanced therapeutics.", url: "https://www.sigmaaldrich.com/US/en/services/contract-manufacturing/mrna-and-lnp-formulation-ctdmo-services/lipid-nanoparticle-cdmo-services" },

    // Radiopharmaceuticals & Nuclear Medicine
    { name: "SpectronRx", city: "Indianapolis", state: "IN", category: "Radiopharmaceuticals", lat: 39.9220, lon: -86.2690, addr: "9550 Zionsville Rd.", also: [{ city: "South Bend", lat: 41.7140, lon: -86.1840, addr: "17490 Dugdale Dr." }], description: "Radiopharmaceutical development and manufacturing.", url: "https://www.spectronrx.com/" },

    // Laboratory, Analytical & Clinical Services
    { name: "B2S Life Sciences", city: "Franklin", state: "IN", category: "Lab & Clinical Services", lat: 39.4808, lon: -86.0540, addr: "97 E. Monroe St.", description: "Lab solutions, data analytics, and drug development consulting.", url: "https://b2slifesciences.com/" },
    { name: "Labcorp", city: "Indianapolis", state: "IN", category: "Lab & Clinical Services", lat: 39.7590, lon: -86.2680, addr: "8211 SciCor Dr.", description: "Biopharma nonclinical development and central lab services.", url: "https://www.labcorp.com/biopharma" },
    { name: "Pearl Pathways", city: "Indianapolis", state: "IN", category: "Lab & Clinical Services", lat: 39.9245, lon: -86.1570, addr: "9333 N. Meridian St.", description: "Clinical, regulatory, and quality compliance services.", url: "https://www.pearlpathways.com/" },
    { name: "Quantigen", city: "Fishers", state: "IN", category: "Lab & Clinical Services", lat: 39.9560, lon: -86.0195, addr: "10300 Kincaid Dr.", description: "CRO offering sample-to-answer method development and validation.", url: "https://www.quantigen.com/" },
    { name: "Cenetron", city: "Austin", state: "TX", category: "Lab & Clinical Services", lat: 30.2672, lon: -97.7431, outOfState: true, description: "Complete central laboratory services (out-of-state partner).", url: "https://versiticlinicaltrials.org/about-us/our-brands/cenetron" },

    // Workforce & Training
    { name: "Purdue University", city: "West Lafayette", state: "IN", category: "Workforce & Training", lat: 40.4237, lon: -86.9212, addr: "West Lafayette campus", description: "Research university and biomanufacturing workforce training partner.", url: "https://www.purdue.edu/" },
    { name: "Indiana University", city: "Bloomington", state: "IN", category: "Workforce & Training", lat: 39.1660, lon: -86.5265, addr: "Bloomington campus", description: "Research university and life sciences workforce partner.", url: "https://www.iu.edu/" },
    { name: "Ivy Tech Community College", city: "Indianapolis", state: "IN", category: "Workforce & Training", lat: 39.7935, lon: -86.1588, addr: "50 W. Fall Creek Pkwy N. Dr.", description: "Statewide community college delivering biomanufacturing credentials.", url: "https://www.ivytech.edu/" },
    { name: "EmployIndy", city: "Indianapolis", state: "IN", category: "Workforce & Training", lat: 39.7676, lon: -86.1600, addr: "101 W. Washington St.", description: "Workforce development board connecting talent to careers.", url: "https://employindy.org/" },
    { name: "Heartland BioWorks HQ (planned)", city: "Indianapolis", state: "IN", category: "Workforce & Training", lat: 39.7872, lon: -86.1795, addr: "16 Tech Innovation District, Indiana Ave. at Fall Creek", description: "Planned 27,000 sq. ft. headquarters and hands-on training facility at 16 Tech.", url: "https://www.heartlandbioworks.com/" },

    // Commercialization & Innovation
    { name: "Applied Research Institute", city: "Indianapolis", state: "IN", category: "Commercialization & Innovation", lat: 39.7858, lon: -86.1778, addr: "1250 Indiana Ave., 16 Tech", description: "Lead organization powering Heartland BioWorks.", url: "https://ari-for-review.vercel.app" },
    { name: "BioCrossroads", city: "Indianapolis", state: "IN", category: "Commercialization & Innovation", lat: 39.7838, lon: -86.1750, addr: "1210 Waterway Blvd., 16 Tech", description: "Indiana life sciences initiative advancing the bioeconomy.", url: "https://biocrossroads.com/" },
    { name: "16 Tech Innovation District", city: "Indianapolis", state: "IN", category: "Commercialization & Innovation", lat: 39.7843, lon: -86.1760, addr: "1220 Waterway Blvd.", description: "Innovation district and home of the planned Heartland BioWorks HQ.", url: "https://16tech.com/" },
    { name: "Heartland BioWorks BioLaunch", city: "Indianapolis", state: "IN", category: "Commercialization & Innovation", lat: 39.7858, lon: -86.1778, addr: "1250 Indiana Ave., 16 Tech", description: "Commercialization and innovation support for biotech solutions.", url: "https://www.heartlandbioworks.com/" },
    { name: "Heartland BioWorks BioCAN", city: "Indianapolis", state: "IN", category: "Commercialization & Innovation", lat: 39.7858, lon: -86.1778, addr: "1250 Indiana Ave., 16 Tech", description: "BioResource Coordination and Access Network connecting innovators with Indiana CDMOs, labs, and scale-up resources.", url: "https://www.heartlandbioworks.com/" }
  ];

  // ---- real Indiana vector (county paths) + lat/long projection ----
  // County geometry from the MapSVG Lite "usa-in" vector, scaled into a
  // 255 x 440.5 viewBox. Pins project from Indiana's true geographic
  // bounding box into the same space, so they land on the right cities.
  var VB_W = 255.0000, VB_H = 440.5400;
  var STATE_TRANSFORM = "translate(-16.2851,-14.3100) scale(8.102183)";
  var LON_MIN = -88.0976, LON_MAX = -84.7846, LAT_MIN = 37.7717, LAT_MAX = 41.7613;
  function px(lon) { return (lon - LON_MIN) / (LON_MAX - LON_MIN) * VB_W; }
  function py(lat) { return (LAT_MAX - lat) / (LAT_MAX - LAT_MIN) * VB_H; }
  var INDIANA_PATHS = [
    "m 8.7109666,4.5461878 0.615,6.1210002 -0.082,0.108 -0.276,0.154 -0.085,-0.024 -0.744,-0.472 -0.522,-0.181 -0.194,-0.049 -0.108,0.022 -0.545,0.316 -0.226,0.324 -0.492,-4.9350002 2.659,-1.384",
    "m 3.0739666,5.1001878 2.978,0.83 0.492,4.9350002 -0.519,0.352 -2.348,0.896 -0.153,-1.708 -0.45,-5.3050002",
    "m 15.512967,48.900188 1.09,-0.153 1.177,0.662 0.163,1.426 -0.199,0.679 -0.059,0.008 -0.207,0.038 -0.054,0.031 -0.041,0.058 -0.017,0.141 0.076,0.77 -0.658,1.5 -0.28,0.217 -0.134,0.045 -0.077,-0.005 -1.793,-1.86 -0.033,-2.7 -0.062,-0.568 1.136,-0.095 -0.028,-0.194",
    "m 14.466967,49.757188 0.033,2.7 -1.569,1.04 -0.627,0.587 -0.753,1.36 -1.473,-0.982 -0.049,-0.622 0.017,-0.049 1.708,-2.579 0.451,-1.216 2.262,-0.239",
    "m 9.1579666,49.726188 2.4570004,-0.055 0.59,0.325 -0.451,1.216 -1.708,2.579 -0.017,0.049 0.049,0.622 -0.3610004,-0.252 -1.546,-0.415 -0.099,-1.217 -0.235,0.023 -0.089,-1.127 -0.005,-0.568 -0.032,-0.464 1.498,-0.144 -0.051,-0.572",
    "m 5.5249666,51.063188 2.218,-0.157 0.005,0.568 0.089,1.127 0.235,-0.023 0.099,1.217 -2.465,0.744 -0.181,-3.476",
    "m 2.7809666,50.496188 2.744,0.567 0.181,3.476 -2.286,0.181 -0.901,1.419 -0.509,-1.141 0.483,-0.018 0.017,-0.003 0.022,-0.015 0.006,-0.009 0.027,-0.055 0.144,-2.987 0.058,-1.352 0.014,-0.063",
    "m 4.7229666,47.917188 2.637,-1.779 0.077,0.878 0.22,0.365 0.591,0.713 0.14,-0.05 0.531,-0.09 0.085,0.036 0.205,2.308 -1.498,0.144 0.032,0.464 -2.218,0.157 -2.744,-0.567 1.942,-2.579",
    "m 9.5499666,45.786188 1.7270004,0.234 0.338,3.651 -2.4570004,0.055 -0.154,-1.736 -0.085,-0.036 -0.531,0.09 -0.14,0.05 -0.591,-0.713 -0.22,-0.365 -0.077,-0.878 0.365,-0.131 0.663,-0.104 0.067,0.019 0.546,0.368 0.129,-0.035 0.172,-0.153 0.131,-0.131 0.117,-0.185",
    "m 15.151967,45.497188 0.176,1.698 0.185,1.705 0.028,0.194 -1.136,0.095 0.062,0.568 -2.262,0.239 -0.59,-0.325 -0.338,-3.651 1.491,-0.008 2.384,-0.515",
    "m 19.014967,46.458188 0.536,-0.051 0.226,3.801 -2.033,1.306 0.199,-0.679 -0.163,-1.426 -1.177,-0.662 -1.09,0.153 -0.185,-1.705 2.29,-0.251 1.433,-0.112 -0.036,-0.374",
    "m 21.772967,46.236188 0.122,1.127 0.221,0.356 0.032,0 0.41,0.302 0.207,0.171 0.645,0.907 0.013,0.099 -0.248,2.267 -0.487,0.166 -0.301,0.099 -1.456,-0.072 -0.072,-0.009 -0.438,-0.172 -0.455,-0.301 -0.049,-0.031 -0.023,-0.036 -0.059,-0.09 -0.072,-0.252 -0.009,-0.023 -0.004,-0.059 -0.004,-0.09 0,-0.023 0.031,-0.364 -0.226,-3.801 2.222,-0.171",
    "m 22.151967,46.192188 0.01,0.094 0.288,0.067 1.582,-0.179 0.55,0.649 -0.221,0.829 -0.938,1.546 -0.013,-0.099 -0.645,-0.907 -0.207,-0.171 -0.41,-0.302 -0.032,0 -0.221,-0.356 -0.122,-1.127 0.379,-0.044",
    "m 26.117967,43.308188 1.452,0.097 0.031,0.813 -1.839,2.082 -1.401,1.352 0.221,-0.829 -0.55,-0.649 -1.582,0.179 -0.288,-0.067 -0.01,-0.094 -0.081,-0.911 0.437,-0.221 0.622,-0.084 0.167,-0.213 0.144,-0.393 -0.023,-0.179 2.7,-0.883",
    "m 29.961967,38.403188 2.39,-1.356 0.995,1.586 -3.388,0.013 0.003,-0.243",
    "m 29.958967,38.646188 3.388,-0.013 0.136,0.563 -2.182,1.475 -1.64,1.122 -0.347,-2.866 0.645,-0.281",
    "m 26.919967,39.205188 2.394,-0.278 0.347,2.866 -1.393,-0.483 -0.698,2.095 -1.452,-0.097 -0.113,-0.938 -0.387,-0.144 -0.298,-0.163 -0.323,-0.343 -0.222,-0.284 -0.081,-0.708 0.712,-0.193 0.315,-0.505 0.1,-0.305 0.18,-0.408 0.919,-0.112",
    "m 24.693967,40.728188 0.081,0.708 0.222,0.284 0.323,0.343 0.298,0.163 0.387,0.144 0.113,0.938 -2.7,0.883 -0.644,-2.196 0.825,-1.045 1.095,-0.222",
    "m 18.893967,42.019188 3.88,-0.024 0.644,2.196 0.023,0.179 -0.144,0.393 -0.167,0.213 -0.622,0.084 -0.437,0.221 0.081,0.911 -0.379,0.044 -2.222,0.171 -0.536,0.051 -0.351,-3.431 0.23,-1.008",
    "m 18.663967,43.027188 0.351,3.431 0.036,0.374 -1.433,0.112 -2.29,0.251 -0.176,-1.698 -0.211,-2.073 3.723,-0.397",
    "m 12.470967,40.818188 2.195,-0.219 0.275,2.825 0.211,2.073 -2.384,0.515 -0.297,-5.194",
    "m 10.541967,41.004188 1.929,-0.186 0.297,5.194 -1.491,0.008 -1.7270004,-0.234 -0.45,-1.975 0.135,-1.058 0.176,-0.348 0.8430004,-1.171 0.288,-0.23",
    "m 9.1269666,41.085188 1.4150004,-0.081 -0.288,0.23 -0.8430004,1.171 -0.176,0.348 -0.135,1.058 0.45,1.975 -0.117,0.185 -0.131,0.131 -0.172,0.153 -0.129,0.035 -0.546,-0.368 -0.067,-0.019 -0.663,0.104 -0.365,0.131 -2.637,1.779 0.717,-2.064 0.194,-0.528 0.789,-1.009 0.08,-0.067 0.099,-0.181 0.141,-0.82 0.004,-0.315 -0.384,-0.825 -0.022,-0.036 -0.041,-0.005 -0.081,-0.643 2.908,-0.339",
    "m 8.7109666,36.542188 0.1,1.127 0.316,3.416 -2.908,0.339 0.059,-0.081 0.072,-0.204 0.027,-0.411 -0.716,-1.279 -0.469,-0.551 -0.203,-0.693 0.131,-1.343 3.591,-0.32",
    "m 10.654967,37.547188 3.678,-0.324 0.225,2.24 0.108,1.136 -2.195,0.219 -1.929,0.186 -1.4150004,0.081 -0.316,-3.416 1.8440004,-0.122",
    "m 14.557967,39.463188 3.614,-0.343 0.722,2.899 -0.23,1.008 -3.723,0.397 -0.275,-2.825 -0.108,-1.136",
    "m 20.443967,38.110188 2.754,-0.526 0.401,3.366 -0.825,1.045 -3.88,0.024 -0.722,-2.899 -0.081,-0.748 2.353,-0.262",
    "m 26.564967,35.550188 0.355,3.655 -0.919,0.112 -0.18,0.408 -0.1,0.305 -0.315,0.505 -0.712,0.193 -1.095,0.222 -0.401,-3.366 1.022,-0.929 2.345,-1.105",
    "m 30.087967,33.689188 -0.126,4.714 -0.003,0.243 -0.645,0.281 -2.394,0.278 -0.355,-3.655 1.307,-1.1 2.216,-0.761",
    "m 30.087967,33.689188 2.426,-0.257 0.297,2.579 -0.459,1.036 -2.39,1.356 0.126,-4.714",
    "m 32.225967,30.628188 0.288,2.804 -2.426,0.257 -2.216,0.761 -0.28,-2.388 -0.113,-0.928 2.573,-0.307 2.174,-0.199",
    "m 24.328967,32.432188 3.263,-0.37 0.28,2.388 -1.307,1.1 -2.345,1.105 -0.288,-2.835 0.397,-1.388",
    "m 23.931967,33.820188 0.288,2.835 -1.022,0.929 -2.754,0.526 -0.45,-3.795 1.311,-0.175 2.627,-0.32",
    "m 18.356967,34.519188 1.637,-0.204 0.45,3.795 -2.353,0.262 -1.009,-3.696 1.275,-0.157",
    "m 14.616967,34.815188 2.465,-0.139 1.009,3.696 0.081,0.748 -3.614,0.343 -0.225,-2.24 0.284,-2.408",
    "m 11.411967,33.490188 2.492,-0.202 0.713,1.527 -0.284,2.408 -3.678,0.324 -0.203,-2.262 1.094,-0.095 -0.134,-1.7",
    "m 8.6989666,31.999188 1.8330004,-0.145 0.88,1.636 0.134,1.7 -1.094,0.095 0.203,2.262 -1.8440004,0.122 -0.1,-1.127 -0.296,-3.39 0.378,-0.022 -0.094,-1.131",
    "m 8.6989666,31.999188 0.094,1.131 -0.378,0.022 0.296,3.39 -3.591,0.32 0.46,-2.885 -0.154,-1.685 1.47,-0.14 1.803,-0.153",
    "m 6.0479666,25.449188 0.072,2.277 0.451,0.59 0.127,0.167 0.179,0.356 -0.085,2.307 0.104,1.006 -1.47,0.14 -0.329,-3.569 -0.288,-3.43 1.239,0.156",
    "m 9.3429666,27.424188 0.9020004,1.042 0.287,3.388 -1.8330004,0.145 -1.803,0.153 -0.104,-1.006 0.085,-2.307 -0.179,-0.356 -0.127,-0.167 -0.451,-0.59 3.223,-0.302",
    "m 10.244967,28.466188 3.078,-0.276 0.081,-0.009 0.171,1.771 0.294,1.249 0.166,0.365 -0.131,1.722 -2.492,0.202 -0.88,-1.636 -0.287,-3.388",
    "m 17.987967,30.741188 0.369,3.778 -1.275,0.157 -2.465,0.139 -0.713,-1.527 0.131,-1.722 1.88,-0.185 -0.041,-0.378 1.271,-0.153 0.095,-0.009 0.748,-0.1",
    "m 20.903967,30.377188 0.401,3.763 -1.311,0.175 -1.637,0.204 -0.369,-3.778 2.916,-0.364",
    "m 20.826967,29.614188 3.119,-0.355 0.383,3.173 -0.397,1.388 -2.627,0.32 -0.401,-3.763 -0.077,-0.763",
    "m 24.174967,28.082188 2.89,-0.334 0.527,4.314 -3.263,0.37 -0.383,-3.173 0.229,-1.177",
    "m 27.064967,27.748188 0.784,-0.099 0.37,-0.04 0.094,0.942 1.474,-0.157 0.265,2.433 -2.573,0.307 -0.414,-3.386",
    "m 29.786967,28.394188 2.136,-0.407 0.235,2.056 0.068,0.585 -2.174,0.199 -0.265,-2.433",
    "m 31.531967,24.386188 0.117,1.141 0.274,2.46 -2.136,0.407 -1.474,0.157 -0.094,-0.942 -0.37,0.04 -0.127,-2.812 3.81,-0.451",
    "m 23.963967,24.310188 3.53,-0.393 0.228,0.92 0.127,2.812 -0.784,0.099 -2.89,0.334 -0.026,-2.078 -0.185,-1.694",
    "m 24.148967,26.004188 0.026,2.078 -0.229,1.177 -3.119,0.355 -0.18,-2.987 0.712,-0.289 2.79,-0.334",
    "m 20.646967,26.627188 0.18,2.987 0.077,0.763 -2.916,0.364 -0.748,0.1 -0.384,-3.778 0.835,-0.107 2.956,-0.329",
    "m 16.855967,27.063188 0.384,3.778 -0.095,0.009 -1.271,0.153 0.041,0.378 -1.88,0.185 -0.166,-0.365 -0.294,-1.249 -0.171,-1.771 -0.081,0.009 -0.072,-0.748 3.605,-0.379",
    "m 17.333967,23.661188 0.357,3.295 -0.835,0.107 -3.605,0.379 -0.334,-3.308 4.417,-0.473",
    "m 17.283967,23.205188 3.701,-0.427 0.374,3.56 -0.712,0.289 -2.956,0.329 -0.357,-3.295 -0.05,-0.456",
    "m 27.109967,20.951188 4.024,-0.509 0.398,3.944 -3.81,0.451 -0.228,-0.92 -0.384,-2.966",
    "m 26.992967,20.019188 0.117,0.932 0.384,2.966 -3.53,0.393 -0.45,-3.904 1.302,-0.139 2.177,-0.248",
    "m 23.513967,20.406188 0.45,3.904 0.185,1.694 -2.79,0.334 -0.374,-3.56 -0.226,-2.061 2.755,-0.311",
    "m 20.758967,20.717188 0.226,2.061 -3.701,0.427 -0.216,-2.042 3.655,-0.811 0.036,0.365",
    "m 12.605967,20.852188 3.096,-0.306 0.645,-0.063 0.059,0.559 0.297,0.162 0.365,-0.041 0.216,2.042 0.05,0.456 -4.417,0.473 -0.045,-0.464 -0.266,-2.818",
    "m 12.871967,23.670188 0.045,0.464 0.334,3.308 0.072,0.748 -3.078,0.276 -0.9020004,-1.042 -0.334,-3.389 3.8630004,-0.365",
    "m 9.0089666,24.035188 0.334,3.389 -3.223,0.302 -0.072,-2.277 -0.306,-0.329 -0.05,-0.121 0.009,-0.068 0.132,-0.251 1.554,-1.632 0.239,-0.198 1.203,-0.776 0.18,1.961",
    "m 30.747967,17.058188 0.319,2.836 0.067,0.548 -4.024,0.509 -0.117,-0.932 -0.095,-2.448 1.281,-0.162 2.569,-0.351",
    "m 24.517967,17.847188 2.38,-0.276 0.095,2.448 -2.177,0.248 -0.298,-2.42",
    "m 22.544967,16.936188 1.833,-0.211 0.14,1.122 0.298,2.42 -1.302,0.139 -2.755,0.311 -0.036,-0.365 -0.239,-2.05 -0.125,-1.114 2.186,-0.252",
    "m 17.572967,18.644188 2.911,-0.342 0.239,2.05 -3.655,0.811 -0.365,0.041 -0.297,-0.162 -0.059,-0.559 -0.645,0.063 -0.153,-1.672 2.024,-0.23",
    "m 15.548967,18.874188 0.153,1.672 -3.096,0.306 -0.1986,-1.67168 -0.7064,0.0627 -0.122,-1.076 0.049,-1.068 0.037,-0.091 0.04,-0.053 1.609,-0.137 0.549,-0.049 1.519,0.406 0.167,1.699",
    "m 8.5579666,19.537188 3.1430004,-0.294 0.70702,-0.0628 0.19798,1.67176 0.266,2.818 -3.8630004,0.365 -0.18,-1.961 -0.149,-1.411 -0.122,-1.126",
    "m 4.4759666,21.028188 4.204,-0.365 0.149,1.411 -1.203,0.776 -0.239,0.198 -1.554,1.632 -0.132,0.251 -0.009,0.068 0.05,0.121 0.306,0.329 -1.239,-0.156 -0.333,-4.265",
    "m 6.6829666,17.445188 1.632,-0.152 0.365,3.37 -4.204,0.365 -0.015,-0.184 -0.283,-3.178 2.505,-0.221",
    "m 30.207967,12.542188 0.304,2.506 0.236,2.01 -2.569,0.351 -0.573,-4.502 2.602,-0.365",
    "m 25.085967,13.204188 2.52,-0.297 0.573,4.502 -1.281,0.162 -2.38,0.276 -0.14,-1.122 1.105,-0.132 -0.397,-3.389",
    "m 21.998967,12.434188 2.965,-0.371 0.122,1.141 0.397,3.389 -1.105,0.132 -1.833,0.211 -0.546,-4.502",
    "m 21.547967,11.902188 0.451,0.532 0.546,4.502 -2.186,0.252 -0.727,0.086 -0.54,-4.488 -0.054,-0.563 2.51,-0.321",
    "m 19.091967,12.786188 0.54,4.488 0.727,-0.086 0.125,1.114 -2.911,0.342 -0.505,-4.475 2.024,-1.383",
    "m 14.182967,14.462188 2.885,-0.293 0.505,4.475 -2.024,0.23 -0.167,-1.699 -1.519,-0.406 -0.549,0.049 -0.226,-2.262 1.095,-0.094",
    "m 13.087967,14.556188 0.226,2.262 -1.609,0.137 -0.04,0.053 -0.037,0.091 -0.049,1.068 0.122,1.076 -3.1430004,0.294 -0.243,-2.244 1.406,-2.43 3.3670004,-0.307",
    "m 29.696967,8.2821878 0.406,3.3990002 0.105,0.861 -2.602,0.365 -2.52,0.297 -0.122,-1.141 -0.112,-3.3700002 1.104,-0.127 3.713,-0.522 0.028,0.238",
    "m 21.506967,8.6661878 1.109,-0.127 0.032,0.3740001 2.204,-0.2200001 0.112,3.3700002 -2.965,0.371 -0.451,-0.532 -0.208,-1.699 0.326,-0.037 -0.091,-0.9730001 -0.068,-0.5270001",
    "m 13.853967,11.077188 3.741,-0.401 1.443,1.547 0.054,0.563 -2.024,1.383 -2.885,0.293 -0.329,-3.385",
    "m 13.853967,11.077188 0.329,3.385 -1.095,0.094 -3.3670004,0.307 -0.319,-3.358 4.4520004,-0.428",
    "m 25.553967,5.1821878 3.71,-0.478 0.162,1.343 0.243,1.997 -3.713,0.522 -0.402,-3.384",
    "m 25.553967,5.1821878 0.402,3.384 -1.104,0.127 -2.204,0.2200001 -0.032,-0.3740001 -1.109,0.127 -0.215,-1.835 -0.135,-1.113 4.397,-0.536",
    "m 17.415967,7.2591878 3.876,-0.428 0.215,1.835 0.068,0.5270001 0.091,0.9730001 -0.326,0.037 0.208,1.699 -2.51,0.321 -1.443,-1.547 -0.179,-3.4170002",
    "m 17.415967,7.2591878 0.179,3.4170002 -3.741,0.401 -0.338,-3.3810002 -0.057,-0.558 1.72,-0.203 2.174,-0.23 0.063,0.554",
    "m 13.515967,7.6961878 0.338,3.3810002 -4.4520004,0.428 -0.076,-0.838 1.0580004,-0.577 0.284,-0.1850001 0.22,-0.347 0.168,-0.316 0.064,-0.171 0.197,-0.7580001 0.518,-0.446 1.126,-0.112 0.555,-0.059",
    "m 9.3259666,10.667188 0.076,0.838 0.319,3.358 -1.406,2.43 -1.632,0.152 -0.224,-2.262 -0.054,-0.022 -0.028,-0.055 -0.352,-3.889 0.519,-0.352 0.226,-0.324 0.545,-0.316 0.108,-0.022 0.194,0.049 0.522,0.181 0.744,0.472 0.085,0.024 0.276,-0.154 0.082,-0.108",
    "m 3.6769666,12.113188 2.348,-0.896 0.352,3.889 0.028,0.055 0.054,0.022 0.224,2.262 -2.505,0.221 -0.316,-3.538 -0.185,-2.015",
    "m 28.718967,1.7661878 0.279,0.801 0.266,2.137 -3.71,0.478 -0.369,-3.001 3.534,-0.415",
    "m 24.274967,2.2791878 0.91,-0.098 0.369,3.001 -4.397,0.536 -0.38,-3.037 3.498,-0.402",
    "m 20.776967,2.6811878 0.38,3.037 0.135,1.113 -3.876,0.428 -0.474,-4.182 2.582,-0.262 1.253,-0.134",
    "m 16.941967,3.0771878 0.411,3.628 -2.174,0.23 -1.72,0.203 0.057,0.558 -0.555,0.059 -0.414,-4.219 2.84,-0.293 1.555,-0.166",
    "m 9.6809666,3.8111878 2.8660004,-0.275 0.414,4.219 -1.126,0.112 -0.518,0.446 -0.197,0.7580001 -0.064,0.171 -0.168,0.316 -0.22,0.347 -0.284,0.1850001 -1.0580004,0.577 -0.615,-6.1210002 0.97,-0.735"
  ];

  // city labels to anchor the map
  var CITY_LABELS = [
    { name: "Indianapolis", lat: 39.7684, lon: -86.1581, dx: -78, dy: 3 },
    { name: "Bloomington", lat: 39.1653, lon: -86.5264, dx: 8, dy: 6 },
    { name: "South Bend", lat: 41.6764, lon: -86.2520, dx: 8, dy: -3 },
    { name: "Lafayette", lat: 40.4167, lon: -86.8753, dx: -52, dy: 0 },
    { name: "Fishers", lat: 39.9568, lon: -86.0134, dx: 9, dy: -4 },
    { name: "Richmond", lat: 39.8289, lon: -84.8902, dx: -52, dy: 13 },
    { name: "Franklin", lat: 39.4806, lon: -86.0547, dx: 8, dy: 4 }
  ];

  var SVGNS = "http://www.w3.org/2000/svg";
  var activeCat = "All Resources";

  // ---- build DOM shell ----
  mount.innerHTML =
    '<div class="eco-map">' +
      '<div class="eco-filters" role="group" aria-label="Filter resources by capability"></div>' +
      '<div class="eco-grid">' +
        '<div class="eco-mapwrap">' +
          '<div class="eco-tip" role="status" aria-live="polite"></div>' +
          '<div class="eco-hint" aria-hidden="true">Click a marker to zoom in &middot; Ctrl + scroll to zoom &middot; drag to pan</div>' +
          '<button type="button" class="eco-back" hidden>&larr; Back to Indiana</button>' +
        '</div>' +
        '<div class="eco-panel">' +
          '<div class="eco-panel-head">' +
            '<div><span class="eco-panel-eyebrow">Resource Directory</span><h3 class="eco-panel-title">All Resources</h3></div>' +
            '<span class="eco-count"></span>' +
          '</div>' +
          '<div class="eco-list"></div>' +
        '</div>' +
      '</div>' +
    '</div>';

  var filtersEl = mount.querySelector(".eco-filters");
  var mapWrap = mount.querySelector(".eco-mapwrap");
  var tip = mount.querySelector(".eco-tip");
  var listEl = mount.querySelector(".eco-list");
  var countEl = mount.querySelector(".eco-count");
  var titleEl = mount.querySelector(".eco-panel-title");

  // ---- filter chips ----
  function countFor(cat) {
    return cat === "All Resources" ? DATA.length : DATA.filter(function (d) { return d.category === cat; }).length;
  }
  CATS.forEach(function (cat) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "eco-chip" + (cat === activeCat ? " active" : "");
    b.setAttribute("aria-pressed", String(cat === activeCat));
    b.innerHTML = cat + ' <span class="eco-chip-n">' + countFor(cat) + "</span>";
    b.addEventListener("click", function () { setCat(cat); });
    filtersEl.appendChild(b);
  });

  // ---- SVG map ----
  var svg = document.createElementNS(SVGNS, "svg");
  svg.setAttribute("viewBox", "0 0 " + VB_W + " " + VB_H);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Map of Indiana showing biomanufacturing ecosystem resources");
  // everything that pans/zooms together lives in `world`
  var world = document.createElementNS(SVGNS, "g");
  world.setAttribute("class", "eco-world");
  svg.appendChild(world);
  var stateG = document.createElementNS(SVGNS, "g");
  stateG.setAttribute("class", "eco-state-g");
  stateG.setAttribute("transform", STATE_TRANSFORM);
  INDIANA_PATHS.forEach(function (dStr) {
    var cp = document.createElementNS(SVGNS, "path");
    cp.setAttribute("d", dStr);
    cp.setAttribute("class", "eco-county");
    stateG.appendChild(cp);
  });
  world.appendChild(stateG);
  var labelLayer = document.createElementNS(SVGNS, "g");
  CITY_LABELS.forEach(function (c) {
    var t = document.createElementNS(SVGNS, "text");
    // anchor + offset are stored so the offset can shrink with zoom
    t.setAttribute("data-x", px(c.lon).toFixed(2)); t.setAttribute("data-y", py(c.lat).toFixed(2));
    t.setAttribute("data-dx", c.dx); t.setAttribute("data-dy", c.dy);
    t.setAttribute("x", (px(c.lon) + c.dx).toFixed(1));
    t.setAttribute("y", (py(c.lat) + c.dy).toFixed(1));
    t.setAttribute("class", "eco-citylabel");
    t.setAttribute("paint-order", "stroke");
    t.setAttribute("stroke", "#0a2036");
    t.setAttribute("stroke-width", "0.9");
    t.setAttribute("stroke-linejoin", "round");
    t.textContent = c.name;
    labelLayer.appendChild(t);
  });
  world.appendChild(labelLayer);
  var pinLayer = document.createElementNS(SVGNS, "g");
  world.appendChild(pinLayer);
  mapWrap.appendChild(svg);

  // ---- zoom + pan ----
  var zoom = 1, minZoom = 1, maxZoom = 18, panX = 0, panY = 0;
  var backBtn = mount.querySelector(".eco-back");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function clampPan() {
    var minX = VB_W - VB_W * zoom, minY = VB_H - VB_H * zoom;
    panX = Math.min(0, Math.max(minX, panX));
    panY = Math.min(0, Math.max(minY, panY));
  }
  function applyTransform() {
    world.setAttribute("transform", "translate(" + panX.toFixed(2) + " " + panY.toFixed(2) + ") scale(" + zoom.toFixed(3) + ")");
    svg.classList.toggle("eco-zoomed", zoom > 1.001);
    svg.classList.toggle("eco-citylevel", zoom > 3.2);   // hides city names once org labels take over
    if (backBtn) backBtn.hidden = zoom <= 1.001;
    if (typeof applyPinScale === "function") applyPinScale();
  }
  // Set zoom so that viewBox point (cx,cy) stays under the same world point.
  function setZoomAt(nz, cx, cy) {
    nz = Math.min(maxZoom, Math.max(minZoom, nz));
    if (cx == null) { cx = VB_W / 2; cy = VB_H / 2; }
    var wx = (cx - panX) / zoom, wy = (cy - panY) / zoom;
    panX = cx - wx * nz; panY = cy - wy * nz;
    zoom = nz; clampPan(); applyTransform();
  }
  function zoomTo(nz, cx, cy) { setZoomAt(nz, cx, cy); renderPins(false); }
  // Animate to a view where world point (wx,wy) sits at the map centre at zoom nz.
  var animId = 0;
  function flyTo(wx, wy, nz, done) {
    nz = Math.min(maxZoom, Math.max(minZoom, nz));
    var z0 = zoom, x0 = panX, y0 = panY;
    var x1 = VB_W / 2 - wx * nz, y1 = VB_H / 2 - wy * nz;
    // clamp the destination the same way clampPan would
    x1 = Math.min(0, Math.max(VB_W - VB_W * nz, x1));
    y1 = Math.min(0, Math.max(VB_H - VB_H * nz, y1));
    if (reduceMotion) { zoom = nz; panX = x1; panY = y1; applyTransform(); renderPins(true); if (done) done(); return; }
    var t0 = performance.now(), dur = 520, id = ++animId;
    pinLayer.classList.add("eco-flying");
    function frame(now) {
      if (id !== animId) return;
      var t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3);
      zoom = z0 + (nz - z0) * e; panX = x0 + (x1 - x0) * e; panY = y0 + (y1 - y0) * e;
      applyTransform();
      if (t < 1) requestAnimationFrame(frame);
      else { pinLayer.classList.remove("eco-flying"); renderPins(true); if (done) done(); }
    }
    requestAnimationFrame(frame);
  }
  function resetView() { hideTip(); select(null); flyTo(VB_W / 2, VB_H / 2, 1); }
  function clientToVB(clientX, clientY) {
    var r = svg.getBoundingClientRect();
    return { x: (clientX - r.left) / r.width * VB_W, y: (clientY - r.top) / r.height * VB_H };
  }
  if (backBtn) backBtn.addEventListener("click", resetView);
  // zoom buttons
  var ctrl = document.createElement("div");
  ctrl.className = "eco-zoom-ctrl";
  ctrl.innerHTML =
    '<button type="button" class="eco-zoom-btn" data-z="in" aria-label="Zoom in" title="Zoom in">+</button>' +
    '<button type="button" class="eco-zoom-btn" data-z="out" aria-label="Zoom out" title="Zoom out">−</button>' +
    '<button type="button" class="eco-zoom-btn eco-zoom-reset" data-z="reset" aria-label="Reset view" title="Reset view">↺</button>';
  mapWrap.appendChild(ctrl);
  ctrl.addEventListener("click", function (e) {
    var btn = e.target.closest(".eco-zoom-btn"); if (!btn) return;
    var z = btn.getAttribute("data-z");
    hideTip();
    if (z === "in") zoomTo(zoom * 1.6);
    else if (z === "out") zoomTo(zoom / 1.6);
    else resetView();
  });
  // wheel zoom toward the cursor
  svg.addEventListener("wheel", function (e) {
    if (!(e.ctrlKey || e.metaKey)) return; // hold Ctrl/⌘ to zoom; otherwise let the page scroll
    e.preventDefault();
    var p = clientToVB(e.clientX, e.clientY);
    zoomTo(zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15), p.x, p.y);
    hideTip();
  }, { passive: false });
  // drag to pan (only meaningful when zoomed in)
  var dragging = false, moved = false, lastX = 0, lastY = 0;
  svg.addEventListener("pointerdown", function (e) {
    if (zoom <= 1) return;
    dragging = true; moved = false; lastX = e.clientX; lastY = e.clientY;
    try { svg.setPointerCapture(e.pointerId); } catch (err) {}
    svg.classList.add("eco-grabbing");
  });
  svg.addEventListener("pointermove", function (e) {
    if (!dragging) return;
    var r = svg.getBoundingClientRect();
    var dx = (e.clientX - lastX) * (VB_W / r.width), dy = (e.clientY - lastY) * (VB_H / r.height);
    if (Math.abs(dx) + Math.abs(dy) > 0.5) moved = true;
    panX += dx; panY += dy;
    lastX = e.clientX; lastY = e.clientY;
    clampPan(); applyTransform();
  });
  function endDrag(e) {
    if (!dragging) return;
    dragging = false; svg.classList.remove("eco-grabbing");
    try { svg.releasePointerCapture(e.pointerId); } catch (err) {}
    if (moved && zoom > LABEL_ZOOM) renderPins(false);   // re-flow labels for the new edges
  }
  svg.addEventListener("pointerup", endDrag);
  svg.addEventListener("pointercancel", endDrag);

  function showTip(html, cx, cy) {
    tip.innerHTML = html;
    tip.classList.add("show");
    // position within wrapper using fractional coords
    var wrapRect = mapWrap.getBoundingClientRect();
    var svgRect = svg.getBoundingClientRect();
    var tcx = panX + cx * zoom, tcy = panY + cy * zoom;
    var x = (tcx / VB_W) * svgRect.width + (svgRect.left - wrapRect.left);
    var y = (tcy / VB_H) * svgRect.height + (svgRect.top - wrapRect.top);
    tip.style.left = Math.min(Math.max(x + 14, 8), wrapRect.width - 8) + "px";
    tip.style.top = Math.max(y - 10, 8) + "px";
  }
  function hideTip() { tip.classList.remove("show"); }

  // ---- render pins for current category ----
  function visibleData() {
    return DATA.filter(function (d) {
      return activeCat === "All Resources" || d.category === activeCat;
    });
  }
  DATA.forEach(function (d, i) { d.id = i; });
  // Markers cluster by distance on screen, not by city: at the state view
  // a whole city collapses into one numbered marker, and as the map zooms
  // in the cluster breaks apart until every organization sits on its own
  // street location. Clicking a cluster flies the map in far enough to
  // split it; clicking a single dot flies in to its address. Radii and
  // label sizes counter-scale with zoom so markers stay crisp.
  var DOT_R = 2.8, RING_PAD = 2.4, MERGE_DIST = 9;   // viewBox units on screen
  var CITY_SPLIT = 2.2;   // below this zoom, one marker per city at the city centre
  var CITY_ZOOM = 9;      // what a "city view" means when flying to a single site
  var STACK_ZOOM = CITY_ZOOM * 0.8;   // from here on, nearby sites stack as a labelled list
  var STACK_DIST = 45;    // sites within this on-screen distance (viewBox units) share one stack
  var LABEL_ZOOM = 3.2;   // site name labels appear above this zoom
  var LABEL_FS = 8.6;     // label font size on screen (viewBox units)
  // city centres anchor the state-level markers (and the city labels)
  var CITY_CENTERS = {};
  CITY_LABELS.forEach(function (c) { CITY_CENTERS[c.name] = { x: px(c.lon), y: py(c.lat) }; });
  CITY_CENTERS["West Lafayette"] = { x: px(-86.9081), y: py(40.4259) };
  function locationsOf(d) {           // primary site + any additional sites
    return [{ city: d.city, lat: d.lat, lon: d.lon, addr: d.addr }].concat(d.also || []);
  }
  function citiesOf(d) { return locationsOf(d).map(function (l) { return l.city; }); }
  function markerR(n) { return n > 1 ? DOT_R + Math.sqrt(n) * 1.25 : DOT_R; }
  function applyPinScale() {
    var k = Math.max(zoom, 1);
    pinLayer.querySelectorAll("circle").forEach(function (c) {
      var base = parseFloat(c.getAttribute("data-r") || "0");
      if (base) c.setAttribute("r", (base / k).toFixed(2));
    });
    pinLayer.querySelectorAll("text[data-fs]").forEach(function (t) {
      t.style.fontSize = (parseFloat(t.getAttribute("data-fs")) / k).toFixed(2) + "px";
      if (t.hasAttribute("data-dx")) t.setAttribute("x", (parseFloat(t.getAttribute("data-x")) + parseFloat(t.getAttribute("data-dx")) / k).toFixed(2));
      if (t.hasAttribute("data-dy")) t.setAttribute("y", (parseFloat(t.getAttribute("data-y")) + parseFloat(t.getAttribute("data-dy")) / k).toFixed(2));
    });
    labelLayer.querySelectorAll("text").forEach(function (t) {
      t.style.fontSize = (9.5 / k).toFixed(2) + "px";
      t.setAttribute("x", (parseFloat(t.getAttribute("data-x")) + parseFloat(t.getAttribute("data-dx")) / k).toFixed(2));
      t.setAttribute("y", (parseFloat(t.getAttribute("data-y")) + parseFloat(t.getAttribute("data-dy")) / k).toFixed(2));
    });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  // group visible in-state sites by on-screen proximity at the current zoom
  function clusterSites() {
    var byCity = zoom < CITY_SPLIT;
    // at city level the merge range widens so neighbours a block or two
    // apart become one stacked list instead of a tangle of labels
    var thr = (zoom >= STACK_ZOOM ? STACK_DIST : MERGE_DIST) / Math.max(zoom, 1), groups = [];
    visibleData().filter(function (d) { return !d.outOfState; }).forEach(function (d) {
      locationsOf(d).forEach(function (loc) {
        var x = px(loc.lon), y = py(loc.lat), g = null;
        // state view: group by city name, placed at the city centre;
        // nearby cities (Lafayette / West Lafayette) still share a marker
        var kx = byCity && CITY_CENTERS[loc.city] ? CITY_CENTERS[loc.city].x : x;
        var ky = byCity && CITY_CENTERS[loc.city] ? CITY_CENTERS[loc.city].y : y;
        // join the nearest group within range (not the first found), so a
        // site between two groups lands with its real neighbours
        var best = thr;
        for (var i = 0; i < groups.length; i++) { var dd = Math.hypot(groups[i].kx - kx, groups[i].ky - ky); if (dd < best) { best = dd; g = groups[i]; } }
        if (!g) { g = { kx: kx, ky: ky, x: kx, y: ky, cities: [], sites: [], spread: 0 }; groups.push(g); }
        g.sites.push({ d: d, loc: loc, x: x, y: y });
        if (g.cities.indexOf(loc.city) === -1) g.cities.push(loc.city);
      });
    });
    // merge groups whose centroids still fall within range of one another,
    // so a site that joined late does not leave two half-stacks side by side
    if (!byCity) {
      var merged = true;
      var centroid = function (g) {
        var n = g.sites.length;
        g.kx = g.sites.reduce(function (a, s) { return a + s.x; }, 0) / n;
        g.ky = g.sites.reduce(function (a, s) { return a + s.y; }, 0) / n;
      };
      groups.forEach(centroid);
      while (merged) {
        merged = false;
        outer: for (var a = 0; a < groups.length; a++) for (var b = a + 1; b < groups.length; b++) {
          if (Math.hypot(groups[a].kx - groups[b].kx, groups[a].ky - groups[b].ky) < thr) {
            groups[a].sites = groups[a].sites.concat(groups[b].sites);
            groups[b].cities.forEach(function (c) { if (groups[a].cities.indexOf(c) === -1) groups[a].cities.push(c); });
            groups.splice(b, 1); centroid(groups[a]); merged = true; break outer;
          }
        }
      }
    }
    groups.forEach(function (g) {
      var n = g.sites.length;
      // centre the marker on its sites (or the city centre at state level)
      // and note how far apart the sites really are
      if (!byCity || n === 1) {
        g.x = g.sites.reduce(function (a, s) { return a + s.x; }, 0) / n;
        g.y = g.sites.reduce(function (a, s) { return a + s.y; }, 0) / n;
      }
      g.spread = Math.max.apply(null, g.sites.map(function (s) { return Math.hypot(s.x - g.x, s.y - g.y); }));
      g.ids = g.sites.map(function (s) { return s.d.id; }).filter(function (v, i, arr) { return arr.indexOf(v) === i; });
    });
    return groups;
  }
  function siteTip(site) {
    var d = site.d, loc = site.loc;
    var where = (loc.addr ? esc(loc.addr) + "<br>" : "") + esc(loc.city) + ", " + esc(d.state);
    return "<h5>" + esc(d.name) + "</h5><div class='eco-tip-meta'>" + esc(d.category) + "</div><p class='eco-tip-addr'>" + where + "</p><p>" + esc(d.description) + "</p>";
  }
  function makePin(cls, cx, cy, r, label) {
    var pin = document.createElementNS(SVGNS, "g");
    pin.setAttribute("class", "eco-pin " + cls);
    pin.setAttribute("tabindex", "0");
    pin.setAttribute("role", "button");
    pin.setAttribute("aria-label", label);
    var ring = document.createElementNS(SVGNS, "circle");
    ring.setAttribute("class", "eco-pin-ring");
    ring.setAttribute("cx", cx); ring.setAttribute("cy", cy);
    ring.setAttribute("data-r", r + RING_PAD); ring.setAttribute("r", r + RING_PAD);
    var dot = document.createElementNS(SVGNS, "circle");
    dot.setAttribute("class", "eco-pin-dot");
    dot.setAttribute("cx", cx); dot.setAttribute("cy", cy);
    dot.setAttribute("data-r", r); dot.setAttribute("r", r);
    pin.appendChild(ring); pin.appendChild(dot);
    return pin;
  }
  function wirePin(pin, onEnter, onLeave, onSelect) {
    pin.addEventListener("mouseenter", onEnter);
    pin.addEventListener("mouseleave", onLeave);
    pin.addEventListener("focus", onEnter);
    pin.addEventListener("blur", onLeave);
    pin.addEventListener("click", function () { if (!moved) onSelect(); });
    pin.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(); } });
  }
  // Several organizations at one address (e.g. 16 Tech) can never be
  // separated by zooming, so once the map is at city level they fan out.
  function wouldFan(g, z) { return z >= STACK_ZOOM; }
  function renderPins(animate) {
    pinLayer.innerHTML = "";
    pinLayer.classList.toggle("eco-still", !animate);
    var groups = clusterSites();
    // draw big markers first so small neighbours stay on top and clickable
    groups.sort(function (a, b) { return b.sites.length - a.sites.length; });
    groups.forEach(function (g) {
      var n = g.sites.length;
      if (n > 1 && wouldFan(g, zoom)) {
        // stacked in a short column at the shared point, names to the right
        var step = (LABEL_FS * 1.25 + 3.5) / zoom;
        var ordered = g.sites.slice().sort(function (a, b) { return a.y - b.y || a.x - b.x; });
        ordered.forEach(function (site, i) { drawSite(site, g.x, g.y + (i - (n - 1) / 2) * step, 0); });
        return;
      }
      if (n === 1) { drawSite(g.sites[0], g.x, g.y); return; }
      drawCluster(g);
    });
    placeLabels();
    applyPinScale();
  }
  // Site labels are laid out in screen space after every render: each tries
  // right, left, above and below its dot and takes the first slot that stays
  // inside the map and clear of labels already placed, so names never pile
  // up on one another or run off the right edge.
  var pendingLabels = [];
  function placeLabels() {
    if (!pendingLabels.length) return;
    var fs = LABEL_FS, h = fs * 1.25, gap = DOT_R + 3.2, placed = [];
    var screenX = function (wx) { return panX + wx * zoom; }, screenY = function (wy) { return panY + wy * zoom; };
    // nearest-to-centre first so crowded middles settle before the fringe
    pendingLabels.sort(function (a, b) {
      if ((a.pref != null) !== (b.pref != null)) return a.pref != null ? -1 : 1;
      var da = Math.abs(screenX(a.cx) - VB_W / 2) + Math.abs(screenY(a.cy) - VB_H / 2);
      var db = Math.abs(screenX(b.cx) - VB_W / 2) + Math.abs(screenY(b.cy) - VB_H / 2);
      return da - db;
    });
    // every dot is an obstacle too, so a label never covers a neighbour
    pendingLabels.forEach(function (l) {
      var sx = screenX(l.cx), sy = screenY(l.cy), r = DOT_R + RING_PAD;
      placed.push({ x1: sx - r, y1: sy - r, x2: sx + r, y2: sy + r, dot: true });
    });
    placed.push({ x1: -9999, y1: VB_H - 22, x2: 130, y2: VB_H + 9999 });   // the hint pill, bottom left
    function overlap(b) {
      var a = 0;
      placed.forEach(function (o) {
        var w = Math.min(b.x2, o.x2) - Math.max(b.x1, o.x1), hh = Math.min(b.y2, o.y2) - Math.max(b.y1, o.y1);
        if (w > 0 && hh > 0) a += w * hh * (o.dot ? 8 : 1);   // covering a dot is worst
      });
      if (b.x1 < 0) a += (0 - b.x1) * h; if (b.x2 > VB_W) a += (b.x2 - VB_W) * h;
      if (b.y1 < 0) a += (0 - b.y1) * h; if (b.y2 > VB_H) a += (b.y2 - VB_H) * h;
      return a;
    }
    pendingLabels = pendingLabels.filter(function (l) {   // no label for a dot that is off the map
      var sx = screenX(l.cx), sy = screenY(l.cy), on = sx > 0 && sx < VB_W && sy > 0 && sy < VB_H;
      if (!on) l.el.setAttribute("display", "none");
      return on;
    });
    pendingLabels.forEach(function (l) {
      var sx = screenX(l.cx), sy = screenY(l.cy), w = l.text.length * fs * 0.6 + 2, pad = 1.2;
      var dg = gap * 0.8, vy = gap + 1.5;
      function slot(anchor, dx, dy) {
        var x1 = anchor === "start" ? sx + dx : anchor === "end" ? sx + dx - w : sx + dx - w / 2;
        return { anchor: anchor, dx: dx, dy: dy, box: { x1: x1 - pad, y1: sy + dy - h / 2 - pad, x2: x1 + w + pad, y2: sy + dy + h / 2 + pad } };
      }
      var cands = [
        slot("start", gap, 0), slot("end", -gap, 0), slot("middle", 0, -vy), slot("middle", 0, vy),
        slot("start", dg, -vy * 0.85), slot("start", dg, vy * 0.85), slot("end", -dg, -vy * 0.85), slot("end", -dg, vy * 0.85)
      ];
      if (l.pref) cands.unshift(cands.splice(l.pref, 1)[0]);   // preferred side first
      var best = null, bestA = Infinity;
      for (var i = 0; i < cands.length; i++) {
        var a = overlap(cands[i].box);
        if (a < bestA) { best = cands[i]; bestA = a; }
        if (a === 0) break;
      }
      l.el.setAttribute("text-anchor", best.anchor);
      l.el.setAttribute("data-dx", best.dx.toFixed(2)); l.el.setAttribute("data-dy", best.dy.toFixed(2));
      placed.push(best.box);
    });
    pendingLabels = [];
  }
  function shortName(name) {   // map labels only; cards and tooltips keep the full name
    if (name.length <= 32) return name;
    var cut = name.slice(0, 30), sp = cut.lastIndexOf(" ");
    return (sp > 18 ? cut.slice(0, sp) : cut) + "\u2026";
  }
  function drawSite(site, cx, cy, pref) {
    var d = site.d;
    var pin = makePin("eco-pin-site", cx, cy, DOT_R, d.name + " — " + (site.loc.addr ? site.loc.addr + ", " : "") + site.loc.city + ", " + d.state);
    pin.setAttribute("data-ids", d.id);
    if (zoom > LABEL_ZOOM) {     // name label once there is room for it
      var t = document.createElementNS(SVGNS, "text");
      t.setAttribute("class", "eco-sitelabel");
      t.setAttribute("data-x", cx.toFixed(2)); t.setAttribute("data-y", cy.toFixed(2));
      t.setAttribute("data-dx", DOT_R + 3.2); t.setAttribute("data-dy", "0");
      t.setAttribute("x", cx); t.setAttribute("y", cy);
      t.setAttribute("data-fs", LABEL_FS);
      pendingLabels.push({ el: t, cx: cx, cy: cy, text: shortName(d.name), pref: pref });
      t.setAttribute("paint-order", "stroke"); t.setAttribute("stroke", "#0a2036"); t.setAttribute("stroke-width", (1.1 / zoom).toFixed(2)); t.setAttribute("stroke-linejoin", "round");
      t.textContent = shortName(d.name);
      pin.appendChild(t);
    }
    function enter() { showTip(siteTip(site), cx, cy); highlightCards([d.id]); }
    function leave() { hideTip(); highlightCards(selectedIds); }
    function choose() {
      select([d.id]); scrollToIds([d.id]);
      if (zoom < CITY_ZOOM) flyTo(cx, cy, CITY_ZOOM, function () { showTip(siteTip(site), cx, cy); });
      else showTip(siteTip(site), cx, cy);
    }
    wirePin(pin, enter, leave, choose);
    pinLayer.appendChild(pin);
  }
  function drawCluster(g) {
    var n = g.sites.length, r = markerR(n), cx = g.x, cy = g.y;
    var city = g.cities.join(" & ");
    var pin = makePin("eco-pin-multi", cx, cy, r, city + ", IN — " + n + " resources, click to zoom in");
    pin.setAttribute("data-ids", g.ids.join("|"));
    var t = document.createElementNS(SVGNS, "text");
    t.setAttribute("class", "eco-pin-count");
    t.setAttribute("x", cx); t.setAttribute("y", cy);
    t.setAttribute("data-fs", (r * 1.05).toFixed(2));
    t.textContent = n;
    pin.appendChild(t);
    function tipHtml() {
      var names = g.sites.map(function (s) { return esc(s.d.name); });
      var shown = names.slice(0, 6).join("<br>") + (names.length > 6 ? "<br>+ " + (names.length - 6) + " more" : "");
      return "<h5>" + esc(city) + ", IN</h5><div class='eco-tip-meta'>" + n + " resources · click to zoom in</div><p>" + shown + "</p>";
    }
    function enter() { showTip(tipHtml(), cx, cy); highlightCards(g.ids); }
    function leave() { hideTip(); highlightCards(selectedIds); }
    function choose() {
      hideTip(); select(g.ids); scrollToIds(g.ids);
      // zoom just far enough that the sites separate (or to city level if
      // they share one address), never past maxZoom
      var nz, tx = cx, ty = cy;
      if (g.spread < 0.15) nz = CITY_ZOOM;
      else {
        var xs = g.sites.map(function (s) { return s.x; }), ys = g.sites.map(function (s) { return s.y; });
        var bw = Math.max.apply(null, xs) - Math.min.apply(null, xs), bh = Math.max.apply(null, ys) - Math.min.apply(null, ys);
        tx = (Math.max.apply(null, xs) + Math.min.apply(null, xs)) / 2;      // centre on the sites themselves
        ty = (Math.max.apply(null, ys) + Math.min.apply(null, ys)) / 2;
        nz = Math.min(VB_W / (bw + 30), VB_H / (bh + 30));   // fit with margin
        nz = Math.max(nz, CITY_SPLIT + 0.1);                  // past the city-level view
        nz = Math.max(nz, zoom * 1.8);                        // always a visible step in
        nz = Math.max(nz, MERGE_DIST / (2 * g.spread) * 1.15); // far enough that the cluster splits
      }
      nz = Math.min(maxZoom, nz);
      if (wouldFan(g, nz)) tx += 40 / nz;   // land the stack left of centre, leaving room for its names
      flyTo(tx, ty, nz);
    }
    wirePin(pin, enter, leave, choose);
    pinLayer.appendChild(pin);
  }

  // ---- resource panel ----
  function renderList() {
    var data = visibleData();
    listEl.innerHTML = "";
    titleEl.textContent = activeCat;
    countEl.textContent = data.length + " resource" + (data.length === 1 ? "" : "s");
    if (!data.length) { listEl.innerHTML = '<div class="eco-empty">No resources in this category yet — check back soon.</div>'; return; }
    // in-state first, out-of-state notes last
    data.sort(function (a, b) { return (a.outOfState ? 1 : 0) - (b.outOfState ? 1 : 0); });
    data.forEach(function (d) {
      var item = document.createElement(d.url ? "a" : "div");
      item.className = "eco-item" + (d.outOfState ? " out-of-state" : "");
      item.setAttribute("data-id", d.id);
      if (d.url) {
        item.href = d.url;
        item.target = "_blank";
        item.rel = "noopener noreferrer";
      } else {
        item.tabIndex = 0;
      }
      var where = locationsOf(d).map(function (l) { return (l.addr && !d.outOfState ? esc(l.addr) + ", " : "") + esc(l.city) + ", " + esc(d.state); }).join(" &middot; ");
      item.innerHTML =
        '<span class="eco-cat">' + d.category + "</span>" +
        "<h4>" + d.name + "</h4>" +
        '<div class="eco-loc"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1118 0z"/><circle cx="12" cy="10" r="3"/></svg><span>' + where +
          (d.outOfState ? ' &nbsp;<span class="eco-oos">Out of state</span>' : "") + "</span></div>" +
        "<p>" + d.description + "</p>" +
        (d.url ? '<span class="eco-visit">Visit site <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M17 7H8M17 7v9"/></svg></span>' : "");
      listEl.appendChild(item);
    });
  }

  // ---- linking pins and cards (by organization id) ----
  var selectedIds = null;
  function idsAttr(el) { return (el.getAttribute("data-ids") || "").split("|").map(Number); }
  function overlaps(a, b) { return !!a && !!b && a.some(function (v) { return b.indexOf(v) !== -1; }); }
  function highlightCards(ids) {
    listEl.querySelectorAll(".eco-item").forEach(function (it) { it.classList.toggle("hl", !!ids && ids.indexOf(Number(it.getAttribute("data-id"))) !== -1); });
  }
  function highlightPins(ids) {
    pinLayer.querySelectorAll(".eco-pin").forEach(function (p) { p.classList.toggle("hl", overlaps(ids, idsAttr(p))); });
  }
  function select(ids) {
    selectedIds = ids;
    pinLayer.querySelectorAll(".eco-pin").forEach(function (p) { p.classList.toggle("sel", overlaps(ids, idsAttr(p))); });
    highlightCards(ids);
  }
  function scrollToIds(ids) {
    var cards = listEl.querySelectorAll(".eco-item");
    for (var i = 0; i < cards.length; i++) if (ids.indexOf(Number(cards[i].getAttribute("data-id"))) !== -1) { cards[i].scrollIntoView({ block: "nearest", behavior: "smooth" }); return; }
  }

  // hovering a directory card lights up every marker holding that organization
  listEl.addEventListener("mouseover", function (e) {
    var it = e.target.closest(".eco-item");
    if (it && !it.classList.contains("out-of-state")) highlightPins([Number(it.getAttribute("data-id"))]);
  });
  listEl.addEventListener("mouseout", function (e) {
    if (e.target.closest(".eco-item")) highlightPins(selectedIds);
  });

  function setCat(cat) {
    activeCat = cat;
    select(null);
    Array.prototype.forEach.call(filtersEl.children, function (b) {
      var on = b.textContent.indexOf(cat) === 0;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    hideTip();
    renderPins(true);
    renderList();
  }

  // initial paint
  renderPins(true);
  renderList();

  // expose for tests
  window.__ecoMap = { DATA: DATA, CATS: CATS, setCat: setCat, countFor: countFor, get activeCat() { return activeCat; } };
})();
