var RewardTrackPrizeTrackView = class RewardTrackPrizeTrackView {
  constructor(
    controller,
    track,
    content,
    pointIndicatorContainer,
    mainProgressBarWindow,
    prizeTemplate,
    premiumPrizeTemplate,
    pointIndicatorTemplate,
    previousButton,
    helpBubbleBtnOk,
    previousUnclaimedIndicator,
    nextUnclaimedIndicator,
  ) {
    this._controller = controller;
    this._track = track;
    this._content = content;
    this._pointIndicatorContainer = pointIndicatorContainer;
    this._mainProgressBarWindow = mainProgressBarWindow;
    this._prizeTemplate = prizeTemplate;
    this._premiumPrizeTemplate = premiumPrizeTemplate;
    this._pointIndicatorTemplate = pointIndicatorTemplate;
    this._previousButton = previousButton;
    this._helpBubbleBtnOk = helpBubbleBtnOk;
    this._previousUnclaimedIndicator = previousUnclaimedIndicator;
    this._nextUnclaimedIndicator = nextUnclaimedIndicator;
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
  refresh(animate, showCurrentPage) {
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
    if (showCurrentPage) {
      this._pageIndex = this._layout.pageForPoints(this._track.points);
    }
    this._pageIndex = Math.max(0, Math.min(this._layout.pageCount - 1, this._pageIndex));
    this.refreshPage(animate);
  }
  pointsUpdated(animate) {
    this.refreshPrizeStates();
    this.refreshPointIndicators();
    this._progressBar.refreshByX(this._layout.xForPoints(this._track.points, this._pageIndex), animate);
    this.refreshUnclaimedIndicators();
  }
  prizeClaimed(rewardTrackPrize) {
    let prizeView = this.getPrizeView(rewardTrackPrize);
    if (prizeView !== null) {
      prizeView.refreshState();
    } else {
      this.refreshPrizeStates();
    }
    this.refreshUnclaimedIndicators();
  }
  premiumUpdated(animate) {
    this.pointsUpdated(animate);
  }
  update(deltaMs) {
    this._progressBar.update(deltaMs);
  }
  buildPageData() {
    this._freePagePrizes = this.createPrizePageData();
    this._premiumPagePrizes = this.createPrizePageData();
    this._pagePointValues = this.createPointPageData();
    let seenPointValuesByPage = [];
    for (let i = 0; i < this._layout.pageCount; i++) seenPointValuesByPage.push(new Map());
    for (let prize of this._track.prizes) {
      let pageIndex = this._layout.pageForPoints(prize.requiredPoints);
      (prize.premium ? this._premiumPagePrizes : this._freePagePrizes)[pageIndex].push(prize);
      if (!seenPointValuesByPage[pageIndex].get(prize.requiredPoints)) {
        seenPointValuesByPage[pageIndex].set(prize.requiredPoints, true);
        this._pagePointValues[pageIndex].push(prize.requiredPoints);
      }
    }
  }
  createPrizePageData() {
    let pages = [];
    for (let i = 0; i < this._layout.pageCount; i++) pages.push([]);
    return pages;
  }
  createPointPageData() {
    let pages = [];
    for (let i = 0; i < this._layout.pageCount; i++) pages.push([]);
    return pages;
  }
  ensurePrizeSlots(slots, template, count) {
    for (; slots.length < count;) {
      let rewardTrackPrizeView = new RewardTrackPrizeView(template);
      rewardTrackPrizeView.window.visible = false;
      this._content.addChild(rewardTrackPrizeView.window);
      slots.push(rewardTrackPrizeView);
      this._allPrizeViews.push(rewardTrackPrizeView);
    }
  }
  ensurePointIndicatorSlots(count) {
    for (; this._pointIndicatorSlots.length < count;) {
      let rewardTrackPointIndicatorView = new RewardTrackPointIndicatorView(this._pointIndicatorTemplate);
      rewardTrackPointIndicatorView.window.visible = false;
      this._pointIndicatorContainer.addChild(rewardTrackPointIndicatorView.window);
      this._pointIndicatorSlots.push(rewardTrackPointIndicatorView);
    }
  }
  refreshPage(animate) {
    this.refreshPrizeSlots(this._freePrizeSlots, this._freePagePrizes[this._pageIndex]);
    this.refreshPrizeSlots(this._premiumPrizeSlots, this._premiumPagePrizes[this._pageIndex]);
    this.refreshPointIndicatorSlots(this._pagePointValues[this._pageIndex]);
    this._progressBar.refreshByX(this._layout.xForPoints(this._track.points, this._pageIndex), animate);
    this.refreshNavigation();
  }
  refreshPrizeSlots(slots, prizes) {
    for (let i = 0; i < slots.length; i++) {
      let prizeView = slots[i];
      if (i >= prizes.length) prizeView.clear();
      else {
        let prize = prizes[i];
        prizeView.initialize(this._controller, this._track, prize);
        let centerX = this._layout.xForPoints(prize.requiredPoints, this._pageIndex);
        prizeView.window.x = Math.round(centerX - prizeView.window.width / 2);
        prizeView.window.visible = true;
      }
    }
  }
  refreshPointIndicatorSlots(pointValues) {
    for (let i = 0; i < this._pointIndicatorSlots.length; i++) {
      let indicatorView = this._pointIndicatorSlots[i];
      if (i >= pointValues.length) indicatorView.clear();
      else {
        indicatorView.initialize(this._track, pointValues[i]);
        let centerX = this._layout.xForPoints(pointValues[i], this._pageIndex);
        indicatorView.window.x = Math.round(centerX - indicatorView.window.width / 2);
        indicatorView.window.visible = true;
      }
    }
  }
  maxPrizeCount(pages) {
    let maxCount = 0;
    for (let pagePrizes of pages) maxCount = Math.max(maxCount, pagePrizes.length);
    return maxCount;
  }
  maxPointIndicatorCount() {
    let maxCount = 0;
    for (let pointValues of this._pagePointValues) maxCount = Math.max(maxCount, pointValues.length);
    return maxCount;
  }
  refreshPrizeStates() {
    for (let prizeView of this._allPrizeViews)
      if (prizeView.prize !== null) {
        prizeView.refreshState();
      }
  }
  refreshPointIndicators() {
    for (let indicatorView of this._pointIndicatorSlots) indicatorView.refreshAvailability();
  }
  getPrizeView(rewardTrackPrize) {
    for (let prizeView of this._allPrizeViews) if (prizeView.prize === rewardTrackPrize) return prizeView;
    return null;
  }
  refreshNavigation() {
    WindowUtils.disableSection(this._previousButton, this._pageIndex <= 0);
    WindowUtils.disableSection(this._helpBubbleBtnOk, this._pageIndex >= this._layout.pageCount - 1);
    this.refreshUnclaimedIndicators();
  }
  refreshUnclaimedIndicators() {
    let previousCount = 0;
    let nextCount = 0;
    for (let prize of this._track.prizes)
      if (!(!prize.isClaimable(this._track) || this.isPrizeVisibleOnPage(prize, this._pageIndex))) {
        if (this._layout.pageForPoints(prize.requiredPoints) < this._pageIndex) {
          previousCount++;
        } else {
          nextCount++;
        }
      }
    this.setUnclaimedIndicator(this._previousUnclaimedIndicator, this.previousUnclaimedCountText, previousCount);
    this.setUnclaimedIndicator(this._nextUnclaimedIndicator, this.nextUnclaimedCountText, nextCount);
  }
  isPrizeVisibleOnPage(rewardTrackPrize, pageIndex) {
    return (
      (rewardTrackPrize.premium ? this._premiumPagePrizes[pageIndex] : this._freePagePrizes[pageIndex]).indexOf(
        rewardTrackPrize,
      ) >= 0
    );
  }
  setUnclaimedIndicator(indicator, textWindow, count) {
    indicator.visible = count > 0;
    if (count > 0) {
      textWindow.text = String(count);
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
      for (let prizeView of this._allPrizeViews) prizeView.dispose();
      for (let indicatorSlot of this._pointIndicatorSlots) indicatorSlot.dispose();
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
