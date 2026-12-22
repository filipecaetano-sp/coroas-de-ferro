const MAX_LEVEL = 40;
const ECONOMY = Object.freeze({
    revision: 1,
    fortHours: 72,
    aidCooldownHours: 6,
    advancedCostGrowth: .014,
    advancedProductionGrowth: .08,
    researchEconomyEarly: .10,
    researchEconomyLate: .035,
    refundRate: .80,
    armyBase: 120,
    armyCastleLinear: 60,
    armyCastleSquare: 10,
    armySchool: 30,
    armyAssembly: 100,
    pioneerBuildBase: [
        0,
        15,
        40,
        45,
        30,
        20,
        25,
        50,
        60,
        55,
        75,
        90,
        35,
        30,
        45,
        45
    ],
    pioneerBuildGrowth: 2.35,
    pioneerCastleSec: [
        0,
        45,
        180,
        600,
        1500,
        3600,
        9000,
        21600,
        64800,
        172800
    ],
    pioneerLateBuildHours: [
        18,
        26,
        38,
        54,
        72
    ],
    pioneerRates: [
        340,
        400,
        270,
        200
    ]
});
const LORD_MAX = 100;
const TALENT_MAX = 20;
const names = [
    'Castelo',
    'Serraria',
    'Quartel',
    'Hospital',
    'Armazém',
    'Fazenda',
    'Pedreira',
    'Mina de ferro',
    'Academia',
    'Campo de arqueiros',
    'Estábulo',
    'Oficina de cerco',
    'Muro',
    'Farol',
    'Embaixada',
    'Praça de reunião'
];
const goods = [
    'Madeira',
    'Comida',
    'Pedra',
    'Ferro'
], units = [
    'Infantaria',
    'Arqueiros',
    'Cavalaria',
    'Cerco'
], schools = [
    2,
    9,
    10,
    11
], research = [
    'Logística',
    'Economia',
    'Táticas militares'
];
const plots = [
    [
        0,
        -165
    ],
    [
        -163,
        77
    ],
    [
        163,
        77
    ],
    [
        -140,
        -55
    ],
    [
        140,
        -55
    ],
    [
        -152,
        306
    ],
    [
        152,
        306
    ],
    [
        221,
        182
    ],
    [
        0,
        9
    ],
    [
        -221,
        182
    ],
    [
        -88,
        414
    ],
    [
        88,
        414
    ],
    [
        0,
        228
    ],
    [
        211,
        -171
    ],
    [
        -183,
        -193
    ],
    [
        0,
        129
    ]
];
const costs = [
    [
        300,
        0,
        150,
        0,
        30,
        1
    ],
    [
        0,
        80,
        40,
        0,
        8,
        1
    ],
    [
        100,
        50,
        40,
        0,
        15,
        1
    ],
    [
        100,
        0,
        50,
        0,
        15,
        1
    ],
    [
        90,
        0,
        45,
        0,
        16,
        1
    ],
    [
        55,
        0,
        10,
        0,
        9,
        1
    ],
    [
        80,
        70,
        0,
        0,
        12,
        1
    ],
    [
        120,
        90,
        40,
        0,
        14,
        2
    ],
    [
        150,
        0,
        75,
        0,
        25,
        2
    ],
    [
        130,
        60,
        50,
        0,
        18,
        2
    ],
    [
        150,
        120,
        60,
        20,
        22,
        3
    ],
    [
        200,
        100,
        140,
        50,
        28,
        4
    ],
    [
        150,
        0,
        110,
        0,
        26,
        2
    ],
    [
        80,
        0,
        70,
        0,
        15,
        1
    ],
    [
        120,
        60,
        40,
        0,
        16,
        2
    ],
    [
        95,
        90,
        55,
        0,
        15,
        2
    ]
];
const needs = [
    [],
    [
        [
            1,
            1
        ]
    ],
    [
        [
            2,
            2
        ],
        [
            3,
            1
        ]
    ],
    [
        [
            8,
            2
        ],
        [
            4,
            2
        ]
    ],
    [
        [
            12,
            3
        ],
        [
            10,
            2
        ]
    ]
];
const stats = [
    [
        10,
        6,
        30,
        1,
        12
    ],
    [
        14,
        3,
        19,
        1,
        9
    ],
    [
        17,
        5,
        35,
        1.6,
        17
    ],
    [
        23,
        2,
        40,
        0.6,
        26
    ]
];
const legacyOffset = [
    160,
    192
], mapRevision = 2, size = 512, riverX = 58 + legacyOffset[0], seed = 619;
const legacyPoint = (p)=>[
        p[0] + legacyOffset[0],
        p[1] + legacyOffset[1]
    ];
const home = legacyPoint([
    60,
    60
]), first = legacyPoint([
    63,
    60
]), starterWood = legacyPoint([
    61,
    59
]);
const capital = [
    size / 2,
    size / 2
];
const imperialWidth = 1600, imperialBaseOffset = 240, imperialHeight = imperialWidth * 2 / 3;
const imperialBounds = {
    left: -1120,
    right: 1120,
    top: -1200,
    bottom: 560
};
const imperialShield = {
    rx: 970,
    ry: 660,
    cy: -270
};
const worldZoomMin = .003, worldZoomMax = 4.5;
const sum = (a)=>a.reduce((x, y)=>x + y, 0), zero = ()=>[
        0,
        0,
        0,
        0
    ], same = (a, b)=>String(a) == String(b);
function hash(x, y, s = seed) {
    let n = Math.imul(x + 731, 374761393) ^ Math.imul(y + s, 668265263);
    n = Math.imul(n ^ n >>> 13, 1274126177);
    return (n ^ n >>> 16) >>> 0;
}
function terrainHash(x, y) {
    return hash(x - legacyOffset[0], y - legacyOffset[1]);
}
function capitalDistrict(p) {
    const [u, v] = project([
        p[0] - capital[0],
        p[1] - capital[1]
    ]);
    return u >= imperialBounds.left && u <= imperialBounds.right && v >= imperialBounds.top && v <= imperialBounds.bottom;
}
function inRealm(p) {
    return Array.isArray(p) && p.length === 2 && p.every((n)=>Number.isInteger(n) && n >= 0 && n < size);
}
function roadRow(y) {
    return y % 6 === 0;
}
function visualRiverPoint(v) {
    const a = Math.sin(v * Math.PI / 6);
    const bend = a * 25 + Math.sin(v * Math.PI / 3) * 8 + a * a * (13 * Math.sin(v * .21) + 7 * Math.sin(v * .093 + 1));
    const [x, y] = project([
        riverX,
        v
    ]);
    return [
        x + bend,
        y + bend * 1.3
    ];
}
function tile([x, y]) {
    if (!inRealm([
        x,
        y
    ])) return {
        name: "Fronteira do reino",
        k: 9,
        l: 0
    };
    if (capitalDistrict([
        x,
        y
    ])) return {
        name: same([
            x,
            y
        ], capital) ? "Capital Imperial" : "Campo protetor imperial",
        k: 6,
        l: 5
    };
    let h = terrainHash(x, y), k = h % 31, l = 1 + h % 5;
    let bot = seats.findIndex((a)=>a[0] === x && a[1] === y);
    if (bot >= 0) return {
        name: bot === 0 && peerName ? peerName : rivals[bot] + ' · IA',
        k: 8,
        l: 1
    };
    if (same([
        x,
        y
    ], home)) return {
        name: 'Valedouro',
        k: -1,
        l: 1
    };
    if (same([
        x,
        y
    ], first)) return {
        name: 'Acampamento',
        k: 4,
        l: 1
    };
    if (x === riverX && !roadRow(y)) return {
        name: 'Rio',
        k: 7,
        l: 1
    };
    if (same([
        x,
        y
    ], starterWood)) k = 0;
    return {
        name: [
            'Floresta',
            'Plantação de trigo',
            'Pedreira',
            'Mina de ferro',
            'Acampamento',
            'Fortaleza'
        ][k] || (x === riverX && !roadRow(y) ? 'Rio' : x === riverX ? 'Ponte' : 'Terreno livre'),
        k: k < 6 ? k : 7,
        l
    };
}
function project([x, y]) {
    return [
        (x - y) * 80,
        (x + y) * 40
    ];
}
function inverse(x, y) {
    return [
        Math.round(x / 160 + y / 80),
        Math.round(y / 80 - x / 160)
    ];
}
const quests = [
    'Construa a serraria',
    'Recolha a madeira',
    'Evolua o castelo para o nível 2',
    'Treine 10 soldados de infantaria',
    'Vença o acampamento próximo',
    'Aguarde o retorno',
    'Construa o hospital',
    'Cure os feridos',
    'Envie outra expedição'
];
const rivals = [
    'Alda',
    'Rui',
    'Iara',
    'Dinis',
    'Maura',
    'Raul',
    'Cora',
    'Enzo',
    'Nara',
    'Gil',
    'Elisa',
    'Bento'
];
const seats = [
    [
        56,
        61
    ],
    [
        62,
        56
    ],
    [
        59,
        66
    ],
    [
        66,
        62
    ],
    [
        53,
        53
    ],
    [
        71,
        55
    ],
    [
        72,
        71
    ],
    [
        51,
        68
    ],
    [
        44,
        75
    ],
    [
        79,
        48
    ],
    [
        40,
        40
    ],
    [
        81,
        81
    ]
].map(legacyPoint);
const profiles = [
    'Agricultor',
    'Defensivo',
    'Expansionista',
    'Oportunista'
];
const gridCount = 104, cellX = 32, cellY = 20, terrainW = 7800, terrainH = 4900;
const cityMid = gridCount / 2, CITY_LAYOUT_REVISION = 4, oldGridCount = 26, oldShift = (gridCount - oldGridCount) / 2;
const parcelSizes = [
    5,
    2,
    3,
    2,
    2,
    2,
    2,
    1,
    3,
    2,
    2,
    3,
    2,
    2,
    2,
    1
];
const parcelName = (i)=>i === 0 ? 'Salão do trono' : i === 12 ? 'Perímetro defensivo' : [
        '',
        'Pequena',
        'Média',
        'Grande'
    ][parcelSizes[i]] || 'Grande';
