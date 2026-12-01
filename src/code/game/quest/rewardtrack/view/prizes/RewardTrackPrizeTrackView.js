var RewardTrackPrizeTrackView = class RewardTrackPrizeTrackView {
  constructor(e, t, r, a, s, o, d, c, f, l, b, _) {
    this._controller = e;
    this._track = t;
    this._content = r;
    this._pointIndicatorContainer = a;
    this._mainProgressBarWindow = s;
    this._prizeTemplate = o;
    this._premiumPrizeTemplate = d;
    this._pointIndicatorTemplate = c;
    this._previousButton = f;
    this._helpBubbleBtnOk = l;
    this._previousUnclaimedIndicator = b;
    this._nextUnclaimedIndicator = _;
    this._progressBar = new RewardTrackMainProgressBarView(this._mainProgressBarWindow);
    this._previousButton.addEventListener(WindowMouseEvent.CLICK, this.onPreviousClicked);
    this._helpBubbleBtnOk.addEventListener(WindowMouseEvent.CLICK, this.onNextClicked);
    this.refresh(false, true);
  }
  static {
    __name(this, "RewardTrackPrizeTrackView");
  }
  static MIN_PRIZE_SPACING = 15;
  _layout = new RewardTrackPrizeLayout();
  _progressBar;
  _freePrizeSlots = [];
  _premiumPrizeSlots = [];
  _allPrizeViews = [];
  _pointIndicatorSlots = [];
  _freePagePrizes = null;
  _premiumPagePrizes = null;
  _pagePointValues = null;
  _pageIndex = 0;
  _disposed = false;
  refresh(e, t) {
    this._layout.rebuild(
      this._track,
      this._content.width,
      this._prizeTemplate.width,
      RewardTrackPrizeTrackView.MIN_PRIZE_SPACING,
    );
    this.buildPageData();
    this.ensurePrizeSlots(this._freePrizeSlots, this._prizeTemplate, this.maxPrizeCount(this._freePagePrizes));
    this.ensurePrizeSlots(
      this._premiumPrizeSlots,
      this._premiumPrizeTemplate,
      this.maxPrizeCount(this._premiumPagePrizes),
    );
    this.ensurePointIndicatorSlots(this.maxPointIndicatorCount());
    if (t) {
      this._pageIndex = this._layout.pageForPoints(this._track.points);
    }
    this._pageIndex = Math.max(0, Math.min(this._layout.pageCount - 1, this._pageIndex));
    this.refreshPage(e);
  }
  pointsUpdated(e) {
    this.refreshPrizeStates();
    this.refreshPointIndicators();
    this._progressBar.refreshByX(this._layout.xForPoints(this._track.points, this._pageIndex), e);
    this.refreshUnclaimedIndicators();
  }
  prizeClaimed(e) {
    let t = this.getPrizeView(e);
    if (t !== null) {
      t.refreshState();
    } else {
      this.refreshPrizeStates();
    }
    this.refreshUnclaimedIndicators();
  }
  premiumUpdated(e) {
    this.pointsUpdated(e);
  }
  update(e) {
    this._progressBar.update(e);
  }
  buildPageData() {
    this._freePagePrizes = this.createPrizePageData();
    this._premiumPagePrizes = this.createPrizePageData();
    this._pagePointValues = this.createPointPageData();
    let e = [];
    for (let t = 0; t < this._layout.pageCount; t++) e.push(new Map());
    for (let t of this._track.prizes) {
      let r = this._layout.pageForPoints(t.requiredPoints);
      (t.premium ? this._premiumPagePrizes : this._freePagePrizes)[r].push(t);
      if (!e[r].get(t.requiredPoints)) {
        e[r].set(t.requiredPoints, true);
        this._pagePointValues[r].push(t.requiredPoints);
      }
    }
  }
  createPrizePageData() {
    let e = [];
    for (let t = 0; t < this._layout.pageCount; t++) e.push([]);
    return e;
  }
  createPointPageData() {
    let e = [];
    for (let t = 0; t < this._layout.pageCount; t++) e.push([]);
    return e;
  }
  ensurePrizeSlots(e, t, r) {
    for (; e.length < r;) {
      let a = new RewardTrackPrizeView(t);
      a.window.visible = false;
      this._content.addChild(a.window);
      e.push(a);
      this._allPrizeViews.push(a);
    }
  }
  ensurePointIndicatorSlots(e) {
    for (; this._pointIndicatorSlots.length < e;) {
      let t = new RewardTrackPointIndicatorView(this._pointIndicatorTemplate);
      t.window.visible = false;
      this._pointIndicatorContainer.addChild(t.window);
      this._pointIndicatorSlots.push(t);
    }
  }
  refreshPage(e) {
    this.refreshPrizeSlots(this._freePrizeSlots, this._freePagePrizes[this._pageIndex]);
    this.refreshPrizeSlots(this._premiumPrizeSlots, this._premiumPagePrizes[this._pageIndex]);
    this.refreshPointIndicatorSlots(this._pagePointValues[this._pageIndex]);
    this._progressBar.refreshByX(this._layout.xForPoints(this._track.points, this._pageIndex), e);
    this.refreshNavigation();
  }
  refreshPrizeSlots(e, t) {
    for (let r = 0; r < e.length; r++) {
      let a = e[r];
      if (r >= t.length) a.clear();
      else {
        let s = t[r];
        a.initialize(this._controller, this._track, s);
        let o = this._layout.xForPoints(s.requiredPoints, this._pageIndex);
        a.window.x = Math.round(o - a.window.width / 2);
        a.window.visible = true;
      }
    }
  }
  refreshPointIndicatorSlots(e) {
    for (let t = 0; t < this._pointIndicatorSlots.length; t++) {
      let r = this._pointIndicatorSlots[t];
      if (t >= e.length) r.clear();
      else {
        r.initialize(this._track, e[t]);
        let a = this._layout.xForPoints(e[t], this._pageIndex);
        r.window.x = Math.round(a - r.window.width / 2);
        r.window.visible = true;
      }
    }
  }
  maxPrizeCount(e) {
    let t = 0;
    for (let r of e) t = Math.max(t, r.length);
    return t;
  }
  maxPointIndicatorCount() {
    let e = 0;
    for (let t of this._pagePointValues) e = Math.max(e, t.length);
    return e;
  }
  refreshPrizeStates() {
    for (let e of this._allPrizeViews)
      if (e.prize !== null) {
        e.refreshState();
      }
  }
  refreshPointIndicators() {
    for (let e of this._pointIndicatorSlots) e.refreshAvailability();
  }
  getPrizeView(e) {
    for (let t of this._allPrizeViews) if (t.prize === e) return t;
    return null;
  }
  refreshNavigation() {
    WindowUtils.disableSection(this._previousButton, this._pageIndex <= 0);
    WindowUtils.disableSection(this._helpBubbleBtnOk, this._pageIndex >= this._layout.pageCount - 1);
    this.refreshUnclaimedIndicators();
  }
  refreshUnclaimedIndicators() {
    let e = 0;
    let t = 0;
    for (let r of this._track.prizes)
      if (!(!r.isClaimable(this._track) || this.isPrizeVisibleOnPage(r, this._pageIndex))) {
        if (this._layout.pageForPoints(r.requiredPoints) < this._pageIndex) {
          e++;
        } else {
          t++;
        }
      }
    this.setUnclaimedIndicator(this._previousUnclaimedIndicator, this.previousUnclaimedCountText, e);
    this.setUnclaimedIndicator(this._nextUnclaimedIndicator, this.nextUnclaimedCountText, t);
  }
  isPrizeVisibleOnPage(e, t) {
    return (e.premium ? this._premiumPagePrizes[t] : this._freePagePrizes[t]).indexOf(e) >= 0;
  }
  setUnclaimedIndicator(e, t, r) {
    e.visible = r > 0;
    if (r > 0) {
      t.text = String(r);
    }
  }
  onPreviousClicked = __name(() => {
    if (!(this._pageIndex <= 0)) {
      this._pageIndex--;
      this.refreshPage(false);
    }
  }, "onPreviousClicked");
  onNextClicked = __name(() => {
    if (!(this._pageIndex >= this._layout.pageCount - 1)) {
      this._pageIndex++;
      this.refreshPage(false);
    }
  }, "onNextClicked");
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._previousButton.removeEventListener(WindowMouseEvent.CLICK, this.onPreviousClicked);
      this._helpBubbleBtnOk.removeEventListener(WindowMouseEvent.CLICK, this.onNextClicked);
      for (let e of this._allPrizeViews) e.dispose();
      for (let e of this._pointIndicatorSlots) e.dispose();
      this._progressBar.dispose();
      this._freePrizeSlots = null;
      this._premiumPrizeSlots = null;
      this._allPrizeViews = null;
      this._pointIndicatorSlots = null;
      this._freePagePrizes = null;
      this._premiumPagePrizes = null;
      this._pagePointValues = null;
      this._progressBar = null;
      this._layout = null;
      this._controller = null;
      this._track = null;
      this._content = null;
      this._pointIndicatorContainer = null;
      this._mainProgressBarWindow = null;
      this._prizeTemplate = null;
      this._premiumPrizeTemplate = null;
      this._pointIndicatorTemplate = null;
      this._previousButton = null;
      this._helpBubbleBtnOk = null;
      this._previousUnclaimedIndicator = null;
      this._nextUnclaimedIndicator = null;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get previousUnclaimedCountText() {
    return this._previousUnclaimedIndicator.findChildByName("previous_unclaimed_count");
  }
  get nextUnclaimedCountText() {
    return this._nextUnclaimedIndicator.findChildByName("next_unclaimed_count");
  }
};
