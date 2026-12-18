// ドラクエウォーク 特級職・こころ道・プリセットこころデータ

const COLOR_INFO = {
  red:     { label: '赤', short: '赤', hex: '#e74c3c', bg: 'rgba(231, 76, 60, 0.22)', border: '#e74c3c' },
  blue:    { label: '青', short: '青', hex: '#3498db', bg: 'rgba(52, 152, 219, 0.22)', border: '#3498db' },
  yellow:  { label: '黄', short: '黄', hex: '#f1c40f', bg: 'rgba(241, 196, 15, 0.22)', border: '#f1c40f' },
  purple:  { label: '紫', short: '紫', hex: '#9b59b6', bg: 'rgba(155, 89, 182, 0.22)', border: '#9b59b6' },
  green:   { label: '緑', short: '緑', hex: '#2ecc71', bg: 'rgba(46, 204, 113, 0.22)', border: '#2ecc71' },
  black:   { label: '黒', short: '黒', hex: '#95a5a6', bg: 'rgba(44, 62, 80, 0.75)', border: '#bdc3c7' },
  white:   { label: '白', short: '白', hex: '#ecf0f1', bg: 'rgba(236, 240, 241, 0.22)', border: '#ecf0f1' },
  rainbow: { label: '虹', short: '虹', hex: '#f39c12', bg: 'linear-gradient(135deg, rgba(231,76,60,0.35), rgba(241,196,15,0.35), rgba(46,204,113,0.35), rgba(52,152,219,0.35), rgba(155,89,182,0.35))', border: '#f1c40f' }
};

const NORMAL_COLORS = ['red', 'blue', 'yellow', 'purple', 'green'];
const ALL_KOKORO_COLORS = ['red', 'blue', 'yellow', 'purple', 'green', 'black', 'white', 'rainbow'];

const STAT_META = {
  str:        { label: 'ちから', short: '力', keys: ['str'] },
  atkMag:     { label: 'こうげき魔力', short: '攻魔', keys: ['atkMag'] },
  healMag:    { label: 'かいふく魔力', short: '回魔', keys: ['healMag'] },
  hp:         { label: 'さいだいHP', short: 'HP', keys: ['hp'] },
  def:        { label: 'みのまもり', short: '守', keys: ['def'] },
  dex:        { label: 'きようさ', short: '器用', keys: ['dex'] },
  mp:         { label: 'さいだいMP', short: 'MP', keys: ['mp'] },
  speed:      { label: 'すばやさ', short: '素早', keys: ['speed'] },
  str_dex:    { label: 'ちから＋きようさ（ブレス等）', short: '力+器', keys: ['str', 'dex'] },
  str_atkMag: { label: 'ちから＋こうげき魔力（攻魔複合）', short: '力+攻魔', keys: ['str', 'atkMag'] }
};

// 特級職 レベル別 最大コスト（Lv1〜Lv95）
const JOB_LEVEL_COSTS = {
  95: 730, 94: 724, 93: 718, 92: 712, 91: 706, 90: 700, 89: 694, 88: 689, 87: 683, 86: 678,
  85: 673, 84: 667, 83: 661, 82: 655, 81: 649, 80: 643, 79: 638, 78: 634, 77: 629, 76: 625,
  75: 620, 74: 614, 73: 609, 72: 603, 71: 598, 70: 592, 69: 590, 68: 588, 67: 585, 66: 583,
  65: 581, 64: 578, 63: 575, 62: 572, 61: 569, 60: 565, 59: 562, 58: 558, 57: 554, 56: 550,
  55: 546, 54: 544, 53: 541, 52: 538, 51: 535, 50: 532, 49: 526, 48: 519, 47: 513, 46: 506,
  45: 500, 44: 494, 43: 488, 42: 482, 41: 476, 40: 470, 39: 464, 38: 458, 37: 452, 36: 446,
  35: 440, 34: 434, 33: 429, 32: 423, 31: 418, 30: 412, 29: 406, 28: 401, 27: 395, 26: 390,
  25: 384, 24: 378, 23: 374, 22: 368, 21: 364, 20: 358, 19: 354, 18: 348, 17: 344, 16: 338,
  15: 334, 14: 328, 13: 324, 12: 318, 11: 314, 10: 308,  9: 304,  8: 296,  7: 292,  6: 284,
   5: 280,  4: 275,  3: 270,  2: 264,  1: 259
};

// こころの最大コスト増加効果（白のリュウちゃんは+10、他はすべて+4）
function getKokoroCostBonus(k) {
  if (typeof k.costBonus === 'number') return k.costBonus;
  if (k.color === 'white' && k.name && k.name.includes('リュウちゃん')) return 10;
  return 4;
}

// 上級職 熟練度定義（こころ道の練度ボーナス対象：全8職・練度0〜10）
const ADVANCED_JOBS = [
  { id: 'batomas',    name: 'バトルマスター', short: 'バトマス' },
  { id: 'paladin',    name: 'パラディン',     short: 'パラディン' },
  { id: 'kenja',      name: '賢者',           short: '賢者' },
  { id: 'mahosenshi', name: '魔法戦士',       short: '魔法戦士' },
  { id: 'ranger',     name: 'レンジャー',     short: 'レンジャ' },
  { id: 'superstar',  name: 'スーパースター', short: 'スパスタ' },
  { id: 'kaizoku',    name: '海賊',           short: '海賊' },
  { id: 'mamomas',    name: 'まものマスター', short: 'まもマス' }
];

const STAT_KEYS_8 = ['hp', 'mp', 'str', 'def', 'atkMag', 'healMag', 'speed', 'dex'];

// 特級職 こころ道 ステータス＆熟練度ボーナスデータ（全11職・Lv1〜Lv90）
const KOKORODO_DATA = {
  godhand: {
    leftName: '武道',
    rightName: '守護道',
    base: { hp: 15, def: 15, str: 15 },
    tiers: [
      { lv: 5,  left: { stats: { mp: 5, speed: 5 } }, right: { stats: { def: 20, str: 20 } } },
      { lv: 10, left: { stats: { mp: 5, speed: 5, str: 15 }, prof: { job: 'batomas', req: 2, stat: 'mp', val: 15 } }, right: { stats: { def: 15, hp: 15, str: 15 }, prof: { job: 'paladin', req: 2, stat: 'def', val: 10 } } },
      { lv: 20, left: { stats: { hp: 15 } }, right: { stats: { str: 20 } } },
      { lv: 30, left: { stats: { speed: 5, str: 20 }, prof: { job: 'batomas', req: 4, stat: 'speed', val: 15 } }, right: { stats: { str: 25, hp: 15 }, prof: { job: 'paladin', req: 4, stat: 'str', val: 10 } } },
      { lv: 40, left: { stats: { str: 10 }, prof: { job: 'batomas', req: 6, stat: 'str', val: 10 } }, right: { stats: { hp: 15, def: 20 } } },
      { lv: 50, left: { stats: {} }, right: { stats: { hp: 20 }, prof: { job: 'paladin', req: 6, stat: 'hp', val: 15 } } },
      { lv: 60, left: { stats: { speed: 10, mp: 15, str: 5 }, prof: { job: 'batomas', req: 8, stat: 'mp', val: 15 } }, right: { stats: { str: 10, speed: 15, hp: 10 }, prof: { job: 'paladin', req: 8, stat: 'speed', val: 15 } } },
      { lv: 70, left: { stats: { speed: 10, mp: 10, str: 5 } }, right: { stats: { str: 10, hp: 10, speed: 5 } } },
      { lv: 80, left: { stats: { str: 10, hp: 15, speed: 10 } }, right: { stats: { def: 10, mp: 10, str: 5 } } },
      { lv: 90, left: { stats: { def: 10, mp: 10 }, prof: { job: 'batomas', req: 9, stat: 'def', val: 10 } }, right: { stats: { str: 10, hp: 10 }, prof: { job: 'paladin', req: 9, stat: 'str', val: 10 } } }
    ]
  },
  daimadoshi: {
    leftName: '魔力道',
    rightName: '理力道',
    base: { hp: 15, speed: 15, atkMag: 15 },
    tiers: [
      { lv: 5,  left: { stats: { atkMag: 15, speed: 10 } }, right: { stats: { mp: 30 } } },
      { lv: 10, left: { stats: { speed: 15, atkMag: 25, hp: 15 }, prof: { job: 'kenja', req: 2, stat: 'hp', val: 15 } }, right: { stats: { def: 30 }, prof: { job: 'mahosenshi', req: 2, stat: 'def', val: 10 } } },
      { lv: 20, left: { stats: { atkMag: 15 }, prof: { job: 'kenja', req: 4, stat: 'atkMag', val: 10 } }, right: { stats: { str: 36 } } },
      { lv: 30, left: { stats: {} }, right: { stats: { mp: 30, hp: 20 }, prof: { job: 'mahosenshi', req: 4, stat: 'mp', val: 15 } } },
      { lv: 40, left: { stats: { atkMag: 20 }, prof: { job: 'kenja', req: 6, stat: 'atkMag', val: 10 } }, right: { stats: { atkMag: 20 } } },
      { lv: 50, left: { stats: {} }, right: { stats: { hp: 40 }, prof: { job: 'mahosenshi', req: 6, stat: 'hp', val: 15 } } },
      { lv: 60, left: { stats: { atkMag: 10, mp: 15, speed: 10 }, prof: { job: 'kenja', req: 8, stat: 'mp', val: 15 } }, right: { stats: { hp: 15, atkMag: 5 }, prof: { job: 'mahosenshi', req: 8, stat: 'hp', val: 15 } } },
      { lv: 70, left: { stats: { speed: 5 } }, right: { stats: { def: 15, speed: 5, str: 5 } } },
      { lv: 80, left: { stats: { atkMag: 10, hp: 10 } }, right: { stats: { mp: 15 } } },
      { lv: 90, left: { stats: { atkMag: 10, mp: 15 }, prof: { job: 'kenja', req: 9, stat: 'atkMag', val: 10 } }, right: { stats: { atkMag: 5, def: 15 }, prof: { job: 'mahosenshi', req: 9, stat: 'def', val: 10 } } }
    ]
  },
  daishinkan: {
    leftName: '祈道',
    rightName: '舞道',
    base: { hp: 15, mp: 15, def: 15, speed: 15 },
    tiers: [
      { lv: 5,  left: { stats: { healMag: 20, def: 15 } }, right: { stats: { mp: 10, hp: 10, speed: 10 } } },
      { lv: 10, left: { stats: { healMag: 30, def: 15 }, prof: { job: 'kenja', req: 2, stat: 'def', val: 10 } }, right: { stats: { def: 10, str: 20 }, prof: { job: 'superstar', req: 2, stat: 'def', val: 10 } } },
      { lv: 20, left: { stats: { hp: 15, mp: 15, def: 10 } }, right: { stats: { str: 20 } } },
      { lv: 30, left: { stats: { healMag: 30, hp: 15 }, prof: { job: 'kenja', req: 4, stat: 'hp', val: 15 } }, right: { stats: { def: 10, hp: 10, speed: 10 }, prof: { job: 'superstar', req: 4, stat: 'speed', val: 15 } } },
      { lv: 40, left: { stats: { healMag: 30 } }, right: { stats: { hp: 10 } } },
      { lv: 50, left: { stats: { healMag: 15, hp: 15 }, prof: { job: 'kenja', req: 6, stat: 'healMag', val: 10 } }, right: { stats: { speed: 5, mp: 10 }, prof: { job: 'superstar', req: 6, stat: 'mp', val: 15 } } },
      { lv: 60, left: { stats: { hp: 15, mp: 15, healMag: 5 }, prof: { job: 'kenja', req: 8, stat: 'mp', val: 15 } }, right: { stats: { def: 10, hp: 15, healMag: 5 }, prof: { job: 'superstar', req: 8, stat: 'hp', val: 15 } } },
      { lv: 70, left: { stats: { healMag: 10, def: 10 } }, right: { stats: { mp: 10, str: 10 } } },
      { lv: 80, left: { stats: { healMag: 5, hp: 15, mp: 15 } }, right: { stats: { speed: 5, def: 10 } } },
      { lv: 90, left: { stats: { def: 10, healMag: 5 }, prof: { job: 'kenja', req: 9, stat: 'healMag', val: 5 } }, right: { stats: { hp: 15, healMag: 5, speed: 5 }, prof: { job: 'superstar', req: 9, stat: 'speed', val: 15 } } }
    ]
  },
  ninja: {
    leftName: '風道',
    rightName: '波道',
    base: { dex: 15, hp: 15, def: 15, speed: 15 },
    tiers: [
      { lv: 5,  left: { stats: { dex: 15, mp: 10, speed: 10 } }, right: { stats: { hp: 20, str: 10, mp: 15 } } },
      { lv: 10, left: { stats: { dex: 15, speed: 20 }, prof: { job: 'ranger', req: 2, stat: 'speed', val: 15 } }, right: { stats: { def: 20, hp: 20 }, prof: { job: 'kaizoku', req: 2, stat: 'hp', val: 15 } } },
      { lv: 20, left: { stats: { str: 5, hp: 5, speed: 10 } }, right: { stats: { str: 15, mp: 15 } } },
      { lv: 30, left: { stats: { speed: 10, mp: 10, dex: 15 }, prof: { job: 'ranger', req: 4, stat: 'mp', val: 15 } }, right: { stats: { str: 15 }, prof: { job: 'kaizoku', req: 4, stat: 'str', val: 10 } } },
      { lv: 40, left: { stats: { speed: 15, dex: 15 }, prof: { job: 'ranger', req: 6, stat: 'dex', val: 15 } }, right: { stats: { hp: 20, speed: 20 } } },
      { lv: 50, left: { stats: { mp: 10 } }, right: { stats: { def: 20, str: 15, speed: 20 }, prof: { job: 'kaizoku', req: 6, stat: 'def', val: 10 } } },
      { lv: 60, left: { stats: { dex: 15, speed: 15, mp: 10 }, prof: { job: 'ranger', req: 8, stat: 'speed', val: 15 } }, right: { stats: { hp: 15, mp: 15, str: 5 }, prof: { job: 'kaizoku', req: 8, stat: 'mp', val: 15 } } },
      { lv: 70, left: { stats: { str: 5, dex: 15 } }, right: { stats: { def: 10, hp: 10, str: 10 } } },
      { lv: 80, left: { stats: { speed: 10, mp: 10, dex: 15 } }, right: { stats: { hp: 10, def: 15 } } },
      { lv: 90, left: { stats: { dex: 15, str: 5, speed: 15 }, prof: { job: 'ranger', req: 9, stat: 'speed', val: 15 } }, right: { stats: { hp: 10, def: 10 }, prof: { job: 'kaizoku', req: 9, stat: 'def', val: 10 } } }
    ]
  },
  makenshi: {
    leftName: '魔道',
    rightName: '刃道',
    base: { str: 15, atkMag: 15, hp: 10, def: 10 },
    tiers: [
      { lv: 5,  left: { stats: { mp: 10 }, prof: { job: 'mahosenshi', req: 2, stat: 'mp', val: 15 } }, right: { stats: { speed: 10 }, prof: { job: 'batomas', req: 2, stat: 'speed', val: 15 } } },
      { lv: 10, left: { stats: { atkMag: 15 } }, right: { stats: { str: 15 } } },
      { lv: 20, left: { stats: { str: 10, hp: 10, atkMag: 15 }, prof: { job: 'mahosenshi', req: 4, stat: 'atkMag', val: 10 } }, right: { stats: { atkMag: 10, dex: 20, str: 15 }, prof: { job: 'batomas', req: 4, stat: 'str', val: 10 } } },
      { lv: 30, left: { stats: { mp: 10 } }, right: { stats: { speed: 10 } } },
      { lv: 40, left: { stats: {} }, right: { stats: {} } },
      { lv: 50, left: { stats: { atkMag: 15, hp: 10 } }, right: { stats: { str: 15, dex: 20 } } },
      { lv: 60, left: { stats: { mp: 15, atkMag: 5 }, prof: { job: 'mahosenshi', req: 8, stat: 'mp', val: 15 } }, right: { stats: { hp: 15, str: 5 }, prof: { job: 'batomas', req: 8, stat: 'hp', val: 15 } } },
      { lv: 70, left: { stats: { hp: 5 } }, right: { stats: { def: 10 } } },
      { lv: 80, left: { stats: { mp: 15 } }, right: { stats: { speed: 10, hp: 15 } } },
      { lv: 90, left: { stats: { atkMag: 10 }, prof: { job: 'mahosenshi', req: 9, stat: 'atkMag', val: 10 } }, right: { stats: { str: 10 }, prof: { job: 'batomas', req: 9, stat: 'str', val: 10 } } }
    ]
  },
  mamoribito: {
    leftName: 'まもり道',
    rightName: 'ささえ道',
    base: { hp: 10, def: 10, healMag: 5 },
    tiers: [
      { lv: 5,  left: { stats: { str: 5, def: 15, hp: 10 }, prof: { job: 'paladin', req: 2, stat: 'str', val: 5 } }, right: { stats: { healMag: 5, mp: 20, speed: 10 }, prof: { job: 'superstar', req: 2, stat: 'healMag', val: 5 } } },
      { lv: 10, left: { stats: { mp: 10, str: 15, speed: 10 } }, right: { stats: { hp: 10, speed: 15, def: 5 } } },
      { lv: 20, left: { stats: { str: 10, def: 10 }, prof: { job: 'paladin', req: 4, stat: 'str', val: 10 } }, right: { stats: { def: 15, mp: 20 }, prof: { job: 'superstar', req: 4, stat: 'mp', val: 20 } } },
      { lv: 30, left: { stats: { hp: 30 } }, right: { stats: { def: 10, str: 10 } } },
      { lv: 40, left: { stats: { mp: 10, str: 10 }, prof: { job: 'paladin', req: 6, stat: 'str', val: 10 } }, right: { stats: { hp: 15, speed: 15 }, prof: { job: 'superstar', req: 6, stat: 'hp', val: 15 } } },
      { lv: 50, left: { stats: { speed: 15, hp: 35 } }, right: { stats: { def: 10, str: 25 } } },
      { lv: 60, left: { stats: { hp: 20, def: 20 }, prof: { job: 'paladin', req: 8, stat: 'hp', val: 20 } }, right: { stats: { healMag: 10, hp: 25 }, prof: { job: 'superstar', req: 8, stat: 'healMag', val: 10 } } },
      { lv: 70, left: { stats: { mp: 10, speed: 5, hp: 10 } }, right: { stats: { def: 10, speed: 10, mp: 5 } } },
      { lv: 80, left: { stats: { hp: 10, def: 10, speed: 5 } }, right: { stats: { def: 10, mp: 5, hp: 25 } } },
      { lv: 90, left: { stats: { mp: 10, str: 10 }, prof: { job: 'paladin', req: 9, stat: 'str', val: 10 } }, right: { stats: { hp: 25, healMag: 10 }, prof: { job: 'superstar', req: 9, stat: 'healMag', val: 10 } } }
    ]
  },
  dragon: {
    leftName: '竜道',
    rightName: '人道',
    base: { dex: 15, hp: 15, def: 15, mp: 10 },
    tiers: [
      { lv: 5,  left: { stats: { str: 10, mp: 10 } }, right: { stats: { def: 10, hp: 15 } } },
      { lv: 10, left: { stats: { dex: 15, mp: 10 }, prof: { job: 'kaizoku', req: 2, stat: 'mp', val: 10 } }, right: { stats: { hp: 15, def: 15 }, prof: { job: 'mamomas', req: 2, stat: 'def', val: 15 } } },
      { lv: 20, left: { stats: { str: 10, dex: 15 } }, right: { stats: { speed: 10, str: 15 } } },
      { lv: 30, left: { stats: { str: 15, hp: 15 }, prof: { job: 'kaizoku', req: 4, stat: 'str', val: 15 } }, right: { stats: { def: 15, dex: 15 }, prof: { job: 'mamomas', req: 4, stat: 'def', val: 15 } } },
      { lv: 40, left: { stats: { dex: 15, mp: 10, str: 15 } }, right: { stats: { speed: 10, hp: 15 }, prof: { job: 'mamomas', req: 6, stat: 'hp', val: 15 } } },
      { lv: 50, left: { stats: { str: 15 }, prof: { job: 'kaizoku', req: 6, stat: 'str', val: 15 } }, right: { stats: { dex: 15 } } },
      { lv: 60, left: { stats: { str: 15, dex: 15, mp: 10 }, prof: { job: 'kaizoku', req: 8, stat: 'dex', val: 15 } }, right: { stats: { def: 15, hp: 15, mp: 10 }, prof: { job: 'mamomas', req: 8, stat: 'hp', val: 15 } } },
      { lv: 70, left: { stats: { mp: 10, str: 5, speed: 10 } }, right: { stats: { dex: 15, hp: 10, speed: 10 } } },
      { lv: 80, left: { stats: { hp: 15, dex: 15 } }, right: { stats: { speed: 10, def: 15 } } },
      { lv: 90, left: { stats: { hp: 15, str: 10, mp: 10 }, prof: { job: 'kaizoku', req: 9, stat: 'mp', val: 10 } }, right: { stats: { def: 15 }, prof: { job: 'mamomas', req: 9, stat: 'def', val: 15 } } }
    ]
  },
  tenchiraimeishi: {
    leftName: '天道',
    rightName: '地道',
    base: { mp: 10, dex: 15, atkMag: 15, speed: 10 },
    tiers: [
      { lv: 5,  left: { stats: { atkMag: 15, dex: 10, hp: 10 } }, right: { stats: { dex: 15, atkMag: 10, mp: 10 } } },
      { lv: 10, left: { stats: { dex: 15, atkMag: 10, def: 10 } }, right: { stats: { atkMag: 15, dex: 10, speed: 15 } } },
      { lv: 20, left: { stats: { hp: 10, def: 10, atkMag: 10 }, prof: { job: 'kenja', req: 2, stat: 'def', val: 10 } }, right: { stats: { mp: 15, speed: 10, dex: 10 }, prof: { job: 'mamomas', req: 2, stat: 'speed', val: 10 } } },
      { lv: 30, left: { stats: { atkMag: 10, mp: 15 } }, right: { stats: { dex: 10, hp: 15 } } },
      { lv: 40, left: { stats: { dex: 10, hp: 10 }, prof: { job: 'ranger', req: 4, stat: 'dex', val: 10 } }, right: { stats: { atkMag: 10, mp: 10 }, prof: { job: 'ranger', req: 4, stat: 'atkMag', val: 10 } } },
      { lv: 50, left: { stats: { atkMag: 10, def: 10 }, prof: { job: 'ranger', req: 6, stat: 'atkMag', val: 15 } }, right: { stats: { dex: 10, speed: 10 }, prof: { job: 'ranger', req: 6, stat: 'dex', val: 15 } } },
      { lv: 60, left: { stats: { hp: 15, mp: 10 }, prof: { job: 'kenja', req: 8, stat: 'mp', val: 10 } }, right: { stats: { mp: 15, hp: 10 }, prof: { job: 'mamomas', req: 8, stat: 'hp', val: 10 } } },
      { lv: 70, left: { stats: { speed: 10, def: 10 } }, right: { stats: { def: 10, speed: 10 } } },
      { lv: 80, left: { stats: { atkMag: 10, hp: 15 } }, right: { stats: { dex: 10, mp: 15 } } },
      { lv: 90, left: { stats: { hp: 10, atkMag: 10, def: 10 }, prof: { job: 'ranger', req: 9, stat: 'atkMag', val: 10 } }, right: { stats: { mp: 15, dex: 10, speed: 10 }, prof: { job: 'ranger', req: 9, stat: 'dex', val: 10 } } }
    ]
  },
  majin: {
    leftName: '超人道',
    rightName: '超魔道',
    base: { str: 15, mp: 10, hp: 15, def: 10 },
    tiers: [
      { lv: 5,  left: { stats: { dex: 15, speed: 10, hp: 15 } }, right: { stats: { speed: 10, def: 10, mp: 10 } } },
      { lv: 10, left: { stats: { str: 15 } }, right: { stats: { str: 15, def: 10 } } },
      { lv: 20, left: { stats: { str: 15 }, prof: { job: 'batomas', req: 2, stat: 'str', val: 10 } }, right: { stats: { str: 15 }, prof: { job: 'mamomas', req: 2, stat: 'str', val: 10 } } },
      { lv: 30, left: { stats: { mp: 10, def: 10 } }, right: { stats: { hp: 15, def: 10, speed: 10 } } },
      { lv: 40, left: { stats: { hp: 15 }, prof: { job: 'batomas', req: 4, stat: 'hp', val: 10 } }, right: { stats: { mp: 10 }, prof: { job: 'mamomas', req: 4, stat: 'mp', val: 10 } } },
      { lv: 50, left: { stats: { str: 15, speed: 10, def: 10 }, prof: { job: 'batomas', req: 6, stat: 'str', val: 10 } }, right: { stats: { str: 15, def: 10, dex: 15 }, prof: { job: 'mamomas', req: 6, stat: 'str', val: 10 } } },
      { lv: 60, left: { stats: { hp: 15 } }, right: { stats: { def: 10 } } },
      { lv: 70, left: { stats: { speed: 10, str: 15 } }, right: { stats: { mp: 10, str: 15, def: 10 } } },
      { lv: 80, left: { stats: { def: 10, str: 15 } }, right: { stats: { str: 15, def: 10 } } },
      { lv: 90, left: { stats: { str: 10, speed: 10 } }, right: { stats: { str: 10, mp: 10, def: 10 } } }
    ]
  },
  tokiwatari: {
    leftName: '巡行道',
    rightName: '廻行道',
    base: { mp: 10, speed: 10, str: 15, hp: 15 },
    tiers: [
      { lv: 5,  left: { stats: { mp: 10, speed: 10 } }, right: { stats: { str: 15 } } },
      { lv: 10, left: { stats: { str: 15, hp: 15 } }, right: { stats: { mp: 10, def: 10 } } },
      { lv: 20, left: { stats: { mp: 10 }, prof: { job: 'batomas', req: 2, stat: 'mp', val: 10 } }, right: { stats: { str: 15 }, prof: { job: 'superstar', req: 2, stat: 'str', val: 10 } } },
      { lv: 30, left: { stats: { hp: 15, str: 15 } }, right: { stats: { def: 10 } } },
      { lv: 40, left: { stats: { str: 15, def: 10, mp: 10 }, prof: { job: 'batomas', req: 4, stat: 'mp', val: 10 } }, right: { stats: { hp: 15, str: 15, def: 10 }, prof: { job: 'superstar', req: 4, stat: 'def', val: 10 } } },
      { lv: 50, left: { stats: { speed: 10 }, prof: { job: 'batomas', req: 6, stat: 'speed', val: 10 } }, right: { stats: { def: 10, mp: 10 }, prof: { job: 'superstar', req: 6, stat: 'mp', val: 10 } } },
      { lv: 60, left: { stats: { mp: 10, speed: 10 }, prof: { job: 'batomas', req: 8, stat: 'speed', val: 10 } }, right: { stats: { str: 15, speed: 10, hp: 15 }, prof: { job: 'superstar', req: 8, stat: 'hp', val: 10 } } },
      { lv: 70, left: { stats: { def: 10, str: 15 } }, right: { stats: { hp: 15 } } },
      { lv: 80, left: { stats: { mp: 10 } }, right: { stats: { hp: 15, def: 10, str: 15 } } },
      { lv: 90, left: { stats: { mp: 10, str: 15 }, prof: { job: 'batomas', req: 9, stat: 'str', val: 10 } }, right: { stats: { hp: 15, str: 15, mp: 10 }, prof: { job: 'superstar', req: 9, stat: 'mp', val: 10 } } }
    ]
  },
  madan: {
    leftName: '突撃道',
    rightName: '援撃道',
    base: { str: 15, atkMag: 15, mp: 10, hp: 10 },
    tiers: [
      { lv: 5,  left: { stats: {} }, right: { stats: {} } },
      { lv: 10, left: { stats: { atkMag: 15, def: 10 } }, right: { stats: { str: 15, hp: 15 } } },
      { lv: 20, left: { stats: { mp: 10, hp: 15, dex: 15 }, prof: { job: 'mahosenshi', req: 2, stat: 'dex', val: 10 } }, right: { stats: { def: 10, speed: 15 }, prof: { job: 'kaizoku', req: 2, stat: 'speed', val: 10 } } },
      { lv: 30, left: { stats: {} }, right: { stats: {} } },
      { lv: 40, left: { stats: { def: 10, atkMag: 15 } }, right: { stats: { hp: 15, str: 15 } } },
      { lv: 50, left: { stats: { atkMag: 15, mp: 10 }, prof: { job: 'mahosenshi', req: 6, stat: 'mp', val: 10 } }, right: { stats: { speed: 15 }, prof: { job: 'kaizoku', req: 6, stat: 'speed', val: 10 } } },
      { lv: 60, left: { stats: {} }, right: { stats: { speed: 15 } } },
      { lv: 70, left: { stats: { hp: 15 } }, right: { stats: { str: 15, def: 10 } } },
      { lv: 80, left: { stats: { mp: 10, dex: 15 } }, right: { stats: { hp: 15, speed: 15, mp: 10 } } },
      { lv: 90, left: { stats: { hp: 15, atkMag: 15 }, prof: { job: 'mahosenshi', req: 9, stat: 'atkMag', val: 10 } }, right: { stats: { str: 15, def: 10 }, prof: { job: 'kaizoku', req: 9, stat: 'str', val: 10 } } }
    ]
  }
};

