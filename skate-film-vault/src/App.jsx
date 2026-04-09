import { useState, useEffect, useMemo } from "react";

// ── CONFIG ────────────────────────────────────────────────────────────────────

const C = {
  bg:     "#f0ebe0",
  paper:  "#ffffff",
  black:  "#111111",
  red:    "#d90018",
  yellow: "#f0c000",
  border: "#c8c0b4",
  muted:  "#7a7068",
  dim:    "#b0a89c",
};

const VM = {
  RAW:   { e:"📼", c:"#c8001a", n:"Raw"   },
  TECH:  { e:"🔧", c:"#0f2d8a", n:"Tech"  },
  HEAVY: { e:"💀", c:"#6e0d6e", n:"Heavy" },
  ARTSY: { e:"🎨", c:"#0d5a10", n:"Artsy" },
  HYPE:  { e:"🔥", c:"#b85000", n:"Hype"  },
  CHILL: { e:"😮‍💨", c:"#1a5c7a", n:"Chill" },
  VERT:  { e:"🏔️", c:"#5a1a8a", n:"Vert"  },
};
const ALL_VIBES = Object.keys(VM);

const RANKS = [
  { min:0,   l:"Sidewalk Surfer", e:"🛤️", c:"#aaa"    },
  { min:5,   l:"Grom",           e:"🤙",  c:"#777"    },
  { min:15,  l:"Am",             e:"🛹",  c:"#0d5a10" },
  { min:30,  l:"Flow Rider",     e:"🔥",  c:"#b85000" },
  { min:45,  l:"Pro",            e:"💀",  c:"#0f2d8a" },
  { min:60,  l:"Vet",            e:"🎖️", c:"#c8001a" },
  { min:75,  l:"Legend",         e:"🏆",  c:"#6e0d6e" },
  { min:90,  l:"GOAT",           e:"👑",  c:"#b85000" },
  { min:100, l:"Hall of Fame",   e:"🌟",  c:"#111"    },
];
const getRank     = p => [...RANKS].reverse().find(r => p >= r.min) || RANKS[0];
const getNextRank = p => RANKS.find(r => r.min > p) || null;

const TABS = [
  { key:"fullLengths", label:"Full Lengths", icon:"📼" },
  { key:"parts",       label:"Parts",        icon:"🎞"  },
  { key:"docs",        label:"Docs",         icon:"🎬"  },
  { key:"stats",       label:"Stats",        icon:"📊"  },
];
const STATUS_FILTERS = [
  { key:"all",       label:"ALL"  },
  { key:"watched",   label:"SEEN" },
  { key:"unwatched", label:"TODO" },
  { key:"saved",     label:"🔖"   },
];
const SORTS = [
  { key:"default",   label:"Year ↑"  },
  { key:"year_desc", label:"Year ↓"  },
  { key:"az",        label:"A → Z"   },
  { key:"rating",    label:"★ First" },
];

// ── DATA ─────────────────────────────────────────────────────────────────────
const f  = (id,title,company,year,vibes) => ({id,title,company,year,vibes});
const pt = (id,skater,video,year,vibes)  => ({id,skater,video,year,vibes});
const d  = (id,title,director,year)      => ({id,title,director,year});