const cityOutline = [
    [
        18,
        7
    ],
    [
        42,
        7
    ],
    [
        42,
        10
    ],
    [
        60,
        10
    ],
    [
        60,
        16
    ],
    [
        70,
        16
    ],
    [
        70,
        30
    ],
    [
        76,
        30
    ],
    [
        76,
        50
    ],
    [
        69,
        50
    ],
    [
        69,
        67
    ],
    [
        57,
        67
    ],
    [
        57,
        74
    ],
    [
        34,
        74
    ],
    [
        34,
        70
    ],
    [
        17,
        70
    ],
    [
        17,
        61
    ],
    [
        7,
        61
    ],
    [
        7,
        45
    ],
    [
        11,
        45
    ],
    [
        11,
        27
    ],
    [
        18,
        27
    ]
].map((p)=>p.map((v)=>Math.round(cityMid + (v - 40) * 1.34)));
const gateCorner = [
    69,
    67
].map((v)=>Math.round(cityMid + (v - 40) * 1.34)), cityBridges = [
    20,
    37,
    54,
    70,
    88
], cityPond = [
    cityMid + 15.5,
    cityMid - 11.5
];
function cityDistrict(level) {
    return Math.max(0, Math.min(15, Math.floor((Math.max(1, Number(level) || 1) - 1) * 15 / 39)));
}
function cityRadius(level) {
    return 17 + Math.floor(34 * cityDistrict(level) / 15);
}
function cityBounds(level) {
    const r = cityRadius(level) + 5;
    return {
        lo: Math.max(3, cityMid - r),
        hi: Math.min(gridCount - 3, cityMid + r),
        r
    };
}
function nextCityUnlock(level) {
    return level >= 40 ? null : 1 + Math.ceil((cityDistrict(level) + 1) * 39 / 15);
}
function parcelPoint(u, v) {
    return [
        (u - v) * cellX - 55,
        (u + v - gridCount) * cellY
    ];
}
function parcelInverse(x, y) {
    const a = (x + 55) / cellX, b = y / cellY + gridCount;
    return [
        (a + b) / 2,
        (b - a) / 2
    ];
}
function pointInCity(u, v) {
    let inside = false;
    for(let i = 0, j = cityOutline.length - 1; i < cityOutline.length; j = i++){
        const [a, b] = cityOutline[i], [c, d] = cityOutline[j];
        if (b > v !== d > v && u < (c - a) * (v - b) / (d - b) + a) inside = !inside;
    }
    return inside;
}
function cityInside(u, v) {
    return [
        [
            -.75,
            -.75
        ],
        [
            .75,
            -.75
        ],
        [
            -.75,
            .75
        ],
        [
            .75,
            .75
        ]
    ].every(([a, b])=>pointInCity(u + a, v + b));
}
function cityStreamU(v) {
    return cityMid - 17.6 + 2.6 * Math.sin((v - 8) * .14) + 1.25 * Math.sin(v * .31);
}
function cityStreamHalf(v) {
    return .68 + .18 * (1 + Math.sin(v * .21 + .2));
}
function cityWater(u, v) {
    return Math.abs(u - cityStreamU(v)) < cityStreamHalf(v) + .7 || ((u - cityPond[0]) / 3.1) ** 2 + ((v - cityPond[1]) / 2.5) ** 2 < 1;
}
function cityCrossing(u, v) {
    return cityBridges.some((b)=>Math.abs(v - b) <= .5) && Math.abs(u - cityStreamU(v)) < cityStreamHalf(v) + 1.4;
}
function cityMeasure(u, v) {
    const a = u - cityMid, b = v - (cityMid - 1), t = Math.atan2(b, a);
    return Math.hypot(a, b) / (1 + .11 * Math.sin(3 * t + .65) + .065 * Math.cos(5 * t - 1) + .045 * Math.sin(8 * t + .3));
}
const cityGroundCells = [], cityRevealThresholds = [];
for(let u = 0; u < gridCount; u++)for(let v = 0; v < gridCount; v++){
    if (cityInside(u + .5, v + .5) && !cityWater(u + .5, v + .5)) cityGroundCells.push({
        u,
        v,
        d: cityMeasure(u + .5, v + .5)
    });
}
const cityDistances = cityGroundCells.map((p)=>p.d).sort((a, b)=>a - b);
const initialGround = Math.min(cityDistances.length - 16, Math.max(1050, Math.floor(cityDistances.length * .17)));
for(let d = 0; d <= 15; d++)cityRevealThresholds.push(d === 15 ? Math.max(...cityDistances) + 2 : cityDistances[Math.min(cityDistances.length - 1, Math.floor(initialGround + (cityDistances.length - 1 - initialGround) * d / 15))] + .00001);
function cityRevealRadius(level) {
    return cityRevealThresholds[cityDistrict(level)];
}
function cityVisible(u, v, level) {
    return level >= 40 || cityMeasure(u, v) <= cityRevealRadius(level);
}
const cityBuildMask = new Uint8Array(gridCount * gridCount).fill(255), cityWalkMask = new Uint8Array(gridCount * gridCount).fill(255), cityLotsByDistrict = Array(16).fill(0);
function unlockDistrict(d) {
    const i = cityRevealThresholds.findIndex((r)=>d <= r);
    return i < 0 ? 15 : i;
}
for(let u = 0; u < gridCount; u++)for(let v = 0; v < gridCount; v++){
    const a = u + .5, b = v + .5, key = u * gridCount + v;
    if (!cityInside(a, b)) continue;
    const dist = unlockDistrict(cityMeasure(a, b)), water = cityWater(a, b);
    if (!water) {
        cityBuildMask[key] = dist;
        for(let l = dist; l < 16; l++)cityLotsByDistrict[l]++;
    }
    if (!water || cityCrossing(a, b)) cityWalkMask[key] = dist;
}
function cityCell(u, v, level = 40, walk = false) {
    if (!Number.isInteger(u) || !Number.isInteger(v) || u < 0 || v < 0 || u >= gridCount || v >= gridCount) return false;
    return (walk ? cityWalkMask : cityBuildMask)[u * gridCount + v] <= cityDistrict(level);
}
function parcelGround(u, v, level = 40) {
    return cityCell(u, v, level);
}
function cityWalkable(u, v, level = 40) {
    return cityCell(u, v, level, true);
}
function cityUnlockedLots(level) {
    return cityLotsByDistrict[cityDistrict(level)];
}
function requiredCityLevel(u, v) {
    if (!parcelGround(u, v, 40)) return null;
    if (parcelGround(u, v, 1)) return 1;
    for(let l = 12; l <= 40; l += 2)if (parcelGround(u, v, l)) return l;
    return null;
}
function parcelCells(i, p) {
    const out = [], n = parcelSizes[i];
    for(let a = 0; a < n; a++)for(let b = 0; b < n; b++)out.push([
        p[0] + a,
        p[1] + b
    ]);
    return out;
}
function parcelActive(s, i) {
    return s.levels[i] > 0 || s.jobs.some((j)=>j.kind === 'build' && j.i === i);
}
const desiredSites = [
    [
        -55,
        -128
    ],
    [
        -330,
        100
    ],
    [
        250,
        -128
    ],
    [
        -330,
        -175
    ],
    [
        290,
        -285
    ],
    [
        -245,
        335
    ],
    [
        255,
        335
    ],
    [
        430,
        110
    ],
    [
        -55,
        -340
    ],
    [
        -515,
        35
    ],
    [
        -370,
        230
    ],
    [
        390,
        240
    ],
    [
        -55,
        325
    ],
    [
        -360,
        -350
    ],
    [
        -440,
        -190
    ],
    [
        110,
        160
    ]
];
const parcelDefaults = desiredSites.map(([x, y], i)=>parcelInverse(x, y).map((v)=>Math.round(v - parcelSizes[i] / 2)));
const throneLot = parcelDefaults[0];
function parcelFit(s, i, p) {
    if (!Array.isArray(p) || p.length !== 2 || !p.every(Number.isInteger) || !Number.isInteger(i) || i < 0 || i >= parcelSizes.length) return false;
    if (i === 0 && (p[0] !== throneLot[0] || p[1] !== throneLot[1])) return false;
    const cells = parcelCells(i, p);
    if (!cells.every(([u, v])=>parcelGround(u, v, s.levels[0]))) return false;
    return !s.layout.some((q, k)=>k !== i && q && parcelActive(s, k) && cells.some(([u, v])=>u >= q[0] && v >= q[1] && u < q[0] + parcelSizes[k] && v < q[1] + parcelSizes[k]));
}
function suggestParcel(s, i, preferred = parcelDefaults[i]) {
    if (i === 0) return parcelFit(s, 0, throneLot) ? throneLot.slice() : null;
    const n = parcelSizes[i], p = preferred.map((v)=>Math.max(0, Math.min(gridCount - n, Math.round(v))));
    if (parcelFit(s, i, p)) return p;
    let best = null, dist = Infinity;
    for(let u = 0; u <= gridCount - n; u++)for(let v = 0; v <= gridCount - n; v++){
        const d = (u - p[0]) ** 2 + (v - p[1]) ** 2;
        if (d < dist && parcelFit(s, i, [
            u,
            v
        ])) {
            dist = d;
            best = [
                u,
                v
            ];
        }
    }
    return best;
}
function legacyGround(u, v) {
    if (!Number.isInteger(u) || !Number.isInteger(v) || u < 0 || v < 0 || u >= 26 || v >= 26) return false;
    return [
        [
            u,
            v
        ],
        [
            u + 1,
            v
        ],
        [
            u,
            v + 1
        ],
        [
            u + 1,
            v + 1
        ]
    ].every(([a, b])=>{
        const x = (a - b) * cellX - 55, y = (a + b - 26) * cellY;
        return x >= -385 && x <= 280 && Math.abs(y) <= 490 && (Math.abs(y) < 380 || x >= -235 && x <= 155);
    });
}
function legacyWardGround(u, v, level) {
    const r = 14 + Math.floor(24 * cityDistrict(level) / 15), lo = 40 - r, hi = 40 + r;
    return u >= lo + 1 && v >= lo + 1 && u < hi - 1 && v < hi - 1;
}
function migrateCityLayout(s) {
    if (s.layout === undefined || s.cityLayoutRevision === CITY_LAYOUT_REVISION) return false;
    const rev = s.cityLayoutRevision;
    if (![
        undefined,
        2,
        3
    ].includes(rev) || !Array.isArray(s.layout) || s.layout.length !== names.length) throw Error('SAVE');
    const oldSizes = [
        rev === 2 || rev === 3 ? 5 : 3,
        ...parcelSizes.slice(1)
    ], old = s.layout.map((p)=>Array.isArray(p) ? p.slice() : p), seen = new Set();
    oldSizes[13] = 1;
    for(let i = 0; i < old.length; i++){
        const p = old[i];
        if (!parcelActive(s, i)) {
            if (p !== null) throw Error('SAVE');
            continue;
        }
        if (!Array.isArray(p) || p.length !== 2 || !p.every(Number.isInteger)) throw Error('SAVE');
        for(let a = 0; a < oldSizes[i]; a++)for(let b = 0; b < oldSizes[i]; b++){
            const u = p[0] + a, v = p[1] + b, key = u + ',' + v;
            if (!(rev === 3 ? legacyWardGround(u, v, s.levels[0]) : legacyGround(u, v)) || seen.has(key)) throw Error('SAVE');
            seen.add(key);
        }
    }
    const next = Array(names.length).fill(null), copy = {
        ...s,
        layout: next
    };
    next[0] = suggestParcel(copy, 0);
    if (!next[0]) throw Error('SAVE');
    const moved = [];
    for(let i = 1; i < old.length; i++)if (old[i]) {
        const p = old[i].map((v)=>v + (rev === 3 ? cityMid - 40 : oldShift));
        if (parcelFit(copy, i, p)) next[i] = p;
        else moved.push([
            i,
            p
        ]);
    }
    for (const [i, p] of moved){
        next[i] = suggestParcel(copy, i, p);
        if (!next[i]) throw Error('SAVE');
    }
    if (!validLayout(copy)) throw Error('SAVE');
    s.layout = next;
    s.cityLayoutRevision = CITY_LAYOUT_REVISION;
    return true;
}
function ensureLayout(s) {
    if (s.layout !== undefined) return migrateCityLayout(s);
    s.layout = Array(names.length).fill(null);
    for(let i = 0; i < names.length; i++)if (parcelActive(s, i)) {
        s.layout[i] = suggestParcel(s, i);
        if (!s.layout[i]) throw Error('SAVE');
    }
    s.cityLayoutRevision = CITY_LAYOUT_REVISION;
    return true;
}
function validLayout(s) {
    if (s.layout === undefined) return true;
    return Array.isArray(s.layout) && s.layout.length === names.length && s.layout.every((p, i)=>parcelActive(s, i) ? parcelFit(s, i, p) : p === null);
}
function cityGatePoint(level) {
    return parcelPoint(...gateCorner);
}
function buildingPosition(s, i) {
    if (!s.layout || !s.layout[i]) return i === 0 && s.levels[0] === 1 ? [
        0,
        -25
    ] : plots[i];
    if (i === 12) return cityGatePoint(s.levels[0]);
    const [u, v] = s.layout[i], n = parcelSizes[i];
    return parcelPoint(u + n * .82, v + n * .82);
}
const flags = [
    'Âmbar',
    'Ébano',
    'Granito',
    'Aurora',
    'Safira',
    'Cedro',
    'Argila',
    'Marfim'
];
function fiefName(p) {
    return 'Forte de ' + flags[terrainHash(p[0], p[1]) % flags.length];
}
function estates() {
    return {
        lands: [],
        treaty: null,
        tributes: zero(),
        honor: 0,
        requests: [],
        notices: [],
        taken: 0
    };
}
function owner(w, p) {
    return governors(w).find((b)=>b.estates.lands.some((d)=>same(d.p, p)));
}
function fortGuard(w, p) {
    let d = owner(w, p)?.estates.lands.find((v)=>same(v.p, p));
    let a = guard(p);
    if (d) a[0] += d.rank * 6;
    return a;
}
function territoryLimit(b) {
    return 1 + Math.floor((b.levels[0] - 1) / 4) + Math.floor((b.levels[14] || 0) / 5);
}
function fortifyCost(f) {
    return [
        480,
        0,
        360,
        120
    ].map((v)=>Math.round(v * (1 + .4 * (tile(f.p).l - 1)) * (f.rank + 1) ** 1.4));
}
function fortYield(d) {
    let l = tile(d.p).l + d.rank;
    return [
        80,
        60,
        40,
        20
    ].map((n)=>n * l);
}
function taxes(b, t, legacy = false) {
    let total = b.estates.tributes.slice();
    for (let d of b.estates.lands)fortYield(d).forEach((v, k)=>total[k] += Math.min(Math.max(0, t - d.since), legacy ? Infinity : ECONOMY.fortHours * 3600000) * v);
    return total;
}
function accrue(b, t) {
    b.estates.tributes = taxes(b, t);
    for (let d of b.estates.lands)d.since = t;
}
function inform(b, t, kind, p) {
    b.estates.notices.unshift({
        t,
        kind,
        p
    });
    b.estates.notices.length = Math.min(25, b.estates.notices.length);
    b.v++;
}
function pact(a, b, t) {
    let x = a.estates.treaty;
    return x && same(x.p, b.base) && x.until > t;
}
function protectedFort(w, b, p) {
    let d = owner(w, p);
    return !!d && (b === d || allied(b, d) || pact(b, d, w.t));
}
function annex(w, b, j) {
    check(tile(j.p).k === 5 && !capitalDistrict(j.p), 'IMPERIAL_SHIELD');
    if (b.estates.lands.length >= territoryLimit(b)) return false;
    let old = owner(w, j.p);
    if (old) {
        accrue(old, w.t);
        old.estates.lands = old.estates.lands.filter((d)=>!same(d.p, j.p));
        inform(old, w.t, 'Perda de território', j.p);
    }
    b.estates.lands.push({
        p: j.p.slice(),
        since: w.t,
        rank: 0
    });
    b.estates.taken++;
    j.conquest = true;
    inform(b, w.t, 'Conquista', j.p);
    return true;
}
function askHelp(w, b) {
    if (b.region.clan < 0) return;
    let e = b.estates;
    e.requests = e.requests.filter((m)=>m.end > b.t);
    if (e.requests.length || b.r[0] > cap(b) * 0.95) return;
    e.requests.push({
        id: ++b.id,
        end: b.t + 600000
    });
}
function frontierOrder(w, b, type, i, p, n) {
    let e = b.estates, d = town(w, p);
    switch(type){
        case 'tax':
            {
                accrue(b, b.t);
                let due = e.tributes.map((v)=>Math.floor(v / 3600000));
                check(sum(due) > 0, 'EMPTY');
                due.forEach((v, i)=>e.tributes[i] -= v * 3600000);
                credit(b, due, 'Renda dos territórios');
                break;
            }
        case 'fortify':
            {
                let f = e.lands.find((f)=>same(f.p, p));
                check(f && f.rank < 3);
                spend(b, fortifyCost(f), 'Fortificação');
                accrue(b, b.t);
                f.rank++;
                break;
            }
        case 'pact':
            {
                check(d && d !== b && !d.human && !allied(b, d) && b.levels[14] > 0, 'REQUIREMENT');
                check(![
                    d,
                    b
                ].some((x)=>x.estates.treaty?.until > w.t), 'TREATY');
                check(![
                    d,
                    b
                ].some((x)=>x.jobs.some((j)=>j.action === 'raid' && j.kind === 'out' && same(j.p, x === b ? d.base : b.base))), 'TREATY');
                spend(b, [
                    0,
                    120,
                    0,
                    25
                ], 'Tratado');
                let until = w.t + 1800000 * b.levels[14];
                b.estates.treaty = {
                    p: d.base,
                    until
                };
                d.estates.treaty = {
                    p: b.base,
                    until
                };
                inform(d, w.t, 'Tratado de paz', b.base);
                break;
            }
        case 'supply':
            {
                check(d && d !== b && allied(b, d) && d.estates.requests.some((x)=>x.id === i && x.end > w.t), 'EXPIRED');
                let cost = [
                    60,
                    40,
                    0,
                    0
                ];
                spend(b, cost, 'Ajuda diplomática');
                credit(d, cost, 'Suprimentos aliados');
                d.estates.requests = d.estates.requests.filter((x)=>x.id !== i);
                e.honor++;
                b.boost = Math.min(itemLimit, b.boost + 1);
                d.v++;
                break;
            }
        default:
            throw Error('INVALID');
    }
}
function validEstate(b) {
    const e = b.estates, n = (x)=>Number.isSafeInteger(x) && x >= 0, point = (p)=>Array.isArray(p) && p.length === 2 && p.every((v)=>n(v) && v < size);
    return !!e && n(e.honor) && n(e.taken) && Array.isArray(e.tributes) && e.tributes.length === 4 && e.tributes.every(n) && Array.isArray(e.lands) && e.lands.every((d)=>point(d.p) && tile(d.p).k === 5 && n(d.since) && n(d.rank) && d.rank <= 3) && Array.isArray(e.requests) && e.requests.every((m)=>n(m.end) && n(m.id)) && Array.isArray(e.notices) && e.notices.every((m)=>point(m.p) && n(m.t) && typeof m.kind === 'string') && (!e.treaty || point(e.treaty.p) && n(e.treaty.until));
}
const clans = [
    'Lobos do Norte',
    'Sóis do Vale'
], day = 86400000;
function district(t) {
    return {
        xp: zero(),
        talents: zero(),
        gear: zero(),
        loan: 0,
        reserved: 0,
        shield: t + day,
        breach: 0,
        peace: 0,
        clan: -1,
        joined: 0,
        points: [
            0,
            0
        ],
        gift: 0,
        wins: 0,
        raids: 0,
        support: 0,
        dispatches: 0
    };
}
function migrate(w) {
    if (w?.schema === 1 && Array.isArray(w.bots)) {
        for (let [i, b] of [
            w,
            ...w.bots
        ].entries()){
            if (b.schema !== 1) throw Error('SAVE');
            b.cup = season(b.start + Math.floor((b.t - b.start) / cycle) * cycle);
            if (b.t - b.cup.start >= finalBell) b.cup.done = true;
            b.region = district(b.start);
            b.schema = 2;
            if (i) {
                b.region.clan = (i - 1) % 2;
                b.region.shield = 0;
            }
        }
    }
    if (w?.schema === 2 && Array.isArray(w.bots)) {
        for (let b of [
            w,
            ...w.bots
        ]){
            if (b.schema !== 2 || b.levels.length !== 14) throw Error('SAVE');
            b.human = false;
            b.levels.push(0, 0);
            b.estates = estates();
            b.schema = 3;
        }
    }
    if (w && Array.isArray(w.bots)) {
        const missing = w.court === undefined;
        for (const b of [
            w,
            ...w.bots
        ]){
            if (b.cup && b.cup.lastDispatch === undefined) b.cup.lastDispatch = Array(13).fill(0);
            if (b.cup && b.cup.events === undefined) b.cup.events = [];
            if (b.imperialHistory === undefined) {
                b.imperialHistory = [];
                if (b === w && b.cup?.done) archiveCup(w);
            }
            if (b.court === undefined) b.court = courtState();
            if (b.royalRole === undefined) b.royalRole = -1;
            if (b.stockCarry === undefined && Array.isArray(b.stock)) {
                b.stockCarry = b.stock.map((v)=>Math.round((v - Math.floor(v)) * 10));
                b.stock = b.stock.map((v, i)=>Math.floor(v) + Math.floor(b.stockCarry[i] / 10));
                b.stockCarry = b.stockCarry.map((v)=>v % 10);
            }
            if (b.inventory === undefined) b.inventory = {};
            if (b.audit === undefined) b.audit = [];
            if (b.dailyNext === undefined) b.dailyNext = b.t + day;
            if (b.dailyStep === undefined) b.dailyStep = 0;
            if (b.strategy === undefined) b.strategy = strategyState(b.t);
            if (b.activity === undefined) b.activity = activityState(b.t, b.levels[0]);
            else migrateActivity(b);
            if (b.lordXP === undefined) b.lordXP = legacyLordXP(b);
            if (b.lordClaimed === undefined) b.lordClaimed = 0;
            migrateCityLayout(b);
            ensureBeacon(b);
        }
        if (w.mapRevision === undefined) migrateRealmCoordinates(w);
        for (const b of [
            w,
            ...w.bots
        ])if (b.economyRevision === undefined) {
            b.estates.tributes = taxes(b, b.t, true);
            for (const f of b.estates.lands)f.since = b.t;
            b.economyRevision = ECONOMY.revision;
            if (w.pioneer && b !== w && !b.human) b.pioneer = true;
        }
        if (missing && w.cup.done && w.cup.winner >= 0) crownCourt(w, w.cup.winner);
    }
    return w;
}
function segmentImperial(a, b) {
    if (capitalDistrict(a) || capitalDistrict(b)) return true;
    const [cx, cy] = project(capital), [ax, ay] = project(a), [bx, by] = project(b);
    let lo = 0, hi = 1;
    for (const [v, d, min, max] of [
        [
            ax - cx,
            bx - ax,
            imperialBounds.left,
            imperialBounds.right
        ],
        [
            ay - cy,
            by - ay,
            imperialBounds.top,
            imperialBounds.bottom
        ]
    ]){
        if (!d) {
            if (v < min || v > max) return false;
            continue;
        }
        const t1 = (min - v) / d, t2 = (max - v) / d;
        lo = Math.max(lo, Math.min(t1, t2));
        hi = Math.min(hi, Math.max(t1, t2));
        if (lo > hi) return false;
    }
    return true;
}
function detourImperial(stops) {
    const [cx, cy] = project(capital), padding = 240;
    const corners = [
        [
            imperialBounds.left - padding,
            imperialBounds.top - padding
        ],
        [
            imperialBounds.right + padding,
            imperialBounds.top - padding
        ],
        [
            imperialBounds.left - padding,
            imperialBounds.bottom + padding
        ],
        [
            imperialBounds.right + padding,
            imperialBounds.bottom + padding
        ]
    ].map(([x, y])=>inverse(cx + x, cy + y));
    const result = [
        stops[0]
    ];
    for(let j = 1; j < stops.length; j++){
        const a = stops[j - 1], b = stops[j];
        if (!segmentImperial(a, b) || capitalDistrict(a) || capitalDistrict(b)) {
            result.push(b);
            continue;
        }
        const nodes = [
            a,
            b,
            ...corners
        ], dist = nodes.map(()=>Infinity), prev = nodes.map(()=>-1), seen = new Set();
        dist[0] = 0;
        for(let k = 0; k < nodes.length; k++){
            const i = nodes.map((_, i)=>i).filter((i)=>!seen.has(i)).sort((a, b)=>dist[a] - dist[b])[0];
            if (!Number.isFinite(dist[i])) break;
            if (i === 1) break;
            seen.add(i);
            nodes.forEach((q, n)=>{
                if (!seen.has(n) && n !== i && !segmentImperial(nodes[i], q)) {
                    const d = dist[i] + distance(nodes[i], q);
                    if (d < dist[n]) {
                        dist[n] = d;
                        prev[n] = i;
                    }
                }
            });
        }
        let path = [], i = 1;
        if (prev[i] >= 0) {
            while(i > 0){
                path.unshift(nodes[i]);
                i = prev[i];
            }
            result.push(...path);
        } else result.push(b);
    }
    return result;
}
function migrateRealmCoordinates(w) {
    const all = governors(w), relocated = new Map(), reserved = new Set();
    const oldCoord = (p)=>Array.isArray(p) && p.length === 2 && p.every((n)=>Number.isInteger(n) && n >= 0 && n < 128);
    if (!all.every((b)=>oldCoord(b.base))) throw Error('SAVE');
    const moved = (p)=>{
        if (!oldCoord(p)) throw Error('SAVE');
        return legacyPoint(p);
    };
    for (const b of all)for (const f of b.estates.lands)reserved.add(String(moved(f.p)));
    for (const b of all)for (const f of b.estates.lands){
        const q = moved(f.p);
        if (tile(q).k === 5) continue;
        const level = 1 + terrainHash(...q) % 5;
        let replacement = null;
        for(let r = 1; r <= 80 && !replacement; r++){
            const candidates = [];
            for(let x = q[0] - r; x <= q[0] + r; x++)for(let y = q[1] - r; y <= q[1] + r; y++){
                if (Math.max(Math.abs(x - q[0]), Math.abs(y - q[1])) !== r) continue;
                const p = [
                    x,
                    y
                ], t = tile(p);
                if (t.k === 5 && t.l === level && !reserved.has(String(p))) candidates.push(p);
            }
            candidates.sort((a, b)=>distance(a, q) - distance(b, q) || a[0] - b[0] || a[1] - b[1]);
            replacement = candidates[0];
        }
        if (!replacement) throw Error('SAVE');
        relocated.set(String(f.p), replacement);
        reserved.add(String(replacement));
    }
    const location = (p)=>relocated.get(String(p)) || moved(p);
    for (const b of all){
        if (b.mapRevision !== undefined) throw Error('SAVE');
        b.base = moved(b.base);
        const oldFortNotices = [];
        for (const f of b.estates.lands){
            const old = f.p;
            f.p = location(old);
            if (relocated.has(String(old))) oldFortNotices.push(f.p);
        }
        if (b.estates.treaty) b.estates.treaty.p = moved(b.estates.treaty.p);
        b.estates.notices.forEach((n)=>n.p = location(n.p));
        for (const p of oldFortNotices)inform(b, b.t, 'Fortaleza realocada pela expansão imperial', p);
        b.fav = b.fav.map((p)=>same(p, [
                64,
                64
            ]) ? capital.slice() : location(p)).filter((p, i, a)=>a.findIndex((o)=>same(o, p)) === i);
        const used = {};
        for (const [key, t] of Object.entries(b.used)){
            const p = location(key.split(',').map(Number));
            if (!capitalDistrict(p)) used[String(p)] = t;
        }
        b.used = used;
        for (const j of [
            ...b.jobs,
            ...b.mail
        ]){
            if (j.partner) j.partner = moved(j.partner);
            if (j.previous) j.previous = String(moved(j.previous.split(',').map(Number)));
            if (j.p) {
                j.p = j.action === 'capital' ? capital.slice() : location(j.p);
                if (j.route) j.route = route(j.p, b.base);
            }
        }
        b.mapRevision = mapRevision;
        b.v++;
    }
}
function route(p, base = home) {
    let stops = [
        base
    ];
    if ((base[0] - riverX) * (p[0] - riverX) < 0) {
        let best = Infinity, y = 0, d = base[0] > riverX ? 1 : -1;
        for(let n = 0; n < size; n += 6){
            let cost = distance([
                riverX + d,
                n
            ], base) + distance([
                riverX - d,
                n
            ], p);
            if (cost < best) {
                y = n;
                best = cost;
            }
        }
        stops.push([
            riverX + d,
            y
        ], [
            riverX - d,
            y
        ]);
    }
    stops.push(p);
    if (!capitalDistrict(p)) stops = detourImperial(stops);
    let weight = [], len = 0;
    for(let k = 1; k < stops.length; k++){
        let a = stops[k - 1], b = stops[k], dist = distance(b, a), road = a[1] === b[1] && a[1] % 6 === 0;
        let terrain = [
            0,
            2,
            3
        ].includes(tile(b).k) ? 1.18 : 1;
        len += dist;
        weight.push(dist * (road && !same(p, first) ? 3 : 4) * terrain);
    }
    return {
        stops,
        weight,
        len
    };
}
function travel(p, a, base = home) {
    return Math.max(1, Math.ceil(sum(route(p, base).weight) / Math.min(...a.map((n, i)=>n ? stats[i][3] : 2))));
}
function town(w, p) {
    return [
        w,
        ...w.bots
    ].find((b)=>same(p, b.base));
}
let peerName = '';
function lord(p) {
    if (peerName && same(p, seats[0])) return peerName;
    return same(p, home) ? peerName === 'Valedouro' ? 'Altamar' : 'Valedouro' : rivals[seats.findIndex((a)=>same(a, p))] + ' · IA';
}
function allied(a, b) {
    return a.region.clan >= 0 && a.region.clan === b.region.clan;
}
function safeUntil(b) {
    return Math.max(b.region.shield, b.region.peace);
}
function reserve(b) {
    return b.pioneer && b.levels[4] >= 5 ? Math.floor(cap(b) * .45) : 250 * b.levels[4];
}
function hpWall(b) {
    return Math.max(0, 100 * b.levels[12] - b.region.breach);
}
function wallBonus(b) {
    return Math.ceil(hpWall(b) / 40);
}
function freeBeds(b) {
    return Math.max(0, beds(b) - b.region.reserved - sum(b.hurt) - sum(b.jobs.flatMap((j)=>j.wounds || (j.kind === 'heal' ? j.a : []))));
}
function harm(b, a, left) {
    let free = freeBeds(b), w = zero(), loss = zero();
    for(let i = 0; i < 4; i++){
        let n = a[i] - left[i];
        w[i] = Math.min(free, Math.ceil(0.75 * n));
        free -= w[i];
        loss[i] = n - w[i];
        b.dead[i] += loss[i];
    }
    return {
        w,
        loss
    };
}
function spend(b, d, cause) {
    check(d.every((v, i)=>b.r[i] >= v), 'INSUFFICIENT_RESOURCES');
    book(b, d.map((v)=>-v), cause);
}
function repairCost(b) {
    let n = b.region.breach;
    return [
        Math.ceil(n / 2),
        0,
        Math.ceil(n / 3),
        0
    ];
}
function clanLevel(w, c) {
    return c < 0 ? 0 : Math.min(5, Math.floor(w.region.points[c] / 4));
}
function regionOrder(s, type, i, w) {
    let r = s.region, c = r.clan;
    switch(type){
        case 'talent':
            check(Number.isInteger(i) && i >= 0 && i < 3 && r.talents[i] < talentLimit(s) && r.xp[i] >= talentXP(1 + r.talents[i]));
            r.talents[i]++;
            break;
        case 'gear':
            check(Number.isInteger(i) && i >= 0 && i < 3 && !r.gear[i]);
            spend(s, [
                80,
                0,
                0,
                40
            ], 'Equipamento');
            r.gear[i] = 1;
            break;
        case 'repair':
            check(r.breach > 0);
            spend(s, repairCost(s), 'Reparo');
            r.breach = 0;
            break;
        case 'join':
            check([
                0,
                1
            ].includes(i) && i !== c && s.t >= r.joined && !s.jobs.some((j)=>j.p) && !stationed(w, s).length);
            r.clan = i;
            r.joined = s.t + 3600000;
            break;
        case 'give':
            syncStrategy(s);
            check(c >= 0 && s.t >= r.gift && s.strategy.donations < 6, 'REQUIREMENT');
            check(s.strategy.merit < maxMerit, 'STORE_LIMIT');
            spend(s, donationCost(s), 'Contribuição');
            w.region.points[c] = Math.min(20, w.region.points[c] + 1);
            s.strategy.donations++;
            addMerit(s, donationMerit(s));
            r.gift = s.t + 900000;
            break;
        case 'help':
            {
                let j = s.jobs.find((m)=>m.id === i);
                check(c >= 0 && j && !j.p && !j.helped && j.end > s.t);
                j.helped = true;
                j.end -= Math.min(60000 + Math.max(0, s.levels[14] - 1) * 30000, Math.ceil((j.end - s.t) * 0.2));
                advance(s, s.t, w);
                break;
            }
        case 'support':
            {
                check(c >= 0 && s.t >= r.support && !stationed(w, s).length);
                let bot = w.bots.filter((b)=>b !== s && !b.human && allied(s, b) && b.army[0] >= 15 && !b.jobs.some((j)=>j.p)).sort((a, b)=>distance(a.base, s.base) - distance(b.base, s.base))[0];
                check(bot, 'NO_ALLY');
                advance(bot, s.t, w);
                act(bot, 'march', {
                    p: s.base,
                    a: [
                        10,
                        0,
                        0,
                        0
                    ],
                    action: 'assist'
                }, w);
                r.support = s.t + 1800000;
                break;
            }
        default:
            throw Error('INVALID');
    }
}
function stationed(w, s) {
    return w.bots.flatMap((b)=>b.jobs.filter((j)=>same(j.p, s.base) && j.action === 'assist' && j.kind !== 'back').map((j)=>({
                b,
                j
            })));
}
function cityArrival(w, s, j) {
    let b = town(w, j.p), ms = travelDuration(j);
    j.original = j.a.slice();
    j.loot = zero();
    j.wounds = zero();
    j.loss = zero();
    if (j.action === 'assist' && b && allied(b, s)) {
        j.kind = 'hold';
        j.duration = ms;
        j.start = s.t;
        j.end = s.t + 600000;
        s.jobs.push(j);
        return;
    }
    if (!b || j.action === 'assist' || j.action === 'raid' && (allied(s, b) || pact(s, b, s.t) || safeUntil(b) > s.t)) {
        back(s, j, ms);
        report(s, j, 'Destino protegido · retirada');
        return;
    }
    let aux = stationed(w, b).filter((x)=>x.j.kind === 'hold')[0];
    j.guard = b.army.slice();
    if (aux) j.guard[0] += aux.j.a[0];
    j.fort = hpWall(b);
    j.protected = reserve(b);
    if (j.action === 'scout') {
        j.intel = {
            castle: b.levels[0],
            formation: b.strategy.formation,
            defense: Math.round(defenseSkill(b) * 1000) / 1000,
            loot: b.r.map((v)=>Math.max(0, v - reserve(b)))
        };
        back(s, j, ms);
        report(s, j, 'Espionagem concluída');
        return;
    }
    let wall = wallBonus(b), bonus = attackSkill(s, j), defense = defenseSkill(b);
    let result = fight(j.a, j.guard, bonus, wall, defense, j.formation || 0, b.strategy.formation);
    j.battle = {
        ...result,
        bonus,
        wall,
        defense,
        rules: 2
    };
    let dmg = harm(s, j.a, result.left);
    j.loss = dmg.loss;
    j.wounds = dmg.w;
    j.a = result.left;
    let left = result.enemy.slice();
    if (aux) {
        let n = aux.j.a[0], survive = Math.min(left[0], Math.round(left[0] * n / j.guard[0]));
        left[0] -= survive;
        let hits = harm(aux.b, aux.j.a, [
            survive,
            0,
            0,
            0
        ]);
        aux.j.a[0] = survive;
        aux.j.wounds[0] += hits.w[0];
        aux.j.loss[0] += hits.loss[0];
        j.supportLoss = n - survive;
    }
    let defender = b.army.slice(), d = harm(b, defender, left);
    b.army = left;
    d.w.forEach((v, k)=>b.hurt[k] += v);
    j.damage = Math.min(hpWall(b), Math.ceil(sum(j.original) / 2) + 15 * j.original[3]);
    b.region.breach += j.damage;
    if (result.win) {
        s.region.wins++;
        let room = cargo(s, j);
        j.loot = b.r.map((n)=>{
            let v = Math.min(Math.max(0, n - reserve(b)), room);
            room -= v;
            return v;
        });
        spend(b, j.loot, 'Saque por ' + lord(s.base));
    } else b.region.wins++;
    if (!b.jobs.some((k)=>k.q === officers[2])) b.region.xp[2] += 10;
    b.region.peace = s.t + (b.pioneer && !s.human && s !== w && b.levels[0] >= 5 ? 21600000 : 3600000);
    b.v++;
    back(s, j, ms);
    report(s, j, result.win ? 'Cidade vencida' : 'Ataque repelido');
    report(b, {
        ...j,
        p: s.base,
        original: defender,
        a: left,
        guard: j.original,
        wounds: d.w,
        loss: d.loss,
        defending: true
    }, result.win ? 'Cidade saqueada' : 'Defesa vitoriosa');
}
function ensureBeacon(b) {
    if (b.levels[13] || b.jobs.some((j)=>j.kind === 'build' && j.i === 13)) return false;
    if (b.layout) {
        const p = suggestParcel(b, 13);
        if (!p) throw Error('SAVE');
        b.layout[13] = p;
    }
    b.levels[13] = 1;
    b.v++;
    return true;
}
const beaconMilestones = [
    [
        1,
        'Aviso de ataque e contagem regressiva'
    ],
    [
        2,
        'Identidade do invasor'
    ],
    [
        3,
        'Coordenadas de origem'
    ],
    [
        4,
        'Estimativa de tropas'
    ],
    [
        6,
        'Número exato de tropas'
    ],
    [
        8,
        'Composição por classe'
    ],
    [
        12,
        'Formação de combate'
    ],
    [
        16,
        'Comandante da marcha'
    ],
    [
        20,
        'Bônus ofensivo'
    ],
    [
        24,
        'Duração total da marcha'
    ],
    [
        28,
        'Estimativa de dano ao muro'
    ],
    [
        32,
        'Nível do castelo inimigo'
    ],
    [
        36,
        'Aliança do invasor'
    ],
    [
        40,
        'Poder ofensivo estimado e avaliação do risco'
    ]
];
function incomingRaids(state) {
    return state.bots.flatMap((b)=>b.jobs.filter((j)=>j.kind === 'out' && j.action === 'raid' && same(j.p, state.base) && j.end > state.t).map((j)=>({
                b,
                j,
                key: b.base.join(',') + ':' + (j.id ?? j.start)
            }))).sort((a, b)=>a.j.end - b.j.end);
}
function beaconIntel(defender, b, j) {
    const l = defender.levels[13] || 1, amount = sum(j.a || zero()), result = {
        eta: j.end,
        level: l
    };
    if (l >= 2) result.name = b.cityName || (b.human ? same(b.base, home) ? 'Valedouro' : 'Altamar' : lord(b.base));
    if (l >= 3) result.origin = b.base.slice();
    if (l >= 4 && l < 6) {
        const range = Math.max(10, Math.ceil(amount * .2 / 10) * 10);
        result.range = [
            Math.max(1, Math.floor(amount / range) * range),
            Math.floor(amount / range) * range + range
        ];
    }
    if (l >= 6) result.total = amount;
    if (l >= 8) result.classes = (j.a || zero()).slice();
    if (l >= 12) result.formation = formations[j.formation || 0]?.name || formations[0].name;
    if (l >= 16) result.commander = officers.includes(j.q) ? j.q : 'Não identificado';
    if (l >= 20 && b.tech && b.region?.talents) result.bonus = Math.round(attackSkill(b, j) * 100);
    if (l >= 24) result.duration = Math.ceil(travelDuration(j) / 1000);
    if (l >= 28) result.wallRisk = Math.min(hpWall(defender), Math.ceil(amount / 2) + 15 * (j.a?.[3] || 0));
    if (l >= 32) result.castle = b.levels[0];
    if (l >= 36) result.clan = b.region.clan;
    if (l >= 40 && b.tech && b.region?.talents) {
        result.offense = Math.round((j.a || zero()).reduce((n, v, i)=>n + v * stats[i][0], 0) * (1 + attackSkill(b, j)));
        const defense = defender.army.reduce((n, v, i)=>n + v * stats[i][1], 0) * (1 + defenseSkill(defender)) + hpWall(defender);
        result.risk = result.offense > defense * 1.5 ? 'Alto' : result.offense > defense * .8 ? 'Moderado' : 'Baixo';
    }
    return result;
}
function botWar(w, b, i) {
    let phase = Math.floor((w.t - w.start) / 900000);
    if (b.region.breach && b.r[0] > 350 && b.r[2] > 200) act(b, 'repair', {}, w);
    if (phase > 0 && phase % 4 === i % 4 && b.region.clan >= 0 && b.strategy.donations < 6 && b.strategy.merit < maxMerit && donationCost(b).every((v, k)=>b.r[k] >= v * 3) && w.region.points[b.region.clan] < 20 && b.region.gift <= w.t) act(b, 'give', {}, w);
    if (i % 4 < 2 || phase < 2 || (phase + i) % 8 !== 0 || b.army[0] < 25 || !b.levels[3]) return false;
    let cities = [
        w,
        ...w.bots
    ].filter((d)=>d !== b && !pact(b, d, w.t) && !allied(b, d) && (b.levels[0] < 5 || d.levels[0] >= b.levels[0] - 2) && safeUntil(d) <= w.t && distance(d.base, b.base) < 16);
    if (!cities.length) return false;
    let target = cities.sort((a, c)=>distance(a.base, b.base) - distance(c.base, b.base))[0];
    if (cities.includes(w) && i === 2) target = w;
    act(b, 'march', {
        p: target.base,
        a: b.levels[0] < 5 ? [
            Math.min(40, Math.floor(b.army[0] * 0.6)),
            0,
            0,
            0
        ] : botMarchArmy(b, .45),
        formation: b.levels[0] < 5 ? 0 : activeFormation(botMarchArmy(b, .45), 1),
        action: 'raid',
        confirm: true
    }, w);
    return true;
}
const officers = [
    'Lia',
    'Breno',
    'Íris'
], specialty = [
    'Ataque',
    'Coleta',
    'Defesa'
], gear = [
    'Espada da Aurora',
    'Arco do Explorador',
    'Armadura do Vale'
];
function skill(b, index) {
    return 0.05 + 0.025 * Math.min(4, b.region.talents[index]) + 0.0125 * Math.max(0, b.region.talents[index] - 4) + 0.025 * b.region.gear[index];
}
function defenseSkill(b) {
    return royalDefense(b) + doctrineBonus(b.tech[2]) + (b.jobs.some((j)=>j.q === officers[2]) ? 0 : skill(b, 2));
}
function attackSkill(b, j) {
    return royalAttack(b) + doctrineBonus(b.tech[2]) + (j.q === 'Lia' ? skill(b, 0) : 0);
}
function cargo(b, j) {
    return Math.floor(royalCargo(b) * loadArmy(j.a) * (1 + .05 * logisticsExtra(b.tech[0])) * (j.q === 'Breno' ? 1 + skill(b, 1) * 3 : 1));
}
function reservePartner(w, b) {
    check(b.region.clan >= 0 && b.levels[0] >= 2, 'REQUIREMENT');
    let friend = w.bots.filter((m)=>m !== b && !m.human && allied(m, b) && m.army[0] >= 15 && !m.region.loan && !m.jobs.some((j)=>j.p)).sort((a, c)=>distance(a.base, b.base) - distance(c.base, b.base))[0];
    check(friend, 'NO_ALLY');
    return friend;
}
function jointFight(w, b, j) {
    let ally = town(w, j.partner), all = j.a.slice();
    all[0] += j.assist;
    let bonus = attackSkill(b, j), wall = tile(j.p).k === 5 ? 5 : 0, result = fight(all, j.guard, bonus, wall, 0, j.formation || 0);
    j.battle = {
        ...result,
        bonus,
        wall,
        rules: 2
    };
    let theirs = Math.min(j.assist, Math.round(result.left[0] * j.assist / all[0])), ours = result.left.slice();
    ours[0] -= theirs;
    let myLoss = harm(b, j.a, ours), theirLoss = harm(ally, [
        j.assist,
        0,
        0,
        0
    ], [
        theirs,
        0,
        0,
        0
    ]);
    j.loss = myLoss.loss;
    j.wounds = myLoss.w;
    j.a = ours;
    j.fallen = j.assist - theirs;
    j.assist = theirs;
    j.allyWound = theirLoss.w[0];
    ally.region.loan = theirs + j.allyWound;
    ally.region.reserved = j.allyWound;
    if (!result.win) return 'Mobilização repelida';
    let room = cargo(b, j), other = theirs * stats[0][4], share = 10 / (sum(j.original) + 10), l = tile(j.p).l;
    j.allyLoot = zero();
    j.loot = [
        130,
        80,
        45,
        15
    ].map((n, i)=>{
        let total = Math.min(n * l, room + other), v = Math.max(total - room, Math.min(other, Math.floor(total * share)));
        j.allyLoot[i] = v;
        other -= v;
        room -= total - v;
        return total - v;
    });
    w.used[String(j.p)] = w.t + 300000;
    return 'Vitória conjunta';
}
function restorePartner(w, j) {
    let ally = town(w, j.partner);
    ally.army[0] += j.assist;
    ally.hurt[0] += j.allyWound || 0;
    ally.region.loan = 0;
    ally.region.reserved = 0;
    if (j.allyLoot) credit(ally, j.allyLoot, 'Mobilização');
    ally.v++;
}
const cycle = 3600000, registration = 900000, finalBell = 2700000;
const prize = [
    400,
    400,
    220,
    100
];
const capitalAttempts = 3, capitalCooldown = 90000, imperialHistoryLimit = 8;
const imperialEventTypes = [
    'dispatch',
    'occupy',
    'defend',
    'repel',
    'withdraw',
    'recall',
    'crown'
];
function cupAttempts(c, i) {
    return c.attempts.filter((n)=>n === i).length;
}
function cupScore(w, i) {
    const c = w.cup;
    return c.totals[i] + (c.owner === i ? Math.max(0, Math.min(w.t, c.start + finalBell) - c.since) : 0);
}
function cupEvent(w, type, actor, other = -1) {
    w.cup.events.push({
        type,
        actor,
        other,
        t: w.t
    });
    w.cup.events = w.cup.events.slice(-40);
    w.v++;
}
function seasonSummary(w) {
    const c = w.cup;
    return {
        start: c.start,
        winner: c.winner,
        entries: c.entries.slice(),
        totals: c.totals.slice()
    };
}
function archiveCup(w) {
    if (!w.imperialHistory.some((r)=>r.start === w.cup.start)) {
        w.imperialHistory.unshift(seasonSummary(w));
        w.imperialHistory = w.imperialHistory.slice(0, imperialHistoryLimit);
    }
}
function cupStatus(w, b, seconds = 0) {
    const c = w.cup, i = position(w, b), elapsed = clockCapital(w);
    if (i < 0 || elapsed < registration || elapsed >= finalBell || c.done) return 'closed';
    if (!c.entries.includes(i)) return 'unregistered';
    if (b.jobs.some((j)=>j.action === 'capital' && j.p)) return 'busy';
    if (cupAttempts(c, i) >= capitalAttempts) return 'limit';
    if (c.lastDispatch[i] && w.t < c.lastDispatch[i] + capitalCooldown) return 'cooldown';
    if (c.owner >= 0 && (c.owner === i || allied(b, governors(w)[c.owner]))) return 'ally';
    if (elapsed + seconds * 1000 >= finalBell) return 'late';
    return 'ready';
}
function launchCapital(w, b) {
    const i = position(w, b);
    w.cup.attempts.push(i);
    w.cup.lastDispatch[i] = w.t;
    cupEvent(w, 'dispatch', i);
}
function withdrawCapital(w, b) {
    const c = w.cup, i = position(w, b), j = b.jobs.find((j)=>j.action === 'capital' && j.kind === 'hold');
    check(i >= 0 && c.owner === i && j && !c.done && clockCapital(w) < finalBell, 'CUP');
    tally(w);
    c.owner = -1;
    b.jobs.splice(b.jobs.indexOf(j), 1);
    back(b, j, j.duration);
    report(b, j, 'Capital · retirada estratégica');
    cupEvent(w, 'withdraw', i);
}
function season(start) {
    return {
        start,
        entries: [],
        attempts: [],
        lastDispatch: Array(13).fill(0),
        events: [],
        totals: Array(13).fill(0),
        since: 0,
        owner: -1,
        winner: -1,
        done: false
    };
}
function governors(w) {
    return [
        w,
        ...w.bots
    ];
}
function position(w, b) {
    return governors(w).indexOf(b);
}
function clockCapital(w) {
    return w.t - w.cup.start;
}
function capitalWarOpen(w) {
    const e = clockCapital(w);
    return !w.cup.done && e >= registration && e < finalBell;
}
function signup(w, b) {
    let i = position(w, b), c = w.cup;
    check(i >= 0 && clockCapital(w) < registration && !c.entries.includes(i));
    c.entries.push(i);
    w.v++;
}
function canContend(w, b, seconds) {
    return cupStatus(w, b, seconds) === 'ready';
}
function tally(w) {
    let c = w.cup;
    if (c.owner >= 0) c.totals[c.owner] += Math.max(0, Math.min(w.t, c.start + finalBell) - c.since);
    c.since = w.t;
}
function settleCup(w) {
    let c = w.cup;
    if (c.done) return;
    tally(w);
    c.done = true;
    c.owner = -1;
    let best = 0;
    for (let id of c.entries)if (c.totals[id] > best) {
        best = c.totals[id];
        c.winner = id;
    }
    if (c.winner >= 0) {
        let champion = governors(w)[c.winner];
        credit(champion, prize, 'Coroa de Valedouro');
        champion.boost = Math.min(itemLimit, champion.boost + 2);
        champion.v++;
        crownCourt(w, c.winner);
    }
    archiveCup(w);
    if (c.winner >= 0) cupEvent(w, 'crown', c.winner);
    w.v++;
}
function contest(w, b, j) {
    let c = w.cup, i = position(w, b), holder = governors(w)[c.owner], ms = j.end - j.start;
    j.original = j.a.slice();
    j.loot = zero();
    j.wounds = zero();
    j.loss = zero();
    if (c.done || holder && allied(b, holder)) {
        back(b, j, ms);
        report(b, j, 'Capital aliada · retirada');
        return;
    }
    if (holder) {
        let h = holder.jobs.find((k)=>k.kind === 'hold' && k.action === 'capital');
        j.guard = h.a.slice();
        let bonus = attackSkill(b, j), defense = defenseSkill(holder), result = fight(j.a, h.a, bonus, 0, defense, j.formation || 0, h.formation || 0);
        let ours = harm(b, j.a, result.left), theirs = harm(holder, h.a, result.enemy);
        j.a = result.left;
        j.loss = ours.loss;
        j.wounds = ours.w;
        h.a = result.enemy;
        h.wounds = h.wounds.map((v, k)=>v + theirs.w[k]);
        h.loss = h.loss.map((v, k)=>v + theirs.loss[k]);
        j.battle = {
            ...result,
            bonus,
            defense,
            wall: 0,
            rules: 2
        };
        holder.v++;
        if (!sum(h.a)) {
            tally(w);
            c.owner = -1;
            holder.jobs.splice(holder.jobs.indexOf(h), 1);
            back(holder, h, h.duration);
            report(holder, h, 'Capital perdida');
        } else {
            report(holder, h, 'Posição defendida');
            cupEvent(w, 'defend', position(w, holder), i);
        }
        if (!result.win) {
            back(b, j, ms);
            report(b, j, 'Investida repelida');
            cupEvent(w, 'repel', i, position(w, holder));
            return;
        }
    }
    c.owner = i;
    c.since = w.t;
    w.v++;
    j.kind = 'hold';
    j.start = w.t;
    j.end = c.start + finalBell;
    j.duration = ms;
    j.release = j.end + ms;
    b.jobs.push(j);
    report(b, j, 'Capital ocupada');
    cupEvent(w, 'occupy', i, holder ? position(w, holder) : -1);
}
function botCup(w, b, i) {
    if (![
        2,
        3,
        6,
        11
    ].includes(i)) return false;
    if (clockCapital(w) < registration) {
        if (!w.cup.entries.includes(i + 1)) signup(w, b);
        return false;
    }
    let a = [
        Math.min(35, Math.floor(b.army[0] * 0.55)),
        0,
        0,
        0
    ];
    if (a[0] < 10 || !canContend(w, b, marchSeconds(w, b, capital, a))) return false;
    act(b, 'march', {
        action: 'capital',
        p: capital,
        a
    }, w);
    return true;
}
function wakeCup(w, limit) {
    if (!w.cup.done) return w.cup.start + finalBell;
    return w.cup.start + cycle <= limit ? w.cup.start + cycle : Infinity;
}
const royalRoles = [
    {
        name: 'Rei',
        bonus: '+5% ataque e defesa'
    },
    {
        name: 'Ministro de viagens',
        bonus: '−10% tempo de marcha'
    },
    {
        name: 'Comandante militar',
        bonus: '−10% tempo de treinamento'
    },
    {
        name: 'Mestre das Obras',
        bonus: '−10% tempo de construção'
    },
    {
        name: 'Ministro de pesquisas',
        bonus: '−10% tempo de pesquisa'
    },
    {
        name: 'Ministro de recursos',
        bonus: '+10% capacidade de carga'
    },
    {
        name: 'Ministro da defesa',
        bonus: '+5% defesa'
    }
];
function courtState() {
    return {
        holders: Array(royalRoles.length).fill(-1),
        influence: Array(13).fill(0),
        crownedAt: 0
    };
}
function royalInfluence(b, held = 0) {
    return Math.min(Number.MAX_SAFE_INTEGER, power(b) + 100 * b.region.wins + 250 * b.estates.lands.length + 2 * Math.floor(held / 1000));
}
function royalTie(w, i) {
    const p = governors(w)[i].base;
    return same(p, home) ? 0 : 1 + seats.findIndex((x)=>same(x, p));
}
function courtRank(w) {
    return w.court.influence.map((v, i)=>({
            i,
            v
        })).sort((a, b)=>b.v - a.v || royalTie(w, a.i) - royalTie(w, b.i)).map((x)=>x.i);
}
function courtCandidates(w) {
    return courtRank(w).filter((i)=>i !== w.court.holders[0]).slice(0, 8);
}
function syncCourt(w) {
    governors(w).forEach((b, i)=>{
        let role = w.court.holders.indexOf(i);
        if (b.royalRole !== role) {
            b.royalRole = role;
            b.v++;
        }
    });
}
function crownCourt(w, winner) {
    w.court = {
        holders: [
            winner,
            ...Array(6).fill(-1)
        ],
        influence: governors(w).map((b, i)=>royalInfluence(b, w.cup.totals[i])),
        crownedAt: w.t
    };
    w.court.holders = [
        winner,
        ...courtCandidates(w).slice(0, 6)
    ];
    syncCourt(w);
}
function royalActive(s) {
    const phase = (s.t - s.start) % cycle;
    return phase < registration || phase >= finalBell;
}
function royalTime(s, kind, sec) {
    return sec > 0 && royalActive(s) && s.royalRole === ({
        march: 1,
        train: 2,
        build: 3,
        tech: 4
    })[kind] ? Math.max(1, Math.ceil(sec * .9)) : sec;
}
function royalAttack(s) {
    return royalActive(s) && s.royalRole === 0 ? .05 : 0;
}
function royalDefense(s) {
    return royalActive(s) && [
        0,
        6
    ].includes(s.royalRole) ? .05 : 0;
}
function royalCargo(s) {
    return royalActive(s) && s.royalRole === 5 ? 1.1 : 1;
}
function marchSeconds(w, b, p, a) {
    return royalTime(b, 'march', Math.ceil(travel(p, a, b.base) * (1 - clanLevel(w, b.region.clan) * .03) / (1 + .03 * logisticsExtra(b.tech[0]))));
}
function royalCanAppoint(w, actor, role) {
    const h = w.court.holders;
    return Number.isInteger(role) && role > 0 && role < h.length && royalActive(w) && (actor === h[0] || role > 1 && actor === h[1]) && actor >= 0;
}
function royalOrder(w, b, role, p, n) {
    let actor = position(w, b), h = w.court.holders;
    check(royalCanAppoint(w, actor, role), 'ROYAL');
    if (n === -1) h[role] = -1;
    else {
        check(Array.isArray(p), 'ROYAL');
        let target = position(w, town(w, p)), previous = h.indexOf(target);
        check(courtCandidates(w).includes(target) && (previous !== 1 || actor === h[0]), 'ROYAL');
        if (previous > 0) h[previous] = -1;
        h[role] = target;
    }
    syncCourt(w);
    w.v++;
}
function validCourt(s, bot) {
    const c = s.court, nat = (n)=>Number.isSafeInteger(n) && n >= 0;
    if (!c || !Array.isArray(c.holders) || c.holders.length !== royalRoles.length || !c.holders.every((n)=>Number.isInteger(n) && n >= -1 && n < 13) || !Array.isArray(c.influence) || c.influence.length !== 13 || !c.influence.every(nat) || !nat(c.crownedAt) || c.crownedAt > s.t || !Number.isInteger(s.royalRole) || s.royalRole < -1 || s.royalRole >= royalRoles.length) return false;
    const taken = c.holders.filter((n)=>n >= 0);
    if (new Set(taken).size !== taken.length || c.holders[0] < 0 && taken.length) return false;
    if (!bot && !governors(s).every((b, i)=>b.royalRole === c.holders.indexOf(i))) return false;
    if (!bot && c.holders[0] >= 0 && !c.holders.slice(1).every((i)=>i < 0 || courtCandidates(s).includes(i))) return false;
    return true;
}
function validImperial(s) {
    const c = s.cup, nat = (n)=>Number.isSafeInteger(n) && n >= 0, id = (n)=>Number.isInteger(n) && n >= 0 && n < 13;
    if (!Array.isArray(c.lastDispatch) || c.lastDispatch.length !== 13 || !c.lastDispatch.every((n)=>nat(n) && n <= s.t) || !Array.isArray(c.events) || c.events.length > 40 || !c.events.every((e)=>e && imperialEventTypes.includes(e.type) && id(e.actor) && (id(e.other) || e.other === -1) && nat(e.t) && e.t >= c.start && e.t <= s.t) || !Array.isArray(s.imperialHistory) || s.imperialHistory.length > imperialHistoryLimit) return false;
    if (new Set(c.entries).size !== c.entries.length || !c.entries.every(id) || !c.attempts.every((i)=>id(i) && c.entries.includes(i)) || c.entries.some((i)=>cupAttempts(c, i) > capitalAttempts)) return false;
    return new Set(s.imperialHistory.map((h)=>h.start)).size === s.imperialHistory.length && s.imperialHistory.every((h)=>h && nat(h.start) && h.start <= s.t && (id(h.winner) || h.winner === -1) && Array.isArray(h.entries) && new Set(h.entries).size === h.entries.length && h.entries.every(id) && Array.isArray(h.totals) && h.totals.length === 13 && h.totals.every(nat));
}
const itemCatalog = [
    {
        id: 'wood100',
        name: 'Madeira · 100',
        category: 'Recursos',
        description: 'Receba 100 unidades de madeira.',
        kind: 'resource',
        target: 0,
        amount: 100
    },
    {
        id: 'wood500',
        name: 'Madeira · 500',
        category: 'Recursos',
        description: 'Receba 500 unidades de madeira.',
        kind: 'resource',
        target: 0,
        amount: 500,
        rarity: 'uncommon'
    },
    {
        id: 'food100',
        name: 'Comida · 100',
        category: 'Recursos',
        description: 'Receba 100 unidades de comida.',
        kind: 'resource',
        target: 1,
        amount: 100
    },
    {
        id: 'food500',
        name: 'Comida · 500',
        category: 'Recursos',
        description: 'Receba 500 unidades de comida.',
        kind: 'resource',
        target: 1,
        amount: 500,
        rarity: 'uncommon'
    },
    {
        id: 'stone50',
        name: 'Pedra · 50',
        category: 'Recursos',
        description: 'Receba 50 unidades de pedra.',
        kind: 'resource',
        target: 2,
        amount: 50
    },
    {
        id: 'stone250',
        name: 'Pedra · 250',
        category: 'Recursos',
        description: 'Receba 250 unidades de pedra.',
        kind: 'resource',
        target: 2,
        amount: 250,
        rarity: 'uncommon'
    },
    {
        id: 'iron25',
        name: 'Ferro · 25',
        category: 'Recursos',
        description: 'Receba 25 unidades de ferro.',
        kind: 'resource',
        target: 3,
        amount: 25
    },
    {
        id: 'iron125',
        name: 'Ferro · 125',
        category: 'Recursos',
        description: 'Receba 125 unidades de ferro.',
        kind: 'resource',
        target: 3,
        amount: 125,
        rarity: 'uncommon'
    },
    {
        id: 'speed30',
        name: 'Aceleração · 30 s',
        category: 'Aceleradores',
        description: 'Reduz em 30 segundos uma fila de construção, pesquisa, treinamento ou cura.',
        kind: 'speed',
        amount: 30
    },
    {
        id: 'speed300',
        name: 'Aceleração · 5 min',
        category: 'Aceleradores',
        description: 'Reduz em 5 minutos uma fila de construção, pesquisa, treinamento ou cura.',
        kind: 'speed',
        amount: 300,
        rarity: 'uncommon'
    },
    {
        id: 'speed3600',
        name: 'Aceleração · 1 h',
        category: 'Aceleradores',
        description: 'Reduz em 1 hora uma fila de construção, pesquisa, treinamento ou cura.',
        kind: 'speed',
        amount: 3600,
        rarity: 'rare'
    },
    {
        id: 'build900',
        name: 'Aceleração de construção · 15 min',
        category: 'Aceleradores',
        description: 'Reduz em 15 minutos o tempo restante de uma construção.',
        kind: 'speed',
        amount: 900,
        job: 'build',
        rarity: 'uncommon'
    },
    {
        id: 'research900',
        name: 'Aceleração de pesquisa · 15 min',
        category: 'Aceleradores',
        description: 'Reduz em 15 minutos o tempo restante de uma pesquisa.',
        kind: 'speed',
        amount: 900,
        job: 'tech',
        rarity: 'uncommon'
    },
    {
        id: 'train900',
        name: 'Aceleração de treinamento · 15 min',
        category: 'Aceleradores',
        description: 'Reduz em 15 minutos o tempo restante do treinamento de tropas.',
        kind: 'speed',
        amount: 900,
        job: 'train',
        rarity: 'uncommon'
    },
    {
        id: 'heal900',
        name: 'Aceleração de cura · 15 min',
        category: 'Aceleradores',
        description: 'Reduz em 15 minutos o tempo restante da cura no hospital.',
        kind: 'speed',
        amount: 900,
        job: 'heal',
        rarity: 'uncommon'
    },
    {
        id: 'march25',
        name: 'Aceleração de marcha · 25%',
        category: 'Aceleradores',
        description: 'Reduz em 25% o tempo restante do percurso atual, sem alterar o progresso já percorrido. Não se aplica às marchas imperiais, de ajuda ou de ataque conjunto.',
        kind: 'march',
        amount: 25,
        rarity: 'rare'
    },
    {
        id: 'shield1',
        name: 'Escudo da Paz · 1 h',
        category: 'Proteção',
        description: 'Adiciona 1 hora de proteção contra invasões (até 72 horas acumuladas).',
        kind: 'shield',
        amount: 3600,
        rarity: 'uncommon'
    },
    {
        id: 'shield8',
        name: 'Escudo da Paz · 8 h',
        category: 'Proteção',
        description: 'Adiciona 8 horas de proteção contra invasões (até 72 horas acumuladas).',
        kind: 'shield',
        amount: 28800,
        rarity: 'rare'
    },
    {
        id: 'repair',
        name: 'Kit de reparo',
        category: 'Proteção',
        description: 'Repara até 50 pontos de dano à muro construído.',
        kind: 'repair',
        amount: 50
    },
    {
        id: 'medkit',
        name: 'Kit de cura',
        category: 'Proteção',
        description: 'Cura instantaneamente até 10 soldados feridos que ainda não estão em tratamento.',
        kind: 'heal',
        amount: 10
    },
    {
        id: 'xp20',
        name: 'Experiência de comandante · 20',
        category: 'Comandantes',
        description: 'Concede 20 pontos de experiência ao comandante escolhido.',
        kind: 'xp',
        amount: 20
    },
    {
        id: 'xp100',
        name: 'Experiência de comandante · 100',
        category: 'Comandantes',
        description: 'Concede 100 pontos de experiência ao comandante escolhido.',
        kind: 'xp',
        amount: 100,
        rarity: 'rare'
    },
    {
        id: 'sword',
        name: 'Espada da Aurora',
        category: 'Comandantes',
        description: 'Equipamento permanente de Lia. Aumenta seu ataque. Cópias extras podem ser trocadas por 20 XP.',
        kind: 'gear',
        target: 0,
        rarity: 'rare'
    },
    {
        id: 'bow',
        name: 'Arco do Explorador',
        category: 'Comandantes',
        description: 'Equipamento permanente de Breno. Aumenta a capacidade de carga. Cópias extras podem ser trocadas por 20 XP.',
        kind: 'gear',
        target: 1,
        rarity: 'rare'
    },
    {
        id: 'armor',
        name: 'Armadura do Vale',
        category: 'Comandantes',
        description: 'Equipamento permanente de Íris. Aumenta sua defesa. Cópias extras podem ser trocadas por 20 XP.',
        kind: 'gear',
        target: 2,
        rarity: 'rare'
    },
    {
        id: 'recruit0',
        name: 'Carta de recrutamento · Infantaria',
        category: 'Recrutamento',
        description: 'Recruta 10 soldados de infantaria instantaneamente. Requer o Quartel.',
        kind: 'recruit',
        target: 0,
        amount: 10
    },
    {
        id: 'recruit1',
        name: 'Carta de recrutamento · Arqueiros',
        category: 'Recrutamento',
        description: 'Recruta 10 arqueiros instantaneamente. Requer o Campo de arqueiros.',
        kind: 'recruit',
        target: 1,
        amount: 10
    },
    {
        id: 'recruit2',
        name: 'Carta de recrutamento · Cavalaria',
        category: 'Recrutamento',
        description: 'Recruta 10 cavaleiros instantaneamente. Requer o Estábulo.',
        kind: 'recruit',
        target: 2,
        amount: 10,
        rarity: 'uncommon'
    },
    {
        id: 'recruit3',
        name: 'Carta de recrutamento · Cerco',
        category: 'Recrutamento',
        description: 'Recruta 5 máquinas de cerco instantaneamente. Requer a Oficina de cerco.',
        kind: 'recruit',
        target: 3,
        amount: 5,
        rarity: 'uncommon'
    },
    {
        id: 'supplies',
        name: 'Baú de recursos',
        category: 'Baús',
        description: 'Contém pacotes de 100 madeira, 100 comida e 50 pedra. Os pacotes ficam no inventário.',
        kind: 'chest',
        contents: {
            wood100: 1,
            food100: 1,
            stone50: 1
        }
    },
    {
        id: 'military',
        name: 'Baú militar',
        category: 'Baús',
        description: 'Contém uma carta de recrutamento de infantaria (10), um kit de cura e uma aceleração de 5 minutos.',
        kind: 'chest',
        contents: {
            recruit0: 1,
            medkit: 1,
            speed300: 1
        },
        rarity: 'uncommon'
    },
    {
        id: 'royal',
        name: 'Baú imperial',
        category: 'Baús',
        description: 'Contém pacotes de 500 madeira e 500 comida, um Escudo da Paz de 8 horas e 100 pontos de experiência de comandante.',
        kind: 'chest',
        contents: {
            wood500: 1,
            food500: 1,
            shield8: 1,
            xp100: 1
        },
        rarity: 'rare'
    },
    {
        id: 'wood2500',
        name: 'Madeira · 2.500',
        category: 'Recursos',
        description: 'Receba 2.500 unidades de madeira.',
        kind: 'resource',
        target: 0,
        amount: 2500,
        rarity: 'rare',
        art: 'wood500'
    },
    {
        id: 'food2500',
        name: 'Comida · 2.500',
        category: 'Recursos',
        description: 'Receba 2.500 unidades de comida.',
        kind: 'resource',
        target: 1,
        amount: 2500,
        rarity: 'rare',
        art: 'food500'
    },
    {
        id: 'stone1250',
        name: 'Pedra · 1.250',
        category: 'Recursos',
        description: 'Receba 1.250 unidades de pedra.',
        kind: 'resource',
        target: 2,
        amount: 1250,
        rarity: 'rare',
        art: 'stone250'
    },
    {
        id: 'iron625',
        name: 'Ferro · 625',
        category: 'Recursos',
        description: 'Receba 625 unidades de ferro.',
        kind: 'resource',
        target: 3,
        amount: 625,
        rarity: 'rare',
        art: 'iron125'
    },
    {
        id: 'speed28800',
        name: 'Aceleração · 8 h',
        category: 'Aceleradores',
        description: 'Reduz em 8 horas o tempo restante de uma fila interna.',
        kind: 'speed',
        amount: 28800,
        rarity: 'rare',
        art: 'speed3600'
    },
    {
        id: 'shield24',
        name: 'Escudo da Paz · 24 h',
        category: 'Proteção',
        description: 'Adiciona 24 horas de proteção até o limite de 72 horas.',
        kind: 'shield',
        amount: 86400,
        rarity: 'rare',
        art: 'shield8'
    },
    {
        id: 'campaignChest',
        name: 'Baú de campanha',
        category: 'Baús',
        description: 'Pacotes de 2.500 madeira, 2.500 comida, 1.250 pedra, 625 ferro, aceleração de 1 hora e 100 XP.',
        kind: 'chest',
        contents: {
            wood2500: 1,
            food2500: 1,
            stone1250: 1,
            iron625: 1,
            speed3600: 1,
            xp100: 1
        },
        rarity: 'rare',
        art: 'royal'
    }
];
const itemsById = Object.fromEntries(itemCatalog.map((x)=>[
        x.id,
        x
    ]));
