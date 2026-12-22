// app-taxonomy.js — Birleştirici (TAXONOMY_VERSION 2.3.0) + TMDB keyword map
// Yükleme sırası: app-defs.js → app-taxonomy.subgenres.js → app-taxonomy.tropes.js
//                 → app-taxonomy.themes.js → app-taxonomy.js → app-ms.js
(function () {
  "use strict";

  const TAXONOMY_VERSION = "2.3.0";

  const SUBGENRES_UI = Array.isArray(window.__TAXONOMY_SUBGENRES) ? window.__TAXONOMY_SUBGENRES : [];
  const TROPES_UI = Array.isArray(window.__TAXONOMY_TROPES) ? window.__TAXONOMY_TROPES : [];
  const THEMES_UI = Array.isArray(window.__TAXONOMY_THEMES) ? window.__TAXONOMY_THEMES : [];

  // ✅ FAZ E: TMDB keyword haritası (backend taxonomy.keywords.js ile aynı veri)
  // Havuz A/B ayrımı için kullanılır. buildDiscoverParams with_keywords/without_keywords gönderir.
  const TMDB_KEYWORD_MAP = {
    // ALT TÜRLER
    film_noir: [379729],
    neo_noir: [207268],
    heist: [10051, 642],
    coming_of_age: [10683, 704],
    road_movie: [7312, 167043],
    buddy_film: [15214],
    gangster: [3149, 10391],
    detective: [703, 155790],
    police_procedural: [15090],
    courtroom_drama: [33519, 11038],
    political_thriller: [10410, 6078],
    psychological_thriller: [2340, 1523],
    conspiracy_thriller: [10410, 9665],
    spy_thriller: [470, 5265],
    revenge_thriller: [9748, 232766],
    survival: [10349, 9743],
    prison_drama: [378, 1563],
    serial_killer: [10714, 13112],
    slasher: [12339],
    folk_horror: [209568, 11083],
    body_horror: [2766, 4375],
    found_footage_horror: [163053],
    supernatural_horror: [6152, 10224],
    absurdist_comedy: [214655, 309974],
    political_satire: [8201],
    mockumentary: [11800],
    dystopian_scifi: [4565],
    post_apocalyptic: [359337, 12332],
    psychological_drama: [309029, 2800],
    biographical_drama: [5565, 345513],
    family_drama: [12279],
    workplace_drama: [6282],
    medical_drama: [11612],
    legal_thriller: [33519, 10909],
    whodunit: [381354],
    giallo: [361094],
    vampire_horror: [3133],
    zombie_horror: [12377, 10327],
    werewolf_horror: [12564],
    witch_horror: [616],
    monster_horror: [1299, 13031],
    eco_horror: [33480],
    disaster_film: [10617],
    space_scifi: [9882],
    cyberpunk: [12190],
    time_travel: [4379, 5455],
    superhero: [9715, 5451],
    martial_arts: [779, 780],
    kung_fu: [780, 9390],
    samurai: [1462],
    contemporary_western: [168713],
    slapstick_comedy: [386752],
    musical_comedy: [4344],
    romantic_drama: [9840],
    historical_drama: [15126],
    war_drama: [273967, 13065],
    anti_war_film: [359913, 2821],
    gothic_horror: [33505],
    folk_musical: [6382, 33534],
    sports_drama: [6075, 274126],
    dance_film: [1691],
    music_drama: [4048],
    surrealist_film: [9887, 3307],

    // KLİŞELER
    coming_out_of_retirement: [18115, 4948],
    odd_couple: [187376],
    unlikely_alliance: [316106],
    race_against_time: [4776],
    the_mole: [14617, 12347],
    double_agent: [3637, 470],
    betrayed_partner: [10085],
    master_and_apprentice: [1310, 4488],
    surpassing_the_mentor: [1310, 9823],
    hidden_heir: [161506, 4833],
    false_accusation: [15124],
    trapped_together: [18029, 193110],
    undercover_identity: [1568, 4654],
    call_to_adventure: [322942, 207372],
    vow_of_vengeance: [155244],
    underdog_triumph: [240],
    discovering_hidden_powers: [295504, 2343],
    time_loop: [10854],
    premonition: [10170],
    self_fulfilling_prophecy: [530],
    preventing_the_apocalypse: [12332],
    sole_survivor: [161240],
    closed_circle_mystery: [193110],
    everyone_is_a_suspect: [207046],
    plot_twist: [275311],
    big_reveal: [350779],
    buried_past_revealed: [372383],
    fake_death: [155750, 155402],
    missing_person_returns: [156091],
    reunion_after_years: [362715],
    separated_family_reunites: [18187],
    parent_searches_for_child: [234162, 1930],
    protector_and_ward: [15254, 18092],
    enemies_forced_to_cooperate: [296988],
    teaming_up_with_enemy: [316106, 296988],
    betrayal_and_revenge: [10085, 9748],
    witness_silencing: [3581],
    last_witness_pursued: [3581, 4009],
    fugitive_protagonist: [10718, 10562],
    hostage_situation: [1562],
    hostage_captor_bond: [1562],
    assembling_the_crew: [10051, 8468],
    perfect_heist_plan: [10051],
    heist_complication: [10051],
    macguffin: [9854],
    race_for_same_prize: [6956],
    paying_for_mistake: [33720, 11436],
    well_intentioned_extremist: [3289],
    facing_the_dark_self: [230215, 253417],
    cycle_of_vengeance: [9748],
    generational_family_secret: [6625],
    forbidden_love: [3691],
    star_crossed_lovers: [165086],
    second_chance_romance: [34004],
    miscommunication: [12541],
    taking_anothers_place: [1568],
    chance_encounter: [361460],
    butterfly_effect: [228795],
    chain_of_coincidences: [10901],
    last_minute_confession: [718],
    final_identity_reveal: [350779],
    secret_identity_revealed: [1308, 186189],
    amnesia: [1453, 11469],
    chosen_one: [530, 40850],
    secret_parentage: [14670],
    hidden_narrator_motive: [2398],

    // TEMALAR
    family_conflict: [155294, 10041],
    family_reconciliation: [18187, 163976],
    generational_conflict: [164224],
    parenthood: [11093, 15025],
    sibling_relationships: [18027],
    friendship: [6054, 9713],
    loyalty: [1797],
    betrayal: [10085, 44042],
    loneliness: [9957, 1533],
    belonging: [250819],
    alienation: [7368],
    self_discovery: [2796],
    search_for_identity: [1284],
    self_acceptance: [299386, 155023],
    prejudice_discrimination: [10360, 186782],
    social_exclusion: [339906],
    confronting_the_past: [6162, 375280],
    memory_and_forgetting: [10937, 1453],
    loss_and_grief: [9872, 159103],
    mortality: [211431, 6564],
    hope: [3929],
    despair: [2300, 215015],
    fear_and_courage: [13073, 299369],
    guilt: [33720, 174203],
    regret: [802],
    forgiveness: [3446],
    redemption: [11436],
    revenge: [9748],
    justice: [15108, 11038],
    moral_dilemmas: [211062, 4690],
    corrupting_power: [417, 7606],
    corruption: [417, 159937],
    freedom: [6089, 2434],
    oppression_authoritarianism: [158455, 7606],
    class_inequality: [318169],
    poverty: [12987, 177927],
    wealth_and_greed: [5332, 10329],
    exploitation: [2804],
    social_mobility: [220373, 11935],
    migration_displacement: [1900, 1729, 972],
    human_cost_of_war: [220492],
    peace_reconciliation: [6057, 2821],
    homeland_identity: [1628, 1627],
    racism: [12425],
    gender_inequality: [4411, 6337],
    faith_and_doubt: [6150, 179567],
    religion_spirituality: [11001, 6150],
    science_and_ethics: [211062, 347301],
    humanity_and_nature: [18330, 3593],
    environmental_destruction: [6305, 2210],
    technology_and_humanity: [1576, 18420],
    free_will_and_fate: [18091, 10855],
    passage_of_time: [192966, 4995],
    sacrifice: [2858, 381613],
    meaning_of_life: [177146, 181324],

    // YENİ 2.0.0
    identity_swap: [1568],
    secret_twin: [312832, 321873],
    evil_twin: [312832],
    doppelganger: [161891],
    hidden_agenda: [10410],
    secret_society: [3271],
    cover_up: [9665],
    witness_protection: [4009],
    wrong_place_wrong_time: [14783],
    revenge_misfires: [9748],
    enemy_becomes_ally: [316106, 296988],
    friends_to_enemies: [10085],
    enemies_to_lovers: [3691],
    secret_romance: [3691],
    unrequited_love: [128, 4516],
    tragic_love: [165086, 10703],
    marriage_of_convenience: [227964],
    return_from_the_dead: [6506],
    near_death_experience: [10170],
    haunted_past: [372383],
    secret_revealed: [335857],
    hidden_treasure: [6956],
    treasure_hunt: [6956],
    lost_artifact: [9854],
    last_man_standing: [161240, 298724],
    stranded: [9743],
    murder_witness: [3581],
    wrongful_conviction: [15124],
    confession: [718],
    double_life: [1568],
    undercover_cop: [1568, 4654],
    undercover_criminal: [1568],
    inside_job: [10051],
    mastermind: [10051],
    elaborate_plan: [11071, 373817],
    betrayal_at_the_end: [10085],
    redemption_arc: [11436],
    fall_from_grace: [417],
    rise_to_power: [3734],
    corrupting_power_trope: [417, 7606],
    mentor_dies: [1310],
    parent_child_reunion: [18187],
    long_lost_relative: [156091],
    secret_child: [14670],
    adopted_child_revelation: [1735],
    child_in_danger: [316821, 1930],
    kidnapping: [1930],
    escape_from_captivity: [9777, 10562],
    deus_ex_machina: [83],
    sexism: [4411, 299718],
    social_injustice: [318169],
    colonialism: [11935],
    privacy_and_surveillance: [18420],
    freedom_vs_security: [158455, 7606],
    class_struggle: [220373, 11935],
    obsession: [1523],
    madness_and_sanity: [41329],
    trauma_and_recovery: [220492],
    childhood: [355253],
    gender_identity: [4411],
    body_image: [155023],
    fame_and_celebrity: [283297],
    art_and_creation: [9854],
    truth_and_deception: [295809]
  };

  function mergeInto(opts, name, arr) {
    if (!Array.isArray(opts[name])) opts[name] = [];
    const existing = new Set(opts[name].map(o => String(o.id)));
    for (const e of arr) {
      if (!existing.has(String(e.id))) {
        opts[name].push({ id: e.id, label: e.label });
        existing.add(String(e.id));
      }
    }
  }

  if (typeof STATIC_OPTIONS === "undefined" || !STATIC_OPTIONS) {
    console.error("[app-taxonomy] STATIC_OPTIONS tanımlı değil — app-defs.js önce yüklenmeli. app-taxonomy.js atlandı.");
    return;
  }

  const GENRE_CHILDREN = {
    "imdb:action": ["heist", "gangster", "police_procedural", "spy_thriller", "revenge_thriller", "survival", "serial_killer", "superhero", "martial_arts", "kung_fu", "samurai", "martial_arts_comedy", "film_noir"],
    "imdb:adventure": ["coming_of_age", "road_movie", "buddy_film", "survival", "disaster_film", "martial_arts", "kung_fu", "samurai"],
    "imdb:comedy": ["dark_comedy", "romantic_comedy", "absurdist_comedy", "political_satire", "mockumentary", "slapstick_comedy", "screwball_comedy", "musical_comedy", "martial_arts_comedy"],
    "imdb:crime": ["heist", "gangster", "detective", "police_procedural", "serial_killer", "true_crime_documentary", "film_noir"],
    "imdb:documentary": ["music_documentary", "true_crime_documentary"],
    "imdb:drama": ["coming_of_age", "courtroom_drama", "prison_drama", "psychological_drama", "period_drama", "costume_drama", "biographical_drama", "family_drama", "workplace_drama", "medical_drama", "romantic_drama", "historical_drama", "war_drama", "anti_war_film", "sports_drama", "music_drama", "surrealist_film"],
    "imdb:horror": ["serial_killer", "slasher", "folk_horror", "body_horror", "found_footage_horror", "supernatural_horror", "vampire_horror", "zombie_horror", "werewolf_horror", "witch_horror", "monster_horror", "eco_horror", "gothic_horror", "cosmic_horror"],
    "imdb:mystery": ["detective", "whodunit", "cozy_mystery", "giallo", "film_noir"],
    "imdb:romance": ["romantic_comedy", "romantic_drama"],
    "imdb:sci-fi": ["dystopian_scifi", "post_apocalyptic", "space_scifi", "cyberpunk", "steampunk", "time_travel"],
    "imdb:thriller": ["film_noir", "neo_noir", "political_thriller", "psychological_thriller", "conspiracy_thriller", "spy_thriller", "revenge_thriller", "legal_thriller"],
    "imdb:war": ["war_drama", "anti_war_film"],
    "imdb:western": ["spaghetti_western", "contemporary_western", "western_revisionist"],
    "imdb:music": ["music_documentary", "folk_musical", "dance_film", "music_drama", "musical_comedy", "concerts"],
    "imdb:fantasy": ["steampunk"],
    "imdb:sport": ["sports_drama"],
    "imdb:history": ["historical_drama", "period_drama"],
    "tv_series": ["tv_action_adventure", "tv_animation", "tv_comedy", "tv_crime", "tv_documentary", "tv_drama", "tv_family", "tv_kids", "tv_mystery", "tv_news", "tv_reality", "tv_scifi_fantasy", "pink_soap_opera", "tv_talk", "tv_war_politics", "tv_western"]
  };
  const parentByChild = new Map(Object.entries(GENRE_CHILDREN).flatMap(([parent, children]) => children.map(child => [child, parent])));
  const tvChildren = [
    ["tv_action_adventure", "Aksiyon ve Macera Dizisi", ["Action & Adventure", "Action and Adventure"]],
    ["tv_animation", "Animasyon Dizisi", ["Animation"]], ["tv_comedy", "Komedi Dizisi", ["Comedy"]],
    ["tv_crime", "Suç Dizisi", ["Crime"]], ["tv_documentary", "Belgesel Dizi", ["Documentary"]],
    ["tv_drama", "Dram Dizisi", ["Drama"]], ["tv_family", "Aile Dizisi", ["Family"]],
    ["tv_kids", "Çocuk Dizisi", ["Kids", "Children"]], ["tv_mystery", "Gizem Dizisi", ["Mystery"]],
    ["tv_news", "Haber Programı", ["News"]], ["tv_reality", "Reality Programı", ["Reality"]],
    ["tv_scifi_fantasy", "Bilim Kurgu ve Fantastik Dizi", ["Sci-Fi & Fantasy", "Science Fiction & Fantasy"]],
    ["pink_soap_opera", "Pembe Dizi", ["Soap", "Soap Opera", "Telenovela", "Pembe Diziler"]],
    ["tv_talk", "Sohbet Programı", ["Talk"]], ["tv_war_politics", "Savaş ve Politika Dizisi", ["War & Politics", "War and Politics"]],
    ["tv_western", "Western Dizisi", ["Western"]]
  ].map(([id, label, aliases]) => ({ id, label, parentId: "tv_series", extra: { aliases } }));
  const existingSubgenreIds = new Set(SUBGENRES_UI.map(item => String(item.id)));
  const filmNoir = SUBGENRES_UI.find(item => String(item.id) === "film_noir");
  const baseSubgenres = SUBGENRES_UI.filter(item => String(item.id) !== "film_noir").map(item => ({ ...item, parentId: parentByChild.get(String(item.id)) || "imdb:other_genre" }));
  const filmNoirParentCopies = filmNoir ? ["imdb:action", "imdb:crime", "imdb:mystery", "imdb:thriller"].map(parentId => ({
    ...filmNoir,
    id: `film_noir@${parentId}`,
    parentId,
    extra: { ...(filmNoir.extra || {}), canonicalId: "film_noir", aliases: ["Film Noir", "Noir", "Kara Film", "Kara film"] }
  })) : [];
  const groupedSubgenres = [
    ...baseSubgenres,
    ...filmNoirParentCopies,
    ...tvChildren.filter(item => !existingSubgenreIds.has(item.id))
  ];
  // Only parents that actually have a defined child taxonomy receive a visible Other child.
  // Parents with no child taxonomy keep unknown/none evidence internally without adding a useless UI choice.
  const allMainParentIds = () => [...new Set(groupedSubgenres.map(item => String(item.parentId || "")).filter(parentId => parentId && parentId !== "imdb:other_genre"))];
  const makeOtherSubgenreOptions = () => allMainParentIds().map(parentId => {
    const parent = (STATIC_OPTIONS.genres || []).find(item => String(item.id) === parentId);
    return {
      id: `other_subgenre:${parentId}`, label: "Diğer", parentId,
      parentLabel: parent?.label || parentId,
      parentAliases: parent?.extra?.aliases || [],
      parentTmdbId: parent?.extra?.tmdbId || null,
      extra: { aliases: ["Other subgenre", "Unclassified subgenre"] }
    };
  });
  const otherSubgenreOptions = makeOtherSubgenreOptions();
  const allSubgenreOptions = [...groupedSubgenres, ...otherSubgenreOptions];
  mergeInto(STATIC_OPTIONS, "subgenres", allSubgenreOptions);
  for (const option of STATIC_OPTIONS.subgenres) {
    const child = allSubgenreOptions.find(item => String(item.id) === String(option.id));
    if (child?.parentId) option.parentId = child.parentId;
    if (child?.extra) option.extra = child.extra;
  }
  mergeInto(STATIC_OPTIONS, "tropes", TROPES_UI);
  mergeInto(STATIC_OPTIONS, "themes", THEMES_UI);

  window.TAXONOMY_VERSION = TAXONOMY_VERSION;
  window.UserUI = window.UserUI || {};
  window.UserUI.taxonomy = {
    version: TAXONOMY_VERSION,
    subgenres: groupedSubgenres,
    tropes: TROPES_UI,
    themes: THEMES_UI,
    counts: {
      subgenres: new Set(groupedSubgenres.map(item => String(item.extra?.canonicalId || item.id))).size,
      tropes: TROPES_UI.length,
      themes: THEMES_UI.length,
      total: new Set(groupedSubgenres.map(item => String(item.extra?.canonicalId || item.id))).size + TROPES_UI.length + THEMES_UI.length
    },
    categories: [
      { key: "subgenres", label: "Alt türler", count: new Set(groupedSubgenres.map(item => String(item.extra?.canonicalId || item.id))).size },
      { key: "tropes", label: "Klişeler / anlatı motifleri", count: TROPES_UI.length },
      { key: "themes", label: "Temalar", count: THEMES_UI.length }
    ],
    // ✅ FAZ E: Havuz A/B için keyword haritası
    _keywordMap: TMDB_KEYWORD_MAP
  };

  window.UserUI.refreshGenreHierarchy = () => {
    const existing = new Set((STATIC_OPTIONS.subgenres || []).map(item => String(item.id)));
    const additions = makeOtherSubgenreOptions().filter(item => !existing.has(String(item.id)));
    if (additions.length) STATIC_OPTIONS.subgenres = [...(STATIC_OPTIONS.subgenres || []), ...additions];
    if (window.UserUI.taxonomy) {
      const uniqueCount = new Set(groupedSubgenres.map(item => String(item.extra?.canonicalId || item.id))).size;
      window.UserUI.taxonomy.counts.subgenres = uniqueCount;
      window.UserUI.taxonomy.counts.total = uniqueCount + TROPES_UI.length + THEMES_UI.length;
    }
    return additions.length;
  };

  if (SUBGENRES_UI.length === 0) console.error("[app-taxonomy] subgenres yüklenmedi");
  else if (SUBGENRES_UI.length !== 76) console.warn(`[app-taxonomy] base subgenres: ${SUBGENRES_UI.length} (76 bekleniyor)`);
  if (TROPES_UI.length === 0) console.error("[app-taxonomy] tropes yüklenmedi");
  else if (TROPES_UI.length !== 150) console.warn(`[app-taxonomy] tropes: ${TROPES_UI.length} (150 bekleniyor)`);
  if (THEMES_UI.length === 0) console.error("[app-taxonomy] themes yüklenmedi");
  else if (THEMES_UI.length !== 75) console.warn(`[app-taxonomy] themes: ${THEMES_UI.length} (75 bekleniyor)`);

  if (SUBGENRES_UI.length && TROPES_UI.length && THEMES_UI.length) {
    const uniqueSubgenreCount = new Set(groupedSubgenres.map(item => String(item.extra?.canonicalId || item.id))).size;
  console.log(`[app-taxonomy] v${TAXONOMY_VERSION} yüklendi: ${uniqueSubgenreCount}+${TROPES_UI.length}+${THEMES_UI.length} = ${uniqueSubgenreCount + TROPES_UI.length + THEMES_UI.length} kavram, ${Object.keys(TMDB_KEYWORD_MAP).length} keyword eşleşmesi`);
  }
})();
