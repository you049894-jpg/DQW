// ドラクエウォーク こころ最適組み合わせ探索エンジン（枝刈り付き分枝限定法・白こころ倍率＆こころ道込み最適化対応）

const KokoroSolver = (() => {
  const EPS = 1e-7;

  const PRIMARY_COLOR_STAT = {
    red: 'str',
    yellow: 'def',
    purple: 'atkMag',
    green: 'healMag',
    blue: 'speed'
  };

  const STAT_SHORT_LABEL = {
    hp: 'HP',
    mp: 'MP',
    str: '力',
    def: '守',
    atkMag: '攻魔',
    healMag: '回魔',
    speed: '素早',
    dex: '器用'
  };

  function isWhiteKokoro(kokoro) {
    return Boolean(kokoro && kokoro.color === 'white' && !kokoro.color2);
  }

  // 覚醒前後の同一モンスター判定用のベース名（末尾の(覚醒)を除去＋ゾーマ/ハーゴン覚醒前後の同一化）
  function getKokoroBaseName(kokoro) {
    if (!kokoro) return '';
    if (kokoro.id === 'k_169' || kokoro.id === 'k_233') return 'ハーゴン';
    if (kokoro.id === 'k_098' || kokoro.id === 'k_278') return 'ゾーマ';
    const raw = String(kokoro.name || '')
      .trim()
      .replace(/[\(（]覚醒[\)）]$/, '')
      .trim();
    if (raw.includes('ハーゴン') && !raw.includes('きし')) return 'ハーゴン';
    if (raw.includes('ゾーマ')) return 'ゾーマ';
    return raw;
  }

  // 特級職における白いこころのステータス別上昇倍率（小数点以下切り上げ）
  function getWhiteKokoroMultipliers(slotColors) {
    const mults = { hp: 1, mp: 1, str: 1, def: 1, atkMag: 1, healMag: 1, speed: 1, dex: 1 };
    if (!slotColors || slotColors.length === 0) return mults;

    if (slotColors.length === 1) {
      const c = slotColors[0];
      if (c === 'rainbow' || c === 'white') {
        for (const k in mults) mults[k] = 1.15;
      } else if (PRIMARY_COLOR_STAT[c]) {
        mults[PRIMARY_COLOR_STAT[c]] = 2.0;
      }
      return mults;
    }

    // 複合枠（2色枠）
    if (slotColors.includes('rainbow')) {
      for (const k in mults) mults[k] = 1.15;
      return mults;
    }

    const hasWhite = slotColors.includes('white');
    if (hasWhite) {
      for (const k in mults) mults[k] = 1.15;
    }
    for (let i = 0; i < slotColors.length; i++) {
      const stat = PRIMARY_COLOR_STAT[slotColors[i]];
      if (stat) {
        mults[stat] = Math.round((mults[stat] + 0.5) * 100) / 100;
      }
    }
    return mults;
  }

  function getWhiteBonusSummary(slotColors) {
    if (!slotColors || slotColors.length === 0) return '';
    if (slotColors.length === 1) {
      const c = slotColors[0];
      if (c === 'rainbow' || c === 'white') return '全×1.15';
      if (c === 'black') return '倍率なし';
      if (PRIMARY_COLOR_STAT[c]) return `${STAT_SHORT_LABEL[PRIMARY_COLOR_STAT[c]]}×2`;
      return '';
    }
    if (slotColors.includes('rainbow')) return '全×1.15';
    const hasWhite = slotColors.includes('white');
    const primaries = slotColors.filter(c => PRIMARY_COLOR_STAT[c]).map(c => STAT_SHORT_LABEL[PRIMARY_COLOR_STAT[c]]);
    if (hasWhite && primaries.length) {
      return `${primaries.join('・')}×1.65/他1.15`;
    }
    if (primaries.length) {
      return `${primaries.join('・')}×1.5`;
    }
    return hasWhite ? '全×1.15' : '倍率なし';
  }

  function isSingleColorMatch(kokoroColor, slotColors) {
    if (!kokoroColor) return false;
    if (kokoroColor === 'rainbow') return true;
    if (slotColors.includes(kokoroColor)) return true;
    if (slotColors.includes('rainbow') && NORMAL_COLORS.includes(kokoroColor)) return true;
    return false;
  }

  function isSlotMatch(kokoroOrColor, slotColors, color2 = '') {
    if (typeof kokoroOrColor === 'object' && kokoroOrColor !== null) {
      if (isWhiteKokoro(kokoroOrColor)) {
        // 白いこころは黒単色枠以外すべて倍率効果あり
        return !(slotColors.length === 1 && slotColors[0] === 'black');
      }
      return isSingleColorMatch(kokoroOrColor.color, slotColors) ||
             isSingleColorMatch(kokoroOrColor.color2, slotColors);
    }
    return isSingleColorMatch(kokoroOrColor, slotColors) ||
           isSingleColorMatch(color2, slotColors);
  }

  function applyBonus(value, matched, bonusRate) {
    if (!matched) return value;
    return Math.ceil(value * bonusRate - EPS);
  }

  function getPlusSoulBonus(kokoro, statKey) {
    if (!kokoro.plusSoul) return 0;
    if (typeof kokoro.plusSoul === 'number') return kokoro.plusSoul;
    return kokoro.plusSoul[statKey] || 0;
  }

  function calcEffectiveStatRaw(kokoro, statKey, matched, bonusRate, slotColors = null) {
    const base = (kokoro[statKey] || 0) + ((kokoro.oiKakusei && kokoro.oiKakusei[statKey]) || 0);
    const plus = getPlusSoulBonus(kokoro, statKey);
    if (slotColors && isWhiteKokoro(kokoro)) {
      const mult = getWhiteKokoroMultipliers(slotColors)[statKey] || 1;
      return Math.round((base * mult + plus) * 1000) / 1000;
    }
    const mult = matched ? bonusRate : 1;
    return Math.round((base * mult + plus) * 1000) / 1000;
  }

  function calcEffectiveStat(kokoro, statKey, matched, bonusRate, slotColors = null) {
    return Math.ceil(calcEffectiveStatRaw(kokoro, statKey, matched, bonusRate, slotColors) - EPS);
  }

  function calcTargetValueRaw(kokoro, targetKeys, matched, bonusRate, slotColors = null) {
    let sum = 0;
    for (let i = 0; i < targetKeys.length; i++) {
      sum += calcEffectiveStatRaw(kokoro, targetKeys[i], matched, bonusRate, slotColors);
    }
    return Math.round(sum * 1000) / 1000;
  }

  function calcTargetValue(kokoro, targetKeys, matched, bonusRate, slotColors = null) {
    let sum = 0;
    for (let i = 0; i < targetKeys.length; i++) {
      sum += calcEffectiveStat(kokoro, targetKeys[i], matched, bonusRate, slotColors);
    }
    return sum;
  }

  function calcFinalSpeed(nonKokoroSpeed, kokoroSpeedSum, speedPct) {
    const raw = nonKokoroSpeed + kokoroSpeedSum;
    if (!speedPct) return raw;
    const factor = Math.max(0.01, 1 + speedPct / 100);
    return Math.floor(raw * factor + EPS);
  }

  function calcRequiredKokoroSpeedRange(nonKokoroSpeedMin, nonKokoroSpeedMax, speedPct, minTotalSpeed, maxTotalSpeed) {
    const factor = Math.max(0.01, 1 + (speedPct || 0) / 100);
    let reqMin = -Infinity;
    let reqMax = Infinity;

    if (minTotalSpeed !== null && minTotalSpeed !== undefined && !Number.isNaN(minTotalSpeed)) {
      // 最速のこころ道を使っても下限に届くための最小こころ素早さ
      reqMin = Math.floor(minTotalSpeed / factor - nonKokoroSpeedMax) - 1;
    }
    if (maxTotalSpeed !== null && maxTotalSpeed !== undefined && !Number.isNaN(maxTotalSpeed)) {
      // 最遅のこころ道を使っても上限以内に収まるための最大こころ素早さ
      reqMax = Math.ceil(maxTotalSpeed / factor - nonKokoroSpeedMin) + 1;
    }
    return { reqMin, reqMax };
  }

  function calcFullStats(comboItems, slots, bonusRate) {
    const totals = {
      cost: 0,
      hp: 0,
      mp: 0,
      str: 0,
      def: 0,
      atkMag: 0,
      healMag: 0,
      speed: 0,
      dex: 0
    };
    const statKeys = ['hp', 'mp', 'str', 'def', 'atkMag', 'healMag', 'speed', 'dex'];
    for (let s = 0; s < comboItems.length; s++) {
      const { kokoro, matched } = comboItems[s];
      const slotColors = slots ? slots[s] : null;
      totals.cost += kokoro.cost || 0;
      for (let i = 0; i < statKeys.length; i++) {
        const key = statKeys[i];
        totals[key] += calcEffectiveStat(kokoro, key, matched, bonusRate, slotColors);
      }
    }
    return totals;
  }

  /**
   * 最適こころ4枠（＋こころ道ルート）の組み合わせを探索する
   * @param {Object} params
   * @returns {Object} { results, elapsedMs, evaluatedNodes, truncated, candidateCount, error }
   */
  function solve(params) {
    const startTime = performance.now();
    const {
      kokoros,
      slots,
      bonusRate = 1.3,
      nonKokoroSpeed = 0,
      baseNonKokoroSpeed = null, // こころ道・心珠抜きの非こころ素早さ
      kokorodoOptions = null,    // [{ stats, speed, targetStat, choices, label }, ...] (speed昇順)
      shinjuConfig = null,       // { enabled, normalCount, hargonCount, zomaCount }
      speedPct = 0,
      minTotalSpeed = null,
      maxTotalSpeed = null,
      targetStatKey = 'str',
      maxCost = null,
      ignoreCostBonus = false,
      pinnedIds = [],
      excludedIds = [],
      topK = 10,
      maxNodes = 20000000,
      maxTimeMs = 2000
    } = params;

    const statMeta = STAT_META[targetStatKey] || STAT_META.str;
    const targetKeys = statMeta.keys;
    const isTargetSpeed = (targetStatKey === 'speed');
    const pinnedSet = new Set(pinnedIds);
    const excludedSet = new Set(excludedIds);

    if (pinnedSet.size > 4) {
      return {
        results: [],
        elapsedMs: 0,
        evaluatedNodes: 0,
        truncated: false,
        candidateCount: 0,
        error: '固定するこころは4つ以下にしてください。'
      };
    }

    const candidates = kokoros.filter(k => {
      if (excludedSet.has(k.id)) return false;
      if (pinnedSet.has(k.id)) return true;
      return k.owned !== false;
    });

    if (candidates.length < 4) {
      return {
        results: [],
        elapsedMs: 0,
        evaluatedNodes: 0,
        truncated: false,
        candidateCount: candidates.length,
        error: '条件に合うこころが4つ未満です。所持設定や除外設定を確認してください。'
      };
    }

    const candidateIdSet = new Set(candidates.map(k => k.id));
    const pinnedBaseNames = new Set();
    for (const pid of pinnedSet) {
      if (!candidateIdSet.has(pid)) {
        return {
          results: [],
          elapsedMs: 0,
          evaluatedNodes: 0,
          truncated: false,
          candidateCount: candidates.length,
          error: '固定指定されたこころが除外されているか、存在しません。'
        };
      }
      const pk = candidates.find(k => k.id === pid);
      const bName = getKokoroBaseName(pk);
      if (bName && pinnedBaseNames.has(bName)) {
        return {
          results: [],
          elapsedMs: 0,
          evaluatedNodes: 0,
          truncated: false,
          candidateCount: candidates.length,
          error: `「${bName}」の覚醒前後など、同一名のこころを同時に固定することはできません。`
        };
      }
      if (bName) pinnedBaseNames.add(bName);
    }

    // 覚醒前後の同一名こころを同時装着不可にするためのグループID割り当て
    const baseNameToGroup = new Map();
    const candidateGroupIdx = candidates.map(k => {
      const bName = getKokoroBaseName(k) || k.id;
      if (!baseNameToGroup.has(bName)) {
        baseNameToGroup.set(bName, baseNameToGroup.size);
      }
      return baseNameToGroup.get(bName);
    });
    const totalGroups = baseNameToGroup.size;

    // こころ道候補リストの準備
    const kdList = (kokorodoOptions && kokorodoOptions.length)
      ? kokorodoOptions
      : [{
          stats: { hp: 0, mp: 0, str: 0, def: 0, atkMag: 0, healMag: 0, speed: 0, dex: 0 },
          speed: 0,
          targetStat: 0,
          choices: {},
          label: ''
        }];
    const baseNoKd = (baseNonKokoroSpeed !== null && baseNonKokoroSpeed !== undefined)
      ? baseNonKokoroSpeed
      : nonKokoroSpeed;

    let minKdSpeed = Infinity;
    let maxKdSpeed = -Infinity;
    let maxKdTarget = -Infinity;
    for (let i = 0; i < kdList.length; i++) {
      if (kdList[i].speed < minKdSpeed) minKdSpeed = kdList[i].speed;
      if (kdList[i].speed > maxKdSpeed) maxKdSpeed = kdList[i].speed;
      if (kdList[i].targetStat > maxKdTarget) maxKdTarget = kdList[i].targetStat;
    }

    // 心珠2枠候補テーブル（0:なし, 1:ハーゴンペア, 2:ゾーマペア, 3:両方）
    const sjCfg = shinjuConfig || { enabled: false };
    const shinjuTable = [
      buildShinjuOptions(sjCfg, false, false),
      buildShinjuOptions(sjCfg, true, false),
      buildShinjuOptions(sjCfg, false, true),
      buildShinjuOptions(sjCfg, true, true)
    ];
    const shinjuMaxSpd = shinjuTable.map(list => list[list.length - 1].speed);

    let candPairMask = 0;
    for (let i = 0; i < candidates.length; i++) {
      candPairMask |= getShinjuPairMask(candidates[i]);
    }
    const canEverHargon = sjCfg.enabled && (candPairMask & 3) !== 0 && (Number(sjCfg.hargonCount ?? 1) > 0);
    const canEverZoma   = sjCfg.enabled && (candPairMask & 12) !== 0 && (Number(sjCfg.zomaCount ?? 2) > 0);

    function getMaxPossibleShinjuSpeed(curPairMask, remSlots) {
      if (!sjCfg.enabled) return 0;
      const needH = (curPairMask & 3) !== 0 ? 0 : 1;
      const needZ = (curPairMask & 12) !== 0 ? 0 : 1;
      const canH = canEverHargon && needH <= remSlots;
      const canZ = canEverZoma && needZ <= remSlots;
      if (canH && canZ && (needH + needZ) <= remSlots) return shinjuMaxSpd[3];
      if (canH && canZ) return Math.max(shinjuMaxSpd[1], shinjuMaxSpd[2]);
      if (canH) return shinjuMaxSpd[1];
      if (canZ) return shinjuMaxSpd[2];
      return shinjuMaxSpd[0];
    }

    // こころ道最大時の「こころ4枠＋心珠」必要下限 / こころ道最小時の「こころ4枠」上限
    const { reqMin: reqMinWithKd, reqMax } = calcRequiredKokoroSpeedRange(
      baseNoKd + minKdSpeed,
      baseNoKd + maxKdSpeed,
      speedPct,
      minTotalSpeed,
      maxTotalSpeed
    );

    const hasMinSpeed = minTotalSpeed !== null && minTotalSpeed !== undefined && !Number.isNaN(minTotalSpeed);
    const hasMaxSpeed = maxTotalSpeed !== null && maxTotalSpeed !== undefined && !Number.isNaN(maxTotalSpeed);
    const hasMaxCost = maxCost !== null && maxCost !== undefined && !Number.isNaN(maxCost) && maxCost > 0;

    // 各スロットごとの前計算リストを作成（effTarget降順、同値ならeffSpeed降順）
    const slotLists = [];
    const slotKeys = slots.map(sc => [...sc].sort().join(','));
    const sameAsPrevSlot = [false, false, false, false];

    for (let s = 0; s < 4; s++) {
      if (s > 0 && slotKeys[s] === slotKeys[s - 1]) {
        sameAsPrevSlot[s] = true;
      }
      const sc = slots[s];
      const list = candidates.map((k, idx) => {
        const matched = isSlotMatch(k, sc);
        const effSpeed = calcEffectiveStat(k, 'speed', matched, bonusRate, sc);
        const effTarget = calcTargetValue(k, targetKeys, matched, bonusRate, sc);
        const costBonus = ignoreCostBonus ? 0 : (typeof getKokoroCostBonus === 'function' ? getKokoroCostBonus(k) : 4);
        const rawCost = k.cost || 0;
        return {
          idx,
          groupIdx: candidateGroupIdx[idx],
          id: k.id,
          kokoro: k,
          matched,
          effSpeed,
          effTarget,
          cost: rawCost,
          costBonus,
          netCost: rawCost - costBonus,
          pairMask: getShinjuPairMask(k),
          isPinned: pinnedSet.has(k.id)
        };
      });
      list.sort((a, b) => {
        if (b.effTarget !== a.effTarget) return b.effTarget - a.effTarget;
        if (b.effSpeed !== a.effSpeed) return b.effSpeed - a.effSpeed;
        return a.netCost - b.netCost;
      });
      slotLists.push(list);
    }

    // ==================== 厳密枝刈り用：コスト予算別DP ＆ 事前候補圧縮 ====================
    let minItemNetCost = Infinity;
    for (let s = 0; s < 4; s++) {
      const list = slotLists[s];
      for (let i = 0; i < list.length; i++) {
        if (list[i].netCost < minItemNetCost) minItemNetCost = list[i].netCost;
      }
    }
    const costOffset = minItemNetCost < 0 ? -minItemNetCost : 0;
    const maxB = hasMaxCost ? (maxCost + 4 * costOffset) : 0;
    const useBudgetDp = hasMaxCost && maxB >= 0 && maxB <= 2600;

    function buildParetoSteps(list, valueProp) {
      const bestAtCost = new Float64Array(maxB + 1);
      bestAtCost.fill(-Infinity);
      for (let i = 0; i < list.length; i++) {
        const c = list[i].netCost + costOffset;
        if (c >= 0 && c <= maxB && list[i][valueProp] > bestAtCost[c]) {
          bestAtCost[c] = list[i][valueProp];
        }
      }
      const steps = [];
      let bestSoFar = -Infinity;
      for (let c = 0; c <= maxB; c++) {
        if (bestAtCost[c] > bestSoFar) {
          bestSoFar = bestAtCost[c];
          steps.push([c, bestSoFar]);
        }
      }
      return steps;
    }

    function buildMultiSlotDp(slotIndices, valueProp) {
      let dp = new Float64Array(maxB + 1);
      for (let k = 0; k < slotIndices.length; k++) {
        const steps = buildParetoSteps(slotLists[slotIndices[k]], valueProp);
        const next = new Float64Array(maxB + 1);
        next.fill(-Infinity);
        for (let p = 0; p < steps.length; p++) {
          const c = steps[p][0];
          const v = steps[p][1];
          for (let b = c; b <= maxB; b++) {
            const prev = dp[b - c];
            if (prev > -Infinity) {
              const cand = prev + v;
              if (cand > next[b]) next[b] = cand;
            }
          }
        }
        dp = next;
      }
      return dp;
    }

    // 最適化1: 到達不可能な候補をスロットごとに厳密除去（コスト＋すばやさ下限の同時判定）
    if (useBudgetDp) {
      const other3Spd = [];
      for (let s = 0; s < 4; s++) {
        const others = [0, 1, 2, 3].filter(idx => idx !== s);
        other3Spd[s] = buildMultiSlotDp(others, 'effSpeed');
      }
      for (let s = 0; s < 4; s++) {
        const dpOther = other3Spd[s];
        slotLists[s] = slotLists[s].filter(item => {
          if (item.isPinned) return true;
          const remB = (maxCost - item.netCost) + 3 * costOffset;
          if (remB < 0) return false;
          const cappedB = remB > maxB ? maxB : remB;
          const maxOtherSpd = dpOther[cappedB];
          if (maxOtherSpd === -Infinity) return false;
          if (hasMinSpeed) {
            const maxSj = getMaxPossibleShinjuSpeed(item.pairMask, 3);
            if (Math.ceil(item.effSpeed + maxOtherSpd - EPS) + maxSj < reqMinWithKd) {
              return false;
            }
          }
          return true;
        });
      }
    } else if (hasMinSpeed) {
      const rawMaxSpd = slotLists.map(list => {
        let m = -Infinity;
        for (let i = 0; i < list.length; i++) if (list[i].effSpeed > m) m = list[i].effSpeed;
        return m;
      });
      for (let s = 0; s < 4; s++) {
        const otherSum = rawMaxSpd[0] + rawMaxSpd[1] + rawMaxSpd[2] + rawMaxSpd[3] - rawMaxSpd[s];
        slotLists[s] = slotLists[s].filter(item => {
          if (item.isPinned) return true;
          const maxSj = getMaxPossibleShinjuSpeed(item.pairMask, 3);
          return Math.ceil(item.effSpeed + otherSum - EPS) + maxSj >= reqMinWithKd;
        });
      }
    }

    // 最適化2: 厳密パレート層プルーニング（目標上限なし時、別モンスター(4+topK)個以上に全軸で劣る候補を除去）
    if (!hasMaxSpeed) {
      const domLimit = 4 + topK;
      for (let s = 0; s < 4; s++) {
        const list = slotLists[s];
        const kept = [];
        for (let i = 0; i < list.length; i++) {
          const item = list[i];
          if (item.isPinned || item.pairMask !== 0) {
            kept.push(item);
            continue;
          }
          const domGroups = new Set();
          for (let j = 0; j < kept.length; j++) {
            const kItem = kept[j];
            if (kItem.groupIdx === item.groupIdx) continue;
            // kept は effTarget 降順なので kItem.effTarget >= item.effTarget は保証済み
            if (kItem.effSpeed + EPS >= item.effSpeed && (!hasMaxCost || kItem.netCost <= item.netCost)) {
              domGroups.add(kItem.groupIdx);
              if (domGroups.size >= domLimit) break;
            }
          }
          if (domGroups.size < domLimit) {
            kept.push(item);
          }
        }
        slotLists[s] = kept;
      }
    }

    // いずれかのスロット候補が空になった場合は解なし
    for (let s = 0; s < 4; s++) {
      if (slotLists[s].length === 0) {
        const elapsedMs = Math.round((performance.now() - startTime) * 10) / 10;
        return { results: [], elapsedMs, evaluatedNodes: 0, truncated: false, candidateCount: candidates.length, error: null };
      }
    }

    // 絞り込み後のスロットリストで残りスロットの上界・下界（およびコスト予算別DP）を作成
    const maxSlotTarget = [0, 0, 0, 0];
    const maxSlotSpeed = [0, 0, 0, 0];
    const minSlotSpeed = [Infinity, Infinity, Infinity, Infinity];
    const minSlotCost = [Infinity, Infinity, Infinity, Infinity];

    for (let s = 0; s < 4; s++) {
      const list = slotLists[s];
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        if (item.effTarget > maxSlotTarget[s]) maxSlotTarget[s] = item.effTarget;
        if (item.effSpeed > maxSlotSpeed[s]) maxSlotSpeed[s] = item.effSpeed;
        if (item.effSpeed < minSlotSpeed[s]) minSlotSpeed[s] = item.effSpeed;
        if (item.netCost < minSlotCost[s]) minSlotCost[s] = item.netCost;
      }
    }

    const maxRemTarget = [0, 0, 0, 0, 0];
    const maxRemSpeed = [0, 0, 0, 0, 0];
    const minRemSpeed = [0, 0, 0, 0, 0];
    const minRemCost = [0, 0, 0, 0, 0];
    for (let s = 3; s >= 0; s--) {
      maxRemTarget[s] = maxRemTarget[s + 1] + maxSlotTarget[s];
      maxRemSpeed[s] = maxRemSpeed[s + 1] + maxSlotSpeed[s];
      minRemSpeed[s] = minRemSpeed[s + 1] + minSlotSpeed[s];
      minRemCost[s] = minRemCost[s + 1] + minSlotCost[s];
    }

    // 残りスロット(s..3)のコスト予算別 最大すばやさ / 最大目標ステ DPテーブル
    let dpRemSpd = null;
    let dpRemTgt = null;
    if (useBudgetDp) {
      dpRemSpd = new Array(5);
      dpRemTgt = new Array(5);
      dpRemSpd[4] = new Float64Array(maxB + 1);
      dpRemTgt[4] = new Float64Array(maxB + 1);
      for (let s = 3; s >= 0; s--) {
        const spdSteps = buildParetoSteps(slotLists[s], 'effSpeed');
        const tgtSteps = buildParetoSteps(slotLists[s], 'effTarget');
        const nextSpd = new Float64Array(maxB + 1);
        const nextTgt = new Float64Array(maxB + 1);
        nextSpd.fill(-Infinity);
        nextTgt.fill(-Infinity);
        const prevSpd = dpRemSpd[s + 1];
        const prevTgt = dpRemTgt[s + 1];
        for (let p = 0; p < spdSteps.length; p++) {
          const c = spdSteps[p][0];
          const v = spdSteps[p][1];
          for (let b = c; b <= maxB; b++) {
            if (prevSpd[b - c] > -Infinity && prevSpd[b - c] + v > nextSpd[b]) {
              nextSpd[b] = prevSpd[b - c] + v;
            }
          }
        }
        for (let p = 0; p < tgtSteps.length; p++) {
          const c = tgtSteps[p][0];
          const v = tgtSteps[p][1];
          for (let b = c; b <= maxB; b++) {
            if (prevTgt[b - c] > -Infinity && prevTgt[b - c] + v > nextTgt[b]) {
              nextTgt[b] = prevTgt[b - c] + v;
            }
          }
        }
        dpRemSpd[s] = nextSpd;
        dpRemTgt[s] = nextTgt;
      }
    }

    const bestBySet = new Map();
    let rankedList = [];
    let thresholdTarget = -Infinity;

    function compareResult(a, b) {
      if (b.targetTotal !== a.targetTotal) return b.targetTotal - a.targetTotal;
      if (!isTargetSpeed && b.shinju.freeSlots !== a.shinju.freeSlots) {
        return b.shinju.freeSlots - a.shinju.freeSlots;
      }
      if (b.finalSpeed !== a.finalSpeed) return b.finalSpeed - a.finalSpeed;
      if (b.kokoroSpeedSum !== a.kokoroSpeedSum) return b.kokoroSpeedSum - a.kokoroSpeedSum;
      return a.costTotal - b.costTotal;
    }

    function tryAddSolution(chosen, kokoroTargetTotal, kokoroSpeedSum, netCostTotal, curPairMask) {
      const hasHargonPair = (curPairMask & 3) !== 0;
      const hasZomaPair = (curPairMask & 12) !== 0;
      const sjList = shinjuTable[(hasHargonPair ? 1 : 0) + (hasZomaPair ? 2 : 0)];

      let bestKd = null;
      let bestSj = null;
      let bestFinalSpeed = -Infinity;
      let bestTotalTarget = -Infinity;

      for (let i = 0; i < kdList.length; i++) {
        const kd = kdList[i];
        const basePlusKd = baseNoKd + kd.speed;
        for (let j = 0; j < sjList.length; j++) {
          const sj = sjList[j];
          const fs = calcFinalSpeed(basePlusKd + sj.speed, kokoroSpeedSum, speedPct);
          if (hasMinSpeed && fs < minTotalSpeed) continue;
          if (hasMaxSpeed && fs > maxTotalSpeed) continue;
          const totTarget = kokoroTargetTotal + kd.targetStat + (isTargetSpeed ? sj.speed : 0);
          let isBetter = false;
          if (!bestKd) {
            isBetter = true;
          } else if (totTarget !== bestTotalTarget) {
            isBetter = totTarget > bestTotalTarget;
          } else if (!isTargetSpeed && sj.freeSlots !== bestSj.freeSlots) {
            isBetter = sj.freeSlots > bestSj.freeSlots;
          } else if (fs !== bestFinalSpeed) {
            isBetter = fs > bestFinalSpeed;
          }
          if (isBetter) {
            bestKd = kd;
            bestSj = sj;
            bestFinalSpeed = fs;
            bestTotalTarget = totTarget;
          }
        }
      }

      if (!bestKd) return;

      const rawCostTotal = chosen[0].cost + chosen[1].cost + chosen[2].cost + chosen[3].cost;
      const costBonusTotal = chosen[0].costBonus + chosen[1].costBonus + chosen[2].costBonus + chosen[3].costBonus;

      const sortedIds = [chosen[0].id, chosen[1].id, chosen[2].id, chosen[3].id].sort();
      const setKey = sortedIds[0] + '|' + sortedIds[1] + '|' + sortedIds[2] + '|' + sortedIds[3];

      const candidate = {
        setKey,
        items: [chosen[0], chosen[1], chosen[2], chosen[3]],
        kd: bestKd,
        shinju: bestSj,
        hasHargonPair,
        hasZomaPair,
        kokoroTargetTotal,
        targetTotal: bestTotalTarget,
        kokoroSpeedSum,
        finalSpeed: bestFinalSpeed,
        costTotal: rawCostTotal,
        costBonusTotal,
        netCostTotal
      };

      const existing = bestBySet.get(setKey);
      if (existing) {
        if (compareResult(candidate, existing) < 0) {
          bestBySet.set(setKey, candidate);
          rebuildRanked();
        }
        return;
      }

      if (rankedList.length < topK || compareResult(candidate, rankedList[rankedList.length - 1]) < 0) {
        bestBySet.set(setKey, candidate);
        rebuildRanked();
      }
    }

    function rebuildRanked() {
      rankedList = Array.from(bestBySet.values()).sort(compareResult);
      if (rankedList.length > topK) {
        const removed = rankedList.splice(topK);
        for (let i = 0; i < removed.length; i++) {
          bestBySet.delete(removed[i].setKey);
        }
      }
      if (rankedList.length >= topK) {
        thresholdTarget = rankedList[rankedList.length - 1].targetTotal;
      }
    }

    const used = new Uint8Array(candidates.length);
    const usedGroup = new Uint8Array(totalGroups);
    const chosen = [null, null, null, null];
    const chosenPos = [0, 0, 0, 0];
    const totalPinned = pinnedSet.size;
    let evaluatedNodes = 0;
    let truncated = false;

    function dfs(s, curTarget, curSpeed, curCost, placedPinned, curPairMask) {
      if (truncated) return;

      if (s === 4) {
        if (placedPinned < totalPinned) return;
        tryAddSolution(chosen, curTarget, curSpeed, curCost, curPairMask);
        return;
      }

      const remSlots = 4 - s;
      const remPinnedNeeded = totalPinned - placedPinned;
      if (remPinnedNeeded > remSlots) return;

      const maxSjSpd = getMaxPossibleShinjuSpeed(curPairMask, remSlots);
      const extraTargetBound = maxKdTarget + (isTargetSpeed ? maxSjSpd : 0);

      let remTgtBound = maxRemTarget[s];
      let remSpdBound = maxRemSpeed[s];
      if (useBudgetDp) {
        const remB = (maxCost - curCost) + remSlots * costOffset;
        if (remB < 0) return;
        const cappedB = remB > maxB ? maxB : remB;
        remSpdBound = dpRemSpd[s][cappedB];
        if (remSpdBound === -Infinity) return;
        remTgtBound = dpRemTgt[s][cappedB];
      }

      if (curTarget + remTgtBound + extraTargetBound < thresholdTarget) return;
      if (hasMinSpeed && curSpeed + remSpdBound + maxSjSpd < reqMinWithKd) return;
      if (hasMaxSpeed && curSpeed + minRemSpeed[s] > reqMax) return;
      if (hasMaxCost && curCost + minRemCost[s] > maxCost) return;

      const list = slotLists[s];
      const len = list.length;
      const startI = sameAsPrevSlot[s] ? chosenPos[s - 1] + 1 : 0;
      const mustPickPinned = remPinnedNeeded === remSlots;

      for (let i = startI; i < len; i++) {
        evaluatedNodes++;
        if (evaluatedNodes > maxNodes || ((evaluatedNodes & 8191) === 0 && (performance.now() - startTime) > maxTimeMs)) {
          truncated = true;
          return;
        }

        const item = list[i];

        if (curTarget + item.effTarget + maxRemTarget[s + 1] + extraTargetBound < thresholdTarget) {
          break;
        }

        if (used[item.idx] || usedGroup[item.groupIdx]) continue;
        if (mustPickPinned && !item.isPinned) continue;

        const nextCost = curCost + item.netCost;
        if (hasMaxCost && nextCost + minRemCost[s + 1] > maxCost) continue;

        const nextPairMask = curPairMask | item.pairMask;
        const nextMaxSjSpd = getMaxPossibleShinjuSpeed(nextPairMask, remSlots - 1);
        const nextSpeed = curSpeed + item.effSpeed;

        if (useBudgetDp) {
          const nextRemB = (maxCost - nextCost) + (remSlots - 1) * costOffset;
          if (nextRemB < 0) continue;
          const nextCappedB = nextRemB > maxB ? maxB : nextRemB;
          const nextRemSpd = dpRemSpd[s + 1][nextCappedB];
          if (nextRemSpd === -Infinity) continue;
          if (hasMinSpeed && nextSpeed + nextRemSpd + nextMaxSjSpd < reqMinWithKd) continue;
          const nextRemTgt = dpRemTgt[s + 1][nextCappedB];
          if (curTarget + item.effTarget + nextRemTgt + extraTargetBound < thresholdTarget) continue;
        } else {
          if (hasMinSpeed && nextSpeed + maxRemSpeed[s + 1] + nextMaxSjSpd < reqMinWithKd) continue;
        }
        if (hasMaxSpeed && nextSpeed + minRemSpeed[s + 1] > reqMax) continue;

        used[item.idx] = 1;
        usedGroup[item.groupIdx] = 1;
        chosen[s] = item;
        chosenPos[s] = i;

        dfs(
          s + 1,
          curTarget + item.effTarget,
          nextSpeed,
          nextCost,
          placedPinned + (item.isPinned ? 1 : 0),
          nextPairMask
        );

        used[item.idx] = 0;
        usedGroup[item.groupIdx] = 0;
        if (truncated) return;
      }
    }

    dfs(0, 0, 0, 0, 0, 0);

    const statKeys8 = ['hp', 'mp', 'str', 'def', 'atkMag', 'healMag', 'speed', 'dex'];
    const results = rankedList.map((r, rankIdx) => {
      const fullStats = calcFullStats(r.items, slots, bonusRate);
      const kdStats = (r.kd && r.kd.stats) ? r.kd.stats : { hp: 0, mp: 0, str: 0, def: 0, atkMag: 0, healMag: 0, speed: 0, dex: 0 };
      const combinedStats = { cost: fullStats.cost };
      for (let i = 0; i < statKeys8.length; i++) {
        const k = statKeys8[i];
        combinedStats[k] = (fullStats[k] || 0) + (kdStats[k] || 0);
      }
      return {
        rank: rankIdx + 1,
        targetTotal: r.targetTotal,
        kokoroTargetTotal: r.kokoroTargetTotal,
        kokoroSpeedSum: r.kokoroSpeedSum,
        finalSpeed: r.finalSpeed,
        costTotal: r.costTotal,
        costBonusTotal: r.costBonusTotal,
        effectiveMaxCost: hasMaxCost ? (maxCost + r.costBonusTotal) : null,
        fullStats,
        kokorodo: r.kd,
        shinju: r.shinju,
        hasHargonPair: r.hasHargonPair,
        hasZomaPair: r.hasZomaPair,
        combinedStats,
        slots: r.items.map((it, sIdx) => ({
          slotIndex: sIdx,
          slotColors: slots[sIdx],
          kokoro: it.kokoro,
          matched: it.matched,
          isWhite: isWhiteKokoro(it.kokoro),
          whiteBonusLabel: isWhiteKokoro(it.kokoro) ? getWhiteBonusSummary(slots[sIdx]) : '',
          effSpeed: it.effSpeed,
          effTarget: it.effTarget
        }))
      };
    });

    const elapsedMs = Math.round((performance.now() - startTime) * 10) / 10;
    return {
      results,
      elapsedMs,
      evaluatedNodes,
      truncated,
      candidateCount: candidates.length,
      error: null
    };
  }

  return {
    isWhiteKokoro,
    getWhiteKokoroMultipliers,
    getWhiteBonusSummary,
    isSlotMatch,
    applyBonus,
    calcEffectiveStat,
    calcTargetValue,
    calcFinalSpeed,
    calcFullStats,
    solve
  };
})();