function makeEmptyStats8() {
  return { hp: 0, mp: 0, str: 0, def: 0, atkMag: 0, healMag: 0, speed: 0, dex: 0 };
}

function getTierSideStats(side, proficiencies) {
  const out = makeEmptyStats8();
  if (!side) return out;
  if (side.stats) {
    for (const k of STAT_KEYS_8) {
      if (side.stats[k]) out[k] += side.stats[k];
    }
  }
  if (side.prof) {
    const curProf = Number((proficiencies && proficiencies[side.prof.job]) || 0);
    if (curProf >= side.prof.req) {
      out[side.prof.stat] += side.prof.val;
    }
  }
  return out;
}

function getStatTargetValue(stats, targetStatKey) {
  const meta = STAT_META[targetStatKey] || STAT_META.str;
  let sum = 0;
  for (const k of meta.keys) sum += (stats[k] || 0);
  return sum;
}

function formatKokorodoLabel(kdData, choicesMap) {
  if (!kdData) return '手動入力';
  const entries = Object.entries(choicesMap || {});
  if (!entries.length) return 'Lv1基礎のみ';
  const leftCount = entries.filter(([, v]) => v === 'left').length;
  const rightCount = entries.filter(([, v]) => v === 'right').length;
  const offCount = entries.filter(([, v]) => v === 'off').length;
  if (rightCount === 0 && offCount === 0) return `${kdData.leftName}統一`;
  if (leftCount === 0 && offCount === 0) return `${kdData.rightName}統一`;
  return `混合（${kdData.leftName}${leftCount} / ${kdData.rightName}${rightCount}${offCount ? ` / 未${offCount}` : ''}）`;
}

// 固定モード（left / right / custom）でのこころ道8ステ合計を計算
function calcKokorodoStats(jobId, jobLevel, proficiencies, mode, customChoices) {
  const kdData = KOKORODO_DATA[jobId];
  const stats = makeEmptyStats8();
  const choices = {};
  if (!kdData) {
    return { stats, choices, label: '手動入力' };
  }
  for (const k of STAT_KEYS_8) {
    if (kdData.base[k]) stats[k] += kdData.base[k];
  }
  const lv = Number(jobLevel) || 95;
  for (const tier of kdData.tiers) {
    if (tier.lv > lv) continue;
    let pick = 'left';
    if (mode === 'left') pick = 'left';
    else if (mode === 'right') pick = 'right';
    else pick = (customChoices && customChoices[tier.lv]) || 'left';
    choices[tier.lv] = pick;
    if (pick === 'left' || pick === 'right') {
      const add = getTierSideStats(tier[pick], proficiencies);
      for (const k of STAT_KEYS_8) stats[k] += add[k];
    }
  }
  return { stats, choices, label: formatKokorodoLabel(kdData, choices) };
}

// 探索用のこころ道候補リストを生成（auto時は全2^N通りからすばやさごとの最適パレート解を厳密算出）
function buildKokorodoOptions(jobId, jobLevel, proficiencies, mode, customChoices, targetStatKey, manualSpeedFallback) {
  const kdData = KOKORODO_DATA[jobId];
  if (!kdData) {
    const stats = makeEmptyStats8();
    stats.speed = Number(manualSpeedFallback) || 0;
    return [{
      stats,
      speed: stats.speed,
      targetStat: getStatTargetValue(stats, targetStatKey),
      choices: {},
      label: `手動（素早+${stats.speed}）`
    }];
  }
  if (mode !== 'auto') {
    const res = calcKokorodoStats(jobId, jobLevel, proficiencies, mode, customChoices);
    return [{
      stats: res.stats,
      speed: res.stats.speed,
      targetStat: getStatTargetValue(res.stats, targetStatKey),
      choices: res.choices,
      label: res.label
    }];
  }

  // auto: 解放済みティア（最大10段 → 最大1024通り）を全探索し、各すばやさ値で目標ステ最大を採用
  const lv = Number(jobLevel) || 95;
  const activeTiers = kdData.tiers.filter(t => t.lv <= lv);
  const tierSides = activeTiers.map(t => ({
    lv: t.lv,
    left: getTierSideStats(t.left, proficiencies),
    right: getTierSideStats(t.right, proficiencies)
  }));

  const baseStats = makeEmptyStats8();
  for (const k of STAT_KEYS_8) {
    if (kdData.base[k]) baseStats[k] += kdData.base[k];
  }

  const n = tierSides.length;
  const totalCombos = 1 << n;
  const bestBySpeed = new Map();

  for (let mask = 0; mask < totalCombos; mask++) {
    const st = { ...baseStats };
    for (let i = 0; i < n; i++) {
      const side = (mask & (1 << i)) ? tierSides[i].right : tierSides[i].left;
      st.hp += side.hp;
      st.mp += side.mp;
      st.str += side.str;
      st.def += side.def;
      st.atkMag += side.atkMag;
      st.healMag += side.healMag;
      st.speed += side.speed;
      st.dex += side.dex;
    }
    const spd = st.speed;
    const tVal = getStatTargetValue(st, targetStatKey);
    const total8 = st.hp + st.mp + st.str + st.def + st.atkMag + st.healMag + st.speed + st.dex;
    const prev = bestBySpeed.get(spd);
    if (!prev || tVal > prev.targetStat || (tVal === prev.targetStat && total8 > prev.total8)) {
      bestBySpeed.set(spd, { stats: st, speed: spd, targetStat: tVal, total8, mask });
    }
  }

  const options = [];
  for (const entry of bestBySpeed.values()) {
    const choices = {};
    for (let i = 0; i < n; i++) {
      choices[tierSides[i].lv] = (entry.mask & (1 << i)) ? 'right' : 'left';
    }
    options.push({
      stats: entry.stats,
      speed: entry.speed,
      targetStat: entry.targetStat,
      choices,
      label: formatKokorodoLabel(kdData, choices)
    });
  }
  options.sort((a, b) => a.speed - b.speed);
  return options;
}

// 心珠（2枠）設定・特殊心珠（ハーゴン+80×1 / ゾーマ+60×2 / 通常+40×2）定義
const SHINJU_CATALOG = {
  free:   { id: 'free',   name: '自由枠（火力・回復等）', short: '自由枠',       speed: 0,  isFree: true },
  normal: { id: 'normal', name: '通常すばやさ心珠',       short: '通常(+40)',    speed: 40, isFree: false },
  zoma:   { id: 'zoma',   name: 'ゾーマの心珠',             short: 'ゾーマ(+60)',  speed: 60, isFree: false },
  hargon: { id: 'hargon', name: 'ハーゴンの心珠',           short: 'ハーゴン(+80)', speed: 80, isFree: false }
};

const DEFAULT_SHINJU_CONFIG = {
  enabled: true,
  normalCount: 2,
  hargonCount: 1,
  zomaCount: 2
};

// こころがハーゴン系/ゾーマ系の覚醒・覚醒前かをビットマスクで返す
// bit0(1): 邪神官ハーゴン(覚醒), bit1(2): 大神官ハーゴン
// bit2(4): 闇の大魔王ゾーマ(覚醒), bit3(8): ゾーマ
function getShinjuPairMask(kokoro) {
  if (!kokoro) return 0;
  if (kokoro.id === 'k_169') return 1;
  if (kokoro.id === 'k_233') return 2;
  if (kokoro.id === 'k_098') return 4;
  if (kokoro.id === 'k_278') return 8;
  const name = (kokoro.name || '').trim();
  if (name.includes('ハーゴン') && !name.includes('きし')) {
    return (name.includes('覚醒') || kokoro.grade === 'S+') ? 1 : 2;
  }
  if (name.includes('ゾーマ')) {
    return (name.includes('覚醒') || kokoro.grade === 'S+') ? 4 : 8;
  }
  return 0;
}

// 発動条件（hasHargonPair, hasZomaPair）に応じた心珠2枠の有効組み合わせ一覧（すばやさ昇順）
function buildShinjuOptions(shinjuConfig, hasHargonPair, hasZomaPair) {
  const cfg = shinjuConfig || DEFAULT_SHINJU_CONFIG;
  if (!cfg.enabled) {
    return [{
      slots: [],
      speed: 0,
      freeSlots: 2,
      label: '心珠最適化OFF',
      shortLabel: '未適用'
    }];
  }

  const maxNormal = Math.max(0, Math.min(2, Number(cfg.normalCount ?? 2)));
  const maxHargon = hasHargonPair ? Math.max(0, Math.min(1, Number(cfg.hargonCount ?? 1))) : 0;
  const maxZoma   = hasZomaPair   ? Math.max(0, Math.min(2, Number(cfg.zomaCount ?? 2))) : 0;

  // 2枠にセット可能な候補プール（最大2個ずつ）
  const pool = [SHINJU_CATALOG.free, SHINJU_CATALOG.free];
  for (let i = 0; i < maxNormal; i++) pool.push(SHINJU_CATALOG.normal);
  for (let i = 0; i < maxHargon; i++) pool.push(SHINJU_CATALOG.hargon);
  for (let i = 0; i < maxZoma; i++) pool.push(SHINJU_CATALOG.zoma);

  const bestBySpeed = new Map();
  for (let i = 0; i < pool.length; i++) {
    for (let j = i + 1; j < pool.length; j++) {
      const pair = [pool[i], pool[j]].sort((a, b) => b.speed - a.speed);
      const spd = pair[0].speed + pair[1].speed;
      const freeSlots = (pair[0].isFree ? 1 : 0) + (pair[1].isFree ? 1 : 0);
      // 特殊心珠の使用数（同速度・同自由枠数なら特殊が少ない方を優先）
      const specialUsed = (pair[0].id === 'hargon' || pair[0].id === 'zoma' ? 1 : 0) +
                          (pair[1].id === 'hargon' || pair[1].id === 'zoma' ? 1 : 0);
      const prev = bestBySpeed.get(spd);
      if (!prev ||
          freeSlots > prev.freeSlots ||
          (freeSlots === prev.freeSlots && specialUsed < prev.specialUsed)) {
        bestBySpeed.set(spd, {
          slots: pair,
          speed: spd,
          freeSlots,
          specialUsed,
          label: `${pair[0].short} ＋ ${pair[1].short}`,
          shortLabel: spd > 0 ? `${pair[0].short}＋${pair[1].short} (+${spd})` : '自由枠×2 (+0)'
        });
      }
    }
  }

  return Array.from(bestBySpeed.values()).sort((a, b) => a.speed - b.speed);
}

function makeDefaultJobLevels(defaultLv = 95) {
  const map = {};
  for (const j of SPECIAL_JOBS) {
    if (j.id !== 'custom') map[j.id] = defaultLv;
  }
  return map;
}

function makeDefaultJobBaseSpeeds() {
  const map = {};
  for (const j of SPECIAL_JOBS) {
    map[j.id] = j.defaultBaseSpeed;
  }
  return map;
}

function makeDefaultProficiencies(defaultVal = 0) {
  const map = {};
  for (const aj of ADVANCED_JOBS) {
    map[aj.id] = defaultVal;
  }
  return map;
}

// 全特級職（こころ枠とこころ道ルート定義：ゲーム実画面準拠の並び順）
const SPECIAL_JOBS = [
  {
    id: 'godhand',
    name: 'ゴッドハンド',
    slots: [['red'], ['red', 'yellow'], ['rainbow'], ['yellow']],
    defaultBaseSpeed: 160,
    routes: [
      { id: 'auto',   name: '自動最適', defaultSpeed: 0 },
      { id: 'left',   name: '武道', defaultSpeed: 0 },
      { id: 'right',  name: '守護道', defaultSpeed: 0 },
      { id: 'custom', name: '個別指定', defaultSpeed: 0 }
    ]
  },
  {
    id: 'daimadoshi',
    name: '大魔道士',
    slots: [['yellow', 'purple'], ['yellow', 'purple'], ['rainbow'], ['purple']],
    defaultBaseSpeed: 148,
    routes: [
      { id: 'auto',   name: '自動最適', defaultSpeed: 0 },
      { id: 'left',   name: '魔力道', defaultSpeed: 0 },
      { id: 'right',  name: '理力道', defaultSpeed: 0 },
      { id: 'custom', name: '個別指定', defaultSpeed: 0 }
    ]
  },
  {
    id: 'daishinkan',
    name: '大神官',
    slots: [['blue', 'green'], ['blue', 'green'], ['rainbow'], ['green']],
    defaultBaseSpeed: 164,
    routes: [
      { id: 'auto',   name: '自動最適', defaultSpeed: 0 },
      { id: 'left',   name: '祈道', defaultSpeed: 0 },
      { id: 'right',  name: '舞道', defaultSpeed: 0 },
      { id: 'custom', name: '個別指定', defaultSpeed: 0 }
    ]
  },
  {
    id: 'ninja',
    name: 'ニンジャ',
    slots: [['yellow', 'blue'], ['yellow', 'blue'], ['rainbow'], ['blue']],
    defaultBaseSpeed: 179,
    routes: [
      { id: 'auto',   name: '自動最適', defaultSpeed: 0 },
      { id: 'left',   name: '風道', defaultSpeed: 0 },
      { id: 'right',  name: '波道', defaultSpeed: 0 },
      { id: 'custom', name: '個別指定', defaultSpeed: 0 }
    ]
  },
  {
    id: 'makenshi',
    name: '魔剣士',
    slots: [['red', 'purple'], ['red', 'purple'], ['rainbow'], ['red', 'purple']],
    defaultBaseSpeed: 151,
    routes: [
      { id: 'auto',   name: '自動最適', defaultSpeed: 0 },
      { id: 'left',   name: '魔道', defaultSpeed: 0 },
      { id: 'right',  name: '刃道', defaultSpeed: 0 },
      { id: 'custom', name: '個別指定', defaultSpeed: 0 }
    ]
  },
  {
    id: 'mamoribito',
    name: '守り人',
    slots: [['yellow', 'blue'], ['yellow', 'green'], ['rainbow'], ['yellow']],
    defaultBaseSpeed: 144,
    routes: [
      { id: 'auto',   name: '自動最適', defaultSpeed: 0 },
      { id: 'left',   name: 'まもり道', defaultSpeed: 0 },
      { id: 'right',  name: 'ささえ道', defaultSpeed: 0 },
      { id: 'custom', name: '個別指定', defaultSpeed: 0 }
    ]
  },
  {
    id: 'dragon',
    name: 'ドラゴン',
    slots: [['yellow', 'blue'], ['rainbow'], ['rainbow'], ['yellow']],
    defaultBaseSpeed: 125,
    routes: [
      { id: 'auto',   name: '自動最適', defaultSpeed: 0 },
      { id: 'left',   name: '竜道', defaultSpeed: 0 },
      { id: 'right',  name: '人道', defaultSpeed: 0 },
      { id: 'custom', name: '個別指定', defaultSpeed: 0 }
    ]
  },
  {
    id: 'tenchiraimeishi',
    name: '天地雷鳴士',
    slots: [['blue', 'purple'], ['blue', 'purple'], ['rainbow'], ['purple']],
    defaultBaseSpeed: 170,
    routes: [
      { id: 'auto',   name: '自動最適', defaultSpeed: 0 },
      { id: 'left',   name: '天道', defaultSpeed: 0 },
      { id: 'right',  name: '地道', defaultSpeed: 0 },
      { id: 'custom', name: '個別指定', defaultSpeed: 0 }
    ]
  },
  {
    id: 'majin',
    name: '魔人',
    slots: [['red', 'black'], ['red', 'yellow'], ['rainbow'], ['red', 'white']],
    defaultBaseSpeed: 120,
    routes: [
      { id: 'auto',   name: '自動最適', defaultSpeed: 0 },
      { id: 'left',   name: '超人道', defaultSpeed: 0 },
      { id: 'right',  name: '超魔道', defaultSpeed: 0 },
      { id: 'custom', name: '個別指定', defaultSpeed: 0 }
    ]
  },
  {
    id: 'tokiwatari',
    name: '時渡りの剣士',
    slots: [['red'], ['blue', 'white'], ['rainbow'], ['yellow', 'black']],
    defaultBaseSpeed: 150,
    routes: [
      { id: 'auto',   name: '自動最適', defaultSpeed: 0 },
      { id: 'left',   name: '巡行道', defaultSpeed: 0 },
      { id: 'right',  name: '廻行道', defaultSpeed: 0 },
      { id: 'custom', name: '個別指定', defaultSpeed: 0 }
    ]
  },
  {
    id: 'madan',
    name: '魔弾の剣士',
    slots: [['yellow', 'purple'], ['blue', 'purple'], ['rainbow'], ['red', 'purple']],
    defaultBaseSpeed: 154,
    routes: [
      { id: 'auto',   name: '自動最適', defaultSpeed: 0 },
      { id: 'left',   name: '突撃道', defaultSpeed: 0 },
      { id: 'right',  name: '援撃道', defaultSpeed: 0 },
      { id: 'custom', name: '個別指定', defaultSpeed: 0 }
    ]
  },
  {
    id: 'custom',
    name: 'カスタム職業（自由枠）',
    slots: [['red'], ['blue'], ['rainbow'], ['yellow']],
    defaultBaseSpeed: 150,
    routes: [
      { id: 'custom', name: '手動入力', defaultSpeed: 0 }
    ]
  }
];

// デフォルトの4人パーティ（キャラクターごとの永続すばやさ・基礎設定・職業別Lv・上級職熟練度）
const DEFAULT_CHARACTERS = [
  { id: 'char_1', name: 'キャラ1（アタッカー）', permanentSpeed: 95, baseSpeed: 120, equipSpeed: 0, speedPct: 0, jobId: 'majin', jobLevel: 95, ignoreCostLimit: false, routeId: 'auto', jobLevels: makeDefaultJobLevels(95), jobBaseSpeeds: makeDefaultJobBaseSpeeds(), proficiencies: makeDefaultProficiencies(0) },
  { id: 'char_2', name: 'キャラ2（サブ火力）',   permanentSpeed: 95, baseSpeed: 179, equipSpeed: 0, speedPct: 0, jobId: 'ninja', jobLevel: 95, ignoreCostLimit: false, routeId: 'auto', jobLevels: makeDefaultJobLevels(95), jobBaseSpeeds: makeDefaultJobBaseSpeeds(), proficiencies: makeDefaultProficiencies(0) },
  { id: 'char_3', name: 'キャラ3（呪文役）',     permanentSpeed: 90, baseSpeed: 148, equipSpeed: 0, speedPct: 0, jobId: 'daimadoshi', jobLevel: 95, ignoreCostLimit: false, routeId: 'auto', jobLevels: makeDefaultJobLevels(95), jobBaseSpeeds: makeDefaultJobBaseSpeeds(), proficiencies: makeDefaultProficiencies(0) },
  { id: 'char_4', name: 'キャラ4（回復役）',     permanentSpeed: 85, baseSpeed: 164, equipSpeed: 0, speedPct: 0, jobId: 'daishinkan', jobLevel: 95, ignoreCostLimit: false, routeId: 'auto', jobLevels: makeDefaultJobLevels(95), jobBaseSpeeds: makeDefaultJobBaseSpeeds(), proficiencies: makeDefaultProficiencies(0) }
];