const itemLimit = 100000;
function itemCount(s, id) {
    return id === 'speed30' ? s.boost : s.inventory?.[id] || 0;
}
function modifyItem(s, id, amount) {
    check(Object.hasOwn(itemsById, id) && Number.isSafeInteger(amount), 'INVALID');
    const total = itemCount(s, id) + amount;
    check(total >= 0 && total <= itemLimit, 'ITEM_LIMIT');
    if (id === 'speed30') s.boost = total;
    else if (total) s.inventory[id] = total;
    else delete s.inventory[id];
}
function validInventory(s) {
    return s.inventory && Object.getPrototypeOf(s.inventory) !== null && typeof s.inventory === 'object' && !Array.isArray(s.inventory) && Object.entries(s.inventory).every(([k, n])=>Object.hasOwn(itemsById, k) && k !== 'speed30' && Number.isSafeInteger(n) && Number(n) > 0 && Number(n) <= itemLimit) && Number.isSafeInteger(s.boost) && s.boost >= 0 && s.boost <= itemLimit;
}
function itemJobs(s, item) {
    return s.jobs.filter((j)=>j.end > s.t && j.start <= s.t && (item.kind === 'march' ? [
            'out',
            'back'
        ].includes(j.kind) && ![
            'capital',
            'assist',
            'rally'
        ].includes(j.action) : [
            'build',
            'tech',
            'train',
            'heal'
        ].includes(j.kind) && (!item.job || j.kind === item.job)));
}
const shieldLimitHours = 72, duplicateGearXP = 20;
function itemAvailability(s, d, i) {
    const owned = itemCount(s, d.id), no = (reason, code = 'ITEM_TARGET')=>({
            max: 0,
            reason,
            code
        });
    if (!owned) return no('Você não possui este item.', 'ITEM_EMPTY');
    let max = Math.min(1000, owned), reason = '';
    if (d.kind === 'resource') {
        const k = d.target, remaining = Number.MAX_SAFE_INTEGER - s.pending[k] + Math.max(0, cap(s) - s.r[k]);
        max = Math.min(max, Math.floor(remaining / d.amount));
        reason = 'A reserva de recursos está no limite.';
    }
    if (d.kind === 'speed' || d.kind === 'march') {
        const j = itemJobs(s, d).find((j)=>j.id === i);
        if (!j) return no(d.kind === 'march' ? 'Nenhuma marcha comum em andamento.' : 'Nenhuma fila compatível em andamento.');
        max = Math.min(max, d.kind === 'march' ? 1 : Math.ceil((j.end - s.t) / (d.amount * 1000)));
    }
    if (d.kind === 'shield') {
        if (s.jobs.some((j)=>j.kind === 'out' && j.action === 'raid')) return no('Aguarde o término da invasão para ativar o escudo.');
        max = Math.min(max, Math.floor((s.t + shieldLimitHours * 3600000 - Math.max(s.t, s.region.shield)) / (d.amount * 1000)));
        reason = 'A proteção acumulada não pode passar de 72 horas.';
    }
    if (d.kind === 'gear') {
        max = Math.min(max, 1);
        if (s.region.gear[d.target] && s.region.xp[d.target] > Number.MAX_SAFE_INTEGER - duplicateGearXP) return no('O comandante atingiu o limite de XP.');
    }
    if (d.kind === 'xp') {
        if (!Number.isSafeInteger(i) || i < 0 || i >= 3) return no('Selecione um comandante.');
        max = Math.min(max, Math.floor((Number.MAX_SAFE_INTEGER - s.region.xp[i]) / d.amount));
        reason = 'O comandante atingiu o limite de XP.';
    }
    if (d.kind === 'repair') {
        if (!s.levels[12]) return no('Construa o muro primeiro.');
        max = Math.min(max, Math.ceil(s.region.breach / d.amount));
        reason = 'O muro já está totalmente reparado.';
    }
    if (d.kind === 'heal') {
        if (!s.levels[3]) return no('Construa o hospital primeiro.');
        max = Math.min(max, Math.ceil(sum(s.hurt) / d.amount));
        reason = 'Não há soldados feridos aguardando tratamento.';
    }
    if (d.kind === 'recruit') {
        if (!s.levels[schools[d.target]]) return no('Construa ' + names[schools[d.target]] + ' primeiro.');
        max = Math.min(max, Math.floor(armySpace(s) / d.amount));
        if (max < 1) return no('Não há vagas suficientes no exército. Melhore o castelo ou as construções militares.', 'ARMY_CAPACITY');
    }
    if (d.kind === 'chest') {
        for (const [id, n] of Object.entries(d.contents))max = Math.min(max, Math.floor((itemLimit - itemCount(s, id)) / n));
        if (max < 1) return no('O inventário está cheio para um dos itens deste baú.', 'ITEM_LIMIT');
    }
    return max > 0 ? {
        max,
        reason: '',
        code: ''
    } : no(reason || 'O item ainda não pode ser utilizado.');
}
function marchProgress(j, t) {
    const start = j.motionAt ?? j.start, from = j.motionFraction ?? 0;
    return Math.max(0, Math.min(1, from + (1 - from) * (t - start) / Math.max(1, j.end - start)));
}
function travelDuration(j) {
    return j.travelDuration ?? Math.max(1, j.end - j.start);
}
function applyItem(s, id, n = 1, i, w = s) {
    check(typeof id === 'string' && Object.hasOwn(itemsById, id), 'INVALID');
    const item = itemsById[id], k = item.target, amount = item.amount || 0;
    check(Number.isSafeInteger(n) && n > 0 && n <= 1000 && itemCount(s, id) >= n, 'ITEM_EMPTY');
    const available = itemAvailability(s, item, i);
    check(n <= available.max, available.code || 'ITEM_TARGET');
    switch(item.kind){
        case 'resource':
            {
                let d = zero();
                d[k] = amount * n;
                credit(s, d, 'Inventário: ' + item.name);
                break;
            }
        case 'speed':
        case 'march':
            {
                let j = itemJobs(s, item).find((j)=>j.id === i);
                check(j, 'ITEM_TARGET');
                let remain = j.end - s.t;
                if (item.kind === 'speed') check(n <= Math.ceil(remain / (amount * 1000)), 'ITEM_TARGET');
                if (item.kind === 'march') {
                    j.travelDuration = travelDuration(j);
                    j.motionFraction = marchProgress(j, s.t);
                    j.motionAt = s.t;
                }
                j.end = s.t + Math.max(0, remain - (item.kind === 'march' ? Math.ceil(remain * .25) : amount * n * 1000));
                advance(s, s.t, w);
                break;
            }
        case 'shield':
            s.region.shield = Math.max(s.t, s.region.shield) + amount * n * 1000;
            break;
        case 'repair':
            check(s.levels[12] && s.region.breach > 0 && n <= Math.ceil(s.region.breach / amount), 'ITEM_TARGET');
            s.region.breach = Math.max(0, s.region.breach - amount * n);
            break;
        case 'heal':
            {
                check(s.levels[3] && sum(s.hurt) > 0 && n <= Math.ceil(sum(s.hurt) / amount), 'ITEM_TARGET');
                let rest = amount * n;
                s.hurt.forEach((v, k)=>{
                    let healed = Math.min(v, rest);
                    s.hurt[k] -= healed;
                    s.army[k] += healed;
                    s.healed += healed;
                    rest -= healed;
                });
                recordActivity(s, 2, amount * n - rest);
                break;
            }
        case 'xp':
            check(Number.isSafeInteger(i) && i >= 0 && i < 3, 'ITEM_TARGET');
            s.region.xp[i] += amount * n;
            break;
        case 'gear':
            if (s.region.gear[k]) s.region.xp[k] += duplicateGearXP;
            else s.region.gear[k] = 1;
            break;
        case 'recruit':
            check(s.levels[schools[k]], 'ITEM_TARGET');
            check(amount * n <= armySpace(s), 'ARMY_CAPACITY');
            s.army[k] += amount * n;
            if (k === 0) s.trained += amount * n;
            recordActivity(s, 2, amount * n);
            break;
        case 'chest':
            for (const [id, count] of Object.entries(item.contents))modifyItem(s, id, count * n);
            break;
        default:
            throw Error('INVALID');
    }
    modifyItem(s, id, -n);
}
const missionItems = [
    'wood100',
    'food100',
    'stone50',
    'speed300',
    'build900',
    'supplies',
    'recruit0',
    'military',
    'medkit',
    'xp20',
    'shield1',
    'research900',
    'royal',
    'speed3600'
];
function rewardItem(s) {
    const id = missionItems[(s.reward - 1) % missionItems.length];
    if (itemCount(s, id) < itemLimit) modifyItem(s, id, 1);
}
const dailyItems = [
    'wood100',
    'food100',
    'stone50',
    'speed30',
    'iron25',
    'supplies',
    'speed300',
    'xp20',
    'medkit',
    'repair',
    'build900',
    'recruit0',
    'train900',
    'wood500',
    'food500',
    'stone250',
    'shield1',
    'iron125',
    'research900',
    'heal900',
    'march25',
    'recruit1',
    'military',
    'recruit2',
    'xp100',
    'recruit3',
    'shield8',
    'sword',
    'bow',
    'armor',
    'speed3600',
    'royal'
];
const dailyTasks = [
    [
        'Recolher produção',
        250,
        20,
        'madeira'
    ],
    [
        'Concluir uma construção',
        1,
        25,
        'item_build900'
    ],
    [
        'Treinar ou curar soldados',
        20,
        20,
        'infantaria'
    ],
    [
        'Concluir uma pesquisa',
        1,
        15,
        'item_research900'
    ],
    [
        'Concluir expedição e retornar',
        1,
        20,
        'item_march25'
    ],
    [
        'Vencer uma batalha e retornar',
        1,
        15,
        'item_sword'
    ],
    [
        'Apoiar a aliança',
        1,
        10,
        'item_royal'
    ],
    [
        'Trazer recursos do mapa',
        160,
        25,
        'item_march25'
    ]
];
const dailyMilestones = [
    20,
    50,
    75
];
const weeklyEvents = [
    {
        title: 'Colheita do vale',
        detail: 'Recolha recursos produzidos na cidade.',
        task: 0,
        goals: [
            2000,
            6000,
            12000
        ],
        art: 'madeira'
    },
    {
        title: 'Treinamento de soldados',
        detail: 'Treine ou cure soldados.',
        task: 2,
        goals: [
            100,
            250,
            500
        ],
        art: 'infantaria'
    },
    {
        title: 'Rotas do reino',
        detail: 'Conclua expedições e traga suas tropas de volta.',
        task: 4,
        goals: [
            4,
            10,
            20
        ],
        art: 'item_march25'
    },
    {
        title: 'Bandeiras do vale',
        detail: 'Vença batalhas e conclua o retorno.',
        task: 5,
        goals: [
            2,
            5,
            10
        ],
        art: 'item_sword'
    }
];
const dailyPrizes = [
    {
        wood100: 1,
        food100: 1
    },
    {
        speed300: 1,
        stone50: 1
    },
    {
        supplies: 1,
        xp20: 1
    }
];
const weeklyPrizes = [
    {
        wood500: 1,
        food500: 1
    },
    {
        build900: 1,
        train900: 1
    },
    {
        royal: 1,
        speed3600: 1
    }
];
function periodDay(t) {
    return Math.floor(t / day);
}
function periodWeek(t) {
    return Math.floor((t / day + 3) / 7);
}
function activityState(t, l = 1) {
    return {
        day: periodDay(t),
        week: periodWeek(t),
        dayLevel: l,
        weekLevel: l,
        daily: dailyTasks.map(()=>0),
        weekly: 0,
        dayClaim: [
            false,
            false,
            false
        ],
        weekClaim: [
            false,
            false,
            false
        ]
    };
}
function migrateActivity(s) {
    const a = s.activity;
    if (a.dayLevel === undefined) a.dayLevel = 1;
    if (a.weekLevel === undefined) a.weekLevel = 1;
    if (Array.isArray(a.daily) && a.daily.length === 7) a.daily.push(0);
}
function dailyGoal(s, i) {
    const l = s.activity.dayLevel;
    if (i === 0) return dailyTasks[i][1] * (1 + Math.floor((l - 1) ** 2 / 5));
    if (i === 2) return dailyTasks[i][1] + 4 * (l - 1);
    if (i === 7) return dailyTasks[i][1] * (1 + Math.floor((l - 1) / 4));
    return dailyTasks[i][1];
}
function weeklyEvent(s) {
    const e = weeklyEvents[(s.activity.week % weeklyEvents.length + weeklyEvents.length) % weeklyEvents.length], l = s.activity.weekLevel;
    const m = e.task === 0 ? 1 + Math.floor((l - 1) ** 2 / 5) : e.task === 2 ? 1 + Math.floor((l - 1) / 8) : 1 + Math.floor((l - 1) / 15);
    return {
        ...e,
        goals: e.goals.map((n)=>n * m)
    };
}
function syncActivity(s) {
    const a = s.activity;
    if (a.day !== periodDay(s.t)) {
        a.day = periodDay(s.t);
        a.dayLevel = s.levels[0];
        a.daily = dailyTasks.map(()=>0);
        a.dayClaim = [
            false,
            false,
            false
        ];
        s.v++;
    }
    if (a.week !== periodWeek(s.t)) {
        a.week = periodWeek(s.t);
        a.weekLevel = s.levels[0];
        a.weekly = 0;
        a.weekClaim = [
            false,
            false,
            false
        ];
        s.v++;
    }
}
function validActivity(s) {
    const a = s.activity, nat = (v)=>Number.isSafeInteger(v) && v >= 0;
    const flags = (v)=>Array.isArray(v) && v.length === 3 && v.every((b)=>typeof b === 'boolean');
    const level = (v)=>Number.isSafeInteger(v) && v >= 1 && v <= MAX_LEVEL;
    return !!a && nat(a.day) && nat(a.week) && a.day <= periodDay(s.t) && a.week <= periodWeek(s.t) && level(a.dayLevel) && level(a.weekLevel) && Array.isArray(a.daily) && a.daily.length === dailyTasks.length && a.daily.every((v, i)=>nat(v) && v <= dailyGoal(s, i)) && nat(a.weekly) && a.weekly <= weeklyEvent(s).goals[2] && flags(a.dayClaim) && flags(a.weekClaim);
}
function recordActivity(s, i, n) {
    if (!Number.isSafeInteger(n) || n <= 0 || !Number.isInteger(i) || i < 0 || i >= dailyTasks.length) return;
    syncActivity(s);
    const a = s.activity, e = weeklyEvent(s), goal = dailyGoal(s, i), previous = a.daily[i];
    a.daily[i] = Math.min(goal, a.daily[i] + n);
    if (previous < goal && a.daily[i] >= goal) addLordXP(s, [
        35,
        40,
        35,
        35,
        35,
        45,
        25,
        30
    ][i]);
    if (e.task === i) a.weekly = Math.min(e.goals[2], a.weekly + n);
}
function dailyScore(s) {
    return dailyTasks.reduce((total, d, i)=>total + (s.activity.daily[i] >= dailyGoal(s, i) ? d[2] : 0), 0);
}
function activityReady(s) {
    return dailyMilestones.filter((v, i)=>dailyScore(s) >= v && !s.activity.dayClaim[i]).length + weeklyEvent(s).goals.filter((v, i)=>s.activity.weekly >= v && !s.activity.weekClaim[i]).length;
}
function activityPrize(s, weekly, i) {
    const base = (weekly ? weeklyPrizes : dailyPrizes)[i], l = weekly ? s.activity.weekLevel : s.activity.dayLevel;
    return Object.fromEntries(Object.entries(base).map(([k, v])=>{
        const kind = itemsById[k].kind, scale = kind === 'resource' ? 1 + Math.floor((l - 1) ** 2 / 15) : kind === 'speed' ? 1 + Math.floor((l - 1) / 7) : 1 + Math.floor((l - 1) / 10);
        return [
            k,
            v * scale
        ];
    }));
}
function claimActivity(s, weekly, i) {
    check(Number.isSafeInteger(i) && i >= 0 && i < 3);
    syncActivity(s);
    const a = s.activity, flags = weekly ? a.weekClaim : a.dayClaim, steps = weekly ? weeklyEvent(s).goals : dailyMilestones, prize = activityPrize(s, weekly, i);
    check(!flags[i] && (weekly ? a.weekly : dailyScore(s)) >= steps[i], 'REQUIREMENT');
    for (const [id, n] of Object.entries(prize))check(itemCount(s, id) + n <= itemLimit, 'ITEM_LIMIT');
    for (const [id, n] of Object.entries(prize))modifyItem(s, id, n);
    flags[i] = true;
    addLordXP(s, (weekly ? 80 : 30) * (i + 1));
}
const formations = [
    {
        name: 'Equilibrada',
        desc: 'Sem requisitos ou modificadores. Adequada a qualquer exército.',
        unit: -1,
        ratio: 0
    },
    {
        name: 'Muralha de escudos',
        desc: 'Com pelo menos 35% de infantaria: infantaria recebe 15% menos dano; arqueiros causam 8% mais dano.',
        unit: 0,
        ratio: .35
    },
    {
        name: 'Investida montada',
        desc: 'Com pelo menos 25% de cavalaria: cavaleiros causam 18% mais dano; infantaria causa 5% menos dano.',
        unit: 2,
        ratio: .25
    },
    {
        name: 'Linha de cerco',
        desc: 'Com pelo menos 15% de máquinas de cerco: cerco causa 20% mais dano contra muros; máquinas recebem 10% mais dano.',
        unit: 3,
        ratio: .15
    }
];
function validFormation(i) {
    return Number.isInteger(i) && i >= 0 && i < formations.length;
}
function activeFormation(a, i) {
    const f = formations[i];
    return f && sum(a) > 0 && (i === 0 || a[f.unit] >= sum(a) * f.ratio) ? i : 0;
}
function formationDamage(f, i, wall) {
    return f === 1 && i === 1 ? 1.08 : f === 2 && i === 2 ? 1.18 : f === 2 && i === 0 ? .95 : f === 3 && i === 3 && wall > 0 ? 1.2 : 1;
}
function formationReceived(f, i) {
    return f === 1 && i === 0 ? .85 : f === 3 && i === 3 ? 1.1 : 1;
}
const allianceStore = [
    {
        id: 'supplies',
        price: 12,
        limit: 4,
        level: 1
    },
    {
        id: 'speed300',
        price: 15,
        limit: 4,
        level: 1
    },
    {
        id: 'medkit',
        price: 15,
        limit: 3,
        level: 1
    },
    {
        id: 'shield1',
        price: 24,
        limit: 2,
        level: 2
    },
    {
        id: 'wood2500',
        price: 40,
        limit: 2,
        level: 5
    },
    {
        id: 'food2500',
        price: 40,
        limit: 2,
        level: 5
    },
    {
        id: 'stone1250',
        price: 40,
        limit: 2,
        level: 5
    },
    {
        id: 'iron625',
        price: 40,
        limit: 2,
        level: 5
    },
    {
        id: 'campaignChest',
        price: 75,
        limit: 1,
        level: 10
    },
    {
        id: 'speed28800',
        price: 120,
        limit: 1,
        level: 15
    },
    {
        id: 'shield24',
        price: 180,
        limit: 1,
        level: 20
    }
];
const maxMerit = 5000;
function strategyState(t) {
    return {
        formation: 0,
        merit: 0,
        day: periodDay(t),
        donations: 0,
        campaignRewards: 0,
        bought: allianceStore.map(()=>0),
        victories: 0,
        best: 0
    };
}
function syncStrategy(s) {
    if (s.strategy.day !== periodDay(s.t)) {
        s.strategy.day = periodDay(s.t);
        s.strategy.donations = 0;
        s.strategy.campaignRewards = 0;
        s.strategy.bought = allianceStore.map(()=>0);
    }
}
function validStrategy(s) {
    const a = s.strategy, nat = (n)=>Number.isSafeInteger(n) && n >= 0;
    return !!a && validFormation(a.formation) && nat(a.merit) && a.merit <= maxMerit && a.day === periodDay(s.t) && nat(a.donations) && a.donations <= 6 && nat(a.campaignRewards) && a.campaignRewards <= 8 && Array.isArray(a.bought) && a.bought.length === allianceStore.length && a.bought.every((n, i)=>nat(n) && n <= allianceStore[i].limit) && nat(a.victories) && nat(a.best) && a.best <= MAX_LEVEL;
}
function donationCost(s) {
    const scale = 1 + Math.floor((s.levels[0] - 1) / 5);
    return [
        50 * scale,
        50 * scale,
        15 * scale,
        0
    ];
}
function donationMerit(s) {
    return 12 + 2 * Math.floor((s.levels[0] - 1) / 5);
}
function addMerit(s, n) {
    s.strategy.merit = Math.min(maxMerit, s.strategy.merit + n);
}
function storeAvailability(s, i) {
    const d = allianceStore[i];
    if (!d || s.region.clan < 0 || s.levels[0] < d.level) return 0;
    return Math.max(0, Math.min(d.limit - s.strategy.bought[i], Math.floor(s.strategy.merit / d.price), itemLimit - itemCount(s, d.id)));
}
function buyAlliance(s, i, n) {
    check(Number.isInteger(i) && Number.isSafeInteger(n) && n > 0, 'INVALID');
    syncStrategy(s);
    check(n <= storeAvailability(s, i), 'STORE_LIMIT');
    const d = allianceStore[i];
    modifyItem(s, d.id, n);
    s.strategy.merit -= d.price * n;
    s.strategy.bought[i] += n;
}
function challengeMax(s, p) {
    return tile(p).k === 4 && !same(p, first) && s.levels[0] >= 5 ? Math.min(MAX_LEVEL, s.levels[0]) : 0;
}
function challengeValid(s, p, n) {
    return Number.isInteger(n) && (n === 0 || n >= 5 && n <= challengeMax(s, p));
}
function challengeGuard(p, n) {
    if (!n) return guard(p);
    const lvl = tile(p).l, scale = 1 + (lvl - 1) * .045;
    return [
        Math.round(12 * n * scale),
        Math.round(5 * n * scale),
        Math.round(3 * n * scale),
        Math.round(n * scale)
    ];
}
function challengeLoot(n) {
    return [
        165,
        125,
        80,
        40
    ].map((v)=>Math.round(v * n * (1 + (n - 5) * .025)));
}
function challengeCooldown(n) {
    return Math.min(3600000, 300000 + 60000 * n);
}
function challengeReward(s, j) {
    if (!j.challenge || !j.battle?.win) return;
    s.strategy.victories = Math.min(Number.MAX_SAFE_INTEGER, s.strategy.victories + 1);
    s.strategy.best = Math.max(s.strategy.best, j.challenge);
    if (s.strategy.campaignRewards >= 8) return;
    s.strategy.campaignRewards++;
    addLordXP(s, 25 + 12 * j.challenge);
    if (s.region.clan >= 0) addMerit(s, Math.min(30, 4 + Math.floor(j.challenge / 2)));
    const id = j.challenge >= 20 ? 'campaignChest' : j.challenge >= 10 ? 'military' : 'xp20';
    if (itemCount(s, id) < itemLimit) modifyItem(s, id, 1);
}
function botMarchArmy(b, fraction) {
    const limit = Math.min(b.levels[0] * 40, Math.max(1, Math.floor(sum(b.army) * fraction))), a = zero(), total = sum(b.army);
    if (!total) return a;
    for(let i = 0; i < 4; i++)a[i] = Math.min(b.army[i], Math.floor(limit * b.army[i] / total));
    let rest = limit - sum(a);
    for(let i = 0; i < 4 && rest > 0; i++){
        const n = Math.min(rest, b.army[i] - a[i]);
        a[i] += n;
        rest -= n;
    }
    return a;
}
function gatheringSeconds(s, n) {
    return s.levels[0] < 5 || n <= 0 ? 0 : Math.min(600, Math.max(10, Math.ceil(n / (5 + Math.max(0, s.tech[0] - 2) * 2))));
}
function gatheringAmount(s, p, j) {
    return Math.min(cargo(s, j), Math.round(tile(p).l * 160 * (1 + Math.max(0, s.levels[0] - 10) * .10)));
}
function gatheredSoFar(j, t) {
    const fraction = Math.max(0, Math.min(1, (t - j.start) / Math.max(1, j.end - j.start)));
    return j.loot.map((n)=>Math.floor(n * fraction));
}
const ownerVerifier = "d7731ae220fcf245d5203ac6e50ae570f88427a9972dd307fd326c7846a4afda";
const ownerSessionMs = 15 * 60 * 1000;
async function verifyOwnerKey(key) {
    if (typeof key !== "string" || key.length > 128) return false;
    const bits = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("coroas-owner-v1:" + key.trim()));
    return Array.from(new Uint8Array(bits), (b)=>b.toString(16).padStart(2, "0")).join("") === ownerVerifier;
}
const auditLimit = 150;
function validAudit(s) {
    return Array.isArray(s.audit) && s.audit.length <= auditLimit && s.audit.every((x)=>x && Number.isSafeInteger(x.t) && Number.isSafeInteger(x.target) && x.target >= 0 && x.target < 13 && typeof x.action === 'string' && x.action.length < 30 && typeof x.detail === 'string' && x.detail.length <= 200);
}
function adminOrder(w, payload) {
    const { target, action, i, n, item } = payload || {};
    const all = governors(w);
    check(Number.isSafeInteger(target) && target >= 0 && target < all.length, 'INVALID');
    const b = all[target];
    const integer = (v, min, max)=>Number.isSafeInteger(v) && v >= min && v <= max;
    const index = (v, max)=>integer(v, 0, max - 1);
    let detail = '';
    switch(action){
        case 'allItems':
            check(integer(n, 1, 1000), 'INVALID');
            for (const d of itemCatalog)check(itemCount(b, d.id) + n <= itemLimit, 'ITEM_LIMIT');
            for (const d of itemCatalog)modifyItem(b, d.id, n);
            detail = 'Todos os ' + itemCatalog.length + ' itens +' + n + ' de cada';
            break;
        case 'allResources':
            check(integer(n, 1, 100000), 'INVALID');
            check(b.pending.every((v)=>v <= Number.MAX_SAFE_INTEGER - n), 'ITEM_LIMIT');
            credit(b, [
                n,
                n,
                n,
                n
            ], 'Área do desenvolvedor');
            detail = 'Todos os recursos +' + n + ' de cada';
            break;
        case 'resource':
            {
                check(index(i, 4) && integer(n, -100000, 100000) && n !== 0, 'INVALID');
                let d = zero();
                if (n > 0) {
                    d[i] = n;
                    credit(b, d, 'Administração');
                } else {
                    check(b.r[i] + b.pending[i] >= -n, 'INSUFFICIENT_RESOURCES');
                    d[i] = -Math.min(-n, b.r[i]);
                    book(b, d, 'Administração');
                    b.pending[i] -= -n + d[i];
                }
                detail = goods[i] + ' ' + (n > 0 ? '+' : '') + n;
                break;
            }
        case 'item':
            check(typeof item === 'string' && Object.hasOwn(itemsById, item) && integer(n, -10000, 10000) && n !== 0, 'INVALID');
            modifyItem(b, item, n);
            detail = itemsById[item].name + ' ' + (n > 0 ? '+' : '') + n;
            break;
        case 'troops':
            check(index(i, 4) && integer(n, -100000, 100000) && n !== 0 && b.army[i] + n >= 0 && b.army[i] + n <= 1000000, 'INVALID');
            b.army[i] += n;
            detail = units[i] + ' ' + (n > 0 ? '+' : '') + n;
            break;
        case 'building':
            check(index(i, names.length) && integer(n, 1, MAX_LEVEL) && n > b.levels[i] && (!i || n <= b.levels[0]), 'REQUIREMENT');
            check(!b.jobs.some((j)=>j.kind === 'build' && j.i === i), 'QUEUE_BUSY');
            if (b.layout && !b.levels[i]) {
                let p = suggestParcel(b, i);
                check(p, 'PARCEL');
                b.layout[i] = p;
            }
            b.levels[i] = n;
            detail = names[i] + ' → Nv. ' + n;
            break;
        case 'complete':
            check(b.jobs.some((j)=>[
                    'build',
                    'train',
                    'tech',
                    'heal'
                ].includes(j.kind)), 'EMPTY');
            b.jobs.filter((j)=>[
                    'build',
                    'train',
                    'tech',
                    'heal'
                ].includes(j.kind)).forEach((j)=>j.end = b.t);
            advance(b, b.t, w);
            detail = 'Filas internas concluídas';
            break;
        case 'shield':
            check(integer(n, 0, 72), 'INVALID');
            b.region.shield = n ? b.t + n * 3600000 : 0;
            detail = 'Proteção: ' + n + ' h';
            break;
        case 'repair':
            check(b.region.breach > 0, 'EMPTY');
            b.region.breach = 0;
            detail = 'Muro reparado';
            break;
        case 'heal':
            check(sum(b.hurt) > 0, 'EMPTY');
            b.hurt.forEach((v, k)=>{
                b.army[k] += v;
                b.healed += v;
            });
            b.hurt = zero();
            detail = 'Soldados feridos recuperados';
            break;
        case 'xp':
            check(index(i, 3) && integer(n, -10000, 10000) && n !== 0 && b.region.xp[i] + n >= 0, 'INVALID');
            b.region.xp[i] += n;
            detail = officers[i] + ' XP ' + (n > 0 ? '+' : '') + n;
            break;
        case 'research':
            check(index(i, 3) && integer(n, 0, researchLimit(b, i)) && !b.jobs.some((j)=>j.kind === 'tech' && j.i === i), 'REQUIREMENT');
            b.tech[i] = n;
            detail = research[i] + ' → ' + n;
            break;
        default:
            throw Error('INVALID');
    }
    b.v++;
    if (b !== w) w.v++;
    w.audit.unshift({
        t: w.t,
        target,
        action,
        detail
    });
    w.audit = w.audit.slice(0, auditLimit);
    return detail;
}
function adminOverview(w, remote = false) {
    return {
        players: governors(w).map((b, i)=>({
                id: i,
                name: b.cityName || (i === 0 ? 'Valedouro' : remote && i === 1 ? 'Altamar' : rivals[i - 1] + ' · IA'),
                levels: b.levels.slice(),
                resources: b.r.slice(),
                pending: b.pending.slice(),
                troops: b.army.slice(),
                hurt: b.hurt.slice(),
                tech: b.tech.slice(),
                xp: b.region.xp.slice(),
                shield: b.region.shield,
                breach: b.region.breach,
                jobs: b.jobs.length,
                storage: cap(b),
                armyCapacity: armyCapacity(b),
                power: power(b),
                lordLevel: lordLevel(b),
                base: b.base.slice(),
                gear: b.region.gear.slice(),
                inventory: Object.fromEntries(itemCatalog.map((x)=>[
                        x.id,
                        itemCount(b, x.id)
                    ]))
            })),
        audit: w.audit.slice(0, 30),
        t: w.t
    };
}
function initial(t) {
    return {
        bots: [],
        base: home,
        next: 0,
        start: t,
        human: false,
        schema: 3,
        mapRevision,
        economyRevision: ECONOMY.revision,
        estates: estates(),
        cup: season(t),
        court: courtState(),
        royalRole: -1,
        imperialHistory: [],
        region: district(t),
        v: 0,
        t,
        id: 0,
        r: [
            1500,
            1500,
            600,
            200
        ],
        levels: names.map((_, i)=>+[
                0,
                2,
                4,
                13
            ].includes(i)),
        stock: zero(),
        stockCarry: zero(),
        army: [
            20,
            0,
            0,
            0
        ],
        hurt: zero(),
        dead: zero(),
        trained: 0,
        lordXP: 0,
        lordClaimed: 0,
        healed: 0,
        taken: false,
        won: false,
        returned: false,
        second: false,
        tech: [
            0,
            0,
            0
        ],
        jobs: [],
        mail: [],
        ledger: [],
        used: {},
        pending: zero(),
        boost: 4,
        inventory: {},
        audit: [],
        dailyNext: t + day,
        dailyStep: 0,
        activity: activityState(t),
        strategy: strategyState(t),
        reward: 0,
        aid: 0,
        skip: false,
        fav: []
    };
}
function storageAt(l) {
    return l <= 5 ? 2000 + 1000 * l : l <= 10 ? Math.floor(7000 * 1.55 ** (l - 5)) : Math.floor(7000 * 1.55 ** 5 * (1 + (l - 10) / 5) ** 2);
}
const cap = (s)=>storageAt(s.levels[4]), beds = (s)=>20 * s.levels[3] + Math.max(0, s.levels[3] - 10) * 15, rate10 = (s, i)=>{
    const l = s.levels[[
        1,
        5,
        6,
        7
    ][i]];
    return Math.round(l * (s.pioneer ? ECONOMY.pioneerRates : [
        720,
        900,
        540,
        360
    ])[i] * 10 * (1 + economyBonus(s.tech[1])) * (1 + Math.max(0, l - 10) * ECONOMY.advancedProductionGrowth));
}, rate = (s, i)=>rate10(s, i) / 10;
function accrueStock(s, end) {
    const elapsed = Math.max(0, end - s.t), ceiling = 3600000 * cap(s);
    s.stock = s.stock.map((value, i)=>{
        const r = rate10(s, i), carry = s.stockCarry[i];
        if (value >= ceiling || r > 0 && elapsed >= Math.ceil((10 * (ceiling - value) - carry) / r)) {
            s.stockCarry[i] = 0;
            return ceiling;
        }
        const increment = elapsed * r + carry;
        s.stockCarry[i] = increment % 10;
        return value + Math.floor(increment / 10);
    });
    s.t = end;
    syncActivity(s);
    syncStrategy(s);
}
function lordXPFor(level) {
    let n = Math.max(0, Math.min(LORD_MAX, level) - 1);
    return 50 * n * n + 60 * n;
}
function lordLevel(s) {
    let lo = 1, hi = LORD_MAX;
    while(lo < hi){
        const mid = Math.ceil((lo + hi) / 2);
        if (lordXPFor(mid) <= s.lordXP) lo = mid;
        else hi = mid - 1;
    }
    return lo;
}
function addLordXP(s, n) {
    if (Number.isSafeInteger(n) && n > 0) s.lordXP = Math.min(lordXPFor(LORD_MAX), (s.lordXP || 0) + n);
}
function buildXP(i, l) {
    return i === 0 ? 100 + 40 * l : 40 + 12 * l;
}
function researchXP(l) {
    return 40 + 10 * l;
}
function legacyLordXP(s) {
    let xp = 0;
    for(let i = 0; i < s.levels.length; i++)for(let l = 1; l <= Math.min(MAX_LEVEL, s.levels[i]); l++)if (i || l > 1) xp += buildXP(i, l);
    for (const rank of s.tech)for(let l = 1; l <= Math.min(MAX_LEVEL, rank); l++)xp += researchXP(l);
    return Math.min(lordXPFor(LORD_MAX), xp + Math.min(30000, s.region.wins * 40) + Math.min(20000, s.reward * 40));
}
function lordPrize(level) {
    const n = Math.max(1, Math.floor(level / 5));
    return {
        wood500: n * n,
        food500: n * n,
        stone250: n * n,
        iron125: n * n,
        speed3600: n,
        ...level % 10 === 0 ? {
            shield8: 1
        } : {}
    };
}
function claimLord(s) {
    const level = (s.lordClaimed + 1) * 5;
    check(level <= lordLevel(s) && level <= LORD_MAX, 'REQUIREMENT');
    const prize = lordPrize(level);
    for (const [id, n] of Object.entries(prize))check(itemCount(s, id) + n <= itemLimit, 'ITEM_LIMIT');
    for (const [id, n] of Object.entries(prize))modifyItem(s, id, n);
    s.lordClaimed++;
}
function economyBonus(n) {
    return ECONOMY.researchEconomyEarly * Math.min(10, n) + ECONOMY.researchEconomyLate * Math.max(0, n - 10);
}
function armyCapacity(s) {
    const l = s.levels[0];
    return ECONOMY.armyBase + ECONOMY.armyCastleLinear * l + ECONOMY.armyCastleSquare * l * l + ECONOMY.armySchool * sum(schools.map((i)=>s.levels[i])) + ECONOMY.armyAssembly * s.levels[15];
}
function armyCommitted(s) {
    return sum(s.army) + sum(s.hurt) + s.region.loan + sum(s.jobs.filter((j)=>j.p || j.kind === 'train' || j.kind === 'heal').flatMap((j)=>[
            ...j.a || [],
            ...j.wounds || []
        ]));
}
function armySpace(s) {
    return Math.max(0, armyCapacity(s) - armyCommitted(s));
}
function healMax(s) {
    return Math.min(sum(s.hurt), Math.floor(s.r[1] / 4));
}
function healPlan(n) {
    return {
        cost: [
            0,
            n * 4,
            0,
            0
        ],
        sec: n * 2
    };
}
function stockFullHours(s, i) {
    const r = rate(s, i);
    return r > 0 ? Math.max(0, (cap(s) - s.stock[i] / 3600000) / r) : Infinity;
}
function funding(s, c) {
    const missing = c.map((v, k)=>Math.max(0, v - s.r[k]));
    const available = c.map((v, k)=>Math.max(0, Math.min(cap(s) - s.r[k], Math.floor(s.stock[k] / 3600000) + Math.min(s.pending[k], cap(s) - s.r[k]))));
    const remaining = missing.map((v, k)=>Math.max(0, v - available[k]));
    const hours = c.map((v, k)=>v > cap(s) ? Infinity : remaining[k] > 0 ? rate(s, k) > 0 ? remaining[k] / rate(s, k) : Infinity : 0);
    return {
        missing,
        available,
        remaining,
        hours,
        eta: Math.max(...hours)
    };
}
function nextInvestment(s, target = 0) {
    const seen = new Set(), visit = (i)=>{
        if (seen.has(i) || s.levels[i] >= MAX_LEVEL) return null;
        seen.add(i);
        const d = plan(s, i);
        if (s.jobs.some((j)=>j.kind === 'build' && j.i === i)) return {
            i,
            d,
            inProgress: true
        };
        for (const [b, n] of d.req)if (s.levels[b] < n) {
            const x = visit(b);
            if (x) return x;
        }
        return {
            i,
            d,
            inProgress: false
        };
    };
    return visit(target);
}
function aidPlan(s) {
    const l = s.levels[0], scale = 1 + Math.floor(Math.max(0, l - 5) / 5);
    return [
        150,
        200,
        90,
        20
    ].map((v, k)=>{
        const grant = v * scale;
        return Math.max(0, Math.min(grant, grant * 2 - s.r[k] - Math.floor(s.stock[k] / 3600000) - s.pending[k]));
    });
}
function aidTroops(s) {
    return (!s.pioneer || s.levels[2]) && !armyCommitted(s) ? Math.min(10, armySpace(s)) : 0;
}
function buildLimit(s) {
    return s.levels[0] >= 20 ? 3 : s.levels[0] >= 10 ? 2 : 1;
}
function freeBuildQueue(s) {
    return [
        'build',
        'build2',
        'build3'
    ].slice(0, buildLimit(s)).find((q)=>!s.jobs.some((j)=>j.q === q));
}
function demolitionBlock(s, i, finishing = false) {
    if (!Number.isInteger(i) || i <= 0 || i >= names.length || !s.levels[i]) return 'Construção protegida ou inexistente.';
    if (s.levels[0] < 3) return 'Disponível a partir do Castelo nível 3.';
    const l = s.levels[i], target = l - 1;
    if (!target && [
        1,
        4,
        5,
        6,
        7,
        12,
        13
    ].includes(i)) return 'O último nível é necessário para a economia ou defesa.';
    if (!finishing && s.jobs.some((j)=>j.kind === 'build' && j.i === i)) return 'Já existe uma obra neste edifício.';
    if (!finishing && !freeBuildQueue(s)) return 'Todas as filas de obra estão ocupadas.';
    if (i === 3 && s.jobs.some((j)=>j.kind === 'heal') || i === 8 && s.jobs.some((j)=>j.kind === 'tech') || schools.includes(i) && s.jobs.some((j)=>j.kind === 'train' && schools[j.i] === i)) return 'Conclua a atividade deste edifício primeiro.';
    const shadow = {
        ...s,
        levels: s.levels.slice()
    };
    shadow.levels[i] = target;
    if (s.tech.some((n, k)=>n > researchLimit(shadow, k))) return 'Este nível é necessário para manter as pesquisas.';
    if (i === 4 && (s.r.some((n)=>n > cap(shadow)) || s.stock.some((n)=>n > 3600000 * cap(shadow)))) return 'O estoque ultrapassaria a nova capacidade.';
    if (armyCapacity(shadow) < armyCapacity(s) && armyCommitted(s) > armyCapacity(shadow)) return 'O exército excederia a nova capacidade.';
    if (i === 3 && beds(shadow) < sum(s.hurt) + s.region.reserved + sum(s.jobs.flatMap((j)=>j.wounds || (j.kind === 'heal' ? j.a : [])))) return 'Não há leitos suficientes.';
    if (i === 14 && s.estates.lands.length > territoryLimit(shadow)) return 'O limite de territórios seria excedido.';
    if (i === 12 && s.region.breach > 100 * target) return 'Repare o muro antes de reduzir seu nível.';
    for(let k = 0; k < names.length; k++){
        if (k === i) continue;
        const l0 = s.levels[k], pending = s.jobs.some((j)=>j.kind === 'build' && !j.demolition && j.i === k);
        if (!l0 && !pending) continue;
        for (const n of [
            ...new Set([
                ...l0 > (k === 0 ? 1 : 0) ? [
                    l0 - 1
                ] : [],
                ...pending ? [
                    l0
                ] : []
            ])
        ]){
            const before = {
                ...s,
                levels: s.levels.slice()
            }, after = {
                ...shadow,
                levels: shadow.levels.slice()
            };
            before.levels[k] = after.levels[k] = n;
            const old = plan(before, k).req.find(([b])=>b === i)?.[1] || 0;
            const req = plan(after, k).req.find(([b])=>b === i)?.[1] || 0;
            if (req > old) return names[k] + ' depende deste nível.';
        }
    }
    return '';
}
function demolitionPlan(s, i) {
    if (!Number.isInteger(i) || i <= 0 || i >= names.length || !s.levels[i]) return {
        sec: 0,
        target: 0
    };
    const preview = {
        ...s,
        levels: s.levels.slice()
    };
    preview.levels[i]--;
    return {
        target: preview.levels[i],
        sec: Math.max(15, Math.min(14400, Math.ceil(plan(preview, i).sec * .12)))
    };
}
function trainingLimit(s, u) {
    return Math.min(1000, 100 + Math.max(0, s.levels[schools[u]] - 5) * 25);
}
function marchLimit(s) {
    return Math.min(3, 1 + s.tech[0]);
}
function doctrineBonus(n) {
    return .05 * Math.min(10, n) + .025 * Math.max(0, n - 10);
}
function logisticsExtra(n) {
    return Math.max(0, n - 2);
}
function castleRank(l) {
    return l <= 10 ? 'Fundação' : l <= 20 ? 'Expansão' : l <= 30 ? 'Domínio' : 'Soberania ' + (l - 30);
}
function talentLimit(s) {
    return Math.min(TALENT_MAX, 4 + Math.floor(Math.max(0, s.levels[0] - 5) / 2));
}
function talentXP(rank) {
    return rank <= 4 ? 20 * rank : 80 + 30 * (rank - 4) * (rank - 3) / 2;
}
function collectable(s, i) {
    return Math.max(0, Math.min(Math.floor(s.stock[i] / 3600000), cap(s) - s.r[i]));
}
function compactHistory(s) {
    s.mail = s.mail.slice(0, 200);
    s.ledger = s.ledger.slice(-300);
}
function quest(s) {
    if (s.pioneer) return chapter(s);
    return [
        s.levels[1],
        s.taken,
        s.levels[0] >= 2,
        s.trained >= 10,
        s.won,
        s.returned,
        s.levels[3],
        s.healed || s.returned && !sum(s.hurt) && !s.jobs.some((j)=>j.kind === 'heal'),
        s.second
    ].findIndex((x)=>!x);
}
function lateCastleNeeds(n) {
    if (n < 10) return [
        [
            12,
            n
        ],
        [
            4,
            n
        ],
        ...[
            [
                [
                    8,
                    4
                ],
                [
                    1,
                    4
                ]
            ],
            [
                [
                    3,
                    4
                ],
                [
                    5,
                    5
                ]
            ],
            [
                [
                    8,
                    6
                ],
                [
                    6,
                    6
                ]
            ],
            [
                [
                    2,
                    7
                ],
                [
                    7,
                    7
                ]
            ],
            [
                [
                    8,
                    8
                ],
                [
                    11,
                    7
                ]
            ]
        ][n - 5] || []
    ];
    const groups = [
        [
            1,
            5
        ],
        [
            6,
            7
        ],
        [
            2,
            3
        ],
        [
            9,
            10
        ],
        [
            8,
            11,
            13,
            14,
            15
        ]
    ];
    const req = [
        [
            12,
            n
        ],
        [
            4,
            n
        ],
        ...groups[(n - 10) % 5].map((i)=>[
                i,
                n - 1
            ])
    ];
    if (n % 5 === 0) req.push([
        8,
        n - 1
    ], [
        1,
        n - 2
    ], [
        5,
        n - 2
    ], [
        6,
        n - 2
    ], [
        7,
        n - 2
    ]);
    return [
        ...new Map(req.map(([i, l])=>[
                i,
                [
                    i,
                    Math.max(l, ...req.filter((x)=>x[0] === i).map((x)=>x[1]))
                ]
            ])).values()
    ];
}
function lateFactor(n) {
    return (1 + (n - 9) / 5) ** 2;
}
function advancedPlan(s, i) {
    const n = s.levels[i], base = costs[i], starter = {
        1: [
            45,
            0,
            0,
            0
        ],
        5: [
            65,
            0,
            0,
            0
        ],
        6: [
            60,
            35,
            0,
            0
        ],
        12: [
            110,
            75,
            45,
            0
        ]
    };
    const c = i ? (starter[i] || base).slice(0, 4).map((v)=>Math.round(v * 1.85 ** 4 * 1.5 * 1.55 ** 4 * lateFactor(n) * (1 + (n - 9) * ECONOMY.advancedCostGrowth * .6))) : [
        6500,
        5800,
        4800,
        2300
    ].map((v)=>Math.round(v * 1.52 ** 4 * lateFactor(n) * (1 + (n - 9) * ECONOMY.advancedCostGrowth)));
    const req = i ? [
        [
            0,
            n + 1
        ]
    ] : lateCastleNeeds(n);
    if (i !== 4) {
        let l = 0;
        while(l < MAX_LEVEL && storageAt(l) < Math.max(...c))l++;
        if (l > 0) req.push([
            4,
            l
        ]);
    }
    for (const [k, j] of [
        1,
        5,
        6,
        7
    ].entries())if (c[k] > 0 && j !== i) req.push([
        j,
        1
    ]);
    return {
        cost: c,
        sec: Math.round((i ? 72 + Math.ceil((n - 9) * ([
            1,
            5,
            6,
            7
        ].includes(i) ? 1 : 1.5)) : 168 + Math.ceil((n - 9) * 7)) * 3600 * (s.pioneer ? 1 : Math.min(1, .045 + .025 * (n - 10)))),
        req: [
            ...new Map(req.map(([k, l])=>[
                    k,
                    [
                        k,
                        Math.max(l, ...req.filter((x)=>x[0] === k).map((x)=>x[1]))
                    ]
                ])).values()
        ].filter(([k, l])=>s.levels[k] < l)
    };
}
function plan(s, i) {
    const d = basePlan(s, i), req = d.req.slice();
    if (i !== 4 && d.sec > 0) {
        let l = 0;
        while(l < MAX_LEVEL && storageAt(l) < Math.max(...d.cost))l++;
        if (s.levels[4] < l && !req.some((x)=>x[0] === 4 && x[1] >= l)) req.push([
            4,
            l
        ]);
    }
    return {
        ...d,
        req,
        sec: royalTime(s, 'build', d.sec)
    };
}
function basePlan(s, i) {
    if (s.levels[i] >= MAX_LEVEL) return {
        cost: zero(),
        sec: 0,
        req: []
    };
    if (s.levels[i] >= 10) return advancedPlan(s, i);
    if (s.pioneer) return pioneerPlan(s, i);
    let n = s.levels[i], a = costs[i], e = i ? n : n - 1;
    const c = a.slice(0, 4).map((v)=>Math.round(v * 1.6 ** e)), req = (i ? [
        [
            0,
            Math.max(n + 1, a[5])
        ]
    ] : (n >= 5 ? lateCastleNeeds(n) : needs[n]) || []).map((x)=>x.slice());
    if (i !== 4) {
        let l = 0;
        while(l < MAX_LEVEL && storageAt(l) < Math.max(...c))l++;
        if (l > 0) req.push([
            4,
            l
        ]);
    }
    return {
        cost: c,
        sec: Math.round(a[4] * 1.45 ** e),
        req: req.filter(([b, l])=>s.levels[b] < l)
    };
}
function researchLimit(s, i) {
    return i === 0 ? s.levels[8] >= 5 ? 2 + Math.floor(Math.max(0, s.levels[8] - 10) / 5) : Math.min(1, s.levels[8]) : s.levels[8];
}
function techPlan(s, i) {
    const rank = s.tech[i];
    if (!s.pioneer && rank < 10) return {
        cost: [
            90,
            100,
            40,
            10
        ],
        sec: royalTime(s, 'tech', 24)
    };
    const factor = rank < 10 ? 1.45 ** rank : 1.45 ** 9 * lateFactor(rank);
    const sec = rank < 10 ? [
        600,
        1800,
        5400,
        10800,
        21600,
        43200,
        64800,
        86400,
        108000,
        129600
    ][rank] : 129600 + (rank - 9) * 10800;
    const cost = [
        90,
        100,
        40,
        10
    ].map((v)=>Math.round(v * factor));
    let storage = 0;
    while(storage < MAX_LEVEL && storageAt(storage) < Math.max(...cost))storage++;
    return {
        cost,
        sec: royalTime(s, 'tech', sec),
        storage
    };
}
function rallyDelay(s) {
    return Math.max(3, 15 - 2 * s.levels[15]);
}
function train(s, u, n) {
    return {
        cost: [
            5,
            10,
            0,
            0
        ].map((_, i)=>[
                [
                    5,
                    10,
                    0,
                    0
                ],
                [
                    8,
                    9,
                    0,
                    1
                ],
                [
                    9,
                    14,
                    0,
                    3
                ],
                [
                    14,
                    10,
                    4,
                    5
                ]
            ][u][i] * n),
        sec: royalTime(s, 'train', Math.ceil(n * (2 + u) * (1 + Math.max(0, s.levels[0] - 5) * .5) / (1 + .2 * (s.levels[schools[u]] - 1))))
    };
}
function check(ok, code = 'INVALID') {
    if (!ok) throw Error(code);
}
function book(s, d, cause) {
    s.r = s.r.map((v, i)=>v + d[i]);
    s.ledger.push({
        t: s.t,
        d,
        cause
    });
}
function credit(s, d, cause) {
    let a = d.map((v, i)=>Math.min(v, cap(s) - s.r[i]));
    book(s, a, cause);
    a.forEach((v, i)=>s.pending[i] += d[i] - v);
}
function fight(a, b, bonus = 0, wall = 0, defense = 0, formation = 0, defenderFormation = 0) {
    const fs = [
        activeFormation(a, formation),
        activeFormation(b, defenderFormation)
    ];
    let hp = [
        a,
        b
    ].map((ar)=>ar.map((n, i)=>n * stats[i][2])), rounds = 0;
    const count = (h)=>h.map((v, i)=>Math.ceil(v / stats[i][2]));
    while(rounds < 30 && hp.every((h)=>sum(h) > 0)){
        let next = hp.map((h)=>h.slice());
        rounds++;
        hp.forEach((h, k)=>count(h).forEach((n, i)=>{
                if (!n) return;
                let target = (i === 2 ? [
                    1,
                    0,
                    2,
                    3
                ] : [
                    0,
                    2,
                    1,
                    3
                ]).find((j)=>hp[1 - k][j] > 0);
                let adv = [
                    2,
                    0,
                    1,
                    -1
                ][i] === target || i === 3 && wall && k === 0;
                let damage = Math.max(1, Math.floor(n * stats[i][0] * (1 + (adv ? 0.2 : 0) + (k ? defense : bonus)) * 10 * formationDamage(fs[k], i, k ? 0 : wall) * formationReceived(fs[1 - k], target) / (10 + stats[target][1] + (k || i === 3 ? 0 : wall))));
                next[1 - k][target] = Math.max(0, next[1 - k][target] - damage);
            }));
        hp = next;
    }
    return {
        win: !sum(hp[1]) && sum(hp[0]) > 0,
        left: count(hp[0]),
        enemy: count(hp[1]),
        rounds,
        formation: fs[0],
        defenderFormation: fs[1]
    };
}
function guard(p) {
    let a = tile(p);
    return same(p, first) ? [
        8,
        0,
        0,
        0
    ] : [
        10 * a.l,
        3 * a.l,
        a.l - 1,
        0
    ];
}
function distance(p, base = home) {
    return Math.hypot(p[0] - base[0], p[1] - base[1]);
}
const loadArmy = (a)=>sum(a.map((n, i)=>n * stats[i][4]));
function report(s, j, title) {
    s.mail.unshift({
        title,
        t: s.t,
        ...structuredClone(j)
    });
}
function back(s, j, ms) {
    j.kind = 'back';
    delete j.motionAt;
    delete j.motionFraction;
    delete j.travelDuration;
    j.start = s.t;
    j.end = s.t + ms;
    s.jobs.push(j);
}
function finish(s, j, w = s) {
    let { i, kind, a, p } = j;
    if (kind === 'build' && j.demolition) {
        if (s.levels[i] !== j.from || demolitionBlock(s, i, true)) {
            book(s, zero(), 'Demolição interrompida · ' + names[i]);
            return;
        }
        if (!s.demolitionPeaks) s.demolitionPeaks = names.map(()=>0);
        s.demolitionPeaks[i] = Math.max(s.demolitionPeaks[i], s.levels[i]);
        s.levels[i]--;
        if (s.layout && !s.levels[i]) s.layout[i] = null;
        book(s, zero(), 'Demolição concluída · ' + names[i]);
        return;
    }
    if (kind === 'build') {
        const rebuilt = (s.demolitionPeaks?.[i] || 0) >= s.levels[i] + 1;
        if (!rebuilt && i === 1 && !s.levels[1]) s.stock[0] += 60 * 3600000;
        if (!rebuilt && s.pioneer && !s.levels[i] && [
            5,
            6
        ].includes(i)) s.stock[i === 5 ? 1 : 2] += (i === 5 ? 115 : 55) * 3600000;
        s.levels[i]++;
        if (!rebuilt) {
            addLordXP(s, buildXP(i, s.levels[i]));
            recordActivity(s, 1, 1);
        }
    }
    if (kind === 'tech') {
        s.tech[i]++;
        addLordXP(s, researchXP(s.tech[i]));
        recordActivity(s, 3, 1);
    }
    if (kind === 'train' || kind === 'heal') {
        a.forEach((n, k)=>s.army[k] += n);
        if (kind === 'train') {
            s.trained += a[0];
            recordActivity(s, 2, sum(a));
        } else {
            s.healed += sum(a);
            recordActivity(s, 2, sum(a));
        }
    }
    if (kind === 'hold') {
        back(s, j, j.duration);
        if (j.action === 'gather') report(s, j, 'Coleta realizada');
        return;
    }
    if (kind === 'out') {
        if (j.action === 'capital') {
            contest(w, s, j);
            return;
        }
        if (town(w, p)) {
            cityArrival(w, s, j);
            return;
        }
        if (tile(p).k === 6) {
            j.original = a.slice();
            j.loot = zero();
            j.wounds = zero();
            j.loss = zero();
            back(s, j, travelDuration(j));
            report(s, j, 'Distrito imperial · retirada segura');
            return;
        }
        let special = same(p, first), target = tile(p), title = 'Exploração concluída', ms = travelDuration(j);
        j.loot = zero();
        j.wounds = zero();
        j.loss = zero();
        j.original = a.slice();
        j.guard = target.k === 5 ? fortGuard(w, p) : challengeGuard(p, j.challenge || 0);
        if (special && s.human && !s.won && j.action === 'attack') delete w.used[String(p)];
        if (target.k === 5 && j.action !== 'scout' && (protectedFort(w, s, p) || j.previous !== undefined && j.previous !== String(owner(w, p)?.base || ''))) title = 'Bandeira alterada · retirada';
        else if (w.used[String(p)] > s.t && j.action !== 'scout') title = 'Local já ocupado ou esgotado';
        else if (j.action === 'rally') title = jointFight(w, s, j);
        else if (j.action === 'attack') {
            let bonus = attackSkill(s, j), wall = target.k === 5 ? 5 : 0;
            let result = fight(a, j.guard, bonus, wall, 0, j.formation || 0);
            j.battle = {
                ...result,
                bonus,
                wall,
                rules: 1
            };
            title = result.win ? 'Vitória' : 'Derrota';
            let space = freeBeds(s);
            a.forEach((n, k)=>{
                let lost = n - result.left[k], w = special ? lost : Math.min(space, Math.ceil(0.75 * lost));
                space -= w;
                j.wounds[k] = w;
                j.loss[k] = lost - w;
                s.dead[k] += lost - w;
            });
            j.a = result.left;
            if (result.win) {
                if (special) s.won = true;
                let room = cargo(s, j);
                j.loot = (j.challenge ? challengeLoot(j.challenge) : [
                    130,
                    80,
                    45,
                    15
                ].map((v)=>v * target.l)).map((v)=>{
                    let n = Math.min(v, room);
                    room -= n;
                    return n;
                });
                w.used[String(p)] = s.t + (j.challenge ? challengeCooldown(j.challenge) : 300000);
            }
        } else if (j.action === 'gather') {
            j.loot[target.k] = gatheringAmount(s, p, j);
            const harvest = gatheringSeconds(s, j.loot[target.k]) * 1000;
            w.used[String(p)] = s.t + harvest + ms + 60000;
            if (harvest) {
                j.kind = 'hold';
                j.duration = ms;
                j.start = s.t;
                j.end = s.t + harvest;
                delete j.motionAt;
                delete j.motionFraction;
                delete j.travelDuration;
                s.jobs.push(j);
                return;
            }
            title = 'Coleta realizada';
        }
        if (target.k === 5 && j.battle?.win) {
            title = annex(w, s, j) ? 'Fortaleza conquistada' : 'Vitória · limite de territórios';
        }
        back(s, j, ms);
        report(s, j, title);
    } else if (kind === 'back') {
        j.a.forEach((n, k)=>{
            s.army[k] += n;
            s.hurt[k] += j.wounds?.[k] || 0;
        });
        if (j.partner) restorePartner(w, j);
        if (j.battle || sum(j.loot || zero())) s.region.xp[officers.indexOf(j.q)] = Math.min(Number.MAX_SAFE_INTEGER, s.region.xp[officers.indexOf(j.q)] + (j.battle?.win ? 10 : 5));
        if (j.loot) credit(s, j.loot, 'Retorno');
        if (j.frac === undefined && (j.guard || j.battle || sum(j.loot || zero())) && j.action !== 'assist') {
            recordActivity(s, 4, 1);
            if (j.battle?.win) recordActivity(s, 5, 1);
            if (j.action === 'gather' && sum(j.loot || zero())) recordActivity(s, 7, sum(j.loot));
        }
        if (j.battle?.win && itemCount(s, 'xp20') < itemLimit) modifyItem(s, 'xp20', 1);
        challengeReward(s, j);
        if (same(p, first) && j.battle?.win) s.returned = true;
        report(s, j, 'Retorno à cidade');
    }
}
function advance(s, t, w = s) {
    const tick = (end)=>{
        accrueStock(s, end);
    };
    if (t < s.t) return;
    const order = [
        'build',
        'tech',
        'train',
        'heal',
        'back',
        'hold',
        'out'
    ];
    s.jobs.sort((a, b)=>a.end - b.end || order.indexOf(a.kind) - order.indexOf(b.kind) || a.id - b.id);
    while(s.jobs.length && s.jobs[0].end <= t){
        let j = s.jobs.shift();
        tick(j.end);
        finish(s, j, w);
        s.v++;
        s.jobs.sort((a, b)=>a.end - b.end || order.indexOf(a.kind) - order.indexOf(b.kind) || a.id - b.id);
    }
    tick(t);
}
function act(s, type, { i, n, a, p, action, confirm, officer, lot, item, formation = 0, challenge = 0 }, w = s) {
    check(i === undefined || Number.isSafeInteger(i));
    if (p !== undefined) check(Array.isArray(p) && p.length === 2 && p.every((k)=>Number.isInteger(k) && k >= 0 && k < size));
    if (type === 'march') check(Array.isArray(a) && Array.isArray(p));
    if ([
        'build',
        'tech',
        'train',
        'gear',
        'talent',
        'join'
    ].includes(type)) check(i >= 0 && i < ({
        build: names.length,
        tech: 3,
        train: 4,
        gear: 3,
        talent: 3,
        join: 2
    })[type]);
    const busy = (q)=>s.jobs.some((j)=>j.q === q);
    function add(kind, q, { cost, sec }, extra = {}) {
        check(!busy(q), 'QUEUE_BUSY');
        check(cost.every((v, k)=>s.r[k] >= v), 'INSUFFICIENT_RESOURCES');
        book(s, cost.map((v)=>-v), kind);
        s.jobs.push({
            kind,
            q,
            i,
            cost,
            id: ++s.id,
            start: s.t,
            end: s.t + 1000 * sec,
            ...extra
        });
    }
    switch(type){
        case 'formation':
            check(validFormation(i), 'INVALID');
            s.strategy.formation = i;
            break;
        case 'allianceBuy':
            buyAlliance(s, i, n);
            break;
        case 'royalAppoint':
            royalOrder(w, s, i, p, n);
            break;
        case 'capitalWithdraw':
            withdrawCapital(w, s);
            break;
        case 'useItem':
            applyItem(s, item, n, i, w);
            break;
        case 'claimLord':
            claimLord(s);
            break;
        case 'claimDaily':
        case 'claimWeekly':
            claimActivity(s, type === 'claimWeekly', i);
            break;
        case 'dailyItem':
            check(s.t >= s.dailyNext, 'REQUIREMENT');
            modifyItem(s, dailyItems[s.dailyStep % dailyItems.length], 1);
            s.dailyNext = s.t + day;
            s.dailyStep = (s.dailyStep + 1) % dailyItems.length;
            break;
        case 'tax':
        case 'fortify':
        case 'supply':
        case 'pact':
            frontierOrder(w, s, type, i, p, n);
            break;
        case 'signup':
            signup(w, s);
            break;
        case 'gear':
        case 'talent':
        case 'repair':
        case 'join':
        case 'support':
        case 'give':
        case 'help':
            regionOrder(s, type, i, w);
            if ([
                'give',
                'help',
                'support'
            ].includes(type)) recordActivity(s, 6, 1);
            break;
        case 'demolish':
            {
                check(confirm === true && n === s.levels[i], 'DEMOLITION_CONFIRM');
                check(!demolitionBlock(s, i), 'DEMOLITION_BLOCKED');
                const d = demolitionPlan(s, i);
                add('build', freeBuildQueue(s), {
                    cost: zero(),
                    sec: d.sec
                }, {
                    demolition: true,
                    from: s.levels[i]
                });
                break;
            }
        case 'build':
            {
                check(Number.isInteger(i), 'INVALID');
                let d = plan(s, i);
                check(s.levels[i] < MAX_LEVEL && !d.req.length, 'REQUIREMENT');
                const q = freeBuildQueue(s);
                check(q && !s.jobs.some((j)=>j.kind === 'build' && j.i === i), 'QUEUE_BUSY');
                if (s.layout && !s.levels[i]) check(parcelFit(s, i, lot), 'PARCEL');
                add(type, q, d);
                if (s.layout && !s.levels[i]) s.layout[i] = [
                    ...lot
                ];
                break;
            }
        case 'relocate':
            {
                check(s.layout && Number.isInteger(i) && i !== 0 && i !== 12 && s.levels[i] && !s.jobs.some((j)=>j.kind === 'build' && j.i === i), 'REQUIREMENT');
                check(parcelFit(s, i, lot), 'PARCEL');
                s.layout[i] = [
                    ...lot
                ];
                break;
            }
        case 'train':
            {
                check(s.levels[schools[i]] && Number.isInteger(n) && n > 0 && n <= trainingLimit(s, i));
                check(n <= armySpace(s), 'ARMY_CAPACITY');
                let troops = zero();
                troops[i] = n;
                add(type, type + i, train(s, i, n), {
                    a: troops
                });
                break;
            }
        case 'tech':
            {
                check(s.tech[i] < researchLimit(s, i), 'REQUIREMENT');
                const d = techPlan(s, i);
                check(s.levels[4] >= (d.storage || 0), 'REQUIREMENT');
                add(type, type, d);
                break;
            }
        case 'heal':
            {
                check(s.levels[3] && sum(s.hurt), 'REQUIREMENT');
                const qty = n === undefined ? healMax(s) : n;
                check(Number.isSafeInteger(qty) && qty > 0 && qty <= sum(s.hurt), 'REQUIREMENT');
                check(qty <= healMax(s), 'INSUFFICIENT_RESOURCES');
                let rest = qty;
                const treated = s.hurt.map((v)=>{
                    const take = Math.min(v, rest);
                    rest -= take;
                    return take;
                });
                add(type, type, healPlan(qty), {
                    a: treated
                });
                s.hurt = s.hurt.map((v, k)=>v - treated[k]);
                break;
            }
        case 'collect':
            {
                check(i === undefined || Number.isInteger(i) && i >= 0 && i < 4);
                let d = s.stock.map((v, k)=>i === undefined || i === k ? collectable(s, k) : 0);
                check(sum(d), 'EMPTY');
                book(s, d, 'Coleta');
                recordActivity(s, 0, sum(d));
                if (d[0]) s.taken = true;
                d.forEach((v, k)=>s.stock[k] -= v * 3600000);
                break;
            }
        case 'cancel':
        case 'boost':
        case 'recall':
            {
                let j = s.jobs.find((m)=>m.id === i);
                const harvesting = j?.kind === 'hold' && j.action === 'gather';
                check(j && j.kind !== 'back' && (j.kind !== 'hold' || harvesting && type === 'recall'));
                if (type === 'boost') {
                    applyItem(s, 'speed30', 1, j.id, w);
                    break;
                }
                check(type === 'recall' === (j.kind === 'out' || harvesting));
                s.jobs.splice(s.jobs.indexOf(j), 1);
                if (s.layout && j.kind === 'build' && !s.levels[j.i]) s.layout[j.i] = null;
                if (type === 'recall') {
                    if (harvesting) {
                        j.loot = gatheredSoFar(j, s.t);
                        back(s, j, j.duration);
                        report(s, j, 'Coleta parcial · retorno');
                        break;
                    }
                    let frac = marchProgress(j, s.t), dt = Math.ceil(travelDuration(j) * frac);
                    j.frac = frac;
                    back(s, j, Math.max(1, dt));
                    report(s, j, 'Retirada');
                    if (j.action === 'capital') cupEvent(w, 'recall', position(w, s));
                } else {
                    credit(s, j.cost.map((v)=>Math.floor(v * ECONOMY.refundRate)), 'Cancelamento');
                    if (j.kind === 'heal') j.a.forEach((v, k)=>s.hurt[k] += v);
                }
                if (j.kind === 'build' && j.i === 13 && !s.levels[13]) ensureBeacon(s);
                break;
            }
        case 'march':
        case 'fav':
            {
                check(p.length === 2 && p.every((x)=>Number.isInteger(x) && x >= 0 && x < size));
                if (type === 'fav') {
                    let idx = s.fav.findIndex((m)=>same(m, p));
                    if (idx < 0) s.fav.push(p);
                    else s.fav.splice(idx, 1);
                    break;
                }
                let k = tile(p).k;
                check(validFormation(formation) && challengeValid(s, p, challenge) && (!challenge || action === 'attack'), 'INVALID');
                check(action !== 'scout' || sum(a) === 1, 'REQUIREMENT');
                check(inRealm(p) && !same(s.base, p) && a.length === 4 && a.every((v, k)=>Number.isInteger(v) && v >= 0 && v <= s.army[k]) && sum(a) > 0 && sum(a) <= 40 * s.levels[0]);
                let dest = town(w, p);
                check(k !== 6 || action === 'capital' && same(p, capital), 'IMPERIAL_SHIELD');
                check(action === 'capital' && same(p, capital) || action === 'scout' && k !== 6 && tile(p).name !== 'Rio' || (action === 'attack' || action === 'rally' && (s === w || s.human) && !same(p, first)) && [
                    4,
                    5
                ].includes(k) || action === 'gather' && k >= 0 && k < 4 || dest && action === 'raid' && !allied(s, dest) || dest && action === 'assist' && !s.human && s !== w && allied(s, dest));
                if (k === 5 && action !== 'scout') {
                    check(!protectedFort(w, s, p) && !(w.used[String(p)] > s.t), 'PROTECTED');
                    check(s.estates.lands.length < territoryLimit(s), 'TERRITORY_CAPACITY');
                }
                if (action === 'raid') {
                    check(!pact(s, dest, w.t), 'TREATY');
                    check(safeUntil(dest) <= s.t, 'PROTECTED');
                    check(s.t >= s.region.shield || confirm === true, 'SHIELD');
                }
                let q = officer ?? officers.find((x)=>!busy(x));
                check(officers.includes(q) && !busy(q) && s.jobs.filter((j)=>j.p).length < marchLimit(s), 'QUEUE_BUSY');
                let ally = action === 'rally' ? reservePartner(w, s) : null;
                let sec = marchSeconds(w, s, p, a);
                if (action === 'capital') {
                    check(canContend(w, s, sec), 'CUP');
                    launchCapital(w, s);
                }
                add('out', q, {
                    cost: zero(),
                    sec
                }, {
                    a,
                    p,
                    action,
                    formation,
                    challenge,
                    route: route(p, s.base)
                });
                if (k === 5) s.jobs.at(-1).previous = String(owner(w, p)?.base || '');
                if (ally) {
                    let j = s.jobs.at(-1);
                    ally.army[0] -= 10;
                    ally.region.loan = 10;
                    j.partner = ally.base;
                    j.assist = 10;
                    let delay = 1000 * rallyDelay(s);
                    j.start += delay;
                    j.end += delay;
                }
                if (action === 'raid') {
                    s.region.shield = 0;
                    s.region.raids++;
                }
                s.region.dispatches++;
                a.forEach((v, k)=>s.army[k] -= v);
                if (s.returned) s.second = true;
                break;
            }
        case 'skip':
            s.skip = true;
            break;
        case 'reward':
            check(s.reward < (quest(s) < 0 ? (s.pioneer ? chapters : quests).length : quest(s)));
            s.reward++;
            s.boost = Math.min(itemLimit, s.boost + 1);
            rewardItem(s);
            credit(s, missionReward(s), 'Missão');
            addLordXP(s, s.reward > 19 ? 100 : 40);
            break;
        case 'pending':
            {
                check(s.pending.some((v, k)=>v > 0 && s.r[k] < cap(s)), 'EMPTY');
                let d = s.pending;
                s.pending = zero();
                credit(s, d, 'Carga');
                break;
            }
        case 'aid':
            {
                check(s.t >= s.aid);
                const d = aidPlan(s), troops = aidTroops(s);
                check(sum(d) > 0 || troops > 0, 'EMPTY');
                s.aid = s.t + ECONOMY.aidCooldownHours * 3600000;
                if (sum(d)) credit(s, d, 'Socorro');
                if (troops) s.army[0] += troops;
                break;
            }
        default:
            throw Error('INVALID');
    }
    s.v++;
}
function missionReward(s, next = false) {
    const r = s.reward + (next ? 1 : 0);
    return s.pioneer ? r <= 19 ? [
        70,
        50,
        30,
        0
    ] : [
        1500,
        1250,
        900,
        450
    ].map((v)=>v * (r - 18)) : [
        40,
        40,
        20,
        5
    ];
}
function power(s) {
    return s.publicPower ?? sum(s.levels) * 100 + (sum(s.army) + sum(s.hurt) + s.region.loan + sum(s.jobs.filter((j)=>j.p || j.kind === 'heal').flatMap((j)=>[
            ...j.a || [],
            ...j.wounds || []
        ]))) * 10 + sum(s.tech) * 70;
}
function newWorld(t) {
    let s = initial(t);
    s.start = t;
    s.bots = rivals.map((_, i)=>{
        let b = initial(t);
        b.next = t + (i + 1) * 30000;
        b.base = seats[i];
        b.region.shield = 0;
        b.region.clan = i % 2;
        return b;
    });
    return s;
}
function turnBot(s, b, i) {
    let role = i % 4, rank = [
        1,
        5,
        6,
        3,
        0,
        7,
        8,
        2,
        4,
        9,
        12
    ];
    if (role === 1) rank = [
        1,
        3,
        5,
        6,
        0,
        2,
        7,
        8,
        4,
        12
    ];
    if (b.levels[0] >= 4) rank.push(10, 11, 13, 14, 15);
    if (!b.levels[1]) rank = [
        1
    ];
    let send = (type, data = {})=>{
        try {
            act(b, type, data, s);
            return true;
        } catch  {
            return false;
        }
    };
    askHelp(s, b);
    send('collect');
    if (b.pending.some((v, k)=>v > 0 && b.r[k] < cap(b))) send('pending');
    if (taxes(b, b.t).some((v)=>v >= 3600000) && b.r.some((v)=>v < cap(b) * .8)) send('tax');
    let reserveCost = zero();
    if (!busyBot(b, 'build')) {
        const target = nextInvestment(b);
        if (target && !target.inProgress) {
            reserveCost = target.d.cost;
            if (!target.d.req.length) send('build', {
                i: target.i
            });
        }
        if (!busyBot(b, 'build') && target) {
            const missing = target.d.cost.map((v, k)=>v > b.r[k] && rate(b, k) === 0 ? k : -1).filter((k)=>k >= 0);
            for (const k of missing){
                const producer = nextInvestment(b, [
                    1,
                    5,
                    6,
                    7
                ][k]);
                if (producer && !producer.inProgress && !producer.d.req.length && send('build', {
                    i: producer.i
                })) break;
            }
            if (!busyBot(b, 'build') && !sum(b.army) && !b.levels[2]) send('build', {
                i: 2
            });
        }
        if (!target) {
            for (const k of rank)if (b.levels[k] < b.levels[0] && send('build', {
                i: k
            })) break;
        }
    }
    const afford = (d)=>d.cost.every((v, k)=>v <= Math.max(0, b.r[k] - reserveCost[k]));
    if (sum(b.hurt) && b.levels[3] && healMax(b)) send('heal');
    if (b.levels[8]) {
        const i = role === 0 ? 1 : 2;
        if (b.tech[i] < researchLimit(b, i) && afford(techPlan(b, i))) send('tech', {
            i
        });
    }
    if (sum(b.army) < Math.max(role === 1 ? 120 : 60, b.levels[0] * 25)) {
        const ratio = role === 2 ? [
            .45,
            .25,
            .25,
            .05
        ] : role === 3 ? [
            .5,
            .18,
            .12,
            .2
        ] : [
            .6,
            .24,
            .12,
            .04
        ];
        const options = b.levels[0] < 5 ? [
            0
        ] : [
            0,
            1,
            2,
            3
        ].filter((u)=>b.levels[schools[u]]).sort((u, v)=>b.army[u] / ratio[u] - b.army[v] / ratio[v]);
        for (const u of options){
            const n = Math.min(trainingLimit(b, u), armySpace(b), Math.max(10, Math.floor(b.levels[0] * 2)));
            if (n > 0 && afford(train(b, u, n)) && send('train', {
                i: u,
                n
            })) break;
        }
        if (b.levels[0] >= 5) b.strategy.formation = activeFormation(b.army, 1);
    }
    if (!sum(b.army) && !b.jobs.some((j)=>j.p)) send('aid');
    if (b.jobs.some((j)=>j.p) || botCup(s, b, i) || botWar(s, b, i)) return;
    let [x, y] = b.base, opts = [];
    for(let dx = -7; dx <= 7; dx++)for(let dy = -7; dy <= 7; dy++){
        let p = [
            x + dx,
            y + dy
        ], { k, l } = tile(p);
        if (k === 5 && role === 2 && b.estates.lands.length < territoryLimit(b) && b.army[0] >= l * 23 && b.levels[3] && !protectedFort(s, b, p) && !(s.used[String(p)] > s.t)) {
            opts.push({
                p,
                k,
                score: Math.hypot(dx, dy) - 10
            });
            continue;
        }
        if (k < 0 || k > 4 || same(p, first) || s.used[String(p)] > s.t) continue;
        if (k === 4 && (role === 0 || role === 1 || l * 17 > b.army[0] || !b.levels[3])) continue;
        let score = Math.hypot(dx, dy) + (k === 4 ? -6 : (b.r[k] + Math.floor(b.stock[k] / 3600000)) / cap(b) * 12 - (reserveCost[k] > b.r[k] ? 12 : 0)) + hash(x + dx, y + dy, Math.floor(s.t / 900000)) % 5;
        opts.push({
            score,
            p,
            k
        });
    }
    let pick = opts.sort((a, b)=>a.score - b.score)[0];
    if (pick) send('march', {
        a: b.levels[0] >= 5 ? botMarchArmy(b, .85) : [
            Math.min(b.army[0], 40 * b.levels[0]),
            0,
            0,
            0
        ],
        formation: b.levels[0] >= 5 ? activeFormation(botMarchArmy(b, .85), 1) : 0,
        p: pick.p,
        action: pick.k >= 4 ? 'attack' : 'gather'
    });
}
function busyBot(b, q) {
    return b.jobs.some((j)=>q === 'build' ? j.kind === 'build' : j.q === q);
}
function simulate(s, t) {
    if (t < s.t) return;
    let bots = s.bots, all = [
        s,
        ...bots
    ], limit = s.t + day;
    const priority = [
        'build',
        'tech',
        'train',
        'heal',
        'back',
        'hold',
        'out'
    ];
    while(true){
        let bell = wakeCup(s, limit);
        let at = Math.min(bell, ...all.flatMap((b)=>b.jobs.map((j)=>j.end)), ...bots.map((b)=>b.next <= limit ? b.next : Infinity));
        if (at > t) break;
        for (let b of all){
            accrueStock(b, at);
            if (b !== s) b.used = s.used;
        }
        if (at === bell) {
            if (!s.cup.done) settleCup(s);
            else {
                s.cup = season(at);
                s.v++;
            }
        }
        let due = all.flatMap((b, i)=>b.jobs.filter((j)=>j.end === at).map((j)=>({
                    b,
                    j,
                    i
                })));
        due.sort((a, b)=>priority.indexOf(a.j.kind) - priority.indexOf(b.j.kind) || a.i - b.i || a.j.id - b.j.id);
        for (let { b, j } of due){
            b.jobs.splice(b.jobs.indexOf(j), 1);
            finish(b, j, s);
            b.v++;
        }
        for (let [i, b] of bots.entries()){
            if (b.human) {
                b.used = {};
                continue;
            }
            if (b.next === at) {
                turnBot(s, b, i);
                b.next += 900000;
            }
            b.used = {};
            b.mail.length = Math.min(3, b.mail.length);
            b.ledger = b.ledger.slice(-8);
        }
    }
    advance(s, t);
    if (clockCapital(s) >= cycle) {
        s.cup = season(s.start + Math.floor((t - s.start) / cycle) * cycle);
        if (clockCapital(s) >= finalBell) s.cup.done = true;
    }
    for (let b of bots){
        if (b.human) advance(b, t, s);
        else {
            accrueStock(b, t);
            if (b.next <= t) b.next = t + 900000;
        }
    }
    for (const k of Object.keys(s.used))if (s.used[k] <= s.t) delete s.used[k];
}
function pioneerWorld(t) {
    const s = newWorld(t);
    s.pioneer = true;
    for (const b of s.bots)b.pioneer = true;
    s.levels = names.map((_, i)=>+[
            0,
            13
        ].includes(i));
    s.army = zero();
    s.r = [
        200,
        0,
        0,
        0
    ];
    s.boost = 0;
    s.inventory = {
        supplies: 1
    };
    s.region.shield = t + day * 3;
    return s;
}
const chapters = [
    'Construa a serraria',
    'Recolha a madeira',
    'Plante a primeira fazenda',
    'Abra a pedreira',
    'Erga o muro',
    'Amplie o castelo para o nível 2',
    'Construa o quartel',
    'Treine 30 soldados de infantaria',
    'Construa o hospital',
    'Vença o primeiro acampamento',
    'Aguarde o retorno',
    'Amplie o castelo para o nível 3',
    'Amplie o castelo para o nível 4',
    'Erga o castelo real',
    'Fortaleça o castelo para o nível 6',
    'Funde a vila de pedra · nível 7',
    'Consolide a vila · nível 8',
    'Eleve o burgo · nível 9',
    'Conclua a era do burgo · nível 10',
    ...Array.from({
        length: 30
    }, (_, i)=>'Evolua o castelo para o nível ' + (i + 11))
];
const guidance = [
    1,
    1,
    5,
    6,
    12,
    0,
    2,
    2,
    3,
    -1,
    -1,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    ...Array(30).fill(0)
];
function chapter(s) {
    let l = s.levels;
    return [
        l[1],
        s.taken,
        l[5],
        l[6],
        l[12],
        l[0] >= 2,
        l[2],
        s.trained >= 30,
        l[3],
        s.won,
        s.returned,
        l[0] >= 3,
        l[0] >= 4,
        l[0] >= 5,
        ...Array.from({
            length: 35
        }, (_, i)=>l[0] >= i + 6)
    ].findIndex((v)=>!v);
}
function pioneerPlan(s, i) {
    const n = s.levels[i];
    const castleNeeds = [
        [],
        [
            [
                1,
                1
            ],
            [
                5,
                1
            ],
            [
                6,
                1
            ],
            [
                12,
                1
            ]
        ],
        [
            [
                12,
                2
            ],
            [
                1,
                2
            ],
            [
                2,
                2
            ],
            [
                3,
                1
            ],
            [
                4,
                1
            ]
        ],
        [
            [
                12,
                3
            ],
            [
                5,
                3
            ],
            [
                6,
                3
            ],
            [
                8,
                2
            ],
            [
                4,
                2
            ]
        ],
        [
            [
                12,
                4
            ],
            [
                4,
                3
            ],
            [
                10,
                2
            ],
            [
                8,
                3
            ],
            [
                7,
                3
            ]
        ]
    ];
    const starter = {
        1: [
            45,
            0,
            0,
            0
        ],
        5: [
            65,
            0,
            0,
            0
        ],
        6: [
            60,
            35,
            0,
            0
        ],
        12: [
            110,
            75,
            45,
            0
        ]
    };
    const build = ECONOMY.pioneerBuildBase;
    let req = i === 0 ? (n >= 5 ? lateCastleNeeds(n) : castleNeeds[n]) || [] : [
        [
            0,
            Math.max(n + 1, i === 12 ? 1 : [
                2,
                3,
                4
            ].includes(i) ? 2 : costs[i][5])
        ]
    ];
    if (i === 5) req.push([
        1,
        1
    ]);
    if (i === 6) req.push([
        5,
        1
    ]);
    if (i === 12) req.push([
        6,
        1
    ]);
    if (i === 10 || i === 11) req.push([
        7,
        1
    ]);
    if (n >= 5) {
        return {
            req: req.filter(([k, l])=>s.levels[k] < l),
            cost: i ? (starter[i] || costs[i]).slice(0, 4).map((v)=>Math.round(v * 1.85 ** 4 * 1.5 * 1.55 ** (n - 5))) : [
                6500,
                5800,
                4800,
                2300
            ].map((v)=>Math.round(v * 1.52 ** (n - 5))),
            sec: i ? ECONOMY.pioneerLateBuildHours[n - 5] * 3600 : ECONOMY.pioneerCastleSec[n]
        };
    }
    return {
        req: req.filter(([k, l])=>s.levels[k] < l),
        cost: i ? (starter[i] || costs[i]).slice(0, 4).map((v)=>Math.round(v * 1.85 ** n)) : [
            [
                0,
                0,
                0,
                0
            ],
            [
                160,
                120,
                70,
                0
            ],
            [
                850,
                740,
                450,
                0
            ],
            [
                2400,
                2000,
                1500,
                0
            ],
            [
                4600,
                4200,
                3100,
                1250
            ]
        ][n] || zero(),
        sec: i ? Math.round((build[i] || 30) * ECONOMY.pioneerBuildGrowth ** n) : ECONOMY.pioneerCastleSec[n] || 0
    };
}
function decide(s, c, old, privileged = false) {
    const key = JSON.stringify(c);
    if (c.type === 'admin' && !privileged) return {
        error: 'FORBIDDEN'
    };
    if (old) return old.key === key ? old : {
        error: 'REUSED_ID'
    };
    let r = {
        key,
        t: s.t,
        version: s.v
    };
    try {
        check(c.worldId === 'vale-01');
        check(s.v === c.expectedVersion, 'STALE_VERSION');
        let next = structuredClone(s);
        if (c.type === 'admin') {
            check(privileged, 'FORBIDDEN');
            r.detail = adminOrder(next, c.payload);
        } else act(next, c.type, c.payload);
        check(valid(next), 'SAVE');
        r.version = next.v;
        r.events = next.mail.slice(0, next.mail.length - s.mail.length);
        r.changes = next.ledger.slice(s.ledger.length);
        compactHistory(next);
        Object.assign(s, next);
    } catch (e) {
        r = {
            key,
            t: s.t,
            version: s.v,
            error: e.message
        };
    }
    return r;
}
function valid(s, bot = false) {
    try {
        const nat = (n)=>Number.isSafeInteger(n) && n >= 0;
        if (!s || !Array.isArray(s.bots) || s.bots.length !== (bot ? 0 : 12) || !s.bots.every((b, i)=>valid(b, true) && same(b.base, seats[i]) && b.next > s.t)) return false;
        if (![
            s.t,
            s.start,
            s.aid,
            s.id,
            s.boost,
            s.reward,
            s.trained,
            s.healed,
            s.next
        ].every(nat) || !s.used || typeof s.used !== 'object') return false;
        if (!Array.isArray(s.base) || s.base.length !== 2 || !s.base.every((n)=>nat(n) && n < size) || !bot && !same(s.base, home)) return false;
        let cup = s.cup;
        if (!cup || !nat(cup.start) || cup.start > s.t || !Array.isArray(cup.entries) || !Array.isArray(cup.attempts) || !Array.isArray(cup.totals) || cup.totals.length !== 13 || !cup.totals.every(nat) || ![
            cup.owner,
            cup.winner,
            ...cup.entries,
            ...cup.attempts
        ].every((i)=>Number.isInteger(i) && i >= -1 && i <= 12)) return false;
        if (!validImperial(s)) return false;
        if (!bot) {
            let ids = governors(s).flatMap((b)=>b.estates.lands.map((d)=>String(d.p)));
            if (new Set(ids).size !== ids.length) return false;
        }
        if (!bot && s.bots.some((b)=>b.t > s.t)) return false;
        if (!bot && cup.owner >= 0 && !governors(s)[cup.owner].jobs.some((j)=>j.action === 'capital' && j.kind === 'hold')) return false;
        if (!s.region || ![
            -1,
            0,
            1
        ].includes(s.region.clan) || !Object.keys(district(0)).every((k)=>[
                'xp',
                'talents',
                'gear'
            ].includes(k) ? Array.isArray(s.region[k]) && s.region[k].length === 4 && s.region[k].every(nat) : k === 'points' || k === 'clan' || nat(s.region[k])) || s.region.points.length !== 2 || !s.region.points.every(nat) || s.region.breach > 100 * s.levels[12] || s.region.talents.some((v)=>v > talentLimit(s))) return false;
        for (let j of [
            ...s.jobs,
            ...s.mail
        ]){
            if (j.formation !== undefined && !validFormation(j.formation)) return false;
            if (j.challenge !== undefined && (!nat(j.challenge) || j.challenge > MAX_LEVEL || j.challenge > 0 && (j.challenge < 5 || j.action !== 'attack' || tile(j.p).k !== 4 || same(j.p, first)))) return false;
            if (j.intel !== undefined && (!nat(j.intel.castle) || j.intel.castle < 1 || j.intel.castle > MAX_LEVEL || !validFormation(j.intel.formation) || !Number.isFinite(j.intel.defense) || j.intel.defense < 0 || !Array.isArray(j.intel.loot) || j.intel.loot.length !== 4 || !j.intel.loot.every(nat))) return false;
            if (j.partner && (!seats.some((p)=>same(p, j.partner)) || !nat(j.assist) || j.assist > 10)) return false;
            if (j.route && (!Array.isArray(j.route.stops) || !Array.isArray(j.route.weight) || !j.route.stops.every((p)=>Array.isArray(p) && p.length === 2 && p.every(nat)) || !j.route.weight.every(Number.isFinite))) return false;
            if (j.motionAt !== undefined || j.motionFraction !== undefined || j.travelDuration !== undefined) {
                if (![
                    'out',
                    'back'
                ].includes(j.kind) || !nat(j.motionAt) || j.motionAt < j.start || j.motionAt > j.end || !Number.isFinite(j.motionFraction) || j.motionFraction < 0 || j.motionFraction > 1 || !nat(j.travelDuration) || j.travelDuration < 1) return false;
            }
            if (j.kind === 'hold' && (!nat(j.duration) || !j.wounds || !j.loss)) return false;
            if (j.battle && (!Array.isArray(j.battle.left) || !Array.isArray(j.battle.enemy))) return false;
            if (j.allyLoot && (!Array.isArray(j.allyLoot) || !j.allyLoot.every(nat))) return false;
            if (!nat(j.id) || !nat(j.start) || !nat(j.end) || typeof j.q !== 'string' || ![
                'Lia',
                'Breno',
                'Íris',
                'build',
                'build2',
                'build3',
                'tech',
                'heal',
                'train0',
                'train1',
                'train2',
                'train3'
            ].includes(j.q)) return false;
            if ([
                'out',
                'back',
                'hold'
            ].includes(j.kind) && (!Array.isArray(j.p) || j.p.length !== 2 || !j.p.every((v)=>nat(v) && v < size) || !Array.isArray(j.a))) return false;
            if ([
                'build',
                'train',
                'tech'
            ].includes(j.kind) && (!nat(j.i) || j.i >= ({
                build: names.length,
                train: 4,
                tech: 3
            })[j.kind])) return false;
            if ([
                'heal',
                'train'
            ].includes(j.kind) && !j.a) return false;
            for (let k of [
                'a',
                'original',
                'loot',
                'wounds',
                'guard',
                'loss'
            ])if (j[k] && (!Array.isArray(j[k]) || j[k].length !== 4 || !j[k].every(nat))) return false;
        }
        const arr = (a, n)=>Array.isArray(a) && a.length === n && a.every((v)=>Number.isSafeInteger(v) && v >= 0);
        return s && s.schema === 3 && s.mapRevision === mapRevision && s.economyRevision === ECONOMY.revision && nat(s.lordXP) && s.lordXP <= lordXPFor(LORD_MAX) && nat(s.lordClaimed) && s.lordClaimed <= Math.floor(lordLevel(s) / 5) && validInventory(s) && validAudit(s) && nat(s.dailyNext) && nat(s.dailyStep) && s.dailyStep < dailyItems.length && validCourt(s, bot) && validLayout(s) && validEstate(s) && validStrategy(s) && Object.keys(initial(0)).every((k)=>Object.hasOwn(s, k)) && Number.isSafeInteger(s.t) && nat(s.v) && s.start <= s.t && arr(s.stockCarry, 4) && s.stockCarry.every((n)=>n < 10) && s.jobs.filter((j)=>j.kind === 'build').every((j)=>[
                'build',
                'build2',
                'build3'
            ].slice(0, buildLimit(s)).includes(j.q) && (j.demolition === true ? Number.isInteger(j.i) && j.i > 0 && j.i < names.length && s.levels[j.i] === j.from && j.from > 0 && j.cost.every((v)=>v === 0) : j.demolition === undefined && Number.isInteger(j.i) && j.i >= 0 && j.i < names.length && s.levels[j.i] < MAX_LEVEL)) && new Set(s.jobs.filter((j)=>j.kind === 'build').map((j)=>j.i)).size === s.jobs.filter((j)=>j.kind === 'build').length && new Set(s.jobs.map((j)=>j.id)).size === s.jobs.length && new Set(s.jobs.map((j)=>j.q)).size === s.jobs.length && s.jobs.every((j)=>j.id <= s.id && j.end >= j.start && (j.kind === 'build' ? [
                'build',
                'build2',
                'build3'
            ].includes(j.q) : j.kind === 'train' ? j.q === 'train' + j.i : j.kind === 'tech' || j.kind === 'heal' ? j.q === j.kind : officers.includes(j.q))) && (s.demolitionPeaks === undefined || arr(s.demolitionPeaks, names.length) && s.demolitionPeaks.every((n)=>n <= MAX_LEVEL)) && arr(s.levels, names.length) && s.levels[0] >= 1 && s.levels.every((v)=>v <= s.levels[0] && v <= MAX_LEVEL) && [
            s.army,
            s.r,
            s.stock,
            s.hurt,
            s.pending,
            s.dead
        ].every((a)=>arr(a, 4)) && arr(s.tech, 3) && s.tech.every((v, i)=>v <= researchLimit(s, i)) && validActivity(s) && s.r.every((v)=>v <= cap(s)) && [
            s.mail,
            s.ledger,
            s.jobs,
            s.fav
        ].every(Array.isArray) && s.jobs.every((j)=>[
                'out',
                'back',
                'hold',
                'heal',
                'tech',
                'build',
                'train'
            ].includes(j.kind) && Number.isSafeInteger(j.end) && j.end >= s.t && arr(j.cost, 4) && (!j.a || arr(j.a, 4))) && s.fav.every((p)=>arr(p, 2) && p.every((n)=>n < size)) && s.mail.every((m)=>arr(m.p, 2) && arr(m.a, 4));
    } catch  {
        return false;
    }
}
class LocalGateway {
    listeners = new Set();
    #offlineAdmin = false;
    adminAllowed() {
        return this.#offlineAdmin;
    }
    async adminLogin(_key = '') {
        this.#offlineAdmin = true;
        return true;
    }
    async adminLogout() {
        this.#offlineAdmin = false;
    }
    async adminData() {
        check(this.adminAllowed(), 'FORBIDDEN');
        const s = await this.obterEstado();
        check(this.adminAllowed(), 'FORBIDDEN');
        return adminOverview(s);
    }
    db;
    classic;
    constructor(classic = localStorage.classic === '1'){
        this.classic = classic;
        this.db = new Promise((ok, no)=>{
            const r = indexedDB.open(classic ? 'Valedouro1' : 'CoroasVale', 1);
            r.onupgradeneeded = ()=>r.result.createObjectStore('data');
            r.onsuccess = ()=>ok(r.result);
            r.onerror = ()=>no(r.error);
        });
    }
    assinarEventos(cb) {
        this.listeners.add(cb);
        return ()=>{
            this.listeners.delete(cb);
        };
    }
    obterEstado() {
        return this.run().then((v)=>v.s);
    }
    enviarComando(c) {
        return this.run(c);
    }
    async run(c = null, replace = null) {
        let db = await this.db;
        return new Promise((ok, no)=>{
            let tx = db.transaction('data', 'readwrite'), o = tx.objectStore('data'), get = o.get('world'), old = o.get(c ? 'cmd' + c.commandId : 'backup'), receiptOrder = o.get('receiptOrder'), s, r;
            receiptOrder.onsuccess = ()=>{
                try {
                    let raw = get.result, t = Date.now();
                    s = replace === 'backup' ? old.result : replace || (raw ? structuredClone(raw) : this.classic ? newWorld(t) : pioneerWorld(t));
                    check(valid(migrate(s)), 'SAVE');
                    const layoutAdded = ensureLayout(s);
                    let v = s.v;
                    simulate(s, t);
                    if (c) {
                        r = decide(s, c, old.result, this.adminAllowed());
                        if (!old.result) {
                            o.put(r, 'cmd' + c.commandId);
                            const order = Array.isArray(receiptOrder.result) ? receiptOrder.result : [];
                            order.push(c.commandId);
                            while(order.length > 512)o.delete('cmd' + order.shift());
                            o.put(order, 'receiptOrder');
                        }
                    }
                    compactHistory(s);
                    check(valid(s), 'SAVE');
                    if (!raw || raw.stockCarry === undefined || t - raw.t >= 60000 || layoutAdded || raw.cityLayoutRevision !== CITY_LAYOUT_REVISION || raw.economyRevision !== ECONOMY.revision || raw.lordXP === undefined || raw.activity?.dayLevel === undefined || raw.schema !== 3 || raw.mapRevision !== mapRevision || raw.inventory === undefined || raw.audit === undefined || raw.dailyNext === undefined || raw.dailyStep === undefined || raw.activity === undefined || raw.strategy === undefined || raw.court === undefined || raw.royalRole === undefined || raw.imperialHistory === undefined || raw.cup?.lastDispatch === undefined || raw.cup?.events === undefined || v !== s.v || replace || raw.bots.some((b, i)=>b.next !== s.bots[i].next || b.v !== s.bots[i].v)) {
                        if (raw) {
                            try {
                                if (valid(migrate(structuredClone(raw)))) o.put(raw, 'backup');
                            } catch  {}
                        }
                        o.put(s, 'world');
                    }
                } catch (e) {
                    tx.abort();
                    no(e);
                }
            };
            tx.oncomplete = ()=>{
                ok({
                    s,
                    r
                });
                this.listeners.forEach((cb)=>{
                    try {
                        cb(s);
                    } catch (e) {
                        console.error('Erro de interface', e);
                    }
                });
            };
            tx.onabort = ()=>no(Error('SAVE'));
        });
    }
}