const FL = [
  { era:"80s — The Golden Age", color:"#c8001a", films:[
    f("fl1",  "Bones Brigade Video Show",  "Powell-Peralta",      1984, ["HYPE","VERT"]),
    f("fl2",  "Future Primitive",          "Powell-Peralta",      1985, ["HYPE","VERT"]),
    f("fl3",  "Search for Animal Chin",    "Powell-Peralta",      1987, ["HYPE","CHILL"]),
    f("fl4",  "Public Domain",             "Powell-Peralta",      1988, ["HYPE","TECH","VERT"]),
    f("fl5",  "Shackle Me Not",            "H-Street",            1988, ["TECH","HEAVY"]),
    f("fl6",  "Ban This",                  "Powell-Peralta",      1989, ["HYPE","VERT"]),
    f("fl7",  "Hokus Pokus",               "H-Street",            1989, ["TECH","HEAVY"]),
    f("fl8",  "Streets on Fire",           "Santa Cruz",          1989, ["RAW","HEAVY"]),
    f("fl9",  "Wheels of Fire",            "Santa Cruz",          1987, ["HYPE","VERT"]),
    f("fl10", "Speed Freaks",              "Vision Skateboards",  1989, ["HYPE"]),
  ]},
  { era:"90s — Street Revolution", color:"#0d5a10", films:[
    f("fl11", "Propaganda",                "Powell-Peralta",      1990, ["HYPE","TECH"]),
    f("fl12", "Memory Screen",             "Alien Workshop",      1991, ["ARTSY","RAW"]),
    f("fl13", "Video Days",                "Blind Skateboards",   1991, ["ARTSY","RAW"]),
    f("fl14", "Questionable",              "Plan B",              1992, ["TECH","HEAVY"]),
    f("fl15", "Trilogy",                   "World Industries",    1992, ["RAW","HYPE"]),
    f("fl16", "Virtual Reality",           "Plan B",              1993, ["TECH"]),
    f("fl17", "Falling Down",              "101 Skateboards",     1993, ["TECH","RAW"]),
    f("fl18", "Goldfish",                  "Girl Skateboards",    1993, ["ARTSY","CHILL"]),
    f("fl19", "A Visual Sound",            "Blind Skateboards",   1995, ["HEAVY","RAW"]),
    f("fl20", "Mouse",                     "Girl Skateboards",    1996, ["ARTSY","CHILL"]),
    f("fl21", "Welcome to Hell",           "Toy Machine",         1996, ["HEAVY","RAW"]),
    f("fl22", "Good and Evil",             "Toy Machine",         1996, ["HEAVY","RAW"]),
    f("fl23", "Fulfill the Dream",         "Emerica",             1996, ["HEAVY","TECH"]),
    f("fl24", "Round 3",                   "Almost",              1997, ["TECH","ARTSY"]),
    f("fl25", "Jump Off a Building",       "Toy Machine",         1998, ["TECH","HEAVY"]),
    f("fl26", "Misled Youth",              "Element",             1999, ["HYPE","CHILL"]),
    f("fl27", "The Chocolate Tour",        "Chocolate",           1999, ["CHILL","ARTSY"]),
    f("fl28", "Extremely Sorry",           "Birdhouse",           1999, ["HEAVY","HYPE"]),
    f("fl29", "Feedback",                  "Transworld",          1999, ["TECH","HYPE"]),
  ]},
  { era:"2000s — Banger Era", color:"#0f2d8a", films:[
    f("fl30", "Baker 2G",                  "Baker",               2000, ["RAW","HEAVY"]),
    f("fl31", "Modus Operandi",            "Transworld",          2000, ["TECH","HEAVY"]),
    f("fl32", "Photosynthesis",            "Alien Workshop",      2000, ["HEAVY","ARTSY"]),
    f("fl33", "Menikmati",                 "éS",                  2000, ["TECH","HEAVY"]),
    f("fl34", "Flip: Sorry",               "Flip",                2002, ["TECH","HEAVY"]),
    f("fl35", "And Now",                   "Transworld",          2002, ["TECH","HYPE"]),
    f("fl36", "Dying to Live",             "Zero Skateboards",    2002, ["HEAVY","RAW"]),
    f("fl37", "This Is Skateboarding",     "Emerica",             2003, ["HEAVY","RAW"]),
    f("fl38", "Yeah Right!",               "Girl Skateboards",    2003, ["ARTSY","TECH","HYPE"]),
    f("fl39", "The DC Video",              "DC Shoes",            2003, ["HEAVY","HYPE"]),
    f("fl40", "Mosaic",                    "Habitat",             2003, ["ARTSY","CHILL"]),
    f("fl41", "Penal Code 100A",           "Black Label",         2003, ["RAW","HEAVY"]),
    f("fl42", "Tent City",                 "Anti-Hero",           2004, ["RAW","CHILL"]),
    f("fl43", "Round 3",                   "Almost",              2004, ["TECH","ARTSY"]),
    f("fl44", "New Blood",                 "Zero",                2004, ["HEAVY","RAW"]),
    f("fl45", "Baker 3",                   "Baker",               2005, ["RAW","HEAVY","HYPE"]),
    f("fl46", "Skate More",                "Emerica",             2006, ["HEAVY","TECH"]),
    f("fl47", "Elementality Vol 1",        "Element",             2006, ["HYPE","TECH"]),
    f("fl48", "Krooked Kronickles",        "Krooked",             2006, ["ARTSY","CHILL"]),
    f("fl49", "Fully Flared",              "Lakai",               2007, ["TECH","ARTSY","HYPE"]),
    f("fl50", "Bag of Suck",               "enjoi",               2007, ["HYPE","CHILL"]),
    f("fl51", "In Debt We Trust",          "Deathwish",           2009, ["HEAVY","RAW"]),
    f("fl52", "Ride the Sky",              "Fallen",              2009, ["HEAVY","TECH"]),
  ]},
  { era:"2010s — New Wave", color:"#b85000", films:[
    f("fl53", "Stay Gold",                 "Emerica",             2010, ["HEAVY","RAW"]),
    f("fl54", "Perpetual Motion",          "Flip",                2010, ["HEAVY","TECH"]),
    f("fl55", "Real: Since Day One",       "Real Skateboards",    2011, ["RAW","HYPE"]),
    f("fl56", "Prevent This Tragedy",      "Deathwish",           2012, ["HEAVY","RAW"]),
    f("fl57", "Nothing But the Truth",     "Nike SB",             2012, ["HYPE","TECH"]),
    f("fl58", "Pretty Sweet",              "Girl / Chocolate",    2012, ["ARTSY","TECH","HYPE"]),
    f("fl59", "Sabotage 4",                "Anti-Hero",           2013, ["RAW","CHILL"]),
    f("fl60", "Blessed",                   "HUF",                 2014, ["CHILL","ARTSY"]),
    f("fl61", "Time Well Spent",           "Chocolate",           2014, ["CHILL","ARTSY"]),
    f("fl62", "The Bronze Age",            "Bronze 56k",          2014, ["ARTSY","CHILL"]),
    f("fl63", "Cherry",                    "Supreme",             2014, ["ARTSY","RAW"]),
    f("fl64", "Palasonic",                 "Palace Skateboards",  2015, ["HYPE","ARTSY"]),
    f("fl65", "Propeller",                 "Vans",                2015, ["HYPE","TECH"]),
    f("fl66", "Programming Injection",     "Polar",               2016, ["ARTSY","CHILL"]),
    f("fl67", "Away Days",                 "Adidas Skateboarding",2016, ["ARTSY","HYPE"]),
    f("fl68", "Encore",                    "Primitive",           2016, ["TECH","HYPE"]),
    f("fl69", "Made: Chapter Two",         "Emerica",             2016, ["HEAVY","RAW"]),
    f("fl70", "Destination Unknown",       "Anti-Hero",           2017, ["RAW","CHILL"]),
    f("fl71", "Alright OK",                "Vans",                2017, ["HYPE","CHILL"]),
    f("fl72", "It's Time",                 "Bronze 56k",          2018, ["ARTSY","CHILL"]),
  ]},
  { era:"2020s — Now", color:"#6e0d6e", films:[
    f("fl73", "L'amour La Morgue",         "Deathwish",           2020, ["HEAVY","RAW"]),
    f("fl74", "Til Death",                 "Baker",               2020, ["RAW","HEAVY"]),
    f("fl75", "Screaming",                 "Santa Cruz",          2021, ["HEAVY","HYPE"]),
    f("fl76", "Ultrabland",                "Magenta",             2021, ["ARTSY","CHILL"]),
    f("fl77", "Love / Hate",               "Pizza Skateboards",   2022, ["RAW","CHILL"]),
    f("fl78", "Ruin",                      "Spitfire / Fourstar",  2022, ["ARTSY","HEAVY"]),
    f("fl79", "Grand Prairie",             "Real Skateboards",    2022, ["RAW","HYPE"]),
    f("fl80", "HALBERG",                   "Polar",               2022, ["ARTSY","CHILL"]),
    f("fl81", "Blessed",                   "Palace Skateboards",  2023, ["ARTSY","HYPE"]),
    f("fl82", "Mosaic",                    "Jenkem",              2023, ["ARTSY","RAW"]),
  ]},
];

