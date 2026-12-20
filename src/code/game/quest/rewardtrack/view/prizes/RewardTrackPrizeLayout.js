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
    let minimumGap = this.findMinimumGap(rewardTrack.prizes);
    let maxRequiredPoints = this.findMaxRequiredPoints(rewardTrack.prizes);
    if (minimumGap <= 0) {
      minimumGap = Math.max(1, maxRequiredPoints);
    }
    this._distancePerPoint = (this._prizeWidth + this._prizeSpacing) / minimumGap;
    if (this._distancePerPoint <= 0) {
      this._distancePerPoint = 1;
    }
    this._pagePointSpan = this.calculatePagePointSpan(this._distancePerPoint, minimumGap);
    this._distancePerPoint = this.findMaxDistancePerPoint(this._distancePerPoint, this._pagePointSpan);
    this._zeroOffset = this.zeroOffsetFor(this._distancePerPoint);
    this._pageCount = this.calculatePageCount(rewardTrack.prizes);
  }
  xForPoints(points, pageIndex) {
    let pageStartPoints = Math.max(0, pageIndex * this._pagePointSpan);
    return this._zeroOffset + (points - pageStartPoints) * this._distancePerPoint;
  }
  pageForPoints(points) {
    return Math.max(0, Math.min(this._pageCount - 1, this.pageForPointSpan(points, this._pagePointSpan)));
  }
  calculatePageCount(prizes) {
    let lastPage = 0;
    for (let prize of prizes)
      lastPage = Math.max(lastPage, this.pageForPointSpan(prize.requiredPoints, this._pagePointSpan));
    return Math.max(1, lastPage + 1);
  }
  pageForPointSpan(points, pagePointSpan) {
    return points <= 0
      ? 0
      : Math.max(0, Math.ceil((points - RewardTrackPrizeLayout.PAGE_BOUNDARY_EPSILON) / pagePointSpan) - 1);
  }
  zeroOffsetFor(distancePerPoint) {
    return Math.max(0, this._firstPrizeCenterOffset - this._minRequiredPoints * distancePerPoint);
  }
  usableWidthFor(distancePerPoint) {
    return Math.max(1, this._visibleWidth - this._firstPrizeCenterOffset - this.zeroOffsetFor(distancePerPoint));
  }
  calculatePagePointSpan(distancePerPoint, minimumGap) {
    let gapsPerPage = Math.max(1, Math.floor(this.usableWidthFor(distancePerPoint) / distancePerPoint / minimumGap));
    return Math.max(1, gapsPerPage * minimumGap);
  }
  findMaxDistancePerPoint(distancePerPoint, pagePointSpan) {
    let fittingDistance = distancePerPoint;
    let candidateDistance = distancePerPoint;
    for (
      let s = 0;
      s < 32 && ((candidateDistance *= 2), !!this.pagePointSpanFits(candidateDistance, pagePointSpan));
      s++
    )
      fittingDistance = candidateDistance;
    for (let i = 0; i < 24; i++) {
      let middleDistance = (fittingDistance + candidateDistance) / 2;
      if (this.pagePointSpanFits(middleDistance, pagePointSpan)) {
        fittingDistance = middleDistance;
      } else {
        candidateDistance = middleDistance;
      }
    }
    return fittingDistance;
  }
  pagePointSpanFits(distancePerPoint, pagePointSpan) {
    return (
      pagePointSpan * distancePerPoint <=
      this.usableWidthFor(distancePerPoint) + RewardTrackPrizeLayout.PAGE_BOUNDARY_EPSILON
    );
  }
  findMinimumGap(prizes) {
    let minimumGapForPremium = this.findMinimumGapForPremium(prizes, false);
    let minimumGapForPremium2 = this.findMinimumGapForPremium(prizes, true);
    return minimumGapForPremium <= 0
      ? minimumGapForPremium2
      : minimumGapForPremium2 <= 0
        ? minimumGapForPremium
        : Math.min(minimumGapForPremium, minimumGapForPremium2);
  }
  findMinimumGapForPremium(prizes, premium) {
    let previousRequiredPoints = -1;
    let minimumGap = 0;
    for (let prize of prizes)
      if (prize.premium === premium) {
        if (previousRequiredPoints !== -1) {
          let gap = prize.requiredPoints - previousRequiredPoints;
          if (gap > 0 && (minimumGap === 0 || gap < minimumGap)) {
            minimumGap = gap;
          }
        }
        previousRequiredPoints = prize.requiredPoints;
      }
    return minimumGap;
  }
  findMinRequiredPoints(prizes) {
    let minRequiredPoints = -1;
    for (let prize of prizes)
      if (minRequiredPoints === -1 || prize.requiredPoints < minRequiredPoints) {
        minRequiredPoints = prize.requiredPoints;
      }
    return Math.max(0, minRequiredPoints);
  }
  findMaxRequiredPoints(prizes) {
    let maxRequiredPoints = 0;
    for (let prize of prizes) maxRequiredPoints = Math.max(maxRequiredPoints, prize.requiredPoints);
    return maxRequiredPoints;
  }
  get pageCount() {
    return this._pageCount;
  }
  get distancePerPoint() {
    return this._distancePerPoint;
  }
};
