var RewardTrackPrizeLayout = class RewardTrackPrizeLayout {
  static {
    __name(this, "RewardTrackPrizeLayout");
  }
  static PAGE_BOUNDARY_EPSILON = 1e-4;
  _visibleWidth = 0;
  _prizeWidth = 0;
  _prizeSpacing = 0;
  _firstPrizeCenterOffset = NaN;
  _zeroOffset = NaN;
  _pagePointSpan = 1;
  _distancePerPoint = 1;
  _pageCount = 1;
  _minRequiredPoints = 0;
  rebuild(rewardTrack, visibleWidth, prizeWidth, prizeSpacing) {
    this._visibleWidth = visibleWidth;
    this._prizeWidth = prizeWidth;
    this._prizeSpacing = prizeSpacing;
    this._firstPrizeCenterOffset = this._prizeWidth / 2 + this._prizeSpacing;
    this._minRequiredPoints = this.findMinRequiredPoints(rewardTrack.prizes);
    let s = this.findMinimumGap(rewardTrack.prizes);
    let maxRequiredPoints = this.findMaxRequiredPoints(rewardTrack.prizes);
    if (s <= 0) {
      s = Math.max(1, maxRequiredPoints);
    }
    this._distancePerPoint = (this._prizeWidth + this._prizeSpacing) / s;
    if (this._distancePerPoint <= 0) {
      this._distancePerPoint = 1;
    }
    this._pagePointSpan = this.calculatePagePointSpan(this._distancePerPoint, s);
    this._distancePerPoint = this.findMaxDistancePerPoint(this._distancePerPoint, this._pagePointSpan);
    this._zeroOffset = this.zeroOffsetFor(this._distancePerPoint);
    this._pageCount = this.calculatePageCount(rewardTrack.prizes);
  }
  xForPoints(e, t) {
    let r = Math.max(0, t * this._pagePointSpan);
    return this._zeroOffset + (e - r) * this._distancePerPoint;
  }
  pageForPoints(e) {
    return Math.max(0, Math.min(this._pageCount - 1, this.pageForPointSpan(e, this._pagePointSpan)));
  }
  calculatePageCount(e) {
    let t = 0;
    for (let r of e) t = Math.max(t, this.pageForPointSpan(r.requiredPoints, this._pagePointSpan));
    return Math.max(1, t + 1);
  }
  pageForPointSpan(e, t) {
    return e <= 0 ? 0 : Math.max(0, Math.ceil((e - RewardTrackPrizeLayout.PAGE_BOUNDARY_EPSILON) / t) - 1);
  }
  zeroOffsetFor(e) {
    return Math.max(0, this._firstPrizeCenterOffset - this._minRequiredPoints * e);
  }
  usableWidthFor(e) {
    return Math.max(1, this._visibleWidth - this._firstPrizeCenterOffset - this.zeroOffsetFor(e));
  }
  calculatePagePointSpan(e, t) {
    let r = Math.max(1, Math.floor(this.usableWidthFor(e) / e / t));
    return Math.max(1, r * t);
  }
  findMaxDistancePerPoint(e, t) {
    let r = e;
    let a = e;
    for (let s = 0; s < 32 && ((a *= 2), !!this.pagePointSpanFits(a, t)); s++) r = a;
    for (let i = 0; i < 24; i++) {
      let o = (r + a) / 2;
      if (this.pagePointSpanFits(o, t)) {
        r = o;
      } else {
        a = o;
      }
    }
    return r;
  }
  pagePointSpanFits(e, t) {
    return t * e <= this.usableWidthFor(e) + RewardTrackPrizeLayout.PAGE_BOUNDARY_EPSILON;
  }
  findMinimumGap(e) {
    let minimumGapForPremium = this.findMinimumGapForPremium(e, false);
    let minimumGapForPremium2 = this.findMinimumGapForPremium(e, true);
    return minimumGapForPremium <= 0
      ? minimumGapForPremium2
      : minimumGapForPremium2 <= 0
        ? minimumGapForPremium
        : Math.min(minimumGapForPremium, minimumGapForPremium2);
  }
  findMinimumGapForPremium(e, t) {
    let r = -1;
    let a = 0;
    for (let s of e)
      if (s.premium === t) {
        if (r !== -1) {
          let o = s.requiredPoints - r;
          if (o > 0 && (a === 0 || o < a)) {
            a = o;
          }
        }
        r = s.requiredPoints;
      }
    return a;
  }
  findMinRequiredPoints(e) {
    let t = -1;
    for (let r of e)
      if (t === -1 || r.requiredPoints < t) {
        t = r.requiredPoints;
      }
    return Math.max(0, t);
  }
  findMaxRequiredPoints(e) {
    let t = 0;
    for (let r of e) t = Math.max(t, r.requiredPoints);
    return t;
  }
  get pageCount() {
    return this._pageCount;
  }
  get distancePerPoint() {
    return this._distancePerPoint;
  }
};