const PARTS_DATA = [
  { era:"All-Time Legends", color:"#c8001a", items:[
    pt("p1",  "Mark Gonzales",       "Video Days",               1991, ["ARTSY","RAW"]),
    pt("p2",  "Rodney Mullen",       "Questionable",             1992, ["TECH"]),
    pt("p3",  "Guy Mariano",         "Mouse",                    1996, ["ARTSY","CHILL"]),
    pt("p4",  "Eric Koston",         "Mouse",                    1996, ["TECH","ARTSY"]),
    pt("p5",  "Gino Iannucci",       "Mouse",                    1996, ["ARTSY","CHILL"]),
    pt("p6",  "Jamie Thomas",        "Welcome to Hell",          1996, ["HEAVY"]),
    pt("p7",  "Elissa Steamer",      "Welcome to Hell",          1996, ["HEAVY","RAW"]),
    pt("p8",  "Tony Hawk",           "Future Primitive",         1985, ["HYPE","VERT"]),
    pt("p9",  "Steve Caballero",     "Public Domain",            1988, ["HYPE","VERT"]),
    pt("p10", "Lance Mountain",      "Bones Brigade Video Show", 1984, ["HYPE","CHILL"]),
  ]},
  { era:"2000s — Certified Bangers", color:"#0f2d8a", items:[
    pt("p11", "Geoff Rowley",        "Photosynthesis",           2000, ["HEAVY","RAW"]),
    pt("p12", "Andrew Reynolds",     "Baker 2G",                 2000, ["HEAVY"]),
    pt("p13", "Jim Greco",           "Baker 2G",                 2000, ["RAW","HEAVY"]),
    pt("p14", "Jason Dill",          "Photosynthesis",           2000, ["ARTSY","RAW"]),
    pt("p15", "Stevie Williams",     "Modus Operandi",           2000, ["HYPE","TECH"]),
    pt("p16", "Tom Penny",           "Flip: Sorry",              2002, ["CHILL","ARTSY"]),
    pt("p17", "Bastien Salabanzi",   "Flip: Sorry",              2002, ["TECH","HYPE"]),
    pt("p18", "Eric Koston",         "Yeah Right!",              2003, ["TECH","HYPE"]),
    pt("p19", "Guy Mariano",         "Yeah Right!",              2003, ["ARTSY","HYPE"]),
    pt("p20", "Arto Saari",          "Yeah Right!",              2003, ["HEAVY","HYPE"]),
    pt("p21", "Brandon Biebel",      "Yeah Right!",              2003, ["TECH","HYPE"]),
    pt("p22", "Heath Kirchart",      "This Is Skateboarding",    2003, ["HEAVY","RAW"]),
    pt("p23", "Jerry Hsu",           "This Is Skateboarding",    2003, ["ARTSY","HEAVY"]),
    pt("p24", "Danny Way",           "The DC Video",             2003, ["HEAVY","HYPE"]),
    pt("p25", "Paul Rodriguez",      "Plan B: Superfuture",      2004, ["TECH"]),
    pt("p26", "Daewon Song",         "Almost Round 3",           2004, ["TECH"]),
    pt("p27", "Jake Johnson",        "Mindfield",                2009, ["ARTSY","CHILL"]),
    pt("p28", "Antwuan Dixon",       "Baker 3",                  2005, ["RAW","HEAVY"]),
    pt("p29", "Andrew Reynolds",     "Baker 3",                  2005, ["HEAVY"]),
    pt("p30", "Bryan Herman",        "Baker 3",                  2005, ["HEAVY","RAW"]),
    pt("p31", "Louie Barletta",      "Bag of Suck",              2007, ["CHILL","HYPE"]),
    pt("p32", "Mike Carroll",        "Fully Flared",             2007, ["TECH","ARTSY"]),
    pt("p33", "Mike Mo Capaldi",     "Fully Flared",             2007, ["TECH","HYPE"]),
    pt("p34", "Chris Cole",          "Ride the Sky",             2009, ["HEAVY","TECH"]),
  ]},
  { era:"2010s — Modern Classics", color:"#b85000", items:[
    pt("p35", "Andrew Reynolds",     "Stay Gold",                2010, ["HEAVY"]),
    pt("p36", "Jerry Hsu",           "Stay Gold",                2010, ["ARTSY","HEAVY"]),
    pt("p37", "Leo Romero",          "Stay Gold",                2010, ["HEAVY","RAW"]),
    pt("p38", "Brandon Westgate",    "Stay Gold",                2010, ["HEAVY"]),
    pt("p39", "Ishod Wair",          "Real Skateboards",         2013, ["TECH","HYPE"]),
    pt("p40", "Alex Olson",          "Pretty Sweet",             2012, ["ARTSY","CHILL"]),
    pt("p41", "Na-Kel Smith",        "Cherry (Supreme)",         2014, ["HYPE","RAW"]),
    pt("p42", "Kevin Bradley",       "Cherry (Supreme)",         2014, ["HYPE","RAW"]),
    pt("p43", "Dylan Rieder",        "Away Days",                2016, ["ARTSY","CHILL"]),
    pt("p44", "Mark Suciu",          "Away Days",                2016, ["TECH","ARTSY"]),
    pt("p45", "Dennis Busenitz",     "Away Days",                2016, ["HYPE","RAW"]),
    pt("p46", "Nyjah Huston",        "Propeller",                2015, ["TECH"]),
    pt("p47", "Chima Ferguson",      "Propeller",                2015, ["TECH","HYPE"]),
    pt("p48", "Louie Lopez",         "Propeller",                2015, ["TECH","CHILL"]),
    pt("p49", "Shane O'Neill",       "Primitive: Encore",        2016, ["TECH"]),
  ]},
  { era:"2020s — New Generation", color:"#6e0d6e", items:[
    pt("p50", "Tyson Peterson",      "Primitive",                2021, ["HYPE","TECH"]),
    pt("p51", "Yuto Horigome",       "adidas Skateboarding",     2022, ["TECH"]),
    pt("p52", "Aurelien Giraud",     "adidas Skateboarding",     2023, ["TECH","HYPE"]),
    pt("p53", "Evan Mock",           "Supreme",                  2022, ["HYPE","RAW"]),
    pt("p54", "Dane Brady",          "Palace",                   2022, ["ARTSY","CHILL"]),
  ]},
];

const DOCS_DATA = [
  { era:"Essential Docs", color:"#c8001a", items:[
    d("d1",  "Dogtown and Z-Boys",               "Stacy Peralta",      2001),
    d("d2",  "Bones Brigade: An Autobiography",  "Stacy Peralta",      2012),
    d("d3",  "The Man Who Souled the World",     "Mike Hill",          2007),
    d("d4",  "Minding the Gap",                  "Bing Liu",           2018),
    d("d5",  "All This Mayhem",                  "Eddie Martin",       2014),
    d("d6",  "Gator",                            "Helen Stickler",     2002),
    d("d7",  "The Motivation",                   "Adam Bhala Lough",   2013),
    d("d8",  "Rolling Away",                     "Various",            2023),
    d("d9",  "Tony Hawk: Until the Wheels Fall Off","Sam Jones",       2022),
    d("d10", "Pretending I'm a Superman",        "Ludvig Österberg",   2020),
  ]},
  { era:"Skate Films & Features", color:"#0d5a10", items:[
    d("d11", "Lords of Dogtown",                 "Catherine Hardwicke",2005),
    d("d12", "Gleaming the Cube",                "Graeme Clifford",    1989),
    d("d13", "Mid90s",                           "Jonah Hill",         2018),
    d("d14", "Kids",                             "Larry Clark",        1995),
    d("d15", "Paranoid Park",                    "Gus Van Sant",       2007),
    d("d16", "Skate Kitchen",                    "Crystal Moselle",    2018),
    d("d17", "Betty",                            "Crystal Moselle",    2020),
    d("d18", "Back to the Future",               "Robert Zemeckis",    1985),
  ]},
];