// 主要なこころプリセット（Sランク目安値・編集/追加/削除/CSV入出力可能）
// スクリーンショットから登録したこころデータ（全673件・うちS+覚醒89件）
const PRESET_KOKORO = [
  { id: 'k_001', name: "レジェンドホーン", color: 'blue', cost: 182, hp: 127, mp: 65, str: 176, def: 60, atkMag: 29, healMag: 26, speed: 181, dex: 195, owned: true },
  { id: 'k_002', name: "竜神王", color: 'yellow', cost: 158, hp: 114, mp: 59, str: 148, def: 54, atkMag: 26, healMag: 23, speed: 166, dex: 199, owned: true },
  { id: 'k_003', name: "インフェルゴン", color: 'yellow', cost: 179, hp: 151, mp: 86, str: 149, def: 89, atkMag: 43, healMag: 38, speed: 164, dex: 171, owned: true },
  { id: 'k_004', name: "シャイニング", color: 'blue', cost: 177, hp: 150, mp: 85, str: 148, def: 88, atkMag: 42, healMag: 38, speed: 163, dex: 170, owned: true },
  { id: 'k_005', name: "キラーマジンガ", color: 'black', cost: 165, hp: 148, mp: 78, str: 206, def: 75, atkMag: 25, healMag: 35, speed: 162, dex: 143, owned: true },
  { id: 'k_006', name: "かみさま(覚醒)", color: 'blue', cost: 152, hp: 111, mp: 57, str: 153, def: 53, atkMag: 25, healMag: 22, speed: 162, dex: 175, grade: 'S+', owned: true },
  { id: 'k_007', name: "水の精霊", color: 'blue', cost: 200, hp: 193, mp: 118, str: 135, def: 130, atkMag: 62, healMag: 56, speed: 160, dex: 160, owned: true },
  { id: 'k_008', name: "ソードイド", color: 'blue', cost: 152, hp: 105, mp: 96, str: 110, def: 53, atkMag: 31, healMag: 103, speed: 158, dex: 39, owned: true },
  { id: 'k_009', name: "サイクロプス", color: 'blue', cost: 144, hp: 117, mp: 55, str: 128, def: 51, atkMag: 24, healMag: 22, speed: 157, dex: 140, owned: true },
  { id: 'k_010', name: "ランプのまじん(覚醒)", color: 'blue', cost: 141, hp: 105, mp: 54, str: 146, def: 50, atkMag: 24, healMag: 21, speed: 156, dex: 168, grade: 'S+', owned: true },
  { id: 'k_011', name: "ヤムチャ", color: 'blue', cost: 155, hp: 136, mp: 83, str: 95, def: 92, atkMag: 44, healMag: 39, speed: 155, dex: 77, owned: true },
  { id: 'k_012', name: "マッドファルコン", color: 'blue', cost: 159, hp: 163, mp: 99, str: 114, def: 109, atkMag: 52, healMag: 47, speed: 152, dex: 126, owned: true },
  { id: 'k_013', name: "じげんりゅう(覚醒)", color: 'blue', cost: 141, hp: 96, mp: 67, str: 100, def: 58, atkMag: 22, healMag: 19, speed: 151, dex: 169, grade: 'S+', owned: true },
  { id: 'k_014', name: "魔犬レオパルド", color: 'red', cost: 156, hp: 104, mp: 53, str: 145, def: 50, atkMag: 24, healMag: 21, speed: 150, dex: 163, owned: true },
  { id: 'k_015', name: "シルバリヌス", color: 'blue', cost: 174, hp: 174, mp: 106, str: 122, def: 117, atkMag: 55, healMag: 50, speed: 147, dex: 147, owned: true },
  { id: 'k_016', name: "かみさま", color: 'blue', cost: 152, hp: 102, mp: 52, str: 141, def: 49, atkMag: 23, healMag: 20, speed: 147, dex: 160, owned: true },
  { id: 'k_017', name: "モヒカント(覚醒)", color: 'blue', cost: 170, hp: 171, mp: 104, str: 109, def: 114, atkMag: 54, healMag: 49, speed: 145, dex: 145, grade: 'S+', owned: true },
  { id: 'k_018', name: "トマホーガー", color: 'blue', cost: 149, hp: 100, mp: 51, str: 139, def: 48, atkMag: 23, healMag: 20, speed: 145, dex: 158, owned: true },
  { id: 'k_019', name: "バハムート・ラムダ(覚醒)", color: 'red', cost: 143, hp: 88, mp: 46, str: 167, def: 39, atkMag: 8, healMag: 8, speed: 144, dex: 118, grade: 'S+', owned: true },
  { id: 'k_020', name: "レジェンドホース", color: 'blue', cost: 122, hp: 95, mp: 49, str: 131, def: 45, atkMag: 21, healMag: 19, speed: 144, dex: 155, owned: true },
  { id: 'k_021', name: "獣威兵アネモーズ(覚醒)", color: 'blue', cost: 164, hp: 166, mp: 101, str: 116, def: 111, atkMag: 53, healMag: 48, speed: 142, dex: 142, grade: 'S+', owned: true },
  { id: 'k_022', name: "じごくのつかい(覚醒)", color: 'purple', cost: 126, hp: 70, mp: 93, str: 9, def: 34, atkMag: 124, healMag: 54, speed: 141, dex: 87, grade: 'S+', owned: true },
  { id: 'k_023', name: "マタンゴ", color: 'blue', cost: 150, hp: 139, mp: 84, str: 103, def: 80, atkMag: 20, healMag: 20, speed: 139, dex: 94, owned: true },
  { id: 'k_024', name: "てんのもんばん", color: 'blue', cost: 138, hp: 95, mp: 48, str: 131, def: 45, atkMag: 22, healMag: 19, speed: 139, dex: 151, owned: true },
  { id: 'k_025', name: "幻魔王デスタムーア(覚醒)", color: 'blue', cost: 134, hp: 122, mp: 69, str: 115, def: 72, atkMag: 34, healMag: 30, speed: 138, dex: 149, grade: 'S+', owned: true },
  { id: 'k_026', name: "ラーハルト", color: 'blue', cost: 132, hp: 84, mp: 43, str: 103, def: 40, atkMag: 19, healMag: 17, speed: 138, dex: 134, owned: true },
  { id: 'k_027', name: "魔王ウルノーガ", color: 'black', cost: 181, hp: 150, mp: 80, str: 210, def: 78, atkMag: 21, healMag: 37, speed: 137, dex: 101, owned: true },
  { id: 'k_028', name: "ブルファング", color: 'blue', cost: 155, hp: 160, mp: 97, str: 111, def: 107, atkMag: 51, healMag: 46, speed: 137, dex: 137, owned: true },
  { id: 'k_029', name: "マンドリル", color: 'yellow', cost: 149, hp: 121, mp: 69, str: 119, def: 72, atkMag: 34, healMag: 30, speed: 136, dex: 136, owned: true },
  { id: 'k_030', name: "妖魔ゲモン", color: 'blue', cost: 119, hp: 119, mp: 72, str: 83, def: 80, atkMag: 38, healMag: 34, speed: 136, dex: 76, owned: true },
  { id: 'k_031', name: "冥王ネルゲル", color: 'blue', cost: 131, hp: 111, mp: 46, str: 106, def: 53, atkMag: 41, healMag: 18, speed: 134, dex: 126, owned: true },
  { id: 'k_032', name: "ランプのまじん", color: 'blue', cost: 107, hp: 105, mp: 50, str: 100, def: 41, atkMag: 20, healMag: 17, speed: 134, dex: 145, owned: true },
  { id: 'k_033', name: "神魔王ラスヴェーザ(覚醒)", color: 'black', cost: 180, hp: 170, mp: 93, str: 190, def: 87, atkMag: 91, healMag: 18, speed: 132, dex: 135, grade: 'S+', owned: true },
  { id: 'k_034', name: "アラクラトロ", color: 'blue', cost: 168, hp: 157, mp: 95, str: 110, def: 105, atkMag: 50, healMag: 45, speed: 132, dex: 132, owned: true },
  { id: 'k_035', name: "根絶やしの竜", color: 'blue', cost: 159, hp: 106, mp: 54, str: 147, def: 81, atkMag: 24, healMag: 21, speed: 132, dex: 125, owned: true },
  { id: 'k_036', name: "バハムート・ラムダ", color: 'red', cost: 143, hp: 80, mp: 42, str: 151, def: 36, atkMag: 8, healMag: 8, speed: 132, dex: 107, owned: true },
  { id: 'k_037', name: "ブラバニクイーン", color: 'blue', cost: 135, hp: 105, mp: 68, str: 104, def: 67, atkMag: 31, healMag: 27, speed: 132, dex: 132, owned: true },
  { id: 'k_038', name: "ピッコロ大魔王", color: 'purple', cost: 167, hp: 96, mp: 84, str: 95, def: 44, atkMag: 114, healMag: 41, speed: 131, dex: 121, owned: true },
  { id: 'k_039', name: "まじんブドゥ", color: 'blue', cost: 158, hp: 94, mp: 78, str: 109, def: 45, atkMag: 68, healMag: 43, speed: 131, dex: 132, owned: true },
  { id: 'k_040', name: "魔人プッチ(覚醒)", color: 'black', cost: 150, hp: 140, mp: 75, str: 195, def: 72, atkMag: 20, healMag: 35, speed: 131, dex: 95, grade: 'S+', owned: true },
  { id: 'k_041', name: "リュウちゃん(覚醒)", color: 'white', cost: 161, hp: 181, mp: 115, str: 130, def: 130, atkMag: 130, healMag: 130, speed: 130, dex: 118, grade: 'S+', owned: true },
  { id: 'k_042', name: "闇の覇者竜王(覚醒)", color: 'blue', color2: 'purple', cost: 159, hp: 123, mp: 80, str: 100, def: 95, atkMag: 65, healMag: 35, speed: 130, dex: 143, grade: 'S+', owned: true },
  { id: 'k_043', name: "天魔王オルゴ・デミーラ(覚醒)", color: 'red', cost: 204, hp: 175, mp: 76, str: 165, def: 101, atkMag: 26, healMag: 26, speed: 129, dex: 113, grade: 'S+', owned: true },
  { id: 'k_044', name: "ヘルプラネット", color: 'red', cost: 177, hp: 130, mp: 61, str: 178, def: 67, atkMag: 16, healMag: 16, speed: 129, dex: 119, owned: true },
  { id: 'k_045', name: "キングツンドラキー", color: 'blue', cost: 162, hp: 152, mp: 92, str: 106, def: 102, atkMag: 48, healMag: 44, speed: 129, dex: 129, owned: true },
  { id: 'k_046', name: "炎の精霊", color: 'red', cost: 200, hp: 172, mp: 74, str: 162, def: 99, atkMag: 25, healMag: 25, speed: 128, dex: 112, owned: true },
  { id: 'k_047', name: "ホワイトキング", color: 'blue', cost: 161, hp: 151, mp: 92, str: 106, def: 102, atkMag: 48, healMag: 43, speed: 128, dex: 128, owned: true },
  { id: 'k_048', name: "グラコス", color: 'blue', cost: 140, hp: 115, mp: 65, str: 113, def: 68, atkMag: 32, healMag: 29, speed: 128, dex: 134, owned: true },
  { id: 'k_049', name: "闇竜バルボロス(覚醒)", color: 'blue', cost: 137, hp: 146, mp: 89, str: 102, def: 97, atkMag: 46, healMag: 42, speed: 128, dex: 128, grade: 'S+', owned: true },
  { id: 'k_050', name: "氷魔の戦士グリザード(覚醒)", color: 'blue', cost: 122, hp: 146, mp: 89, str: 102, def: 97, atkMag: 46, healMag: 42, speed: 128, dex: 128, grade: 'S+', owned: true },
  { id: 'k_051', name: "あめおとこ", color: 'blue', cost: 120, hp: 85, mp: 59, str: 110, def: 41, atkMag: 19, healMag: 17, speed: 128, dex: 139, owned: true },
  { id: 'k_052', name: "アルス(覚醒)", color: 'rainbow', cost: 174, hp: 143, mp: 81, str: 160, def: 84, atkMag: 30, healMag: 38, speed: 127, dex: 106, grade: 'S+', owned: true },
  { id: 'k_053', name: "モリーサタン", color: 'purple', cost: 162, hp: 141, mp: 142, str: 26, def: 89, atkMag: 122, healMag: 55, speed: 127, dex: 112, owned: true },
  { id: 'k_054', name: "大魔王ラスヴェーザ", color: 'black', cost: 180, hp: 158, mp: 90, str: 178, def: 82, atkMag: 86, healMag: 17, speed: 126, dex: 128, owned: true },
  { id: 'k_055', name: "レッサーデーモン", color: 'blue', cost: 156, hp: 148, mp: 90, str: 103, def: 99, atkMag: 47, healMag: 42, speed: 126, dex: 126, owned: true },
  { id: 'k_056', name: "神威兵アネモーズ", color: 'blue', cost: 156, hp: 148, mp: 90, str: 103, def: 99, atkMag: 47, healMag: 42, speed: 126, dex: 126, owned: true },
  { id: 'k_057', name: "ゴールデンスライム", color: 'yellow', cost: 150, hp: 130, mp: 87, str: 100, def: 101, atkMag: 45, healMag: 41, speed: 126, dex: 123, owned: true },
  { id: 'k_058', name: "暗黒の巨神ラプソーン(覚醒)", color: 'black', cost: 165, hp: 181, mp: 87, str: 175, def: 103, atkMag: 28, healMag: 45, speed: 125, dex: 82, grade: 'S+', owned: true },
  { id: 'k_059', name: "キラーアーマー(覚醒)", color: 'blue', cost: 155, hp: 147, mp: 89, str: 102, def: 99, atkMag: 47, healMag: 42, speed: 125, dex: 125, grade: 'S+', owned: true },
  { id: 'k_060', name: "魔王デスタムーア", color: 'blue', cost: 134, hp: 111, mp: 63, str: 99, def: 66, atkMag: 31, healMag: 27, speed: 125, dex: 126, owned: true },
  { id: 'k_061', name: "ヒイラギどうじ(覚醒)", color: 'purple', cost: 123, hp: 87, mp: 103, str: 35, def: 40, atkMag: 95, healMag: 48, speed: 125, dex: 86, grade: 'S+', owned: true },
  { id: 'k_062', name: "さまようロトのよろい", color: 'red', cost: 183, hp: 105, mp: 56, str: 174, def: 96, atkMag: 10, healMag: 10, speed: 124, dex: 137, owned: true },
  { id: 'k_063', name: "ハデスナイト", color: 'blue', cost: 153, hp: 145, mp: 88, str: 102, def: 98, atkMag: 46, healMag: 42, speed: 124, dex: 124, owned: true },
  { id: 'k_064', name: "モヒカント", color: 'blue', cost: 129, hp: 140, mp: 85, str: 85, def: 93, atkMag: 44, healMag: 40, speed: 124, dex: 124, owned: true },
  { id: 'k_065', name: "蒼茫天グリザード(覚醒)", color: 'blue', cost: 122, hp: 140, mp: 85, str: 98, def: 93, atkMag: 44, healMag: 40, speed: 124, dex: 124, grade: 'S+', owned: true },
  { id: 'k_066', name: "せつげんりゅう", color: 'blue', cost: 152, hp: 144, mp: 88, str: 114, def: 75, atkMag: 46, healMag: 41, speed: 123, dex: 141, owned: true },
  { id: 'k_067', name: "ゴールデンチョコ", color: 'green', cost: 152, hp: 144, mp: 88, str: 48, def: 97, atkMag: 46, healMag: 94, speed: 123, dex: 123, owned: true },
  { id: 'k_068', name: "祭魔ジュリアンテ", color: 'blue', cost: 150, hp: 143, mp: 87, str: 100, def: 96, atkMag: 45, healMag: 41, speed: 123, dex: 123, owned: true },
  { id: 'k_069', name: "ブラックベジター", color: 'blue', cost: 146, hp: 86, mp: 43, str: 119, def: 41, atkMag: 19, healMag: 18, speed: 123, dex: 134, owned: true },
  { id: 'k_070', name: "どんぶりキング(覚醒)", color: 'blue', cost: 90, hp: 77, mp: 40, str: 106, def: 36, atkMag: 18, healMag: 16, speed: 123, dex: 133, grade: 'S+', owned: true },
  { id: 'k_071', name: "レック", color: 'rainbow', cost: 182, hp: 116, mp: 90, str: 133, def: 67, atkMag: 88, healMag: 73, speed: 122, dex: 116, owned: true },
  { id: 'k_072', name: "じごくのつかい", color: 'purple', cost: 104, hp: 61, mp: 86, str: 8, def: 29, atkMag: 102, healMag: 47, speed: 122, dex: 78, owned: true },
  { id: 'k_073', name: "キングスライム(覚醒)", color: 'blue', cost: 102, hp: 54, mp: 64, str: 102, def: 36, atkMag: 30, healMag: 33, speed: 122, dex: 90, grade: 'S+', owned: true },
  { id: 'k_074', name: "ベロリンマン", color: 'blue', cost: 165, hp: 143, mp: 88, str: 101, def: 97, atkMag: 46, healMag: 41, speed: 121, dex: 121, owned: true },
  { id: 'k_075', name: "ブラッドナイト", color: 'blue', cost: 147, hp: 141, mp: 86, str: 98, def: 95, atkMag: 45, healMag: 40, speed: 121, dex: 121, owned: true },
  { id: 'k_076', name: "サイレス", color: 'blue', cost: 128, hp: 81, mp: 60, str: 103, def: 40, atkMag: 18, healMag: 17, speed: 121, dex: 121, owned: true },
  { id: 'k_077', name: "ヒババンゴ", color: 'red', cost: 182, hp: 160, mp: 69, str: 151, def: 92, atkMag: 23, healMag: 23, speed: 120, dex: 105, owned: true },
  { id: 'k_078', name: "リップス", color: 'blue', cost: 179, hp: 147, mp: 89, str: 102, def: 98, atkMag: 48, healMag: 42, speed: 120, dex: 120, owned: true },
  { id: 'k_079', name: "ランプのまおう", color: 'red', cost: 173, hp: 151, mp: 79, str: 123, def: 94, atkMag: 36, healMag: 34, speed: 120, dex: 113, owned: true },
  { id: 'k_080', name: "イレブンとカミュ", color: 'yellow', color2: 'blue', cost: 167, hp: 125, mp: 65, str: 145, def: 67, atkMag: 25, healMag: 36, speed: 120, dex: 102, owned: true },
  { id: 'k_081', name: "れんごくまちょう", color: 'blue', cost: 150, hp: 156, mp: 95, str: 114, def: 104, atkMag: 49, healMag: 45, speed: 120, dex: 140, owned: true },
  { id: 'k_082', name: "にじくじゃく(覚醒)", color: 'purple', cost: 146, hp: 85, mp: 121, str: 10, def: 46, atkMag: 135, healMag: 61, speed: 120, dex: 95, grade: 'S+', owned: true },
  { id: 'k_083', name: "マッスルガード(覚醒)", color: 'blue', cost: 146, hp: 140, mp: 85, str: 97, def: 94, atkMag: 44, healMag: 40, speed: 120, dex: 120, grade: 'S+', owned: true },
  { id: 'k_084', name: "スライムヒーローズ(覚醒)", color: 'yellow', cost: 140, hp: 113, mp: 115, str: 96, def: 71, atkMag: 43, healMag: 39, speed: 120, dex: 117, grade: 'S+', owned: true },
  { id: 'k_085', name: "モンストラー", color: 'blue', cost: 134, hp: 84, mp: 44, str: 169, def: 37, atkMag: 8, healMag: 8, speed: 120, dex: 114, owned: true },
  { id: 'k_086', name: "究極進化エビルプリースト(覚醒)", color: 'blue', cost: 129, hp: 135, mp: 82, str: 95, def: 90, atkMag: 42, healMag: 39, speed: 120, dex: 120, grade: 'S+', owned: true },
  { id: 'k_087', name: "豪氷天グリザード", color: 'blue', cost: 122, hp: 135, mp: 82, str: 94, def: 90, atkMag: 42, healMag: 39, speed: 120, dex: 120, owned: true },
  { id: 'k_088', name: "キングスライム", color: 'blue', cost: 75, hp: 40, mp: 58, str: 81, def: 23, atkMag: 28, healMag: 31, speed: 120, dex: 74, owned: true },
  { id: 'k_089', name: "キャプテンクロウ", color: 'blue', cost: 144, hp: 119, mp: 84, str: 117, def: 83, atkMag: 44, healMag: 40, speed: 119, dex: 119, owned: true },
  { id: 'k_090', name: "ギュメイ将軍", color: 'blue', cost: 144, hp: 135, mp: 78, str: 120, def: 67, atkMag: 20, healMag: 20, speed: 119, dex: 92, owned: true },
  { id: 'k_091', name: "ドランゴ", color: 'blue', cost: 144, hp: 89, mp: 84, str: 102, def: 93, atkMag: 44, healMag: 40, speed: 119, dex: 159, owned: true },
  { id: 'k_092', name: "カンダタ盗賊団", color: 'blue', cost: 129, hp: 82, mp: 76, str: 120, def: 38, atkMag: 14, healMag: 13, speed: 119, dex: 123, owned: true },
  { id: 'k_093', name: "ゆうれいせんちょう", color: 'blue', cost: 123, hp: 92, mp: 40, str: 101, def: 45, atkMag: 18, healMag: 16, speed: 119, dex: 118, owned: true },
  { id: 'k_094', name: "ラーヴァドラゴン", color: 'yellow', cost: 162, hp: 122, mp: 64, str: 142, def: 65, atkMag: 24, healMag: 35, speed: 118, dex: 100, owned: true },
  { id: 'k_095', name: "スノーエルダー", color: 'green', cost: 141, hp: 136, mp: 83, str: 95, def: 92, atkMag: 43, healMag: 39, speed: 118, dex: 118, owned: true },
  { id: 'k_096', name: "スライムジェネラル", color: 'yellow', cost: 137, hp: 126, mp: 89, str: 102, def: 97, atkMag: 46, healMag: 46, speed: 118, dex: 128, owned: true },
  { id: 'k_097', name: "ゴッドライダー", color: 'red', cost: 174, hp: 155, mp: 67, str: 146, def: 89, atkMag: 23, healMag: 23, speed: 117, dex: 103, owned: true },
  { id: 'k_098', name: "闇の大魔王ゾーマ(覚醒)", color: 'purple', cost: 149, hp: 87, mp: 110, str: 11, def: 43, atkMag: 182, healMag: 68, speed: 117, dex: 107, grade: 'S+', owned: true },
  { id: 'k_099', name: "レフリーカンダタ", color: 'blue', cost: 86, hp: 72, mp: 37, str: 99, def: 34, atkMag: 16, healMag: 15, speed: 117, dex: 127, owned: true },
  { id: 'k_100', name: "アルス", color: 'rainbow', cost: 174, hp: 133, mp: 75, str: 148, def: 78, atkMag: 28, healMag: 35, speed: 116, dex: 97, owned: true },
  { id: 'k_101', name: "グレイトドラゴン(覚醒)", color: 'blue', cost: 137, hp: 133, mp: 76, str: 93, def: 89, atkMag: 42, healMag: 38, speed: 116, dex: 136, grade: 'S+', owned: true },
  { id: 'k_102', name: "闇竜バルボロス", color: 'blue', cost: 137, hp: 133, mp: 81, str: 93, def: 89, atkMag: 42, healMag: 38, speed: 116, dex: 116, owned: true },
  { id: 'k_103', name: "エビルプラント", color: 'red', cost: 126, hp: 80, mp: 42, str: 162, def: 35, atkMag: 7, healMag: 7, speed: 116, dex: 110, owned: true },
  { id: 'k_104', name: "ヒュンケル(覚醒)", color: 'red', cost: 122, hp: 84, mp: 39, str: 124, def: 48, atkMag: 8, healMag: 8, speed: 116, dex: 101, grade: 'S+', owned: true },
  { id: 'k_105', name: "ジャミ", color: 'blue', cost: 101, hp: 75, mp: 38, str: 103, def: 36, atkMag: 17, healMag: 15, speed: 116, dex: 126, owned: true },
  { id: 'k_106', name: "地獄の帝王エスターク", color: 'red', cost: 167, hp: 152, mp: 66, str: 166, def: 87, atkMag: 22, healMag: 22, speed: 115, dex: 101, owned: true },
  { id: 'k_107', name: "紅霞天ブレア(覚醒)", color: 'red', cost: 137, hp: 130, mp: 58, str: 122, def: 77, atkMag: 20, healMag: 20, speed: 115, dex: 92, grade: 'S+', owned: true },
  { id: 'k_108', name: "妖魔ジュリアンテ", color: 'blue', cost: 135, hp: 112, mp: 80, str: 92, def: 74, atkMag: 42, healMag: 37, speed: 115, dex: 140, owned: true },
  { id: 'k_109', name: "ラストテンツク", color: 'yellow', cost: 185, hp: 122, mp: 111, str: 127, def: 61, atkMag: 36, healMag: 120, speed: 114, dex: 107, owned: true },
  { id: 'k_110', name: "病魔パンデルム", color: 'blue', cost: 159, hp: 154, mp: 88, str: 129, def: 96, atkMag: 39, healMag: 49, speed: 114, dex: 87, owned: true },
  { id: 'k_111', name: "デュランダル", color: 'red', cost: 123, hp: 79, mp: 42, str: 159, def: 35, atkMag: 7, healMag: 7, speed: 114, dex: 109, owned: true },
  { id: 'k_112', name: "魔性の道化師ドルマゲス(覚醒)", color: 'blue', cost: 193, hp: 182, mp: 123, str: 128, def: 85, atkMag: 72, healMag: 104, speed: 113, dex: 113, grade: 'S+', owned: true },
  { id: 'k_113', name: "ブルーイーター", color: 'red', cost: 164, hp: 148, mp: 64, str: 139, def: 85, atkMag: 22, healMag: 22, speed: 113, dex: 99, owned: true },
  { id: 'k_114', name: "獣狼兵バゴス(覚醒)", color: 'red', cost: 164, hp: 148, mp: 64, str: 139, def: 85, atkMag: 22, healMag: 22, speed: 113, dex: 99, grade: 'S+', owned: true },
  { id: 'k_115', name: "暗黒皇帝ガナサダイ", color: 'blue', cost: 150, hp: 143, mp: 87, str: 105, def: 96, atkMag: 45, healMag: 41, speed: 113, dex: 123, owned: true },
  { id: 'k_116', name: "ラゴンヌ", color: 'blue', cost: 138, hp: 141, mp: 73, str: 115, def: 88, atkMag: 33, healMag: 31, speed: 113, dex: 107, owned: true },
  { id: 'k_117', name: "マッスルガード", color: 'blue', cost: 131, hp: 118, mp: 78, str: 92, def: 89, atkMag: 41, healMag: 37, speed: 113, dex: 113, owned: true },
  { id: 'k_118', name: "大猿(覚醒)", color: 'blue', cost: 155, hp: 151, mp: 87, str: 126, def: 94, atkMag: 38, healMag: 48, speed: 112, dex: 86, grade: 'S+', owned: true },
  { id: 'k_119', name: "灼爍天ブレア", color: 'red', cost: 137, hp: 125, mp: 56, str: 117, def: 75, atkMag: 19, healMag: 19, speed: 112, dex: 89, owned: true },
  { id: 'k_120', name: "グレイナル", color: 'red', cost: 117, hp: 77, mp: 40, str: 154, def: 34, atkMag: 7, healMag: 7, speed: 112, dex: 106, owned: true },
  { id: 'k_121', name: "竜王", color: 'blue', cost: 107, hp: 123, mp: 75, str: 86, def: 82, atkMag: 39, healMag: 35, speed: 112, dex: 112, owned: true },
  { id: 'k_122', name: "闇の司祭", color: 'purple', cost: 155, hp: 116, mp: 116, str: 22, def: 74, atkMag: 99, healMag: 47, speed: 111, dex: 92, owned: true },
  { id: 'k_123', name: "大怪像ガドンゴ", color: 'red', cost: 150, hp: 156, mp: 95, str: 118, def: 107, atkMag: 49, healMag: 45, speed: 111, dex: 135, owned: true },
  { id: 'k_124', name: "バズズ(覚醒)", color: 'purple', cost: 134, hp: 74, mp: 95, str: 9, def: 36, atkMag: 143, healMag: 56, speed: 111, dex: 90, grade: 'S+', owned: true },
  { id: 'k_125', name: "ドルマゲス(メガモン)", color: 'blue', cost: 128, hp: 126, mp: 76, str: 95, def: 66, atkMag: 40, healMag: 36, speed: 111, dex: 111, owned: true },
  { id: 'k_126', name: "いどまじん", color: 'purple', cost: 146, hp: 80, mp: 71, str: 72, def: 37, atkMag: 101, healMag: 34, speed: 110, dex: 101, owned: true },
  { id: 'k_127', name: "アトラス(覚醒)", color: 'red', cost: 138, hp: 68, mp: 52, str: 147, def: 46, atkMag: 8, healMag: 8, speed: 110, dex: 105, grade: 'S+', owned: true },
  { id: 'k_128', name: "デスコピオン", color: 'red', cost: 138, hp: 78, mp: 41, str: 157, def: 35, atkMag: 8, healMag: 8, speed: 110, dex: 105, owned: true },
  { id: 'k_129', name: "おどるほうせき(覚醒)", color: 'purple', cost: 129, hp: 90, mp: 139, str: 24, def: 60, atkMag: 117, healMag: 47, speed: 110, dex: 99, grade: 'S+', owned: true },
  { id: 'k_130', name: "なげきの亡霊", color: 'blue', cost: 125, hp: 105, mp: 41, str: 99, def: 39, atkMag: 18, healMag: 16, speed: 110, dex: 135, owned: true },
  { id: 'k_131', name: "レッドオーガ", color: 'red', cost: 155, hp: 142, mp: 61, str: 134, def: 82, atkMag: 21, healMag: 21, speed: 109, dex: 96, owned: true },
  { id: 'k_132', name: "スライムヒーローズ", color: 'yellow', cost: 125, hp: 104, mp: 115, str: 86, def: 63, atkMag: 39, healMag: 35, speed: 109, dex: 109, owned: true },
  { id: 'k_133', name: "アクバー", color: 'purple', cost: 143, hp: 78, mp: 70, str: 70, def: 36, atkMag: 99, healMag: 34, speed: 108, dex: 100, owned: true },
  { id: 'k_134', name: "ピサロナイト", color: 'red', cost: 134, hp: 76, mp: 40, str: 119, def: 34, atkMag: 62, healMag: 8, speed: 108, dex: 63, owned: true },
  { id: 'k_135', name: "ミストバーン", color: 'purple', cost: 129, hp: 79, mp: 135, str: 10, def: 55, atkMag: 135, healMag: 61, speed: 108, dex: 99, owned: true },
  { id: 'k_136', name: "ジャンボきづち", color: 'blue', cost: 107, hp: 70, mp: 36, str: 98, def: 34, atkMag: 16, healMag: 14, speed: 108, dex: 117, owned: true },
  { id: 'k_137', name: "まおうのつかい", color: 'blue', cost: 99, hp: 118, mp: 71, str: 82, def: 78, atkMag: 37, healMag: 34, speed: 108, dex: 108, owned: true },
  { id: 'k_138', name: "血染めの魔剣(覚醒)", color: 'red', cost: 155, hp: 146, mp: 61, str: 126, def: 90, atkMag: 21, healMag: 21, speed: 107, dex: 94, grade: 'S+', owned: true },
  { id: 'k_139', name: "ヘルシーサー", color: 'blue', cost: 137, hp: 110, mp: 75, str: 96, def: 78, atkMag: 39, healMag: 35, speed: 107, dex: 107, owned: true },
  { id: 'k_140', name: "ドラゴン・ウー", color: 'blue', cost: 135, hp: 93, mp: 48, str: 129, def: 60, atkMag: 21, healMag: 18, speed: 107, dex: 149, owned: true },
  { id: 'k_141', name: "女神ペルセリア", color: 'purple', cost: 126, hp: 77, mp: 104, str: 10, def: 38, atkMag: 162, healMag: 60, speed: 107, dex: 97, owned: true },
  { id: 'k_142', name: "夢幻の魔王ムドー(覚醒)", color: 'purple', cost: 192, hp: 160, mp: 154, str: 30, def: 102, atkMag: 158, healMag: 63, speed: 106, dex: 124, grade: 'S+', owned: true },
  { id: 'k_143', name: "孫悟空", color: 'yellow', cost: 149, hp: 114, mp: 61, str: 159, def: 60, atkMag: 16, healMag: 28, speed: 106, dex: 77, owned: true },
  { id: 'k_144', name: "ブルサベージ", color: 'blue', cost: 135, hp: 121, mp: 74, str: 85, def: 82, atkMag: 39, healMag: 34, speed: 106, dex: 106, owned: true },
  { id: 'k_145', name: "マチルダ(覚醒)", color: 'red', cost: 129, hp: 74, mp: 39, str: 141, def: 41, atkMag: 8, healMag: 8, speed: 106, dex: 101, grade: 'S+', owned: true },
  { id: 'k_146', name: "ドラゴンコープス", color: 'red', cost: 170, hp: 141, mp: 61, str: 133, def: 80, atkMag: 21, healMag: 21, speed: 105, dex: 92, owned: true },
  { id: 'k_147', name: "血染めの魔剣", color: 'red', cost: 144, hp: 145, mp: 58, str: 111, def: 88, atkMag: 20, healMag: 20, speed: 105, dex: 92, owned: true },
  { id: 'k_148', name: "エビルプリースト", color: 'purple', cost: 132, hp: 103, mp: 94, str: 9, def: 35, atkMag: 131, healMag: 56, speed: 105, dex: 90, owned: true },
  { id: 'k_149', name: "グレイトドラゴン", color: 'blue', cost: 116, hp: 117, mp: 71, str: 81, def: 79, atkMag: 37, healMag: 33, speed: 105, dex: 105, owned: true },
  { id: 'k_150', name: "ヘルバオム", color: 'blue', cost: 102, hp: 68, mp: 34, str: 94, def: 33, atkMag: 15, healMag: 14, speed: 105, dex: 114, owned: true },
  { id: 'k_151', name: "だいまじん", color: 'purple', cost: 141, hp: 87, mp: 97, str: 9, def: 59, atkMag: 133, healMag: 59, speed: 104, dex: 93, owned: true },
  { id: 'k_152', name: "エビルホーク(覚醒)", color: 'red', cost: 129, hp: 99, mp: 49, str: 107, def: 65, atkMag: 18, healMag: 18, speed: 104, dex: 77, grade: 'S+', owned: true },
  { id: 'k_153', name: "ホークブリザード", color: 'blue', cost: 69, hp: 103, mp: 76, str: 36, def: 34, atkMag: 30, healMag: 32, speed: 104, dex: 53, owned: true },
  { id: 'k_154', name: "魔王ラスヴェーザ", color: 'black', cost: 170, hp: 124, mp: 130, str: 22, def: 67, atkMag: 185, healMag: 168, speed: 103, dex: 104, owned: true },
  { id: 'k_155', name: "じごくのヌエ", color: 'red', cost: 162, hp: 136, mp: 58, str: 128, def: 78, atkMag: 21, healMag: 21, speed: 102, dex: 89, owned: true },
  { id: 'k_156', name: "ダイヤモンドコーン", color: 'red', cost: 162, hp: 136, mp: 58, str: 128, def: 78, atkMag: 21, healMag: 21, speed: 102, dex: 89, owned: true },
  { id: 'k_157', name: "桃白白", color: 'red', cost: 161, hp: 135, mp: 58, str: 127, def: 77, atkMag: 20, healMag: 20, speed: 102, dex: 89, owned: true },
  { id: 'k_158', name: "デスフラッター", color: 'blue', cost: 158, hp: 123, mp: 74, str: 86, def: 82, atkMag: 39, healMag: 35, speed: 102, dex: 102, owned: true },
  { id: 'k_159', name: "大猿", color: 'blue', cost: 155, hp: 139, mp: 80, str: 116, def: 87, atkMag: 35, healMag: 44, speed: 102, dex: 78, owned: true },
  { id: 'k_160', name: "アックスシャーク", color: 'red', cost: 154, hp: 138, mp: 63, str: 147, def: 61, atkMag: 15, healMag: 15, speed: 102, dex: 94, owned: true },
  { id: 'k_161', name: "ヘルパイレーツ", color: 'blue', cost: 153, hp: 138, mp: 79, str: 115, def: 87, atkMag: 34, healMag: 44, speed: 102, dex: 78, owned: true },
  { id: 'k_162', name: "じごくのきし", color: 'blue', cost: 128, hp: 115, mp: 70, str: 81, def: 78, atkMag: 37, healMag: 33, speed: 102, dex: 102, owned: true },
  { id: 'k_163', name: "キラーアーマー", color: 'blue', cost: 111, hp: 114, mp: 69, str: 79, def: 76, atkMag: 36, healMag: 32, speed: 102, dex: 102, owned: true },
  { id: 'k_164', name: "デスストーカー", color: 'red', cost: 177, hp: 136, mp: 59, str: 129, def: 78, atkMag: 20, healMag: 20, speed: 101, dex: 89, owned: true },
  { id: 'k_165', name: "ヘルガイオン", color: 'yellow', cost: 161, hp: 111, mp: 60, str: 155, def: 59, atkMag: 16, healMag: 28, speed: 101, dex: 74, owned: true },
  { id: 'k_166', name: "あらくれチャッピー", color: 'blue', cost: 141, hp: 118, mp: 72, str: 82, def: 79, atkMag: 38, healMag: 34, speed: 101, dex: 101, owned: true },
  { id: 'k_167', name: "闇の覇者りゅうおう(覚醒)", color: 'purple', cost: 125, hp: 110, mp: 129, str: 27, def: 53, atkMag: 107, healMag: 35, speed: 101, dex: 99, grade: 'S+', owned: true },
  { id: 'k_168', name: "あくま神官(覚醒)", color: 'green', cost: 95, hp: 90, mp: 88, str: 37, def: 57, atkMag: 55, healMag: 94, speed: 101, dex: 38, grade: 'S+', owned: true },
  { id: 'k_169', name: "邪神官ハーゴン(覚醒)", color: 'purple', cost: 174, hp: 149, mp: 147, str: 28, def: 94, atkMag: 146, healMag: 59, speed: 100, dex: 117, grade: 'S+', owned: true },
  { id: 'k_170', name: "是空天ミカヅチ(覚醒)", color: 'purple', cost: 167, hp: 149, mp: 147, str: 28, def: 94, atkMag: 146, healMag: 59, speed: 100, dex: 117, grade: 'S+', owned: true },
  { id: 'k_171', name: "スラマシンZ", color: 'blue', cost: 158, hp: 133, mp: 57, str: 126, def: 76, atkMag: 20, healMag: 20, speed: 100, dex: 88, owned: true },
  { id: 'k_172', name: "ザバン", color: 'red', cost: 156, hp: 132, mp: 57, str: 124, def: 75, atkMag: 20, healMag: 20, speed: 100, dex: 87, owned: true },
  { id: 'k_173', name: "神狼兵バゴス", color: 'red', cost: 156, hp: 132, mp: 57, str: 124, def: 75, atkMag: 20, healMag: 20, speed: 100, dex: 87, owned: true },
  { id: 'k_174', name: "バルザックビースト", color: 'red', cost: 119, hp: 69, mp: 37, str: 140, def: 31, atkMag: 7, healMag: 7, speed: 100, dex: 96, owned: true },
  { id: 'k_175', name: "にじくじゃく", color: 'purple', cost: 117, hp: 67, mp: 90, str: 8, def: 42, atkMag: 125, healMag: 51, speed: 100, dex: 84, owned: true },
  { id: 'k_176', name: "キラーマシン2(覚醒)", color: 'yellow', cost: 188, hp: 149, mp: 89, str: 148, def: 119, atkMag: 30, healMag: 59, speed: 99, dex: 39, grade: 'S+', owned: true },
  { id: 'k_177', name: "水着ミレーユ", color: 'green', cost: 153, hp: 105, mp: 81, str: 108, def: 53, atkMag: 31, healMag: 107, speed: 99, dex: 93, owned: true },
  { id: 'k_178', name: "黒竜丸", color: 'blue', cost: 144, hp: 102, mp: 92, str: 106, def: 51, atkMag: 30, healMag: 99, speed: 99, dex: 92, owned: true },
  { id: 'k_179', name: "キラーファング", color: 'red', cost: 134, hp: 80, mp: 37, str: 121, def: 46, atkMag: 7, healMag: 7, speed: 99, dex: 95, owned: true },
  { id: 'k_180', name: "ごうけつパンダ(覚醒)", color: 'red', cost: 130, hp: 126, mp: 54, str: 118, def: 72, atkMag: 18, healMag: 18, speed: 99, dex: 87, grade: 'S+', owned: true },
  { id: 'k_181', name: "ギガントドラゴン(覚醒)", color: 'blue', cost: 129, hp: 147, mp: 96, str: 75, def: 76, atkMag: 35, healMag: 33, speed: 99, dex: 130, grade: 'S+', owned: true },
  { id: 'k_182', name: "バロン版キラーマシン", color: 'blue', cost: 93, hp: 63, mp: 32, str: 86, def: 30, atkMag: 14, healMag: 13, speed: 99, dex: 108, owned: true },
  { id: 'k_183', name: "ワイトキング(覚醒)", color: 'purple', cost: 170, hp: 146, mp: 145, str: 27, def: 93, atkMag: 143, healMag: 57, speed: 98, dex: 115, grade: 'S+', owned: true },
  { id: 'k_184', name: "メタルダーク", color: 'red', cost: 153, hp: 130, mp: 56, str: 123, def: 74, atkMag: 20, healMag: 20, speed: 98, dex: 86, owned: true },
  { id: 'k_185', name: "ようがんまじん", color: 'red', cost: 132, hp: 89, mp: 37, str: 112, def: 48, atkMag: 7, healMag: 7, speed: 98, dex: 94, owned: true },
  { id: 'k_186', name: "ゴールデンタイタス", color: 'red', cost: 132, hp: 69, mp: 37, str: 127, def: 43, atkMag: 7, healMag: 7, speed: 98, dex: 94, owned: true },
  { id: 'k_187', name: "どんぶりスライム", color: 'blue', cost: 90, hp: 61, mp: 32, str: 85, def: 29, atkMag: 14, healMag: 13, speed: 98, dex: 106, owned: true },
  { id: 'k_188', name: "闇の覇者蒼き竜王(覚醒)", color: 'yellow', cost: 183, hp: 162, mp: 87, str: 161, def: 93, atkMag: 29, healMag: 58, speed: 97, dex: 39, grade: 'S+', owned: true },
  { id: 'k_189', name: "迅雷天ミカヅチ", color: 'purple', cost: 167, hp: 144, mp: 144, str: 27, def: 91, atkMag: 141, healMag: 57, speed: 97, dex: 114, owned: true },
  { id: 'k_190', name: "エイト", color: 'rainbow', cost: 156, hp: 165, mp: 79, str: 111, def: 108, atkMag: 41, healMag: 39, speed: 97, dex: 101, owned: true },
  { id: 'k_191', name: "ネクロバルサ", color: 'red', cost: 149, hp: 127, mp: 55, str: 110, def: 82, atkMag: 19, healMag: 19, speed: 97, dex: 84, owned: true },
  { id: 'k_192', name: "レティス", color: 'red', cost: 149, hp: 127, mp: 55, str: 120, def: 72, atkMag: 19, healMag: 19, speed: 97, dex: 84, owned: true },
  { id: 'k_193', name: "リーズレット", color: 'purple', cost: 126, hp: 70, mp: 93, str: 9, def: 34, atkMag: 146, healMag: 54, speed: 97, dex: 87, owned: true },
  { id: 'k_194', name: "怪力軍曹イボイノス", color: 'red', cost: 147, hp: 126, mp: 54, str: 119, def: 72, atkMag: 19, healMag: 19, speed: 96, dex: 84, owned: true },
  { id: 'k_195', name: "堕天使エルギオス", color: 'purple', cost: 146, hp: 86, mp: 130, str: 51, def: 42, atkMag: 140, healMag: 67, speed: 96, dex: 105, owned: true },
  { id: 'k_196', name: "キングリザード", color: 'red', cost: 128, hp: 77, mp: 36, str: 116, def: 45, atkMag: 7, healMag: 7, speed: 96, dex: 92, owned: true },
  { id: 'k_197', name: "ファイアボール", color: 'blue', cost: 62, hp: 32, mp: 45, str: 63, def: 18, atkMag: 21, healMag: 24, speed: 96, dex: 59, owned: true },
  { id: 'k_198', name: "黒き偽竜グレイナル", color: 'yellow', cost: 176, hp: 157, mp: 84, str: 156, def: 91, atkMag: 28, healMag: 56, speed: 95, dex: 38, owned: true },
  { id: 'k_199', name: "プチぼう", color: 'green', color2: 'purple', cost: 162, hp: 98, mp: 103, str: 16, def: 52, atkMag: 133, healMag: 133, speed: 95, dex: 82, owned: true },
  { id: 'k_200', name: "ガメゴンレジェンド", color: 'yellow', cost: 156, hp: 140, mp: 62, str: 113, def: 88, atkMag: 35, healMag: 34, speed: 95, dex: 113, owned: true },
  { id: 'k_201', name: "クラーゴン", color: 'red', cost: 126, hp: 66, mp: 35, str: 134, def: 29, atkMag: 6, healMag: 6, speed: 95, dex: 91, owned: true },
  { id: 'k_202', name: "アトラス", color: 'red', cost: 108, hp: 55, mp: 45, str: 120, def: 40, atkMag: 7, healMag: 7, speed: 95, dex: 91, owned: true },
  { id: 'k_203', name: "アークマージ", color: 'green', cost: 180, hp: 102, mp: 73, str: 106, def: 52, atkMag: 31, healMag: 104, speed: 94, dex: 88, owned: true },
  { id: 'k_204', name: "タタリ御前", color: 'green', cost: 174, hp: 101, mp: 92, str: 106, def: 52, atkMag: 29, healMag: 99, speed: 94, dex: 88, owned: true },
  { id: 'k_205', name: "ゴールデンゴーレム(覚醒)", color: 'yellow', cost: 173, hp: 147, mp: 115, str: 141, def: 89, atkMag: 28, healMag: 55, speed: 94, dex: 37, grade: 'S+', owned: true },
  { id: 'k_206', name: "タイガークロー", color: 'blue', cost: 156, hp: 99, mp: 90, str: 103, def: 50, atkMag: 29, healMag: 97, speed: 94, dex: 88, owned: true },
  { id: 'k_207', name: "巨匠もじゃらきラクーン", color: 'blue', cost: 130, hp: 95, mp: 86, str: 99, def: 47, atkMag: 28, healMag: 92, speed: 94, dex: 87, owned: true },
  { id: 'k_208', name: "キングミミック", color: 'purple', cost: 120, hp: 68, mp: 91, str: 8, def: 33, atkMag: 141, healMag: 52, speed: 94, dex: 85, owned: true },
  { id: 'k_209', name: "メッサーラ", color: 'purple', cost: 179, hp: 141, mp: 136, str: 27, def: 89, atkMag: 139, healMag: 56, speed: 93, dex: 109, owned: true },
  { id: 'k_210', name: "シャドウパンサー", color: 'blue', cost: 152, hp: 96, mp: 88, str: 101, def: 49, atkMag: 28, healMag: 95, speed: 93, dex: 87, owned: true },
  { id: 'k_211', name: "マッスルアニマル", color: 'red', cost: 122, hp: 65, mp: 34, str: 130, def: 29, atkMag: 6, healMag: 6, speed: 93, dex: 89, owned: true },
  { id: 'k_212', name: "にゃんにゃんアリーナ", color: 'red', cost: 104, hp: 63, mp: 33, str: 126, def: 28, atkMag: 7, healMag: 7, speed: 93, dex: 89, owned: true },
  { id: 'k_213', name: "メタルハンド", color: 'blue', cost: 84, hp: 189, mp: 119, str: 71, def: 105, atkMag: 35, healMag: 32, speed: 93, dex: 93, owned: true },
  { id: 'k_214', name: "コキュードス", color: 'blue', cost: 78, hp: 56, mp: 29, str: 77, def: 27, atkMag: 13, healMag: 12, speed: 93, dex: 101, owned: true },
  { id: 'k_215', name: "ギガントドラゴン", color: 'blue', cost: 129, hp: 137, mp: 89, str: 70, def: 71, atkMag: 33, healMag: 30, speed: 92, dex: 115, owned: true },
  { id: 'k_216', name: "勇者姫アンルシア", color: 'red', cost: 116, hp: 111, mp: 64, str: 96, def: 89, atkMag: 45, healMag: 32, speed: 92, dex: 87, owned: true },
  { id: 'k_217', name: "あくまの書", color: 'purple', cost: 114, hp: 65, mp: 89, str: 8, def: 32, atkMag: 135, healMag: 50, speed: 92, dex: 82, owned: true },
  { id: 'k_218', name: "エデンの戦士たち1", color: 'blue', cost: 84, hp: 95, mp: 54, str: 72, def: 63, atkMag: 28, healMag: 26, speed: 92, dex: 86, owned: true },
  { id: 'k_219', name: "リュウちゃん", color: 'purple', cost: 161, hp: 160, mp: 101, str: 84, def: 68, atkMag: 104, healMag: 62, speed: 91, dex: 94, owned: true },
  { id: 'k_220', name: "ウィングデビル", color: 'red', cost: 152, hp: 119, mp: 51, str: 118, def: 62, atkMag: 17, healMag: 17, speed: 91, dex: 80, owned: true },
  { id: 'k_221', name: "月夜の将", color: 'red', cost: 135, hp: 112, mp: 50, str: 116, def: 65, atkMag: 18, healMag: 18, speed: 91, dex: 80, owned: true },
  { id: 'k_222', name: "竜魔人バラン", color: 'red', cost: 134, hp: 127, mp: 50, str: 105, def: 66, atkMag: 46, healMag: 18, speed: 91, dex: 79, owned: true },
  { id: 'k_223', name: "エスターク", color: 'red', cost: 109, hp: 112, mp: 48, str: 122, def: 64, atkMag: 16, healMag: 16, speed: 91, dex: 79, owned: true },
  { id: 'k_224', name: "牛丼デーモン", color: 'red', cost: 97, hp: 60, mp: 31, str: 121, def: 26, atkMag: 6, healMag: 6, speed: 91, dex: 86, owned: true },
  { id: 'k_225', name: "ウイングタイガー", color: 'blue', cost: 92, hp: 97, mp: 58, str: 67, def: 64, atkMag: 31, healMag: 28, speed: 91, dex: 91, owned: true },
  { id: 'k_226', name: "カンダタ", color: 'blue', cost: 81, hp: 51, mp: 28, str: 75, def: 26, atkMag: 13, healMag: 11, speed: 91, dex: 98, owned: true },
  { id: 'k_227', name: "フレイムドック", color: 'blue', cost: 81, hp: 55, mp: 28, str: 75, def: 26, atkMag: 13, healMag: 11, speed: 91, dex: 98, owned: true },
  { id: 'k_228', name: "究極エビルプリースト", color: 'blue', cost: 77, hp: 91, mp: 66, str: 55, def: 53, atkMag: 32, healMag: 35, speed: 91, dex: 71, owned: true },
  { id: 'k_229', name: "タイムルーパー", color: 'green', cost: 171, hp: 98, mp: 71, str: 101, def: 50, atkMag: 30, healMag: 100, speed: 90, dex: 84, owned: true },
  { id: 'k_230', name: "ゼッペル", color: 'purple', cost: 168, hp: 134, mp: 132, str: 25, def: 85, atkMag: 132, healMag: 53, speed: 90, dex: 105, owned: true },
  { id: 'k_231', name: "ピンキーパンサー", color: 'red', cost: 122, hp: 99, mp: 38, str: 93, def: 57, atkMag: 15, healMag: 15, speed: 90, dex: 69, owned: true },
  { id: 'k_232', name: "オオヌシガルーダ", color: 'purple', cost: 111, hp: 87, mp: 100, str: 18, def: 61, atkMag: 95, healMag: 38, speed: 90, dex: 81, owned: true },
  { id: 'k_233', name: "大神官ハーゴン", color: 'purple', cost: 111, hp: 64, mp: 88, str: 8, def: 45, atkMag: 120, healMag: 49, speed: 90, dex: 85, owned: true },
  { id: 'k_234', name: "ブースカ", color: 'purple', cost: 173, hp: 130, mp: 190, str: 28, def: 71, atkMag: 123, healMag: 52, speed: 89, dex: 116, owned: true },
  { id: 'k_235', name: "いびつ世界の幻竜", color: 'purple', cost: 167, hp: 133, mp: 131, str: 25, def: 84, atkMag: 131, healMag: 53, speed: 89, dex: 104, owned: true },
  { id: 'k_236', name: "くもの大王(覚醒)", color: 'purple', cost: 167, hp: 121, mp: 153, str: 25, def: 74, atkMag: 136, healMag: 53, speed: 89, dex: 104, grade: 'S+', owned: true },
  { id: 'k_237', name: "とさかへび", color: 'red', cost: 161, hp: 118, mp: 51, str: 111, def: 68, atkMag: 17, healMag: 17, speed: 89, dex: 78, owned: true },
  { id: 'k_238', name: "サラマンダー", color: 'yellow', cost: 159, hp: 146, mp: 78, str: 144, def: 84, atkMag: 26, healMag: 52, speed: 89, dex: 36, owned: true },
  { id: 'k_239', name: "イビルビースト", color: 'yellow', cost: 149, hp: 97, mp: 52, str: 135, def: 51, atkMag: 14, healMag: 24, speed: 89, dex: 65, owned: true },
  { id: 'k_240', name: "ダイ", color: 'red', cost: 131, hp: 115, mp: 49, str: 108, def: 65, atkMag: 17, healMag: 17, speed: 89, dex: 78, owned: true },
  { id: 'k_241', name: "シュプリンガー", color: 'blue', cost: 119, hp: 101, mp: 61, str: 70, def: 67, atkMag: 33, healMag: 29, speed: 89, dex: 89, owned: true },
  { id: 'k_242', name: "グレイトライドン", color: 'red', cost: 114, hp: 73, mp: 33, str: 112, def: 34, atkMag: 6, healMag: 6, speed: 89, dex: 86, owned: true },
  { id: 'k_243', name: "オルゴ・デミーラ(メガモン)", color: 'red', cost: 107, hp: 110, mp: 47, str: 103, def: 63, atkMag: 16, healMag: 16, speed: 89, dex: 78, owned: true },
  { id: 'k_244', name: "メタルドラゴン(覚醒)", color: 'red', cost: 107, hp: 110, mp: 47, str: 103, def: 63, atkMag: 16, healMag: 16, speed: 89, dex: 87, grade: 'S+', owned: true },
  { id: 'k_245', name: "アイアンナイト", color: 'blue', cost: 171, hp: 94, mp: 86, str: 98, def: 48, atkMag: 28, healMag: 93, speed: 88, dex: 82, owned: true },
  { id: 'k_246', name: "ミリエラ", color: 'purple', cost: 165, hp: 132, mp: 130, str: 25, def: 84, atkMag: 130, healMag: 52, speed: 88, dex: 103, owned: true },
  { id: 'k_247', name: "コメットスライム", color: 'purple', cost: 164, hp: 131, mp: 130, str: 25, def: 83, atkMag: 129, healMag: 52, speed: 88, dex: 103, owned: true },
  { id: 'k_248', name: "わかめ王子", color: 'green', cost: 147, hp: 93, mp: 72, str: 96, def: 47, atkMag: 28, healMag: 94, speed: 88, dex: 83, owned: true },
  { id: 'k_249', name: "クリスタルハンド", color: 'purple', cost: 138, hp: 65, mp: 82, str: 8, def: 31, atkMag: 130, healMag: 51, speed: 88, dex: 79, owned: true },
  { id: 'k_250', name: "メタルキング", color: 'rainbow', cost: 120, hp: 154, mp: 98, str: 100, def: 100, atkMag: 65, healMag: 59, speed: 88, dex: 51, owned: true },
  { id: 'k_251', name: "やつざきアニマル", color: 'red', cost: 95, hp: 59, mp: 31, str: 117, def: 26, atkMag: 5, healMag: 5, speed: 88, dex: 85, owned: true },
  { id: 'k_252', name: "プレミアムチョコヌガー", color: 'purple', cost: 162, hp: 130, mp: 129, str: 24, def: 82, atkMag: 128, healMag: 51, speed: 87, dex: 102, owned: true },
  { id: 'k_253', name: "キラーマシン2", color: 'yellow', cost: 152, hp: 146, mp: 76, str: 108, def: 105, atkMag: 25, healMag: 50, speed: 87, dex: 35, owned: true },
  { id: 'k_254', name: "テンタクルス", color: 'red', cost: 122, hp: 106, mp: 46, str: 105, def: 60, atkMag: 16, healMag: 16, speed: 87, dex: 77, owned: true },
  { id: 'k_255', name: "イエティ", color: 'blue', cost: 60, hp: 29, mp: 41, str: 57, def: 16, atkMag: 19, healMag: 21, speed: 87, dex: 53, owned: true },
  { id: 'k_256', name: "スカルナイト", color: 'red', cost: 170, hp: 117, mp: 51, str: 111, def: 67, atkMag: 17, healMag: 17, speed: 86, dex: 76, owned: true },
  { id: 'k_257', name: "ワルぼう(覚醒)", color: 'purple', cost: 159, hp: 128, mp: 128, str: 24, def: 81, atkMag: 126, healMag: 51, speed: 86, dex: 101, grade: 'S+', owned: true },
  { id: 'k_258', name: "水竜ギルギッシュ(覚醒)", color: 'purple', cost: 158, hp: 127, mp: 128, str: 24, def: 81, atkMag: 126, healMag: 50, speed: 86, dex: 100, grade: 'S+', owned: true },
  { id: 'k_259', name: "コアトル", color: 'yellow', cost: 150, hp: 152, mp: 75, str: 100, def: 96, atkMag: 31, healMag: 29, speed: 86, dex: 86, owned: true },
  { id: 'k_260', name: "魔王オムド・レクス", color: 'yellow', cost: 150, hp: 140, mp: 75, str: 128, def: 80, atkMag: 35, healMag: 49, speed: 86, dex: 34, owned: true },
  { id: 'k_261', name: "てっきゅうまじん", color: 'red', cost: 140, hp: 103, mp: 48, str: 113, def: 60, atkMag: 16, healMag: 16, speed: 86, dex: 75, owned: true },
  { id: 'k_262', name: "欲望の魔人(覚醒)", color: 'yellow', cost: 122, hp: 120, mp: 65, str: 110, def: 69, atkMag: 21, healMag: 42, speed: 86, dex: 31, grade: 'S+', owned: true },
  { id: 'k_263', name: "あらくれパンダ", color: 'red', cost: 100, hp: 105, mp: 45, str: 98, def: 60, atkMag: 15, healMag: 15, speed: 86, dex: 76, owned: true },
  { id: 'k_264', name: "バズズ", color: 'purple', cost: 84, hp: 50, mp: 78, str: 6, def: 24, atkMag: 94, healMag: 39, speed: 86, dex: 68, owned: true },
  { id: 'k_265', name: "レッドイーター", color: 'yellow', cost: 164, hp: 197, mp: 80, str: 101, def: 113, atkMag: 53, healMag: 53, speed: 85, dex: 72, owned: true },
  { id: 'k_266', name: "怪蟲アラグネ(覚醒)", color: 'red', cost: 158, hp: 153, mp: 65, str: 113, def: 76, atkMag: 20, healMag: 20, speed: 85, dex: 74, grade: 'S+', owned: true },
  { id: 'k_267', name: "あかおにまる", color: 'red', cost: 156, hp: 151, mp: 65, str: 111, def: 75, atkMag: 20, healMag: 20, speed: 85, dex: 74, owned: true },
  { id: 'k_268', name: "スーパーテンツク(覚醒)", color: 'green', cost: 156, hp: 136, mp: 122, str: 52, def: 98, atkMag: 79, healMag: 134, speed: 85, dex: 52, grade: 'S+', owned: true },
  { id: 'k_269', name: "ハーゴンのきし", color: 'red', cost: 137, hp: 109, mp: 47, str: 103, def: 63, atkMag: 16, healMag: 16, speed: 85, dex: 75, owned: true },
  { id: 'k_270', name: "呪われしゼシカ", color: 'purple', cost: 126, hp: 92, mp: 105, str: 14, def: 57, atkMag: 119, healMag: 46, speed: 85, dex: 87, owned: true },
  { id: 'k_271', name: "ましょうぐも", color: 'blue', cost: 125, hp: 98, mp: 59, str: 68, def: 65, atkMag: 31, healMag: 28, speed: 85, dex: 85, owned: true },
  { id: 'k_272', name: "はれおとこ", color: 'red', cost: 120, hp: 108, mp: 46, str: 110, def: 61, atkMag: 16, healMag: 16, speed: 85, dex: 56, owned: true },
  { id: 'k_273', name: "バリクナジャ", color: 'red', cost: 120, hp: 81, mp: 38, str: 110, def: 42, atkMag: 10, healMag: 10, speed: 85, dex: 78, owned: true },
  { id: 'k_274', name: "デボラ", color: 'red', cost: 99, hp: 101, mp: 58, str: 90, def: 80, atkMag: 30, healMag: 29, speed: 85, dex: 80, owned: true },
  { id: 'k_275', name: "ビアンカ", color: 'yellow', cost: 99, hp: 101, mp: 58, str: 90, def: 80, atkMag: 30, healMag: 29, speed: 85, dex: 80, owned: true },
  { id: 'k_276', name: "フローラ", color: 'blue', cost: 99, hp: 101, mp: 58, str: 90, def: 80, atkMag: 30, healMag: 29, speed: 85, dex: 80, owned: true },
  { id: 'k_277', name: "ヒュンケル", color: 'red', cost: 89, hp: 55, mp: 29, str: 110, def: 24, atkMag: 5, healMag: 5, speed: 85, dex: 81, owned: true },
  { id: 'k_278', name: "ゾーマ", color: 'purple', cost: 84, hp: 57, mp: 88, str: 7, def: 27, atkMag: 117, healMag: 43, speed: 85, dex: 77, owned: true },
  { id: 'k_279', name: "ギリメカラ", color: 'red', cost: 180, hp: 185, mp: 77, str: 124, def: 122, atkMag: 40, healMag: 40, speed: 84, dex: 90, owned: true },
  { id: 'k_280', name: "ブラックルーン", color: 'purple', cost: 170, hp: 126, mp: 122, str: 23, def: 81, atkMag: 124, healMag: 50, speed: 84, dex: 98, owned: true },
  { id: 'k_281', name: "呪幻師シャルマナ", color: 'purple', cost: 153, hp: 153, mp: 146, str: 25, def: 65, atkMag: 114, healMag: 48, speed: 84, dex: 108, owned: true },
  { id: 'k_282', name: "きとうし", color: 'purple', cost: 152, hp: 123, mp: 125, str: 23, def: 78, atkMag: 121, healMag: 49, speed: 84, dex: 98, owned: true },
  { id: 'k_283', name: "パンドラボックス", color: 'blue', cost: 147, hp: 87, mp: 80, str: 91, def: 45, atkMag: 25, healMag: 85, speed: 84, dex: 78, owned: true },
  { id: 'k_284', name: "アンクルホーン(覚醒)", color: 'purple', cost: 137, hp: 109, mp: 75, str: 73, def: 65, atkMag: 94, healMag: 16, speed: 84, dex: 60, grade: 'S+', owned: true },
  { id: 'k_285', name: "かぐわシイタケ(覚醒)", color: 'purple', cost: 130, hp: 121, mp: 130, str: 23, def: 76, atkMag: 118, healMag: 47, speed: 84, dex: 99, grade: 'S+', owned: true },
  { id: 'k_286', name: "白ジャンボコロネ", color: 'purple', cost: 130, hp: 120, mp: 129, str: 23, def: 76, atkMag: 117, healMag: 47, speed: 84, dex: 99, owned: true },
  { id: 'k_287', name: "じごくのたまねぎ", color: 'blue', cost: 122, hp: 96, mp: 58, str: 67, def: 64, atkMag: 30, healMag: 28, speed: 84, dex: 84, owned: true },
  { id: 'k_288', name: "ドラゴンライダー", color: 'red', cost: 119, hp: 107, mp: 46, str: 100, def: 60, atkMag: 16, healMag: 16, speed: 84, dex: 74, owned: true },
  { id: 'k_289', name: "ホースデビル", color: 'purple', cost: 98, hp: 58, mp: 84, str: 7, def: 28, atkMag: 120, healMag: 45, speed: 84, dex: 76, owned: true },
  { id: 'k_290', name: "ベスキング", color: 'blue', cost: 81, hp: 87, mp: 52, str: 60, def: 57, atkMag: 27, healMag: 25, speed: 84, dex: 84, owned: true },
  { id: 'k_291', name: "ライムスライム", color: 'green', cost: 177, hp: 91, mp: 64, str: 94, def: 46, atkMag: 28, healMag: 93, speed: 83, dex: 77, owned: true },
  { id: 'k_292', name: "ヘルクラッシャー", color: 'yellow', cost: 164, hp: 138, mp: 74, str: 136, def: 80, atkMag: 25, healMag: 49, speed: 83, dex: 33, owned: true },
  { id: 'k_293', name: "メタルスコーピオン", color: 'yellow', cost: 164, hp: 138, mp: 74, str: 136, def: 80, atkMag: 25, healMag: 49, speed: 83, dex: 33, owned: true },
  { id: 'k_294', name: "ようがんトーチ", color: 'blue', cost: 159, hp: 168, mp: 101, str: 64, def: 94, atkMag: 31, healMag: 28, speed: 83, dex: 83, owned: true },
  { id: 'k_295', name: "ゴンズ", color: 'red', cost: 116, hp: 105, mp: 45, str: 98, def: 59, atkMag: 16, healMag: 16, speed: 83, dex: 73, owned: true },
  { id: 'k_296', name: "ゆきのじょおう", color: 'red', cost: 114, hp: 104, mp: 44, str: 97, def: 59, atkMag: 16, healMag: 16, speed: 83, dex: 72, owned: true },
  { id: 'k_297', name: "ナイトリッチ", color: 'red', cost: 102, hp: 68, mp: 30, str: 100, def: 38, atkMag: 5, healMag: 5, speed: 83, dex: 80, owned: true },
  { id: 'k_298', name: "スロットマジーン", color: 'purple', cost: 96, hp: 57, mp: 83, str: 7, def: 28, atkMag: 119, healMag: 44, speed: 83, dex: 75, owned: true },
  { id: 'k_299', name: "ヘルビースト", color: 'blue', cost: 39, hp: 27, mp: 38, str: 52, def: 15, atkMag: 17, healMag: 18, speed: 83, dex: 50, owned: true },
  { id: 'k_300', name: "親分とげこんぼう", color: 'yellow', cost: 162, hp: 137, mp: 73, str: 135, def: 79, atkMag: 24, healMag: 48, speed: 82, dex: 33, owned: true },
  { id: 'k_301', name: "炎の巨人", color: 'yellow', cost: 161, hp: 136, mp: 73, str: 134, def: 79, atkMag: 24, healMag: 48, speed: 82, dex: 33, owned: true },
  { id: 'k_302', name: "心眼たぬき", color: 'green', cost: 150, hp: 87, mp: 67, str: 90, def: 44, atkMag: 26, healMag: 89, speed: 82, dex: 77, owned: true },
  { id: 'k_303', name: "邪眼皇帝アウルート", color: 'purple', cost: 147, hp: 121, mp: 123, str: 23, def: 76, atkMag: 119, healMag: 48, speed: 82, dex: 96, owned: true },
  { id: 'k_304', name: "アッシュリザード", color: 'red', cost: 144, hp: 107, mp: 46, str: 101, def: 61, atkMag: 16, healMag: 16, speed: 82, dex: 72, owned: true },
  { id: 'k_305', name: "レッドアーチャー", color: 'blue', cost: 92, hp: 88, mp: 53, str: 61, def: 58, atkMag: 28, healMag: 25, speed: 82, dex: 82, owned: true },
  { id: 'k_306', name: "ドラゴスピネル", color: 'blue', cost: 50, hp: 42, mp: 21, str: 94, def: 20, atkMag: 8, healMag: 9, speed: 82, dex: 89, owned: true },
  { id: 'k_307', name: "デスマシーンモデルE", color: 'blue', cost: 182, hp: 150, mp: 80, str: 152, def: 87, atkMag: 27, healMag: 53, speed: 81, dex: 36, owned: true },
  { id: 'k_308', name: "魔改造プロトキラー", color: 'blue', cost: 156, hp: 165, mp: 99, str: 63, def: 92, atkMag: 30, healMag: 28, speed: 81, dex: 81, owned: true },
  { id: 'k_309', name: "水竜ギルギッシュ", color: 'purple', cost: 146, hp: 119, mp: 123, str: 22, def: 76, atkMag: 118, healMag: 47, speed: 81, dex: 95, owned: true },
  { id: 'k_310', name: "ワイトキング", color: 'purple', cost: 122, hp: 115, mp: 127, str: 22, def: 73, atkMag: 112, healMag: 45, speed: 81, dex: 96, owned: true },
  { id: 'k_311', name: "テラノザース", color: 'blue', cost: 116, hp: 91, mp: 55, str: 63, def: 61, atkMag: 29, healMag: 26, speed: 81, dex: 81, owned: true },
  { id: 'k_312', name: "もじゃらきラクーン", color: 'blue', cost: 100, hp: 79, mp: 71, str: 82, def: 39, atkMag: 23, healMag: 76, speed: 81, dex: 76, owned: true },
  { id: 'k_313', name: "あくあ神官", color: 'blue', cost: 77, hp: 81, mp: 59, str: 49, def: 47, atkMag: 28, healMag: 31, speed: 81, dex: 63, owned: true },
  { id: 'k_314', name: "メガトンケイル", color: 'red', cost: 167, hp: 195, mp: 83, str: 114, def: 86, atkMag: 22, healMag: 22, speed: 80, dex: 70, owned: true },
  { id: 'k_315', name: "ゲノミー", color: 'blue', cost: 165, hp: 86, mp: 78, str: 90, def: 43, atkMag: 25, healMag: 85, speed: 80, dex: 75, owned: true },
  { id: 'k_316', name: "マーマンダイン", color: 'purple', cost: 158, hp: 118, mp: 118, str: 22, def: 76, atkMag: 117, healMag: 47, speed: 80, dex: 93, owned: true },
  { id: 'k_317', name: "ダークトロル", color: 'yellow', cost: 155, hp: 132, mp: 71, str: 130, def: 76, atkMag: 24, healMag: 47, speed: 80, dex: 32, owned: true },
  { id: 'k_318', name: "ピエロスライム", color: 'purple', cost: 154, hp: 103, mp: 88, str: 36, def: 55, atkMag: 138, healMag: 39, speed: 80, dex: 78, owned: true },
  { id: 'k_319', name: "ラーミア", color: 'yellow', cost: 153, hp: 131, mp: 70, str: 129, def: 76, atkMag: 23, healMag: 46, speed: 80, dex: 32, owned: true },
  { id: 'k_320', name: "スーパーテンツク", color: 'green', cost: 137, hp: 122, mp: 115, str: 47, def: 89, atkMag: 72, healMag: 122, speed: 80, dex: 48, owned: true },
  { id: 'k_321', name: "おににゅうどう", color: 'blue', cost: 134, hp: 145, mp: 94, str: 79, def: 74, atkMag: 29, healMag: 26, speed: 80, dex: 80, owned: true },
  { id: 'k_322', name: "ブラックチャック", color: 'red', cost: 110, hp: 54, mp: 30, str: 110, def: 24, atkMag: 7, healMag: 7, speed: 80, dex: 76, owned: true },
  { id: 'k_323', name: "ホタテワラビー", color: 'blue', cost: 101, hp: 88, mp: 53, str: 60, def: 58, atkMag: 28, healMag: 25, speed: 80, dex: 80, owned: true },
  { id: 'k_324', name: "アイスフライ", color: 'purple', cost: 95, hp: 76, mp: 113, str: 16, def: 20, atkMag: 84, healMag: 33, speed: 80, dex: 84, owned: true },
  { id: 'k_325', name: "ジャンボコロネ", color: 'red', cost: 90, hp: 97, mp: 41, str: 90, def: 55, atkMag: 14, healMag: 14, speed: 80, dex: 71, owned: true },
  { id: 'k_326', name: "ヘルコンドル", color: 'red', cost: 81, hp: 51, mp: 26, str: 101, def: 22, atkMag: 6, healMag: 6, speed: 80, dex: 76, owned: true },
  { id: 'k_327', name: "グラコスエビル", color: 'purple', cost: 161, hp: 145, mp: 135, str: 24, def: 61, atkMag: 108, healMag: 46, speed: 78, dex: 102, owned: true },
  { id: 'k_328', name: "エビルマージ", color: 'green', cost: 152, hp: 83, mp: 63, str: 86, def: 43, atkMag: 25, healMag: 85, speed: 78, dex: 73, owned: true },
  { id: 'k_329', name: "タバサとフウラ", color: 'purple', cost: 147, hp: 100, mp: 86, str: 35, def: 53, atkMag: 133, healMag: 38, speed: 78, dex: 76, owned: true },
  { id: 'k_330', name: "ギガンテス(覚醒)", color: 'blue', cost: 107, hp: 148, mp: 89, str: 55, def: 82, atkMag: 27, healMag: 25, speed: 78, dex: 78, grade: 'S+', owned: true },
  { id: 'k_331', name: "ジェイドフレア", color: 'blue', cost: 173, hp: 161, mp: 98, str: 61, def: 90, atkMag: 30, healMag: 27, speed: 77, dex: 77, owned: true },
  { id: 'k_332', name: "ライオネック", color: 'purple', cost: 167, hp: 144, mp: 115, str: 50, def: 86, atkMag: 131, healMag: 37, speed: 77, dex: 91, owned: true },
  { id: 'k_333', name: "スライムタール", color: 'green', cost: 162, hp: 83, mp: 60, str: 86, def: 42, atkMag: 25, healMag: 85, speed: 77, dex: 71, owned: true },
  { id: 'k_334', name: "メカバーン(覚醒)", color: 'red', cost: 159, hp: 170, mp: 81, str: 119, def: 83, atkMag: 21, healMag: 21, speed: 77, dex: 133, grade: 'S+', owned: true },
  { id: 'k_335', name: "闇を纏う剣士", color: 'yellow', cost: 147, hp: 141, mp: 68, str: 118, def: 73, atkMag: 23, healMag: 45, speed: 77, dex: 31, owned: true },
  { id: 'k_336', name: "ゴールデンゴーレム", color: 'yellow', cost: 122, hp: 112, mp: 100, str: 105, def: 69, atkMag: 21, healMag: 42, speed: 77, dex: 31, owned: true },
  { id: 'k_337', name: "欲望の魔人", color: 'yellow', cost: 122, hp: 109, mp: 59, str: 100, def: 63, atkMag: 19, healMag: 38, speed: 77, dex: 28, owned: true },
  { id: 'k_338', name: "おにこぞう", color: 'blue', cost: 108, hp: 85, mp: 52, str: 60, def: 57, atkMag: 27, healMag: 25, speed: 77, dex: 77, owned: true },
  { id: 'k_339', name: "ダバット", color: 'blue', cost: 95, hp: 83, mp: 50, str: 57, def: 55, atkMag: 26, healMag: 24, speed: 77, dex: 77, owned: true },
  { id: 'k_340', name: "カジノ大王スライム", color: 'red', cost: 77, hp: 77, mp: 77, str: 77, def: 77, atkMag: 7, healMag: 7, speed: 77, dex: 77, owned: true },
  { id: 'k_341', name: "風の精霊", color: 'green', cost: 200, hp: 187, mp: 136, str: 63, def: 118, atkMag: 96, healMag: 163, speed: 76, dex: 60, owned: true },
  { id: 'k_342', name: "オベルジーヌ", color: 'yellow', cost: 176, hp: 129, mp: 69, str: 129, def: 75, atkMag: 23, healMag: 46, speed: 76, dex: 31, owned: true },
  { id: 'k_343', name: "メイジももんじゃ", color: 'purple', cost: 176, hp: 117, mp: 109, str: 22, def: 74, atkMag: 115, healMag: 46, speed: 76, dex: 89, owned: true },
  { id: 'k_344', name: "デスプリースト", color: 'purple', cost: 168, hp: 143, mp: 123, str: 38, def: 90, atkMag: 104, healMag: 92, speed: 76, dex: 77, owned: true },
  { id: 'k_345', name: "ローズバトラー", color: 'blue', cost: 116, hp: 73, mp: 41, str: 100, def: 54, atkMag: 14, healMag: 14, speed: 76, dex: 67, owned: true },
  { id: 'k_346', name: "トロピカルアミーゴ", color: 'green', cost: 110, hp: 75, mp: 68, str: 78, def: 38, atkMag: 22, healMag: 74, speed: 76, dex: 72, owned: true },
  { id: 'k_347', name: "スカラベキング", color: 'yellow', cost: 99, hp: 89, mp: 40, str: 90, def: 53, atkMag: 14, healMag: 14, speed: 76, dex: 67, owned: true },
  { id: 'k_348', name: "バトルレックス", color: 'blue', cost: 68, hp: 75, mp: 54, str: 45, def: 43, atkMag: 26, healMag: 28, speed: 76, dex: 58, owned: true },
  { id: 'k_349', name: "スモールグール", color: 'red', cost: 143, hp: 99, mp: 43, str: 94, def: 57, atkMag: 15, healMag: 15, speed: 75, dex: 66, owned: true },
  { id: 'k_350', name: "さまよう白武者", color: 'yellow', cost: 140, hp: 121, mp: 65, str: 120, def: 70, atkMag: 22, healMag: 43, speed: 75, dex: 30, owned: true },
  { id: 'k_351', name: "暗黒神ラプソーン(覚醒)", color: 'red', cost: 129, hp: 130, mp: 54, str: 114, def: 88, atkMag: 18, healMag: 18, speed: 75, dex: 76, grade: 'S+', owned: true },
  { id: 'k_352', name: "アックスドラゴン", color: 'blue', cost: 99, hp: 90, mp: 63, str: 86, def: 70, atkMag: 33, healMag: 30, speed: 75, dex: 96, owned: true },
  { id: 'k_353', name: "ハロウィンルイーダ", color: 'blue', cost: 66, hp: 74, mp: 53, str: 44, def: 42, atkMag: 25, healMag: 27, speed: 75, dex: 58, owned: true },
  { id: 'k_354', name: "まじょのかげ", color: 'blue', cost: 62, hp: 66, mp: 50, str: 62, def: 40, atkMag: 24, healMag: 26, speed: 75, dex: 55, owned: true },
  { id: 'k_355', name: "ターコイズサーベル", color: 'blue', cost: 56, hp: 69, mp: 39, str: 96, def: 45, atkMag: 21, healMag: 20, speed: 75, dex: 75, owned: true },
  { id: 'k_356', name: "ゴーレム(覚醒)", color: 'red', cost: 77, hp: 93, mp: 35, str: 69, def: 46, atkMag: 12, healMag: 12, speed: 74, dex: 91, grade: 'S+', owned: true },
  { id: 'k_357', name: "じゃりゅうせんし", color: 'red', cost: 177, hp: 183, mp: 85, str: 127, def: 121, atkMag: 42, healMag: 56, speed: 71, dex: 57, owned: true },
  { id: 'k_358', name: "カースビエル", color: 'red', cost: 159, hp: 174, mp: 75, str: 101, def: 76, atkMag: 20, healMag: 20, speed: 71, dex: 62, owned: true },
  { id: 'k_359', name: "ピサロ", color: 'red', color2: 'green', cost: 144, hp: 71, mp: 78, str: 101, def: 39, atkMag: 56, healMag: 95, speed: 71, dex: 94, grade: 'S+', owned: true },
  { id: 'k_360', name: "暗黒の使い", color: 'yellow', cost: 144, hp: 115, mp: 62, str: 114, def: 66, atkMag: 20, healMag: 41, speed: 71, dex: 28, owned: true },
  { id: 'k_361', name: "ベロベロ", color: 'purple', cost: 132, hp: 102, mp: 108, str: 19, def: 65, atkMag: 100, healMag: 41, speed: 71, dex: 83, owned: true },
  { id: 'k_362', name: "メガトン", color: 'red', cost: 117, hp: 89, mp: 38, str: 83, def: 51, atkMag: 13, healMag: 13, speed: 71, dex: 62, owned: true },
  { id: 'k_363', name: "かじゅうナイト", color: 'blue', cost: 96, hp: 68, mp: 61, str: 71, def: 34, atkMag: 20, healMag: 66, speed: 71, dex: 66, owned: true },
  { id: 'k_364', name: "アークデーモン(覚醒)", color: 'yellow', cost: 156, hp: 163, mp: 77, str: 121, def: 105, atkMag: 16, healMag: 51, speed: 70, dex: 50, grade: 'S+', owned: true },
  { id: 'k_365', name: "イーグルデビル", color: 'yellow', cost: 143, hp: 114, mp: 61, str: 113, def: 65, atkMag: 20, healMag: 41, speed: 70, dex: 27, owned: true },
  { id: 'k_366', name: "ゴレオン将軍", color: 'red', cost: 129, hp: 94, mp: 39, str: 128, def: 51, atkMag: 13, healMag: 14, speed: 70, dex: 101, owned: true },
  { id: 'k_367', name: "ホワイトパンサー", color: 'blue', cost: 69, hp: 60, mp: 30, str: 70, def: 35, atkMag: 26, healMag: 29, speed: 70, dex: 88, owned: true },
  { id: 'k_368', name: "メタルドラゴン", color: 'red', cost: 69, hp: 88, mp: 32, str: 64, def: 42, atkMag: 12, healMag: 12, speed: 70, dex: 87, owned: true },
  { id: 'k_369', name: "メタルドラゴンRR", color: 'green', cost: 69, hp: 88, mp: 32, str: 64, def: 42, atkMag: 12, healMag: 12, speed: 70, dex: 87, owned: true },
  { id: 'k_370', name: "ようじゅつし", color: 'purple', cost: 159, hp: 151, mp: 131, str: 24, def: 41, atkMag: 98, healMag: 41, speed: 69, dex: 101, owned: true },
  { id: 'k_371', name: "ポンコツ兵", color: 'blue', cost: 137, hp: 138, mp: 82, str: 52, def: 76, atkMag: 25, healMag: 23, speed: 69, dex: 69, owned: true },
  { id: 'k_372', name: "トロルキング", color: 'red', cost: 129, hp: 143, mp: 69, str: 101, def: 80, atkMag: 18, healMag: 18, speed: 69, dex: 60, owned: true },
  { id: 'k_373', name: "ホラービースト(覚醒)", color: 'yellow', cost: 122, hp: 109, mp: 59, str: 108, def: 63, atkMag: 19, healMag: 38, speed: 69, dex: 28, grade: 'S+', owned: true },
  { id: 'k_374', name: "マッドスミス", color: 'blue', cost: 122, hp: 134, mp: 80, str: 51, def: 75, atkMag: 24, healMag: 22, speed: 69, dex: 69, owned: true },
  { id: 'k_375', name: "だいおうイカ", color: 'blue', cost: 102, hp: 129, mp: 76, str: 48, def: 72, atkMag: 23, healMag: 21, speed: 69, dex: 69, owned: true },
  { id: 'k_376', name: "コーヒーライオン(覚醒)", color: 'red', cost: 92, hp: 98, mp: 42, str: 91, def: 55, atkMag: 14, healMag: 14, speed: 69, dex: 84, grade: 'S+', owned: true },
  { id: 'k_377', name: "レッドパンサー", color: 'red', cost: 86, hp: 82, mp: 35, str: 76, def: 46, atkMag: 12, healMag: 12, speed: 69, dex: 61, owned: true },
  { id: 'k_378', name: "バラモスゾンビ", color: 'purple', cost: 107, hp: 94, mp: 108, str: 18, def: 59, atkMag: 93, healMag: 37, speed: 68, dex: 79, owned: true },
  { id: 'k_379', name: "よみのばんにん", color: 'purple', cost: 182, hp: 160, mp: 130, str: 24, def: 41, atkMag: 88, healMag: 40, speed: 67, dex: 97, owned: true },
  { id: 'k_380', name: "ミレーユとバーバラ", color: 'purple', color2: 'green', cost: 137, hp: 79, mp: 87, str: 13, def: 42, atkMag: 117, healMag: 106, speed: 67, dex: 68, owned: true },
  { id: 'k_381', name: "ムーンキメラ", color: 'purple', cost: 122, hp: 95, mp: 104, str: 18, def: 61, atkMag: 93, healMag: 38, speed: 67, dex: 79, owned: true },
  { id: 'k_382', name: "メタルつむり", color: 'blue', cost: 116, hp: 128, mp: 77, str: 48, def: 72, atkMag: 23, healMag: 22, speed: 67, dex: 67, owned: true },
  { id: 'k_383', name: "オルゴ・デミーラ(強敵)", color: 'purple', cost: 104, hp: 92, mp: 107, str: 17, def: 58, atkMag: 91, healMag: 37, speed: 67, dex: 78, owned: true },
  { id: 'k_384', name: "フロストギズモ", color: 'green', cost: 89, hp: 71, mp: 42, str: 49, def: 47, atkMag: 23, healMag: 20, speed: 67, dex: 67, owned: true },
  { id: 'k_385', name: "キングヒドラ(覚醒)", color: 'red', cost: 138, hp: 156, mp: 61, str: 100, def: 60, atkMag: 18, healMag: 18, speed: 66, dex: 56, grade: 'S+', owned: true },
  { id: 'k_386', name: "ベレス", color: 'blue', cost: 129, hp: 131, mp: 78, str: 49, def: 72, atkMag: 24, healMag: 22, speed: 66, dex: 66, owned: true },
  { id: 'k_387', name: "おどるほうせき", color: 'purple', cost: 84, hp: 87, mp: 110, str: 24, def: 54, atkMag: 84, healMag: 34, speed: 66, dex: 77, owned: true },
  { id: 'k_388', name: "やまたのおろち", color: 'red', cost: 80, hp: 76, mp: 32, str: 71, def: 43, atkMag: 11, healMag: 11, speed: 66, dex: 58, owned: true },
  { id: 'k_389', name: "コーヒーライオン", color: 'red', cost: 77, hp: 83, mp: 31, str: 61, def: 41, atkMag: 11, healMag: 11, speed: 66, dex: 81, owned: true },
  { id: 'k_390', name: "キングエメラルド", color: 'red', cost: 65, hp: 42, mp: 12, str: 128, def: 20, atkMag: 11, healMag: 11, speed: 66, dex: 123, owned: true },
  { id: 'k_391', name: "ヘルズクロウ", color: 'red', cost: 182, hp: 162, mp: 70, str: 95, def: 72, atkMag: 18, healMag: 18, speed: 64, dex: 56, owned: true },
  { id: 'k_392', name: "セイレーンゴースト", color: 'green', cost: 171, hp: 155, mp: 115, str: 52, def: 97, atkMag: 78, healMag: 133, speed: 64, dex: 51, owned: true },
  { id: 'k_393', name: "シャドーノーブル", color: 'red', cost: 168, hp: 160, mp: 69, str: 93, def: 71, atkMag: 18, healMag: 18, speed: 64, dex: 56, owned: true },
  { id: 'k_394', name: "さまよう武者よろい", color: 'red', cost: 155, hp: 158, mp: 68, str: 91, def: 70, atkMag: 18, healMag: 18, speed: 64, dex: 57, owned: true },
  { id: 'k_395', name: "エビルソーサラー", color: 'purple', cost: 126, hp: 91, mp: 97, str: 17, def: 58, atkMag: 89, healMag: 36, speed: 64, dex: 74, owned: true },
  { id: 'k_396', name: "うごくせきぞう", color: 'red', cost: 119, hp: 122, mp: 46, str: 90, def: 72, atkMag: 16, healMag: 16, speed: 64, dex: 64, owned: true },
  { id: 'k_397', name: "ブランマトック", color: 'red', cost: 114, hp: 80, mp: 34, str: 75, def: 46, atkMag: 12, healMag: 12, speed: 64, dex: 56, owned: true },
  { id: 'k_398', name: "アームライオン(覚醒)", color: 'red', cost: 111, hp: 148, mp: 63, str: 85, def: 65, atkMag: 16, healMag: 16, speed: 64, dex: 56, grade: 'S+', owned: true },
  { id: 'k_399', name: "スカイドル", color: 'purple', cost: 87, hp: 43, mp: 65, str: 5, def: 21, atkMag: 89, healMag: 33, speed: 64, dex: 58, owned: true },
  { id: 'k_400', name: "ジェリーマン", color: 'blue', cost: 83, hp: 66, mp: 40, str: 46, def: 44, atkMag: 21, healMag: 19, speed: 64, dex: 64, owned: true },
  { id: 'k_401', name: "軍師ホメロス", color: 'yellow', cost: 168, hp: 164, mp: 76, str: 113, def: 108, atkMag: 37, healMag: 50, speed: 63, dex: 50, owned: true },
  { id: 'k_402', name: "うみうしひめ", color: 'purple', cost: 182, hp: 154, mp: 90, str: 77, def: 88, atkMag: 129, healMag: 19, speed: 61, dex: 72, owned: true },
  { id: 'k_403', name: "メイデンドール", color: 'green', cost: 158, hp: 145, mp: 110, str: 48, def: 90, atkMag: 73, healMag: 125, speed: 61, dex: 48, owned: true },
  { id: 'k_404', name: "マグマロン", color: 'red', cost: 156, hp: 149, mp: 65, str: 87, def: 66, atkMag: 17, healMag: 17, speed: 61, dex: 53, owned: true },
  { id: 'k_405', name: "ドルマージュ", color: 'purple', cost: 132, hp: 89, mp: 92, str: 17, def: 56, atkMag: 87, healMag: 35, speed: 61, dex: 71, owned: true },
  { id: 'k_406', name: "キングヒドラ", color: 'red', cost: 123, hp: 143, mp: 61, str: 90, def: 54, atkMag: 17, healMag: 17, speed: 61, dex: 53, owned: true },
  { id: 'k_407', name: "ギュウレム", color: 'yellow', cost: 97, hp: 92, mp: 49, str: 91, def: 53, atkMag: 17, healMag: 33, speed: 61, dex: 25, owned: true },
  { id: 'k_408', name: "ホラービースト", color: 'yellow', cost: 96, hp: 91, mp: 48, str: 90, def: 52, atkMag: 16, healMag: 32, speed: 61, dex: 24, owned: true },
  { id: 'k_409', name: "サブナック", color: 'green', cost: 77, hp: 40, mp: 56, str: 56, def: 25, atkMag: 9, healMag: 49, speed: 61, dex: 36, owned: true },
  { id: 'k_410', name: "ブラッドハンド", color: 'blue', cost: 77, hp: 61, mp: 44, str: 37, def: 35, atkMag: 21, healMag: 24, speed: 61, dex: 47, owned: true },
  { id: 'k_411', name: "マー坊", color: 'purple', cost: 41, hp: 61, mp: 61, str: 61, def: 61, atkMag: 141, healMag: 61, speed: 61, dex: 61, owned: true },
  { id: 'k_412', name: "ヤン坊", color: 'red', cost: 41, hp: 61, mp: 61, str: 141, def: 61, atkMag: 61, healMag: 61, speed: 61, dex: 61, owned: true },
  { id: 'k_413', name: "グレイツェル(覚醒)", color: 'purple', cost: 143, hp: 127, mp: 134, str: 22, def: 30, atkMag: 110, healMag: 37, speed: 60, dex: 94, grade: 'S+', owned: true },
  { id: 'k_414', name: "よろいのきし(覚醒)", color: 'yellow', cost: 122, hp: 119, mp: 59, str: 103, def: 72, atkMag: 19, healMag: 38, speed: 60, dex: 28, grade: 'S+', owned: true },
  { id: 'k_415', name: "マジックアーマー", color: 'purple', cost: 140, hp: 134, mp: 121, str: 20, def: 35, atkMag: 73, healMag: 34, speed: 59, dex: 86, owned: true },
  { id: 'k_416', name: "ゴールデンドラゴン", color: 'red', cost: 138, hp: 156, mp: 57, str: 90, def: 80, atkMag: 18, healMag: 18, speed: 59, dex: 56, owned: true },
  { id: 'k_417', name: "ユニコーン", color: 'green', cost: 129, hp: 120, mp: 113, str: 46, def: 85, atkMag: 94, healMag: 100, speed: 59, dex: 46, owned: true },
  { id: 'k_418', name: "ボーンナイト(覚醒)", color: 'red', cost: 117, hp: 125, mp: 59, str: 86, def: 50, atkMag: 16, healMag: 16, speed: 59, dex: 75, grade: 'S+', owned: true },
  { id: 'k_419', name: "スライムボーグ", color: 'red', cost: 116, hp: 137, mp: 58, str: 78, def: 59, atkMag: 16, healMag: 16, speed: 59, dex: 51, owned: true },
  { id: 'k_420', name: "グレープマーマン", color: 'purple', cost: 86, hp: 78, mp: 98, str: 15, def: 49, atkMag: 76, healMag: 30, speed: 59, dex: 69, owned: true },
  { id: 'k_421', name: "サイおとこ", color: 'red', cost: 75, hp: 74, mp: 28, str: 54, def: 36, atkMag: 9, healMag: 9, speed: 59, dex: 72, owned: true },
  { id: 'k_422', name: "じごくのもんばん", color: 'blue', cost: 62, hp: 58, mp: 41, str: 34, def: 33, atkMag: 20, healMag: 22, speed: 59, dex: 45, owned: true },
  { id: 'k_423', name: "CokeONコラボ大王", color: 'red', cost: 59, hp: 59, mp: 59, str: 59, def: 59, atkMag: 59, healMag: 59, speed: 59, dex: 59, owned: true },
  { id: 'k_424', name: "CokeONコラボ大王'25", color: 'red', cost: 59, hp: 59, mp: 59, str: 59, def: 59, atkMag: 59, healMag: 59, speed: 59, dex: 59, owned: true },
  { id: 'k_425', name: "魔王バラモス(覚醒)", color: 'yellow', color2: 'green', cost: 174, hp: 188, mp: 106, str: 76, def: 127, atkMag: 70, healMag: 100, speed: 58, dex: 65, grade: 'S+', owned: true },
  { id: 'k_426', name: "はめつのゴーレム", color: 'yellow', cost: 171, hp: 200, mp: 62, str: 117, def: 140, atkMag: 33, healMag: 46, speed: 58, dex: 37, owned: true },
  { id: 'k_427', name: "シャドウベビー", color: 'red', cost: 161, hp: 144, mp: 62, str: 84, def: 64, atkMag: 16, healMag: 16, speed: 58, dex: 51, owned: true },
  { id: 'k_428', name: "イデアラゴン", color: 'green', cost: 147, hp: 137, mp: 107, str: 46, def: 86, atkMag: 69, healMag: 118, speed: 58, dex: 46, owned: true },
  { id: 'k_429', name: "さそりアーマー", color: 'yellow', cost: 146, hp: 146, mp: 67, str: 100, def: 96, atkMag: 44, healMag: 44, speed: 58, dex: 61, owned: true },
  { id: 'k_430', name: "リッカ", color: 'green', cost: 134, hp: 127, mp: 102, str: 43, def: 79, atkMag: 64, healMag: 109, speed: 58, dex: 43, owned: true },
  { id: 'k_431', name: "ぬすっとウサギ", color: 'red', cost: 101, hp: 71, mp: 30, str: 67, def: 41, atkMag: 10, healMag: 10, speed: 58, dex: 51, owned: true },
  { id: 'k_432', name: "フランケンゴーレム", color: 'blue', cost: 92, hp: 105, mp: 63, str: 40, def: 58, atkMag: 20, healMag: 18, speed: 58, dex: 58, owned: true },
  { id: 'k_433', name: "ドラティー", color: 'purple', cost: 77, hp: 77, mp: 93, str: 33, def: 42, atkMag: 61, healMag: 25, speed: 58, dex: 55, owned: true },
  { id: 'k_434', name: "てまねきリング", color: 'green', cost: 162, hp: 138, mp: 103, str: 45, def: 86, atkMag: 69, healMag: 119, speed: 57, dex: 45, owned: true },
  { id: 'k_435', name: "マーマン", color: 'green', cost: 144, hp: 135, mp: 106, str: 45, def: 84, atkMag: 68, healMag: 116, speed: 57, dex: 45, owned: true },
  { id: 'k_436', name: "シルバーデビル(覚醒)", color: 'green', cost: 141, hp: 133, mp: 105, str: 44, def: 83, atkMag: 67, healMag: 114, speed: 57, dex: 45, grade: 'S+', owned: true },
  { id: 'k_437', name: "アームライオン", color: 'red', cost: 92, hp: 127, mp: 54, str: 73, def: 55, atkMag: 14, healMag: 14, speed: 57, dex: 50, owned: true },
  { id: 'k_438', name: "おまつリッカ", color: 'green', cost: 140, hp: 132, mp: 104, str: 44, def: 82, atkMag: 66, healMag: 113, speed: 56, dex: 44, owned: true },
  { id: 'k_439', name: "アークデーモン", color: 'yellow', cost: 114, hp: 134, mp: 62, str: 85, def: 88, atkMag: 11, healMag: 41, speed: 56, dex: 45, owned: true },
  { id: 'k_440', name: "モテモテ", color: 'purple', cost: 92, hp: 75, mp: 91, str: 14, def: 47, atkMag: 73, healMag: 29, speed: 56, dex: 65, owned: true },
  { id: 'k_441', name: "ずしおうまる", color: 'red', cost: 69, hp: 35, mp: 11, str: 77, def: 17, atkMag: 9, healMag: 9, speed: 56, dex: 104, owned: true },
  { id: 'k_442', name: "アローインプ", color: 'blue', cost: 66, hp: 56, mp: 40, str: 33, def: 32, atkMag: 19, healMag: 21, speed: 56, dex: 43, owned: true },
  { id: 'k_443', name: "タマゴロン", color: 'yellow', cost: 56, hp: 56, mp: 56, str: 56, def: 56, atkMag: 56, healMag: 56, speed: 56, dex: 56, owned: true },
  { id: 'k_444', name: "ごろつき", color: 'blue', cost: 45, hp: 55, mp: 38, str: 31, def: 30, atkMag: 17, healMag: 19, speed: 56, dex: 43, owned: true },
  { id: 'k_445', name: "バラモス", color: 'green', cost: 77, hp: 108, mp: 67, str: 44, def: 41, atkMag: 33, healMag: 55, speed: 55, dex: 41, owned: true },
  { id: 'k_446', name: "ツンドラキー", color: 'blue', cost: 32, hp: 18, mp: 24, str: 33, def: 9, atkMag: 10, healMag: 12, speed: 55, dex: 33, owned: true },
  { id: 'k_447', name: "シルエト", color: 'purple', cost: 99, hp: 74, mp: 87, str: 14, def: 46, atkMag: 72, healMag: 29, speed: 54, dex: 63, owned: true },
  { id: 'k_448', name: "パパス", color: 'red', cost: 99, hp: 122, mp: 52, str: 70, def: 53, atkMag: 14, healMag: 14, speed: 54, dex: 47, owned: true },
  { id: 'k_449', name: "ヒイラギどうじ", color: 'purple', cost: 69, hp: 72, mp: 88, str: 30, def: 39, atkMag: 57, healMag: 23, speed: 54, dex: 52, owned: true },
  { id: 'k_450', name: "ミニデーモン", color: 'purple', cost: 69, hp: 42, mp: 73, str: 25, def: 16, atkMag: 84, healMag: 22, speed: 54, dex: 55, owned: true },
  { id: 'k_451', name: "アルケミストン", color: 'purple', cost: 62, hp: 42, mp: 73, str: 24, def: 16, atkMag: 85, healMag: 21, speed: 54, dex: 56, owned: true },
  { id: 'k_452', name: "シャドー", color: 'blue', cost: 62, hp: 53, mp: 38, str: 31, def: 30, atkMag: 18, healMag: 20, speed: 54, dex: 41, owned: true },
  { id: 'k_453', name: "まだらイチョウ", color: 'red', cost: 54, hp: 54, mp: 54, str: 140, def: 54, atkMag: 54, healMag: 54, speed: 54, dex: 54, owned: true },
  { id: 'k_454', name: "若葉の精霊", color: 'green', cost: 161, hp: 131, mp: 107, str: 37, def: 80, atkMag: 89, healMag: 164, speed: 53, dex: 53, owned: true },
  { id: 'k_455', name: "ナイトキャット", color: 'purple', cost: 107, hp: 72, mp: 82, str: 14, def: 45, atkMag: 71, healMag: 28, speed: 53, dex: 60, owned: true },
  { id: 'k_456', name: "ナウマンボーグ(覚醒)", color: 'green', cost: 107, hp: 120, mp: 105, str: 40, def: 75, atkMag: 60, healMag: 102, speed: 53, dex: 42, grade: 'S+', owned: true },
  { id: 'k_457', name: "ブラックドラゴン(覚醒)", color: 'purple', cost: 137, hp: 125, mp: 79, str: 63, def: 71, atkMag: 104, healMag: 15, speed: 52, dex: 61, grade: 'S+', owned: true },
  { id: 'k_458', name: "ブラッドソード", color: 'red', cost: 86, hp: 62, mp: 26, str: 57, def: 35, atkMag: 9, healMag: 9, speed: 52, dex: 46, owned: true },
  { id: 'k_459', name: "ナスビナーラ", color: 'purple', cost: 77, hp: 69, mp: 84, str: 29, def: 38, atkMag: 55, healMag: 22, speed: 52, dex: 50, owned: true },
  { id: 'k_460', name: "スカルゴン", color: 'purple', cost: 65, hp: 69, mp: 84, str: 28, def: 37, atkMag: 54, healMag: 21, speed: 52, dex: 49, owned: true },
  { id: 'k_461', name: "大地の精霊", color: 'yellow', cost: 200, hp: 230, mp: 93, str: 107, def: 166, atkMag: 62, healMag: 62, speed: 51, dex: 82, owned: true },
  { id: 'k_462', name: "ディアブラダ", color: 'red', cost: 135, hp: 122, mp: 52, str: 71, def: 54, atkMag: 14, healMag: 14, speed: 51, dex: 45, owned: true },
  { id: 'k_463', name: "キラージャック", color: 'red', cost: 123, hp: 121, mp: 52, str: 70, def: 53, atkMag: 14, healMag: 14, speed: 51, dex: 45, owned: true },
  { id: 'k_464', name: "バアルゼブブ", color: 'purple', cost: 113, hp: 112, mp: 81, str: 17, def: 57, atkMag: 61, healMag: 28, speed: 51, dex: 75, owned: true },
  { id: 'k_465', name: "ボボンガー", color: 'green', cost: 99, hp: 114, mp: 103, str: 38, def: 71, atkMag: 58, healMag: 98, speed: 51, dex: 41, owned: true },
  { id: 'k_466', name: "ひとつめピエロ", color: 'purple', cost: 57, hp: 40, mp: 69, str: 22, def: 15, atkMag: 79, healMag: 19, speed: 51, dex: 53, owned: true },
  { id: 'k_467', name: "マドハンド", color: 'blue', cost: 57, hp: 50, mp: 35, str: 29, def: 28, atkMag: 17, healMag: 18, speed: 51, dex: 39, owned: true },
  { id: 'k_468', name: "りゅうおう", color: 'purple', cost: 54, hp: 68, mp: 83, str: 27, def: 35, atkMag: 53, healMag: 19, speed: 51, dex: 49, owned: true },
  { id: 'k_469', name: "破壊の邪神シドー(覚醒)", color: 'green', cost: 197, hp: 229, mp: 150, str: 68, def: 113, atkMag: 68, healMag: 131, speed: 50, dex: 50, grade: 'S+', owned: true },
  { id: 'k_470', name: "サンディとアギロ", color: 'yellow', color2: 'purple', cost: 171, hp: 158, mp: 72, str: 36, def: 117, atkMag: 131, healMag: 52, speed: 50, dex: 50, owned: true },
  { id: 'k_471', name: "マスタードラゴン邪(覚醒)", color: 'purple', cost: 128, hp: 109, mp: 77, str: 60, def: 63, atkMag: 110, healMag: 14, speed: 50, dex: 59, grade: 'S+', owned: true },
  { id: 'k_472', name: "ロトの子孫", color: 'yellow', cost: 99, hp: 95, mp: 55, str: 67, def: 56, atkMag: 65, healMag: 17, speed: 50, dex: 39, owned: true },
  { id: 'k_473', name: "ダースウルフェン", color: 'blue', cost: 86, hp: 90, mp: 54, str: 34, def: 50, atkMag: 17, healMag: 15, speed: 50, dex: 50, owned: true },
  { id: 'k_474', name: "ヘルギフト", color: 'purple', cost: 74, hp: 38, mp: 80, str: 10, def: 17, atkMag: 89, healMag: 36, speed: 50, dex: 81, owned: true },
  { id: 'k_475', name: "記念大王スライム5", color: 'blue', cost: 50, hp: 50, mp: 50, str: 50, def: 50, atkMag: 50, healMag: 50, speed: 50, dex: 50, owned: true },
  { id: 'k_476', name: "ダークスライム", color: 'yellow', cost: 81, hp: 70, mp: 37, str: 69, def: 40, atkMag: 12, healMag: 24, speed: 49, dex: 20, owned: true },
  { id: 'k_477', name: "ヴァルハラー(覚醒)", color: 'yellow', cost: 182, hp: 174, mp: 86, str: 130, def: 144, atkMag: 57, healMag: 57, speed: 48, dex: 77, grade: 'S+', owned: true },
  { id: 'k_478', name: "トロピカルドラゴ", color: 'purple', cost: 87, hp: 100, mp: 109, str: 15, def: 25, atkMag: 57, healMag: 25, speed: 48, dex: 70, owned: true },
  { id: 'k_479', name: "イズライール", color: 'purple', cost: 114, hp: 110, mp: 74, str: 56, def: 63, atkMag: 92, healMag: 13, speed: 47, dex: 55, owned: true },
  { id: 'k_480', name: "マリンスライム", color: 'yellow', cost: 89, hp: 70, mp: 37, str: 69, def: 40, atkMag: 13, healMag: 25, speed: 47, dex: 19, owned: true },
  { id: 'k_481', name: "しりょうのきし", color: 'red', cost: 71, hp: 59, mp: 22, str: 44, def: 29, atkMag: 8, healMag: 8, speed: 47, dex: 58, owned: true },
  { id: 'k_482', name: "ベビーニュート", color: 'blue', cost: 51, hp: 46, mp: 32, str: 26, def: 25, atkMag: 15, healMag: 17, speed: 47, dex: 35, owned: true },
  { id: 'k_483', name: "バッファロン(覚醒)", color: 'yellow', cost: 170, hp: 203, mp: 82, str: 118, def: 146, atkMag: 54, healMag: 54, speed: 46, dex: 74, grade: 'S+', owned: true },
  { id: 'k_484', name: "わたぼう", color: 'green', cost: 99, hp: 102, mp: 91, str: 34, def: 63, atkMag: 51, healMag: 87, speed: 46, dex: 37, owned: true },
  { id: 'k_485', name: "リトルライバーン", color: 'red', cost: 92, hp: 102, mp: 43, str: 59, def: 44, atkMag: 11, healMag: 11, speed: 46, dex: 40, owned: true },
  { id: 'k_486', name: "ドラゴン(覚醒)", color: 'green', cost: 77, hp: 90, mp: 90, str: 44, def: 49, atkMag: 33, healMag: 69, speed: 46, dex: 41, grade: 'S+', owned: true },
  { id: 'k_487', name: "パズールカンダタ", color: 'red', cost: 47, hp: 29, mp: 8, str: 61, def: 13, atkMag: 8, healMag: 8, speed: 46, dex: 86, owned: true },
  { id: 'k_488', name: "獣槍兵フラーガ(覚醒)", color: 'red', cost: 164, hp: 197, mp: 80, str: 124, def: 110, atkMag: 53, healMag: 53, speed: 45, dex: 72, grade: 'S+', owned: true },
  { id: 'k_489', name: "魔勇者アンルシア", color: 'purple', cost: 129, hp: 109, mp: 69, str: 55, def: 62, atkMag: 91, healMag: 14, speed: 45, dex: 53, owned: true },
  { id: 'k_490', name: "マスタードラゴン邪", color: 'purple', cost: 128, hp: 98, mp: 69, str: 54, def: 57, atkMag: 101, healMag: 13, speed: 45, dex: 53, owned: true },
  { id: 'k_491', name: "チルアイ", color: 'green', cost: 96, hp: 99, mp: 90, str: 33, def: 61, atkMag: 50, healMag: 85, speed: 45, dex: 36, owned: true },
  { id: 'k_492', name: "おばけトマト", color: 'purple', cost: 87, hp: 60, mp: 74, str: 12, def: 37, atkMag: 58, healMag: 23, speed: 45, dex: 52, owned: true },
  { id: 'k_493', name: "エキスポカンダタ", color: 'green', cost: 74, hp: 45, mp: 64, str: 80, def: 26, atkMag: 31, healMag: 34, speed: 45, dex: 103, owned: true },
  { id: 'k_494', name: "ばくだん岩", color: 'red', cost: 66, hp: 57, mp: 21, str: 42, def: 27, atkMag: 8, healMag: 8, speed: 45, dex: 56, owned: true },
  { id: 'k_495', name: "ひくいどり", color: 'purple', cost: 47, hp: 60, mp: 73, str: 23, def: 31, atkMag: 47, healMag: 16, speed: 45, dex: 43, owned: true },
  { id: 'k_496', name: "記念大王スライム4.5", color: 'blue', cost: 45, hp: 45, mp: 45, str: 45, def: 45, atkMag: 45, healMag: 45, speed: 45, dex: 45, owned: true },
  { id: 'k_497', name: "メーダクイン", color: 'green', cost: 128, hp: 97, mp: 78, str: 32, def: 60, atkMag: 49, healMag: 84, speed: 41, dex: 33, owned: true },
  { id: 'k_498', name: "マポレーナ", color: 'green', cost: 111, hp: 93, mp: 79, str: 31, def: 58, atkMag: 46, healMag: 79, speed: 41, dex: 32, owned: true },
  { id: 'k_499', name: "お茶コッコ", color: 'green', cost: 77, hp: 80, mp: 80, str: 39, def: 43, atkMag: 29, healMag: 61, speed: 41, dex: 36, owned: true },
  { id: 'k_500', name: "キラーリカント", color: 'blue', cost: 44, hp: 40, mp: 28, str: 23, def: 22, atkMag: 13, healMag: 14, speed: 41, dex: 31, owned: true },
  { id: 'k_501', name: "バトルジャケット", color: 'yellow', cost: 159, hp: 178, mp: 72, str: 83, def: 128, atkMag: 48, healMag: 48, speed: 40, dex: 65, owned: true },
  { id: 'k_502', name: "ビックアイ", color: 'green', cost: 159, hp: 198, mp: 136, str: 53, def: 40, atkMag: 64, healMag: 106, speed: 40, dex: 52, owned: true },
  { id: 'k_503', name: "神槍兵フラーガ", color: 'yellow', cost: 156, hp: 176, mp: 71, str: 106, def: 102, atkMag: 47, healMag: 47, speed: 40, dex: 64, owned: true },
  { id: 'k_504', name: "ボーンファイター(覚醒)", color: 'yellow', cost: 153, hp: 173, mp: 70, str: 81, def: 124, atkMag: 46, healMag: 46, speed: 40, dex: 63, grade: 'S+', owned: true },
  { id: 'k_505', name: "ブルデビル", color: 'purple', cost: 131, hp: 100, mp: 70, str: 50, def: 73, atkMag: 102, healMag: 14, speed: 40, dex: 48, owned: true },
  { id: 'k_506', name: "とろろ大将軍(覚醒)", color: 'yellow', cost: 130, hp: 168, mp: 68, str: 78, def: 121, atkMag: 45, healMag: 45, speed: 40, dex: 43, grade: 'S+', owned: true },
  { id: 'k_507', name: "デッドペッカー", color: 'red', cost: 56, hp: 50, mp: 18, str: 36, def: 23, atkMag: 7, healMag: 7, speed: 40, dex: 49, owned: true },
  { id: 'k_508', name: "しのさそり", color: 'red', cost: 41, hp: 21, mp: 13, str: 51, def: 9, atkMag: 6, healMag: 6, speed: 40, dex: 63, owned: true },
  { id: 'k_509', name: "クレセンス", color: 'yellow', cost: 165, hp: 171, mp: 70, str: 80, def: 123, atkMag: 46, healMag: 46, speed: 39, dex: 62, owned: true },
  { id: 'k_510', name: "おばけキノコ", color: 'purple', cost: 146, hp: 97, mp: 58, str: 49, def: 55, atkMag: 81, healMag: 12, speed: 39, dex: 46, owned: true },
  { id: 'k_511', name: "あくま神官", color: 'green', cost: 62, hp: 78, mp: 78, str: 37, def: 41, atkMag: 26, healMag: 59, speed: 39, dex: 35, owned: true },
  { id: 'k_512', name: "ナウマンボーグ", color: 'green', cost: 62, hp: 78, mp: 78, str: 37, def: 41, atkMag: 26, healMag: 59, speed: 39, dex: 35, owned: true },
  { id: 'k_513', name: "マジカルハット", color: 'purple', cost: 57, hp: 52, mp: 63, str: 21, def: 27, atkMag: 41, healMag: 15, speed: 39, dex: 37, owned: true },
  { id: 'k_514', name: "ドラゴンバゲージ", color: 'red', cost: 44, hp: 49, mp: 16, str: 35, def: 22, atkMag: 8, healMag: 8, speed: 39, dex: 49, owned: true },
  { id: 'k_515', name: "アルゴングレート", color: 'red', cost: 168, hp: 151, mp: 65, str: 142, def: 87, atkMag: 22, healMag: 22, speed: 38, dex: 100, owned: true },
  { id: 'k_516', name: "魔剣神レパルド", color: 'yellow', cost: 147, hp: 168, mp: 68, str: 78, def: 120, atkMag: 45, healMag: 45, speed: 38, dex: 62, owned: true },
  { id: 'k_517', name: "イザヤール", color: 'yellow', cost: 144, hp: 165, mp: 67, str: 77, def: 119, atkMag: 44, healMag: 44, speed: 38, dex: 61, owned: true },
  { id: 'k_518', name: "ガメゴンロード", color: 'yellow', cost: 144, hp: 132, mp: 79, str: 98, def: 90, atkMag: 57, healMag: 22, speed: 38, dex: 61, owned: true },
  { id: 'k_519', name: "ミルドラース", color: 'yellow', cost: 122, hp: 160, mp: 65, str: 74, def: 115, atkMag: 42, healMag: 42, speed: 38, dex: 61, owned: true },
  { id: 'k_520', name: "竜神のふくぶくろ", color: 'yellow', cost: 120, hp: 158, mp: 64, str: 105, def: 114, atkMag: 42, healMag: 42, speed: 38, dex: 60, owned: true },
  { id: 'k_521', name: "はつゆめポーン", color: 'green', cost: 161, hp: 183, mp: 123, str: 49, def: 46, atkMag: 60, healMag: 89, speed: 37, dex: 49, owned: true },
  { id: 'k_522', name: "魔教師エルシオン", color: 'purple', cost: 90, hp: 82, mp: 60, str: 42, def: 46, atkMag: 68, healMag: 10, speed: 37, dex: 43, owned: true },
  { id: 'k_523', name: "つちわらし", color: 'green', cost: 84, hp: 78, mp: 76, str: 26, def: 48, atkMag: 39, healMag: 67, speed: 37, dex: 30, owned: true },
  { id: 'k_524', name: "つららスライム", color: 'blue', cost: 39, hp: 36, mp: 25, str: 21, def: 20, atkMag: 11, healMag: 12, speed: 37, dex: 28, owned: true },
  { id: 'k_525', name: "サウルスロード", color: 'yellow', cost: 174, hp: 161, mp: 65, str: 75, def: 116, atkMag: 43, healMag: 43, speed: 36, dex: 57, owned: true },
  { id: 'k_526', name: "ズイカク&ショウカク", color: 'yellow', cost: 174, hp: 156, mp: 65, str: 122, def: 103, atkMag: 34, healMag: 34, speed: 36, dex: 76, owned: true },
  { id: 'k_527', name: "はなカワセミ", color: 'green', cost: 154, hp: 133, mp: 101, str: 33, def: 48, atkMag: 71, healMag: 128, speed: 36, dex: 47, owned: true },
  { id: 'k_528', name: "ストーンビースト", color: 'yellow', cost: 150, hp: 157, mp: 64, str: 73, def: 113, atkMag: 42, healMag: 42, speed: 36, dex: 57, owned: true },
  { id: 'k_529', name: "たんすミミック", color: 'yellow', cost: 149, hp: 156, mp: 63, str: 93, def: 92, atkMag: 42, healMag: 42, speed: 36, dex: 57, owned: true },
  { id: 'k_530', name: "竜騎将バラン", color: 'yellow', cost: 132, hp: 138, mp: 63, str: 100, def: 85, atkMag: 41, healMag: 41, speed: 36, dex: 58, owned: true },
  { id: 'k_531', name: "トロル(覚醒)", color: 'yellow', cost: 107, hp: 146, mp: 59, str: 68, def: 105, atkMag: 39, healMag: 39, speed: 36, dex: 57, grade: 'S+', owned: true },
  { id: 'k_532', name: "碧落天バリゲーン(覚醒)", color: 'yellow', cost: 99, hp: 146, mp: 59, str: 68, def: 110, atkMag: 39, healMag: 39, speed: 36, dex: 57, grade: 'S+', owned: true },
  { id: 'k_533', name: "ドルマゲス(強敵)", color: 'yellow', cost: 128, hp: 120, mp: 72, str: 96, def: 74, atkMag: 46, healMag: 20, speed: 35, dex: 75, owned: true },
  { id: 'k_534', name: "ボーンファイター", color: 'yellow', cost: 126, hp: 149, mp: 60, str: 69, def: 107, atkMag: 40, healMag: 40, speed: 35, dex: 56, owned: true },
  { id: 'k_535', name: "とろろ将軍", color: 'yellow', cost: 100, hp: 140, mp: 56, str: 65, def: 100, atkMag: 37, healMag: 37, speed: 35, dex: 55, owned: true },
  { id: 'k_536', name: "暴嵐天バリゲーン", color: 'yellow', cost: 99, hp: 140, mp: 56, str: 65, def: 100, atkMag: 37, healMag: 37, speed: 35, dex: 55, owned: true },
  { id: 'k_537', name: "カメレオンマン", color: 'purple', cost: 84, hp: 77, mp: 59, str: 39, def: 43, atkMag: 63, healMag: 9, speed: 35, dex: 41, owned: true },
  { id: 'k_538', name: "くものきょじん", color: 'blue', cost: 69, hp: 35, mp: 49, str: 61, def: 20, atkMag: 24, healMag: 26, speed: 35, dex: 80, owned: true },
  { id: 'k_539', name: "オーク", color: 'red', cost: 42, hp: 65, mp: 10, str: 31, def: 12, atkMag: 7, healMag: 7, speed: 35, dex: 44, owned: true },
  { id: 'k_540', name: "記念大王スライム3.5", color: 'blue', cost: 35, hp: 35, mp: 35, str: 35, def: 35, atkMag: 35, healMag: 35, speed: 35, dex: 35, owned: true },
  { id: 'k_541', name: "メガザルロック", color: 'green', cost: 96, hp: 74, mp: 68, str: 25, def: 46, atkMag: 37, healMag: 64, speed: 34, dex: 27, owned: true },
  { id: 'k_542', name: "メイジキメラ", color: 'green', cost: 86, hp: 73, mp: 71, str: 24, def: 45, atkMag: 37, healMag: 63, speed: 34, dex: 28, owned: true },
  { id: 'k_543', name: "ルビーゴーレム", color: 'yellow', cost: 65, hp: 52, mp: 21, str: 127, def: 33, atkMag: 20, healMag: 15, speed: 34, dex: 7, owned: true },
  { id: 'k_544', name: "シールドこぞう", color: 'yellow', cost: 159, hp: 147, mp: 59, str: 69, def: 106, atkMag: 40, healMag: 40, speed: 33, dex: 53, owned: true },
  { id: 'k_545', name: "セラフィ", color: 'green', cost: 132, hp: 138, mp: 113, str: 42, def: 39, atkMag: 51, healMag: 85, speed: 33, dex: 43, owned: true },
  { id: 'k_546', name: "デスアンドレアル", color: 'yellow', cost: 132, hp: 141, mp: 58, str: 66, def: 102, atkMag: 38, healMag: 38, speed: 33, dex: 53, owned: true },
  { id: 'k_547', name: "コロネホワイト", color: 'green', cost: 80, hp: 68, mp: 68, str: 22, def: 42, atkMag: 34, healMag: 58, speed: 33, dex: 26, owned: true },
  { id: 'k_548', name: "スカイドラゴン", color: 'red', cost: 77, hp: 103, mp: 47, str: 43, def: 21, atkMag: 11, healMag: 11, speed: 33, dex: 41, owned: true },
  { id: 'k_549', name: "タップデビル", color: 'red', cost: 44, hp: 41, mp: 14, str: 29, def: 18, atkMag: 6, healMag: 6, speed: 33, dex: 41, owned: true },
  { id: 'k_550', name: "おおくちばし", color: 'red', cost: 30, hp: 18, mp: 11, str: 41, def: 8, atkMag: 6, healMag: 6, speed: 33, dex: 53, owned: true },
  { id: 'k_551', name: "エビルトレント", color: 'green', cost: 164, hp: 164, mp: 107, str: 44, def: 41, atkMag: 54, healMag: 80, speed: 32, dex: 42, owned: true },
  { id: 'k_552', name: "ガニメデス", color: 'green', cost: 150, hp: 145, mp: 109, str: 42, def: 41, atkMag: 52, healMag: 86, speed: 32, dex: 42, owned: true },
  { id: 'k_553', name: "ぬしさま", color: 'green', cost: 137, hp: 150, mp: 114, str: 43, def: 43, atkMag: 52, healMag: 82, speed: 32, dex: 44, owned: true },
  { id: 'k_554', name: "あくまのツボ", color: 'yellow', cost: 137, hp: 127, mp: 51, str: 60, def: 92, atkMag: 34, healMag: 34, speed: 30, dex: 47, owned: true },
  { id: 'k_555', name: "ディーゼル", color: 'yellow', cost: 125, hp: 125, mp: 51, str: 59, def: 91, atkMag: 33, healMag: 33, speed: 30, dex: 48, owned: true },
  { id: 'k_556', name: "ひょうけつのきし", color: 'yellow', cost: 114, hp: 95, mp: 51, str: 76, def: 50, atkMag: 34, healMag: 68, speed: 30, dex: 48, owned: true },
  { id: 'k_557', name: "ようがんげんじん", color: 'yellow', cost: 114, hp: 101, mp: 50, str: 65, def: 68, atkMag: 63, healMag: 17, speed: 30, dex: 48, owned: true },
  { id: 'k_558', name: "ウパ", color: 'green', cost: 114, hp: 73, mp: 72, str: 16, def: 42, atkMag: 68, healMag: 135, speed: 30, dex: 39, owned: true },
  { id: 'k_559', name: "ジャミラス", color: 'green', cost: 114, hp: 89, mp: 72, str: 16, def: 52, atkMag: 68, healMag: 117, speed: 30, dex: 39, owned: true },
  { id: 'k_560', name: "しにがみきぞく", color: 'yellow', cost: 92, hp: 108, mp: 46, str: 34, def: 69, atkMag: 31, healMag: 60, speed: 30, dex: 47, owned: true },
  { id: 'k_561', name: "ウドラー", color: 'yellow', cost: 92, hp: 82, mp: 55, str: 80, def: 52, atkMag: 40, healMag: 16, speed: 30, dex: 47, owned: true },
  { id: 'k_562', name: "パンプキャビネット", color: 'yellow', cost: 92, hp: 93, mp: 55, str: 69, def: 62, atkMag: 40, healMag: 16, speed: 30, dex: 47, owned: true },
  { id: 'k_563', name: "ボストロール", color: 'red', cost: 90, hp: 100, mp: 10, str: 80, def: 44, atkMag: 11, healMag: 11, speed: 30, dex: 40, owned: true },
  { id: 'k_564', name: "おひなさまスライム", color: 'purple', cost: 62, hp: 34, mp: 81, str: 27, def: 15, atkMag: 78, healMag: 30, speed: 30, dex: 72, owned: true },
  { id: 'k_565', name: "イーブルフライ", color: 'green', cost: 155, hp: 146, mp: 96, str: 39, def: 37, atkMag: 48, healMag: 71, speed: 29, dex: 38, owned: true },
  { id: 'k_566', name: "バンユウ", color: 'yellow', cost: 110, hp: 97, mp: 58, str: 72, def: 65, atkMag: 42, healMag: 16, speed: 29, dex: 47, owned: true },
  { id: 'k_567', name: "ゼシカとククール", color: 'green', cost: 107, hp: 134, mp: 103, str: 36, def: 34, atkMag: 43, healMag: 64, speed: 29, dex: 38, owned: true },
  { id: 'k_568', name: "ミズデーモン(覚醒)", color: 'green', cost: 92, hp: 69, mp: 98, str: 45, def: 32, atkMag: 48, healMag: 108, speed: 29, dex: 39, grade: 'S+', owned: true },
  { id: 'k_569', name: "ベホイミスライム", color: 'green', cost: 69, hp: 57, mp: 56, str: 27, def: 30, atkMag: 20, healMag: 43, speed: 29, dex: 26, owned: true },
  { id: 'k_570', name: "はぐれメタル", color: 'purple', cost: 54, hp: 65, mp: 83, str: 22, def: 20, atkMag: 43, healMag: 9, speed: 29, dex: 39, owned: true },
  { id: 'k_571', name: "タンザーナイト", color: 'purple', cost: 50, hp: 32, mp: 77, str: 24, def: 13, atkMag: 98, healMag: 25, speed: 29, dex: 67, owned: true },
  { id: 'k_572', name: "ふっくらスライム", color: 'yellow', cost: 29, hp: 296, mp: 29, str: 29, def: 29, atkMag: 29, healMag: 29, speed: 29, dex: 29, owned: true },
  { id: 'k_573', name: "ドルイド", color: 'purple', cost: 24, hp: 23, mp: 40, str: 11, def: 8, atkMag: 43, healMag: 8, speed: 29, dex: 30, owned: true },
  { id: 'k_574', name: "ピクシー", color: 'green', cost: 147, hp: 122, mp: 64, str: 15, def: 42, atkMag: 68, healMag: 110, speed: 28, dex: 37, owned: true },
  { id: 'k_575', name: "おおがらす", color: 'yellow', cost: 123, hp: 115, mp: 46, str: 54, def: 83, atkMag: 31, healMag: 31, speed: 28, dex: 43, owned: true },
  { id: 'k_576', name: "タップペンギー", color: 'yellow', cost: 116, hp: 117, mp: 47, str: 55, def: 85, atkMag: 31, healMag: 31, speed: 28, dex: 45, owned: true },
  { id: 'k_577', name: "ほのおのせんし", color: 'yellow', cost: 102, hp: 114, mp: 47, str: 53, def: 82, atkMag: 31, healMag: 31, speed: 28, dex: 45, owned: true },
  { id: 'k_578', name: "ドラキーマ", color: 'purple', cost: 44, hp: 38, mp: 46, str: 14, def: 19, atkMag: 29, healMag: 10, speed: 28, dex: 27, owned: true },
  { id: 'k_579', name: "うごくひょうぞう", color: 'green', cost: 98, hp: 125, mp: 100, str: 33, def: 31, atkMag: 41, healMag: 60, speed: 27, dex: 36, owned: true },
  { id: 'k_580', name: "ポイズンリザード", color: 'blue', cost: 36, hp: 35, mp: 11, str: 24, def: 15, atkMag: 5, healMag: 5, speed: 27, dex: 35, owned: true },
  { id: 'k_581', name: "冥獣王ネルゲル", color: 'purple', cost: 129, hp: 135, mp: 136, str: 23, def: 58, atkMag: 100, healMag: 68, speed: 26, dex: 99, owned: true },
  { id: 'k_582', name: "デンタザウルス", color: 'yellow', cost: 104, hp: 107, mp: 43, str: 50, def: 77, atkMag: 28, healMag: 28, speed: 26, dex: 42, owned: true },
  { id: 'k_583', name: "イブール", color: 'green', cost: 92, hp: 61, mp: 66, str: 13, def: 35, atkMag: 57, healMag: 113, speed: 26, dex: 35, owned: true },
  { id: 'k_584', name: "シールドオーガ", color: 'yellow', cost: 87, hp: 100, mp: 40, str: 46, def: 71, atkMag: 26, healMag: 26, speed: 26, dex: 41, owned: true },
  { id: 'k_585', name: "たまねぎマン", color: 'green', cost: 60, hp: 51, mp: 51, str: 24, def: 27, atkMag: 17, healMag: 39, speed: 26, dex: 23, owned: true },
  { id: 'k_586', name: "デンデン竜", color: 'red', cost: 29, hp: 33, mp: 10, str: 23, def: 14, atkMag: 7, healMag: 7, speed: 26, dex: 34, owned: true },
  { id: 'k_587', name: "賀正大王スライム2026", color: 'blue', cost: 26, hp: 20, mp: 20, str: 20, def: 20, atkMag: 26, healMag: 26, speed: 26, dex: 26, owned: true },
  { id: 'k_588', name: "キラーマシン", color: 'yellow', cost: 77, hp: 114, mp: 48, str: 58, def: 61, atkMag: 24, healMag: 17, speed: 25, dex: 16, owned: true },
  { id: 'k_589', name: "キラーマシンRR", color: 'yellow', cost: 77, hp: 114, mp: 48, str: 58, def: 61, atkMag: 24, healMag: 17, speed: 25, dex: 16, owned: true },
  { id: 'k_590', name: "ハロウィンリカント", color: 'green', cost: 42, hp: 51, mp: 51, str: 23, def: 26, atkMag: 16, healMag: 37, speed: 25, dex: 22, owned: true },
  { id: 'k_591', name: "ドン・モグーラ", color: 'yellow', cost: 156, hp: 212, mp: 35, str: 78, def: 158, atkMag: 32, healMag: 32, speed: 21, dex: 32, owned: true },
  { id: 'k_592', name: "異界の捕食者", color: 'yellow', cost: 156, hp: 212, mp: 35, str: 58, def: 178, atkMag: 32, healMag: 32, speed: 21, dex: 32, owned: true },
  { id: 'k_593', name: "ハッチャン", color: 'yellow', cost: 155, hp: 210, mp: 35, str: 57, def: 177, atkMag: 32, healMag: 32, speed: 21, dex: 32, owned: true },
  { id: 'k_594', name: "ゴールドオーク", color: 'yellow', cost: 81, hp: 78, mp: 31, str: 36, def: 55, atkMag: 20, healMag: 20, speed: 21, dex: 32, owned: true },
  { id: 'k_595', name: "ジドーセーセーカンダタ", color: 'yellow', cost: 41, hp: 36, mp: 14, str: 51, def: 21, atkMag: 13, healMag: 9, speed: 21, dex: 4, owned: true },
  { id: 'k_596', name: "キメラ", color: 'purple', cost: 32, hp: 28, mp: 35, str: 10, def: 14, atkMag: 21, healMag: 7, speed: 21, dex: 20, owned: true },
  { id: 'k_597', name: "ドラゴン", color: 'green', cost: 32, hp: 44, mp: 44, str: 19, def: 21, atkMag: 12, healMag: 32, speed: 21, dex: 19, owned: true },
  { id: 'k_598', name: "モコモコじゅう", color: 'red', cost: 24, hp: 38, mp: 7, str: 18, def: 7, atkMag: 4, healMag: 4, speed: 21, dex: 26, owned: true },
  { id: 'k_599', name: "賀正大王スライム", color: 'blue', cost: 21, hp: 20, mp: 20, str: 20, def: 20, atkMag: 21, healMag: 21, speed: 21, dex: 21, owned: true },
  { id: 'k_600', name: "ボム", color: 'yellow', cost: 177, hp: 219, mp: 37, str: 60, def: 184, atkMag: 34, healMag: 34, speed: 20, dex: 32, owned: true },
  { id: 'k_601', name: "ヘルミラージュ", color: 'yellow', cost: 173, hp: 214, mp: 36, str: 59, def: 180, atkMag: 33, healMag: 33, speed: 20, dex: 31, owned: true },
  { id: 'k_602', name: "ヒドラ", color: 'yellow', cost: 152, hp: 207, mp: 35, str: 56, def: 174, atkMag: 32, healMag: 32, speed: 20, dex: 32, owned: true },
  { id: 'k_603', name: "ベリアル(覚醒)", color: 'yellow', cost: 150, hp: 205, mp: 34, str: 56, def: 172, atkMag: 31, healMag: 31, speed: 20, dex: 31, grade: 'S+', owned: true },
  { id: 'k_604', name: "勇車スラリンガル", color: 'yellow', cost: 143, hp: 197, mp: 33, str: 54, def: 165, atkMag: 30, healMag: 30, speed: 20, dex: 30, owned: true },
  { id: 'k_605', name: "さまようたましい", color: 'green', cost: 83, hp: 46, mp: 56, str: 10, def: 26, atkMag: 43, healMag: 85, speed: 20, dex: 27, owned: true },
  { id: 'k_606', name: "メガゴールドマン", color: 'yellow', cost: 66, hp: 93, mp: 38, str: 47, def: 49, atkMag: 19, healMag: 13, speed: 20, dex: 12, owned: true },
  { id: 'k_607', name: "ベビル", color: 'green', cost: 57, hp: 79, mp: 82, str: 31, def: 24, atkMag: 13, healMag: 49, speed: 20, dex: 29, owned: true },
  { id: 'k_608', name: "スライムタワー", color: 'green', cost: 45, hp: 41, mp: 40, str: 18, def: 20, atkMag: 13, healMag: 30, speed: 20, dex: 18, owned: true },
  { id: 'k_609', name: "スライムつむり", color: 'purple', cost: 27, hp: 27, mp: 33, str: 9, def: 13, atkMag: 20, healMag: 7, speed: 20, dex: 19, owned: true },
  { id: 'k_610', name: "ウォーキング【ロト】", color: 'yellow', cost: 26, hp: 26, mp: 26, str: 26, def: 26, atkMag: 20, healMag: 20, speed: 20, dex: 20, owned: true },
  { id: 'k_611', name: "ウォーキング・北海道", color: 'yellow', cost: 25, hp: 25, mp: 25, str: 25, def: 25, atkMag: 20, healMag: 20, speed: 20, dex: 20, owned: true },
  { id: 'k_612', name: "ウォーキング・東北", color: 'yellow', cost: 25, hp: 25, mp: 25, str: 25, def: 25, atkMag: 20, healMag: 20, speed: 20, dex: 20, owned: true },
  { id: 'k_613', name: "ツチノコバイパー", color: 'green', cost: 25, hp: 25, mp: 25, str: 20, def: 20, atkMag: 20, healMag: 105, speed: 20, dex: 20, owned: true },
  { id: 'k_614', name: "あやしいかげ", color: 'blue', cost: 15, hp: 19, mp: 13, str: 11, def: 10, atkMag: 6, healMag: 6, speed: 20, dex: 15, owned: true },
  { id: 'k_615', name: "しびくらベス", color: 'yellow', cost: 180, hp: 199, mp: 34, str: 55, def: 168, atkMag: 32, healMag: 32, speed: 19, dex: 29, owned: true },
  { id: 'k_616', name: "チョコのせきぞう", color: 'yellow', cost: 155, hp: 195, mp: 33, str: 53, def: 164, atkMag: 30, healMag: 30, speed: 19, dex: 29, owned: true },
  { id: 'k_617', name: "だいおうクジラ", color: 'yellow', cost: 152, hp: 172, mp: 70, str: 80, def: 109, atkMag: 46, healMag: 80, speed: 19, dex: 63, owned: true },
  { id: 'k_618', name: "クイーンモーモン", color: 'green', cost: 62, hp: 75, mp: 78, str: 30, def: 23, atkMag: 13, healMag: 47, speed: 19, dex: 28, owned: true },
  { id: 'k_619', name: "トンブレロ", color: 'purple', cost: 41, hp: 42, mp: 54, str: 13, def: 13, atkMag: 27, healMag: 6, speed: 19, dex: 25, owned: true },
  { id: 'k_620', name: "ベビーマジシャン", color: 'purple', cost: 35, hp: 44, mp: 56, str: 13, def: 13, atkMag: 28, healMag: 6, speed: 19, dex: 26, owned: true },
  { id: 'k_621', name: "メラリザード", color: 'red', cost: 17, hp: 24, mp: 7, str: 16, def: 10, atkMag: 4, healMag: 4, speed: 19, dex: 24, owned: true },
  { id: 'k_622', name: "リビングデッド", color: 'yellow', cost: 167, hp: 185, mp: 31, str: 51, def: 156, atkMag: 29, healMag: 29, speed: 18, dex: 28, owned: true },
  { id: 'k_623', name: "アンデッドマン", color: 'yellow', cost: 159, hp: 189, mp: 32, str: 52, def: 159, atkMag: 29, healMag: 29, speed: 18, dex: 29, owned: true },
  { id: 'k_624', name: "ゆうれい船", color: 'yellow', cost: 125, hp: 178, mp: 30, str: 48, def: 149, atkMag: 27, healMag: 27, speed: 18, dex: 28, owned: true },
  { id: 'k_625', name: "ミケまどう", color: 'purple', cost: 32, hp: 40, mp: 52, str: 12, def: 12, atkMag: 25, healMag: 6, speed: 18, dex: 24, owned: true },
  { id: 'k_626', name: "メタルエンゼル", color: 'yellow', cost: 131, hp: 169, mp: 29, str: 46, def: 141, atkMag: 26, healMag: 26, speed: 17, dex: 26, owned: true },
  { id: 'k_627', name: "ミズデーモン", color: 'green', cost: 77, hp: 40, mp: 80, str: 39, def: 22, atkMag: 43, healMag: 92, speed: 17, dex: 36, owned: true },
  { id: 'k_628', name: "じごくのドアボーイ", color: 'yellow', cost: 122, hp: 159, mp: 27, str: 43, def: 133, atkMag: 24, healMag: 24, speed: 16, dex: 25, owned: true },
  { id: 'k_629', name: "クロコダイン(覚醒)", color: 'yellow', cost: 122, hp: 164, mp: 28, str: 58, def: 124, atkMag: 25, healMag: 25, speed: 16, dex: 25, grade: 'S+', owned: true },
  { id: 'k_630', name: "デスマシーン", color: 'yellow', cost: 101, hp: 152, mp: 25, str: 41, def: 127, atkMag: 23, healMag: 23, speed: 16, dex: 25, owned: true },
  { id: 'k_631', name: "デスマシーンRR", color: 'red', cost: 101, hp: 152, mp: 25, str: 41, def: 127, atkMag: 23, healMag: 23, speed: 16, dex: 25, owned: true },
  { id: 'k_632', name: "やかんのまじん", color: 'yellow', cost: 96, hp: 145, mp: 24, str: 40, def: 121, atkMag: 23, healMag: 23, speed: 16, dex: 24, owned: true },
  { id: 'k_633', name: "かっちゅうアリ", color: 'yellow', cost: 72, hp: 74, mp: 31, str: 37, def: 39, atkMag: 15, healMag: 11, speed: 16, dex: 10, owned: true },
  { id: 'k_634', name: "スライムコロネ", color: 'yellow', cost: 70, hp: 73, mp: 30, str: 37, def: 39, atkMag: 15, healMag: 11, speed: 16, dex: 10, owned: true },
  { id: 'k_635', name: "キングレオ", color: 'yellow', cost: 47, hp: 80, mp: 31, str: 38, def: 41, atkMag: 15, healMag: 10, speed: 16, dex: 9, owned: true },
  { id: 'k_636', name: "つかいま", color: 'purple', cost: 39, hp: 17, mp: 42, str: 12, def: 7, atkMag: 39, healMag: 13, speed: 16, dex: 37, owned: true },
  { id: 'k_637', name: "とらおとこ", color: 'yellow', cost: 35, hp: 28, mp: 10, str: 39, def: 16, atkMag: 10, healMag: 6, speed: 16, dex: 3, owned: true },
  { id: 'k_638', name: "ぶちスライム", color: 'blue', cost: 17, hp: 16, mp: 11, str: 9, def: 8, atkMag: 4, healMag: 5, speed: 16, dex: 12, owned: true },
  { id: 'k_639', name: "リザードファッツ", color: 'yellow', cost: 168, hp: 152, mp: 82, str: 150, def: 88, atkMag: 27, healMag: 54, speed: 15, dex: 37, owned: true },
  { id: 'k_640', name: "かげのきし", color: 'yellow', cost: 140, hp: 156, mp: 26, str: 43, def: 131, atkMag: 25, healMag: 25, speed: 15, dex: 24, owned: true },
  { id: 'k_641', name: "フラワーゾンビ", color: 'green', cost: 92, hp: 55, mp: 59, str: 15, def: 32, atkMag: 51, healMag: 102, speed: 15, dex: 34, owned: true },
  { id: 'k_642', name: "リザードマン", color: 'yellow', cost: 68, hp: 71, mp: 29, str: 36, def: 38, atkMag: 14, healMag: 10, speed: 15, dex: 9, owned: true },
  { id: 'k_643', name: "ガチャコッコ", color: 'green', cost: 48, hp: 62, mp: 64, str: 23, def: 18, atkMag: 10, healMag: 38, speed: 15, dex: 22, owned: true },
  { id: 'k_644', name: "さくらボンボン", color: 'yellow', cost: 39, hp: 26, mp: 10, str: 36, def: 15, atkMag: 9, healMag: 6, speed: 15, dex: 3, owned: true },
  { id: 'k_645', name: "どくイモムシ", color: 'green', cost: 35, hp: 32, mp: 32, str: 14, def: 15, atkMag: 10, healMag: 24, speed: 15, dex: 14, owned: true },
  { id: 'k_646', name: "メタルブラザーズ", color: 'green', cost: 29, hp: 32, mp: 31, str: 14, def: 15, atkMag: 9, healMag: 23, speed: 15, dex: 14, owned: true },
  { id: 'k_647', name: "ねこまどう", color: 'purple', cost: 21, hp: 19, mp: 23, str: 6, def: 9, atkMag: 14, healMag: 5, speed: 15, dex: 13, owned: true },
  { id: 'k_648', name: "ドロル", color: 'blue', cost: 15, hp: 14, mp: 10, str: 8, def: 7, atkMag: 4, healMag: 5, speed: 15, dex: 11, owned: true },
  { id: 'k_649', name: "記念大王スライム1.5", color: 'blue', cost: 15, hp: 15, mp: 15, str: 15, def: 15, atkMag: 15, healMag: 15, speed: 15, dex: 15, owned: true },
  { id: 'k_650', name: "ブラウニー", color: 'yellow', cost: 48, hp: 55, mp: 22, str: 27, def: 28, atkMag: 10, healMag: 7, speed: 11, dex: 6, owned: true },
  { id: 'k_651', name: "テラノライナー", color: 'yellow', cost: 39, hp: 55, mp: 21, str: 26, def: 27, atkMag: 10, healMag: 8, speed: 11, dex: 6, owned: true },
  { id: 'k_652', name: "スライムプディング", color: 'yellow', cost: 174, hp: 207, mp: 83, str: 125, def: 139, atkMag: 55, healMag: 55, speed: 10, dex: 75, owned: true },
  { id: 'k_653', name: "ギガパレス", color: 'red', cost: 140, hp: 157, mp: 67, str: 99, def: 69, atkMag: 18, healMag: 18, speed: 10, dex: 87, owned: true },
  { id: 'k_654', name: "スライムナイト", color: 'yellow', cost: 39, hp: 55, mp: 21, str: 26, def: 27, atkMag: 10, healMag: 7, speed: 10, dex: 6, owned: true },
  { id: 'k_655', name: "ハロウィンゴースト", color: 'yellow', cost: 39, hp: 46, mp: 17, str: 22, def: 23, atkMag: 10, healMag: 8, speed: 10, dex: 8, owned: true },
  { id: 'k_656', name: "からくり兵", color: 'yellow', cost: 36, hp: 57, mp: 21, str: 27, def: 28, atkMag: 10, healMag: 6, speed: 10, dex: 6, owned: true },
  { id: 'k_657', name: "マーブルン", color: 'green', cost: 32, hp: 42, mp: 44, str: 15, def: 12, atkMag: 6, healMag: 26, speed: 10, dex: 15, owned: true },
  { id: 'k_658', name: "どろにんぎょう", color: 'green', cost: 21, hp: 22, mp: 22, str: 9, def: 10, atkMag: 7, healMag: 16, speed: 10, dex: 9, owned: true },
  { id: 'k_659', name: "まどうし", color: 'green', cost: 20, hp: 20, mp: 20, str: 8, def: 10, atkMag: 6, healMag: 15, speed: 10, dex: 9, owned: true },
  { id: 'k_660', name: "記念大王スライム", color: 'blue', cost: 10, hp: 10, mp: 10, str: 10, def: 10, atkMag: 10, healMag: 10, speed: 10, dex: 10, owned: true },
  { id: 'k_661', name: "ビッグハット", color: 'green', cost: 26, hp: 34, mp: 36, str: 12, def: 10, atkMag: 6, healMag: 21, speed: 9, dex: 12, owned: true },
  { id: 'k_662', name: "ギガデーモン", color: 'purple', cost: 69, hp: 96, mp: 51, str: 34, def: 86, atkMag: 19, healMag: 14, speed: 8, dex: 13, owned: true },
  { id: 'k_663', name: "たてまじん", color: 'yellow', cost: 63, hp: 75, mp: 24, str: 28, def: 66, atkMag: 15, healMag: 11, speed: 8, dex: 10, owned: true },
  { id: 'k_664', name: "よろいのきし", color: 'yellow', cost: 51, hp: 50, mp: 15, str: 63, def: 32, atkMag: 15, healMag: 10, speed: 8, dex: 5, owned: true },
  { id: 'k_665', name: "しびれくらげ", color: 'yellow', cost: 35, hp: 41, mp: 15, str: 20, def: 20, atkMag: 7, healMag: 5, speed: 8, dex: 4, owned: true },
  { id: 'k_666', name: "トロル", color: 'yellow', cost: 24, hp: 44, mp: 15, str: 20, def: 21, atkMag: 8, healMag: 5, speed: 8, dex: 4, owned: true },
  { id: 'k_667', name: "おおさそり", color: 'red', cost: 11, hp: 10, mp: 4, str: 7, def: 5, atkMag: 3, healMag: 3, speed: 8, dex: 10, owned: true },
  { id: 'k_668', name: "ファーラット", color: 'red', cost: 11, hp: 11, mp: 4, str: 7, def: 5, atkMag: 2, healMag: 2, speed: 8, dex: 10, owned: true },
  { id: 'k_669', name: "リリパット", color: 'red', cost: 8, hp: 12, mp: 4, str: 7, def: 2, atkMag: 1, healMag: 1, speed: 8, dex: 8, owned: true },
  { id: 'k_670', name: "ひとくいサーベル", color: 'yellow', cost: 30, hp: 36, mp: 13, str: 17, def: 18, atkMag: 6, healMag: 4, speed: 7, dex: 5, owned: true },
  { id: 'k_671', name: "くさった死体", color: 'yellow', cost: 26, hp: 31, mp: 11, str: 14, def: 15, atkMag: 5, healMag: 3, speed: 7, dex: 4, owned: true },
  { id: 'k_672', name: "スライムかがみもち", color: 'purple', cost: 17, hp: 8, mp: 19, str: 5, def: 3, atkMag: 17, healMag: 5, speed: 7, dex: 16, owned: true },
  { id: 'k_673', name: "アギロゴス", color: 'yellow', cost: 179, hp: 211, mp: 86, str: 139, def: 132, atkMag: 57, healMag: 57, speed: 6, dex: 76, owned: true },
  { id: 'k_674', name: "いびつ世界の幻竜(覚醒)", color: 'white', cost: 167, hp: 144, mp: 144, str: 136, def: 136, atkMag: 136, healMag: 136, speed: 136, dex: 114, grade: 'S+', owned: true }
];
