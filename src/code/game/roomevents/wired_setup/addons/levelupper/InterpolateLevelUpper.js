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
  xpForLevel(e) {
    if (e <= 1) return 0;
    let t = 0;
    for (let r of this.xpToLevel.getKeys()) {
      let value = this.xpToLevel.getValue(r);
      if (value === e) return r;
      if (value > e) {
        let lowerEntryKey = this.getLowerEntryKey(r);
        let o = lowerEntryKey == null ? 1 : this.xpToLevel.getValue(lowerEntryKey);
        let d = lowerEntryKey ?? 0;
        let c = value - o;
        let l = (r - d) / c;
        let b = e - o;
        return d + ((l * b) | 0);
      }
      t = r;
    }
    return t;
  }
  get maxLevel() {
    return this._maxedProgressInfo.currentLevel | 0;
  }
  get maxXp() {
    return this._maxedProgressInfo.currentLevelXp;
  }
  currentLevel(e) {
    return this.findProgressInfo(e).currentLevel | 0;
  }
  totalXpRequired(e) {
    let progressInfo = this.findProgressInfo(e);
    return progressInfo.nextLevelXp - progressInfo.currentLevelXp;
  }
  progress(e) {
    let progressInfo = this.findProgressInfo(e);
    return progressInfo.currentXp - progressInfo.currentLevelXp;
  }
  progressPercentage(e) {
    let progressInfo = this.findProgressInfo(e);
    let r = progressInfo.nextLevelXp - progressInfo.currentLevelXp;
    return (((progressInfo.currentXp - progressInfo.currentLevelXp) / r) * 100) | 0;
  }
  xpRemaining(e) {
    let progressInfo = this.findProgressInfo(e);
    return progressInfo.nextLevelXp - progressInfo.currentXp;
  }
  isMaxed(e) {
    return this.findProgressInfo(e).isMaxed;
  }
  findProgressInfoForMax() {
    if (this.xpToLevel.length === 0) return new LevelUpProgressInfo(1, 1, 0, 0, 0, true);
    let e = this.lastEntryKey();
    let t = Number(this.xpToLevel.getValue(e));
    let r = Number(e);
    return new LevelUpProgressInfo(t, t, r, r, r, true);
  }
  findProgressInfo(e) {
    e = this.boundedValue(e);
    let t = this.floorEntryKey(e);
    let r = this.ceilingEntryKey(e + 1);
    if (r == null) return this._maxedProgressInfo;
    let a = t == null ? 1 : Number(this.xpToLevel.getValue(t));
    let s = t == null ? 0 : Number(t);
    let o = Number(this.xpToLevel.getValue(r));
    let d = Number(r);
    let c = o - a;
    let l = (d - s) / c;
    let b = e - s;
    let _ = Math.min(Math.max((b / l) | 0, 0), c - 1);
    let u = a + _;
    let p = s + ((l * _) | 0);
    let m = -1;
    let v = -1;
    let w = true;
    let I = true;
    for (; w;) {
      w = false;
      if (_ === c - 1) {
        m = o;
        v = d;
      } else {
        m = a + _ + 1;
        v = s + ((l * (_ + 1)) | 0);
        if (I && b + s >= v) {
          _++;
          u = a + _;
          p = s + ((l * _) | 0);
          w = true;
          I = false;
        }
      }
    }
    return new LevelUpProgressInfo(u, m, p, e, v, false);
  }
  static generateTree(map) {
    let habboMap = new HabboMap();
    for (let r of map.getKeys()) {
      let value = map.getValue(r);
      habboMap.add(value, r);
    }
    return habboMap;
  }
  getLowerEntryKey(e) {
    let t = null;
    for (let r of this.xpToLevel.getKeys())
      if (r < e && (t == null || r > t)) {
        t = r;
      }
    return t;
  }
  floorEntryKey(e) {
    let t = null;
    for (let r of this.xpToLevel.getKeys())
      if (r <= e && (t == null || r > t)) {
        t = r;
      }
    return t;
  }
  ceilingEntryKey(e) {
    let t = null;
    for (let r of this.xpToLevel.getKeys())
      if (r >= e && (t == null || r < t)) {
        t = r;
      }
    return t;
  }
  lastEntryKey() {
    let e = null;
    for (let t of this.xpToLevel.getKeys())
      if (e == null || t > e) {
        e = t;
      }
    return e;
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