// ── STORAGE (localStorage — works in any browser) ─────────────────────────────

const load = (key) => {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
};
const save = (key, val) => {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
};

// ── SMALL COMPONENTS ──────────────────────────────────────────────────────────

const MiniBar = ({ pct, color }) => (
  <div style={{ height:5, background:"#ddd5c8", border:`1px solid ${C.border}`, overflow:"hidden" }}>
    <div style={{ height:"100%", width:`${pct}%`, background:color, transition:"width 0.5s ease" }} />
  </div>
);

const Stars = ({ value, onChange, color }) => {
  const [hov, setHov] = useState(0);
  return (
    <div style={{ display:"flex", gap:2 }} onClick={e => e.stopPropagation()}>
      {[1,2,3,4,5].map(n => (
        <span key={n}
          onMouseEnter={() => setHov(n)} onMouseLeave={() => setHov(0)}
          onClick={() => onChange(n === value ? 0 : n)}
          style={{ fontSize:14, cursor:"pointer", lineHeight:1, userSelect:"none",
            color: n <= (hov||value) ? C.yellow : C.border, transition:"color 0.1s" }}>★</span>
      ))}
    </div>
  );
};

const VibePill = ({ vibe, active, onClick }) => {
  const m = VM[vibe];
  return (
    <button onClick={onClick} style={{
      background:   active ? m.c : C.paper,
      border:       `2px solid ${active ? m.c : C.border}`,
      color:        active ? "#fff" : C.muted,
      padding:      "2px 8px", fontFamily:"'Space Mono',monospace",
      fontSize:8, letterSpacing:"0.04em", cursor:"pointer",
      whiteSpace:"nowrap", transition:"all 0.15s", flexShrink:0,
      fontWeight: active ? 700 : 400,
    }}>{m.e} {m.n}</button>
  );
};

const HardCard = ({ children, style={} }) => (
  <div style={{ background:C.paper, border:`2px solid ${C.black}`, boxShadow:`4px 4px 0 ${C.black}`, ...style }}>
    {children}
  </div>
);

const Overlay = ({ onClose, children }) => (
  <div style={{
    position:"fixed", inset:0, zIndex:50, background:"rgba(0,0,0,0.6)",
    display:"flex", alignItems:"center", justifyContent:"center", padding:16,
  }} onClick={onClose}>
    <div style={{
      background:C.paper, border:`3px solid ${C.black}`, boxShadow:`8px 8px 0 ${C.black}`,
      padding:22, maxWidth:380, width:"100%", maxHeight:"82vh", overflowY:"auto",
    }} onClick={e => e.stopPropagation()}>{children}</div>
  </div>
);

const btnStyle = (bg, border, color) => ({
  background:bg, border:`2px solid ${border}`, color,
  padding:"9px 14px", cursor:"pointer",
  fontFamily:"'Barlow Condensed',sans-serif", fontSize:15, fontWeight:900,
  letterSpacing:"0.1em", textTransform:"uppercase",
  boxShadow:`3px 3px 0 ${border}`, transition:"all 0.1s",
});

// ── ROW ───────────────────────────────────────────────────────────────────────

