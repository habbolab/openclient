var InterpolateLevelUpper = class InterpolateLevelUpper extends AbstractLevelUpConfig {
  static {
    __name(this, "InterpolateLevelUpper");
  }
  xpToLevel;
  _maxedProgressInfo;
  constructor(map) {
    super();
    this.xpToLevel = InterpolateLevelUpper.generateTree(map);
    this._maxedProgressInfo = this.findProgressInfoForMax();
  }
  xpForLevel(level) {
    if (level <= 1) return 0;
    let lastXp = 0;
    for (let xp of this.xpToLevel.getKeys()) {
      let value = this.xpToLevel.getValue(xp);
      if (value === level) return xp;
      if (value > level) {
        let lowerEntryKey = this.getLowerEntryKey(xp);
        let lowerLevel = lowerEntryKey == null ? 1 : this.xpToLevel.getValue(lowerEntryKey);
        let lowerXp = lowerEntryKey ?? 0;
        let levelSpan = value - lowerLevel;
        let xpPerLevel = (xp - lowerXp) / levelSpan;
        let levelOffset = level - lowerLevel;
        return lowerXp + ((xpPerLevel * levelOffset) | 0);
      }
      lastXp = xp;
    }
    return lastXp;
  }
  get maxLevel() {
    return this._maxedProgressInfo.currentLevel | 0;
  }
  get maxXp() {
    return this._maxedProgressInfo.currentLevelXp;
  }
  currentLevel(xp) {
    return this.findProgressInfo(xp).currentLevel | 0;
  }
  totalXpRequired(xp) {
    let progressInfo = this.findProgressInfo(xp);
    return progressInfo.nextLevelXp - progressInfo.currentLevelXp;
  }
  progress(xp) {
    let progressInfo = this.findProgressInfo(xp);
    return progressInfo.currentXp - progressInfo.currentLevelXp;
  }
  progressPercentage(xp) {
    let progressInfo = this.findProgressInfo(xp);
    let levelXpSpan = progressInfo.nextLevelXp - progressInfo.currentLevelXp;
    return (((progressInfo.currentXp - progressInfo.currentLevelXp) / levelXpSpan) * 100) | 0;
  }
  xpRemaining(xp) {
    let progressInfo = this.findProgressInfo(xp);
    return progressInfo.nextLevelXp - progressInfo.currentXp;
  }
  isMaxed(xp) {
    return this.findProgressInfo(xp).isMaxed;
  }
  findProgressInfoForMax() {
    if (this.xpToLevel.length === 0) return new LevelUpProgressInfo(1, 1, 0, 0, 0, true);
    let lastXpKey = this.lastEntryKey();
    let maxLevel = Number(this.xpToLevel.getValue(lastXpKey));
    let maxXp = Number(lastXpKey);
    return new LevelUpProgressInfo(maxLevel, maxLevel, maxXp, maxXp, maxXp, true);
  }
  findProgressInfo(xp) {
    xp = this.boundedValue(xp);
    let floorKey = this.floorEntryKey(xp);
    let ceilingKey = this.ceilingEntryKey(xp + 1);
    if (ceilingKey == null) return this._maxedProgressInfo;
    let floorLevel = floorKey == null ? 1 : Number(this.xpToLevel.getValue(floorKey));
    let floorXp = floorKey == null ? 0 : Number(floorKey);
    let ceilingLevel = Number(this.xpToLevel.getValue(ceilingKey));
    let ceilingXp = Number(ceilingKey);
    let levelSpan = ceilingLevel - floorLevel;
    let xpPerLevel = (ceilingXp - floorXp) / levelSpan;
    let xpIntoSpan = xp - floorXp;
    let levelOffset = Math.min(Math.max((xpIntoSpan / xpPerLevel) | 0, 0), levelSpan - 1);
    let currentLevel = floorLevel + levelOffset;
    let currentLevelXp = floorXp + ((xpPerLevel * levelOffset) | 0);
    let nextLevel = -1;
    let nextLevelXp = -1;
    let searching = true;
    let canAdvance = true;
    for (; searching;) {
      searching = false;
      if (levelOffset === levelSpan - 1) {
        nextLevel = ceilingLevel;
        nextLevelXp = ceilingXp;
      } else {
        nextLevel = floorLevel + levelOffset + 1;
        nextLevelXp = floorXp + ((xpPerLevel * (levelOffset + 1)) | 0);
        if (canAdvance && xpIntoSpan + floorXp >= nextLevelXp) {
          levelOffset++;
          currentLevel = floorLevel + levelOffset;
          currentLevelXp = floorXp + ((xpPerLevel * levelOffset) | 0);
          searching = true;
          canAdvance = false;
        }
      }
    }
    return new LevelUpProgressInfo(currentLevel, nextLevel, currentLevelXp, xp, nextLevelXp, false);
  }
  static generateTree(map) {
    let habboMap = new HabboMap();
    for (let key of map.getKeys()) {
      let value = map.getValue(key);
      habboMap.add(value, key);
    }
    return habboMap;
  }
  getLowerEntryKey(limit) {
    let best = null;
    for (let key of this.xpToLevel.getKeys())
      if (key < limit && (best == null || key > best)) {
        best = key;
      }
    return best;
  }
  floorEntryKey(limit) {
    let best = null;
    for (let key of this.xpToLevel.getKeys())
      if (key <= limit && (best == null || key > best)) {
        best = key;
      }
    return best;
  }
  ceilingEntryKey(limit) {
    let best = null;
    for (let key of this.xpToLevel.getKeys())
      if (key >= limit && (best == null || key < best)) {
        best = key;
      }
    return best;
  }
  lastEntryKey() {
    let best = null;
    for (let key of this.xpToLevel.getKeys())
      if (best == null || key > best) {
        best = key;
      }
    return best;
  }
};
var LevelUpProgressInfo = class {
  constructor(currentLevel, nextLevel, currentLevelXp, currentXp, nextLevelXp, isMaxed) {
    this.currentLevel = currentLevel;
    this.nextLevel = nextLevel;
    this.currentLevelXp = currentLevelXp;
    this.currentXp = currentXp;
    this.nextLevelXp = nextLevelXp;
    this.isMaxed = isMaxed;
  }
  static {
    __name(this, "LevelUpProgressInfo");
  }
};
