var RewardTrackPrizeView = class RewardTrackPrizeView {
  static {
    __name(this, "RewardTrackPrizeView");
  }
  static QUANTITY_ICON_SHIFT_Y = 3;
  _controller = null;
  _track = null;
  _prize = null;
  _window;
  _productIconBaseY;
  _disposed = false;
  constructor(template) {
    this._window = template.clone();
    this._productIconBaseY = Math.trunc(this.productIcon.y);
    this.clickRegion.addEventListener(WindowMouseEvent.CLICK, this._onClick);
  }
  initialize(controller, track, prize) {
    this._controller = controller;
    this._track = track;
    this._prize = prize;
    this.refresh();
  }
  refresh() {
    this.productIcon.widget.productInfo = new RewardTrackRewardDisplayWrapper(this._prize);
    this.quantityContainer.visible = this._prize.rewardAmount > 1;
    this.quantityText.text = String(this._prize.rewardAmount);
    this.productIcon.y =
      this._prize.rewardAmount > 1
        ? this._productIconBaseY - RewardTrackPrizeView.QUANTITY_ICON_SHIFT_Y
        : this._productIconBaseY;
    this.refreshState();
  }
  refreshState() {
    this.claimedIcon.visible = this._prize.claimed;
    this.lockedIcon.visible = this._prize.isPremiumLocked(this._track);
    if (this._prize.claimed) {
      this.clickRegion.toolTipCaption = "${reward_track.rewards.reward_tooltip.claimed}";
    } else {
      if (this._prize.isPremiumLocked(this._track)) {
        this.clickRegion.toolTipCaption = "${reward_track.rewards.reward_tooltip.premium}";
      } else {
        if (this._prize.isAvailable(this._track)) {
          this.clickRegion.toolTipCaption = "${reward_track.rewards.reward_tooltip.claim}";
        } else {
          this.clickRegion.toolTipCaption = "${reward_track.rewards.reward_tooltip.not_enough_points}";
        }
      }
    }
    WindowUtils.disableSection(this._window, !this._prize.hasEnoughPoints(this._track), 0.75);
  }
  clear() {
    this._controller = null;
    this._track = null;
    this._prize = null;
    this._window.visible = false;
  }
  _onClick = __name(() => {
    if (!(this._prize === null || this._prize.claimed)) {
      if (this._prize.isPremiumLocked(this._track)) {
        this._controller.openPremiumPurchaseConfirmation(this._track);
        return;
      }
      if (this._prize.isClaimable(this._track)) {
        this._controller.claimPrize(this._track.id, this._prize.id);
      }
    }
  }, "_onClick");
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      if (this._window.parent !== null) {
        this._window.parent.removeChild(this._window);
      }
      this.clickRegion.removeEventListener(WindowMouseEvent.CLICK, this._onClick);
      this._window.dispose();
      this._window = null;
      this._controller = null;
      this._track = null;
      this._prize = null;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get window() {
    return this._window;
  }
  get prize() {
    return this._prize;
  }
  get clickRegion() {
    return this._window.findChildByName("click_region");
  }
  get productIcon() {
    return this._window.findChildByName("product_icon");
  }
  get quantityContainer() {
    return this._window.findChildByName("quantity_container");
  }
  get quantityText() {
    return this.quantityContainer.getChildAt(0);
  }
  get lockedIcon() {
    return this._window.findChildByName("locked_icon");
  }
  get claimedIcon() {
    return this._window.findChildByName("claimed_icon");
  }
};