const Row = ({ id, primary, secondary, year, vibes=[], checked, rating, noteVal, saved, noteOpen, color, handlers }) => {
  const { toggle, rate, note, save, toggleNote } = handlers;
  return (
    <div style={{
      borderLeft: checked ? `4px solid ${color}` : "4px solid transparent",
      borderBottom:`1px solid ${C.border}`,
      background: checked ? "#fff8f4" : C.paper,
      transition:"all 0.15s",
    }}>
      <div style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 12px 8px 10px", cursor:"pointer" }}
        onClick={() => toggle(id)}>
        <div style={{
          width:18, height:18, minWidth:18,
          border:`2px solid ${checked ? color : "#aaa"}`,
          background: checked ? color : C.paper,
          display:"flex", alignItems:"center", justifyContent:"center",
          transition:"all 0.15s", flexShrink:0,
        }}>
          {checked && <svg width="10" height="8" viewBox="0 0 10 8">
            <path d="M1 4L3.5 6.5L9 1" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>}
        </div>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{
            fontFamily:"'Barlow Condensed',sans-serif", fontSize:15, fontWeight:700, letterSpacing:"0.02em",
            color: checked ? color : C.black,
            textDecoration: checked ? "line-through" : "none", textDecorationColor:color, textDecorationThickness:2,
            transition:"color 0.15s", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis",
          }}>{primary}</div>
          <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:1, flexWrap:"wrap" }}>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:9, color:C.muted }}>{secondary}</span>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:8, color:C.dim }}>{year}</span>
            {vibes.slice(0,3).map(v => (
              <span key={v} title={VM[v].n} style={{
                width:6, height:6, borderRadius:"50%", background:VM[v].c,
                flexShrink:0, display:"inline-block", border:`1px solid ${VM[v].c}88`,
              }}/>
            ))}
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:7, flexShrink:0 }} onClick={e => e.stopPropagation()}>
          {checked && <Stars value={rating} onChange={v => rate(id,v)} color={color}/>}
          <span onClick={() => toggleNote(id)} title="Note" style={{
            fontSize:13, cursor:"pointer", userSelect:"none",
            color: noteVal ? color : noteOpen ? C.muted : C.border, transition:"color 0.15s",
          }}>✎</span>
          <span onClick={() => save(id)} title="Save for later" style={{
            fontSize:13, cursor:"pointer", userSelect:"none",
            color: saved ? C.yellow : C.border,
            filter: saved ? "drop-shadow(0 0 2px rgba(240,192,0,0.4))" : "none",
            transition:"all 0.15s",
          }}>🔖</span>
        </div>
      </div>
      {noteOpen && (
        <div style={{ padding:"0 12px 10px 40px" }} onClick={e => e.stopPropagation()}>
          <textarea value={noteVal} onChange={e => note(id, e.target.value)} placeholder="Your review..."
            style={{
              width:"100%", background:"#fdf9f5", border:`1px solid ${C.border}`,
              color:C.black, fontFamily:"'Space Mono',monospace", fontSize:10,
              padding:"7px 9px", height:56, outline:"none", lineHeight:1.6,
            }}/>
          {rating > 0 && (
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:8, color:C.muted, marginTop:3 }}>
              {"★".repeat(rating)}{"☆".repeat(5-rating)}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ── SECTION LIST ──────────────────────────────────────────────────────────────

const SectionList = ({ sections, type, state, handlers, filter, search, activeVibes, sortBy }) => {
  const { checked, ratings, saved } = state;
  const filtered = useMemo(() => {
    return sections.map(sec => {
      const all = type === "films" ? sec.films : sec.items;
      let items = all.filter(item => {
        const a = (item.title||item.skater||"").toLowerCase();
        const b = (item.company||item.video||item.director||"").toLowerCase();
        const q = search.toLowerCase();
        if (q && !a.includes(q) && !b.includes(q)) return false;
        if (filter === "watched"   && !checked[item.id]) return false;
        if (filter === "unwatched" &&  checked[item.id]) return false;
        if (filter === "saved"     && !saved[item.id])   return false;
        if (activeVibes.length > 0) {
          const iv = item.vibes||[];
          if (!activeVibes.some(v => iv.includes(v))) return false;
        }
        return true;
      });
      if (sortBy === "az")        items = [...items].sort((a,b) => (a.title||a.skater||"").localeCompare(b.title||b.skater||""));
      if (sortBy === "rating")    items = [...items].sort((a,b) => (ratings[b.id]||0)-(ratings[a.id]||0));
      if (sortBy === "year_desc") items = [...items].sort((a,b) => b.year-a.year);
      return { ...sec, _items:items, _all:all };
    }).filter(s => s._items.length > 0);
  }, [sections, type, checked, saved, ratings, filter, search, activeVibes, sortBy]);

  if (!filtered.length) return (
    <div style={{ textAlign:"center", padding:"50px 20px", fontFamily:"'Space Mono',monospace", fontSize:10, color:C.dim }}>
      {search ? `No results for "${search}"` : "Nothing here yet"}
    </div>
  );

  return (
    <>
      {filtered.map(sec => {
        const done = sec._all.filter(i => checked[i.id]).length;
        const tot  = sec._all.length;
        return (
          <div key={sec.era} style={{ marginBottom:16, marginTop:4 }}>
            <div style={{
              background:C.black, borderLeft:`5px solid ${sec.color}`,
              display:"flex", alignItems:"center", justifyContent:"space-between", padding:"6px 12px",
            }}>
              <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:12, fontWeight:900,
                letterSpacing:"0.2em", textTransform:"uppercase", color:"#fff" }}>{sec.era}</span>
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <div style={{ width:50 }}><MiniBar pct={tot ? Math.round(done/tot*100) : 0} color={sec.color}/></div>
                <span style={{ fontFamily:"'Space Mono',monospace", fontSize:8, color:"#888" }}>{done}/{tot}</span>
              </div>
            </div>
            <div style={{ border:`1px solid ${C.border}`, borderTop:"none" }}>
              {sec._items.map(item => (
                <Row key={item.id} id={item.id}
                  primary={item.title||item.skater}
                  secondary={item.company||item.video||item.director||""}
                  year={item.year} vibes={item.vibes||[]}
                  checked={!!checked[item.id]}
                  rating={state.ratings[item.id]||0}
                  noteVal={state.notes[item.id]||""}
                  saved={!!saved[item.id]}
                  noteOpen={!!state.noteOpen[item.id]}
                  color={sec.color} handlers={handlers}
                />
              ))}
            </div>
          </div>
        );
      })}
    </>
  );
};

// ── RANDOM PICKER ─────────────────────────────────────────────────────────────

const RandomPicker = ({ allFilms, checked, saved, onClose, onSave }) => {
  const unwatched = allFilms.filter(f => !checked[f.id]);
  const [pick, setPick] = useState(() => unwatched[Math.floor(Math.random()*unwatched.length)]);
  const reroll = () => {
    const others = unwatched.filter(f => f.id !== pick?.id);
    if (others.length) setPick(others[Math.floor(Math.random()*others.length)]);
  };
  if (!pick) return (
    <Overlay onClose={onClose}>
      <div style={{ textAlign:"center", fontFamily:"'Barlow Condensed',sans-serif", fontSize:20, fontWeight:900, color:C.black, padding:"10px 0" }}>
        YOU'VE SEEN EVERYTHING 🌟
      </div>
      <div style={{ fontFamily:"'Space Mono',monospace", fontSize:9, color:C.muted, textAlign:"center", marginBottom:16 }}>Hall of Fame status confirmed.</div>
      <button onClick={onClose} style={{ ...btnStyle(C.black, C.black, "#fff"), width:"100%" }}>CLOSE</button>
    </Overlay>
  );
  return (
    <Overlay onClose={onClose}>
      <div style={{ fontFamily:"'Space Mono',monospace", fontSize:8, color:C.muted, letterSpacing:"0.16em", textTransform:"uppercase", marginBottom:10 }}>🎲 TONIGHT'S PICK</div>
      <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:32, fontWeight:900, color:C.black, lineHeight:1, marginBottom:3 }}>{pick.title}</div>
      <div style={{ fontFamily:"'Space Mono',monospace", fontSize:9, color:C.muted, marginBottom:12 }}>{pick.company} · {pick.year}</div>
      {pick.vibes?.length > 0 && (
        <div style={{ display:"flex", gap:5, flexWrap:"wrap", marginBottom:18 }}>
          {pick.vibes.map(v => (
            <span key={v} style={{ background:VM[v].c+"18", border:`2px solid ${VM[v].c}`, color:VM[v].c, padding:"2px 8px", fontFamily:"'Space Mono',monospace", fontSize:8, fontWeight:700 }}>
              {VM[v].e} {VM[v].n}
            </span>
          ))}
        </div>
      )}
      <div style={{ display:"flex", gap:8 }}>
        <button onClick={reroll} style={{ ...btnStyle(C.paper, C.black, C.black), flex:1 }}>🎲 REROLL</button>
        <button onClick={() => onSave(pick.id)} style={{
          ...btnStyle(saved[pick.id] ? C.yellow : C.paper, C.black, C.black), padding:"9px 14px",
        }}>🔖</button>
      </div>
    </Overlay>
  );
};

// ── EXPORT MODAL ──────────────────────────────────────────────────────────────

const ExportModal = ({ checked, ratings, notes, saved, allItems, onClose, rank, pct }) => {
  const [copied, setCopied] = useState(false);
  const watched  = allItems.filter(i => checked[i.id]);
  const rated    = watched.filter(i => ratings[i.id]);
  const topRated = [...rated].sort((a,b) => ratings[b.id]-ratings[a.id]).slice(0,8);
  const noted    = allItems.filter(i => notes[i.id]?.trim());
  const queued   = allItems.filter(i => saved[i.id] && !checked[i.id]);
  const lines = ["🛹 SKATE FILM VAULT","─".repeat(28),`Rank: ${rank.e} ${rank.l}  ·  ${pct}% Complete  ·  ${watched.length}/${allItems.length}`, ""];
  if (topRated.length) { lines.push("⭐ TOP RATED"); topRated.forEach(i => lines.push(`${"★".repeat(ratings[i.id])} ${i.title||i.skater} — ${i.company||i.video} (${i.year})`)); lines.push(""); }
  if (noted.length)    { lines.push("✎ REVIEWS");   noted.forEach(i => lines.push(`${i.title||i.skater}: "${notes[i.id]}"`));   lines.push(""); }
  if (queued.length)   { lines.push("🔖 WATCH LATER"); queued.forEach(i => lines.push(`• ${i.title||i.skater} — ${i.company||i.video} (${i.year})`)); }
  const text = lines.join("\n");
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2200); } catch {}
  };
  return (
    <Overlay onClose={onClose}>
      <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:18, fontWeight:900, color:C.black, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:12 }}>📤 Export Your Vault</div>
      <textarea readOnly value={text} style={{ width:"100%", background:"#fdf9f5", border:`1px solid ${C.border}`, color:C.muted, fontFamily:"'Space Mono',monospace", fontSize:8, padding:"8px", height:150, outline:"none", lineHeight:1.7 }}/>
      <button onClick={copy} style={{ ...btnStyle(copied ? C.black : C.paper, C.black, copied ? "#fff" : C.black), width:"100%", marginTop:10 }}>
        {copied ? "✓ COPIED!" : "📋 COPY TO CLIPBOARD"}
      </button>
    </Overlay>
  );
};

// ── STATS ─────────────────────────────────────────────────────────────────────

const Stats = ({ checked, ratings, notes, saved, rank, pct }) => {
  const films  = FL.flatMap(e => e.films);
  const parts  = PARTS_DATA.flatMap(e => e.items);
  const docs   = DOCS_DATA.flatMap(e => e.items);
  const all    = [...films,...parts,...docs];
  const watched  = all.filter(i => checked[i.id]);
  const rated    = watched.filter(i => ratings[i.id]);
  const avgRat   = rated.length ? (rated.reduce((s,i) => s+ratings[i.id],0)/rated.length).toFixed(1) : null;
  const topRated = [...rated].sort((a,b) => ratings[b.id]-ratings[a.id]).slice(0,5);
  const noted    = all.filter(i => notes[i.id]?.trim());
  const queued   = all.filter(i => saved[i.id] && !checked[i.id]);
  const nextRank = getNextRank(pct);

  const Card = ({ label, value, sub, ac }) => (
    <HardCard style={{ padding:"12px 14px", borderLeft:`5px solid ${ac||C.black}` }}>
      <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:30, fontWeight:900, color:ac||C.black, lineHeight:1 }}>{value}</div>
      <div style={{ fontFamily:"'Space Mono',monospace", fontSize:8, color:C.muted, marginTop:4, letterSpacing:"0.06em", textTransform:"uppercase" }}>{label}</div>
      {sub && <div style={{ fontFamily:"'Space Mono',monospace", fontSize:7, color:C.dim, marginTop:2 }}>{sub}</div>}
    </HardCard>
  );

  const SH = ({ text }) => (
    <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:11, fontWeight:900, letterSpacing:"0.2em", color:C.black, textTransform:"uppercase", borderBottom:`2px solid ${C.black}`, paddingBottom:4, marginBottom:10 }}>
      {text}
    </div>
  );

  return (
    <div style={{ padding:"0 14px 40px" }}>
      <div style={{ padding:"16px 0 14px", borderBottom:`2px solid ${C.black}` }}>
        <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:10 }}>
          <div style={{ background:C.black, color:"#fff", width:56, height:56, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", border:`2px solid ${C.black}`, boxShadow:`4px 4px 0 ${rank.c}`, transform:"rotate(-3deg)", flexShrink:0 }}>
            <div style={{ fontSize:20, lineHeight:1 }}>{rank.e}</div>
          </div>
          <div>
            <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:26, fontWeight:900, color:rank.c, lineHeight:1, textTransform:"uppercase" }}>{rank.l}</div>
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:8, color:C.muted, marginTop:4 }}>
              {nextRank ? `${nextRank.min-pct}% to unlock ${nextRank.l} ${nextRank.e}` : "Maximum rank — Hall of Fame 🌟"}
            </div>
          </div>
        </div>
        <div style={{ height:12, background:"#e0d8cc", border:`2px solid ${C.black}`, overflow:"hidden" }}>
          <div style={{ height:"100%", width:`${pct}%`, background:rank.c, transition:"width 0.5s ease" }}/>
        </div>
        <div style={{ display:"flex", justifyContent:"space-between", marginTop:3 }}>
          {[0,15,30,45,60,75,90,100].map(m => (
            <span key={m} style={{ fontFamily:"'Space Mono',monospace", fontSize:6, color:pct>=m?rank.c:C.dim }}>{m}%</span>
          ))}
        </div>
      </div>

      <div style={{ padding:"14px 0 0" }}>
        <SH text="OVERVIEW"/>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(120px,1fr))", gap:8, marginBottom:20 }}>
          <Card label="Full Lengths" value={films.filter(f=>checked[f.id]).length} sub={`of ${films.length}`} ac={C.red}/>
          <Card label="Parts Seen"   value={parts.filter(f=>checked[f.id]).length} sub={`of ${parts.length}`} ac="#0f2d8a"/>
          <Card label="Docs"         value={docs.filter(f=>checked[f.id]).length}  sub={`of ${docs.length}`}  ac="#0d5a10"/>
          <Card label="Avg Rating"   value={avgRat?`${avgRat}★`:"—"}              sub={`${rated.length} rated`} ac={C.yellow}/>
          <Card label="Reviews"      value={noted.length}                           sub="written"              ac="#b85000"/>
          <Card label="Queue"        value={queued.length}                          sub="saved"                ac="#6e0d6e"/>
        </div>

        <SH text="ERA COMPLETION"/>
        <div style={{ display:"flex", flexDirection:"column", gap:10, marginBottom:20 }}>
          {FL.map(era => {
            const done = era.films.filter(f => checked[f.id]).length;
            const p = Math.round(done/era.films.length*100);
            return (
              <div key={era.era}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                  <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:13, fontWeight:700, color:C.black }}>{era.era.split("—")[0].trim()}</span>
                  <span style={{ fontFamily:"'Space Mono',monospace", fontSize:8, color:C.muted }}>{done}/{era.films.length} — {p}%</span>
                </div>
                <MiniBar pct={p} color={era.color}/>
              </div>
            );
          })}
        </div>

        {topRated.length > 0 && <>
          <SH text="YOUR TOP RATED"/>
          <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:20 }}>
            {topRated.map((item,i) => (
              <div key={item.id} style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 10px", background:"#fdf9f5", border:`1px solid ${C.border}` }}>
                <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:18, fontWeight:900, color:C.red, minWidth:24 }}>#{i+1}</span>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:14, fontWeight:700, color:C.black, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{item.title||item.skater}</div>
                  <div style={{ fontFamily:"'Space Mono',monospace", fontSize:8, color:C.muted }}>{item.company||item.video} · {item.year}</div>
                </div>
                <span style={{ color:C.yellow, fontSize:13 }}>{"★".repeat(ratings[item.id])}</span>
              </div>
            ))}
          </div>
        </>}

        {queued.length > 0 && <>
          <SH text="🔖 WATCH LATER"/>
          <div style={{ display:"flex", flexDirection:"column", gap:3, marginBottom:20 }}>
            {queued.map(item => (
              <div key={item.id} style={{ display:"flex", gap:8, alignItems:"baseline", padding:"4px 0", borderBottom:`1px solid ${C.border}` }}>
                <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:14, color:C.black }}>{item.title||item.skater}</span>
                <span style={{ fontFamily:"'Space Mono',monospace", fontSize:8, color:C.dim }}>{item.company||item.video} · {item.year}</span>
              </div>
            ))}
          </div>
        </>}

        {noted.length > 0 && <>
          <SH text="✎ YOUR REVIEWS"/>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            {noted.map(item => (
              <div key={item.id} style={{ borderLeft:`4px solid ${C.red}`, paddingLeft:10 }}>
                <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:14, fontWeight:700, color:C.black }}>
                  {item.title||item.skater}
                  {ratings[item.id]>0 && <span style={{ color:C.yellow, marginLeft:7, fontWeight:400 }}>{"★".repeat(ratings[item.id])}</span>}
                </div>
                <div style={{ fontFamily:"'Space Mono',monospace", fontSize:9, color:C.muted, marginTop:3, lineHeight:1.7 }}>{notes[item.id]}</div>
              </div>
            ))}
          </div>
        </>}

        {watched.length === 0 && (
          <div style={{ textAlign:"center", padding:"30px", fontFamily:"'Space Mono',monospace", fontSize:9, color:C.dim, border:`2px dashed ${C.border}` }}>
            Start checking off films to build your stats
          </div>
        )}
      </div>
    </div>
  );
};

// ── APP ───────────────────────────────────────────────────────────────────────

export default function App() {
  const [tab,         setTab]         = useState("fullLengths");
  const [filter,      setFilter]      = useState("all");
  const [search,      setSearch]      = useState("");
  const [sortBy,      setSortBy]      = useState("default");
  const [activeVibes, setActiveVibes] = useState([]);
  const [showPicker,  setShowPicker]  = useState(false);
  const [showExport,  setShowExport]  = useState(false);

  // localStorage persistence — loads instantly, saves on every change
  const [checked,  setChecked]  = useState(() => load("vault:checked")  || {});
  const [ratings,  setRatings]  = useState(() => load("vault:ratings")  || {});
  const [notes,    setNotes]    = useState(() => load("vault:notes")    || {});
  const [saved,    setSaved]    = useState(() => load("vault:saved")    || {});
  const [noteOpen, setNoteOpen] = useState({});

  useEffect(() => { save("vault:checked", checked); },  [checked]);
  useEffect(() => { save("vault:ratings", ratings); },  [ratings]);
  useEffect(() => { save("vault:notes",   notes);   },  [notes]);
  useEffect(() => { save("vault:saved",   saved);   },  [saved]);

  const handlers = {
    toggle:     id    => setChecked(p => ({...p,[id]:!p[id]})),
    rate:       (id,v)=> setRatings(p => ({...p,[id]:v})),
    note:       (id,v)=> setNotes(p =>   ({...p,[id]:v})),
    save:       id    => setSaved(p =>   ({...p,[id]:!p[id]})),
    toggleNote: id    => setNoteOpen(p=> ({...p,[id]:!p[id]})),
  };
  const toggleVibe = v => setActiveVibes(p => p.includes(v) ? p.filter(x=>x!==v) : [...p,v]);
  const switchTab  = k => { setTab(k); setFilter("all"); setSearch(""); setActiveVibes([]); setSortBy("default"); };

  const tabCounts = {
    fullLengths: FL.flatMap(e=>e.films),
    parts:       PARTS_DATA.flatMap(e=>e.items),
    docs:        DOCS_DATA.flatMap(e=>e.items),
  };
  const allItems   = Object.values(tabCounts).flat();
  const total      = allItems.length;
  const watchedCnt = allItems.filter(i => checked[i.id]).length;
  const pct        = total ? Math.round(watchedCnt/total*100) : 0;
  const rank       = getRank(pct);
  const allFilms   = FL.flatMap(e=>e.films);
  const secData    = { fullLengths:FL, parts:PARTS_DATA, docs:DOCS_DATA };
  const secTypes   = { fullLengths:"films", parts:"items", docs:"items" };
  const state      = { checked, ratings, notes, saved, noteOpen };

  return (
    <div style={{ minHeight:"100vh", background:C.bg, color:C.black }}>
      {/* STICKY HEADER */}
      <div style={{ position:"sticky", top:0, zIndex:20, background:C.bg, borderBottom:`3px solid ${C.black}` }}>
        <div style={{ maxWidth:680, margin:"0 auto" }}>

          {/* Red masthead */}
          <div style={{ background:C.red, padding:"4px 14px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:8, letterSpacing:"0.22em", color:"#fff", textTransform:"uppercase" }}>◼ THE DIGITAL VAULT ◼</span>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:8, color:"rgba(255,255,255,0.6)" }}>EST. 1984</span>
          </div>

          {/* Title + Rank + Progress */}
          <div style={{ padding:"12px 14px 10px", display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:12 }}>
            <div style={{ flex:1 }}>
              <h1 style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:"clamp(44px,11vw,72px)", fontWeight:900, lineHeight:0.85, textTransform:"uppercase", color:C.black, letterSpacing:"-0.01em" }}>
                SKATE<br/>
                <span style={{ background:C.red, color:"#fff", padding:"0 6px", display:"inline-block", lineHeight:1 }}>FILM</span><br/>
                VAULT
              </h1>
              <div style={{ marginTop:10, maxWidth:260 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", marginBottom:4 }}>
                  <span style={{ fontFamily:"'Space Mono',monospace", fontSize:8, color:C.muted, letterSpacing:"0.08em" }}>{watchedCnt}/{total} WATCHED</span>
                  <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:16, fontWeight:900, color:rank.c }}>{pct}%</span>
                </div>
                <div style={{ height:10, background:"#ddd5c8", border:`2px solid ${C.black}`, overflow:"hidden" }}>
                  <div style={{ height:"100%", width:`${pct}%`, background:rank.c, transition:"width 0.5s ease" }}/>
                </div>
              </div>
            </div>

            {/* Rank stamp */}
            <div style={{ width:72, height:72, flexShrink:0, background:C.red, border:`3px solid ${C.black}`, boxShadow:`5px 5px 0 ${C.black}`, transform:"rotate(-5deg)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", marginTop:4 }}>
              <div style={{ fontSize:22, lineHeight:1 }}>{rank.e}</div>
              <div style={{ fontFamily:"'Space Mono',monospace", fontSize:6, fontWeight:700, color:"#fff", textTransform:"uppercase", letterSpacing:"0.04em", textAlign:"center", lineHeight:1.2, marginTop:2, padding:"0 4px" }}>{rank.l}</div>
            </div>
          </div>

          {/* Checkerboard strip */}
          <div style={{ height:10, backgroundImage:`linear-gradient(45deg,${C.black} 25%,transparent 25%),linear-gradient(-45deg,${C.black} 25%,transparent 25%),linear-gradient(45deg,transparent 75%,${C.black} 75%),linear-gradient(-45deg,transparent 75%,${C.black} 75%)`, backgroundSize:"10px 10px", backgroundPosition:"0 0,0 5px,5px -5px,-5px 0", backgroundColor:C.bg }}/>

          {/* Tabs */}
          <div style={{ display:"flex", background:C.paper, borderBottom:`2px solid ${C.black}`, padding:"0 14px" }}>
            {TABS.map(t => {
              const cnt = tabCounts[t.key]; const tw = cnt?cnt.filter(i=>checked[i.id]).length:null; const tt = cnt?cnt.length:null; const act = tab===t.key;
              return (
                <button key={t.key} onClick={() => switchTab(t.key)} style={{ background:"none", border:"none", cursor:"pointer", borderBottom:act?`3px solid ${C.red}`:"3px solid transparent", padding:"8px 10px 5px", color:act?C.red:C.muted, fontFamily:"'Barlow Condensed',sans-serif", fontSize:12, fontWeight:900, letterSpacing:"0.1em", textTransform:"uppercase", transition:"color 0.15s", whiteSpace:"nowrap", marginBottom:"-2px" }}>
                  {t.icon} {t.label}
                  {tw!==null && <span style={{ marginLeft:4, fontFamily:"'Space Mono',monospace", fontSize:7, color:act?C.red:C.dim }}>{tw}/{tt}</span>}
                </button>
              );
            })}
            <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:6, paddingBottom:4 }}>
              <button onClick={() => setShowPicker(true)} title="Random Pick" style={{ background:C.paper, border:`2px solid ${C.black}`, padding:"3px 8px", cursor:"pointer", fontSize:13, boxShadow:`2px 2px 0 ${C.black}` }}>🎲</button>
              <button onClick={() => setShowExport(true)} title="Export"      style={{ background:C.paper, border:`2px solid ${C.black}`, padding:"3px 8px", cursor:"pointer", fontSize:13, boxShadow:`2px 2px 0 ${C.black}` }}>📤</button>
            </div>
          </div>

          {/* Search + Filter + Sort + Vibes */}
          {tab !== "stats" && (
            <div style={{ background:C.bg, padding:"8px 14px 7px" }}>
              <div style={{ display:"flex", gap:5, marginBottom:6, alignItems:"center" }}>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..."
                  style={{ flex:1, background:C.paper, border:`2px solid ${C.black}`, color:C.black, fontFamily:"'Space Mono',monospace", fontSize:9, padding:"5px 9px", outline:"none" }}/>
                {STATUS_FILTERS.map(sf => (
                  <button key={sf.key} onClick={() => setFilter(sf.key)} style={{ background:filter===sf.key?C.black:C.paper, border:`2px solid ${C.black}`, color:filter===sf.key?"#fff":C.black, cursor:"pointer", fontFamily:"'Space Mono',monospace", fontSize:7, padding:"5px 7px", fontWeight:700, letterSpacing:"0.04em", transition:"all 0.15s", boxShadow:filter===sf.key?"none":`2px 2px 0 ${C.black}` }}>{sf.label}</button>
                ))}
                <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ background:C.paper, border:`2px solid ${C.black}`, color:C.black, fontFamily:"'Space Mono',monospace", fontSize:7, padding:"5px 6px", outline:"none", cursor:"pointer" }}>
                  {SORTS.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
                </select>
              </div>
              {(tab==="fullLengths"||tab==="parts") && (
                <div style={{ display:"flex", gap:4, overflowX:"auto", paddingBottom:2, alignItems:"center" }}>
                  {ALL_VIBES.map(v => <VibePill key={v} vibe={v} active={activeVibes.includes(v)} onClick={() => toggleVibe(v)}/>)}
                  {activeVibes.length > 0 && (
                    <button onClick={() => setActiveVibes([])} style={{ background:"none", border:`2px solid ${C.border}`, color:C.muted, padding:"2px 8px", fontFamily:"'Space Mono',monospace", fontSize:7, cursor:"pointer", flexShrink:0 }}>✕ clear</button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* CONTENT */}
      <div style={{ maxWidth:680, margin:"0 auto", padding:"10px 14px 0" }}>
        {tab==="stats"       && <Stats checked={checked} ratings={ratings} notes={notes} saved={saved} rank={rank} pct={pct}/>}
        {tab!=="stats" && tab in secData && (
          <SectionList sections={secData[tab]} type={secTypes[tab]} state={state} handlers={handlers} filter={filter} search={search} activeVibes={activeVibes} sortBy={sortBy}/>
        )}
        <div style={{ padding:"14px 0", marginTop:8, borderTop:`3px solid ${C.black}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontSize:11, fontWeight:900, letterSpacing:"0.15em", color:C.muted, textTransform:"uppercase" }}>SKATE FILM VAULT</span>
          <span style={{ fontFamily:"'Space Mono',monospace", fontSize:7, color:C.dim }}>{total} TITLES CATALOGUED</span>
        </div>
      </div>

      {showPicker && <RandomPicker allFilms={allFilms} checked={checked} saved={saved} onClose={() => setShowPicker(false)} onSave={handlers.save}/>}
      {showExport && <ExportModal  checked={checked} ratings={ratings} notes={notes} saved={saved} allItems={allItems} onClose={() => setShowExport(false)} rank={rank} pct={pct}/>}
    </div>
  );
}
