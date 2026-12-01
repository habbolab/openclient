var HabbiconRewardPanelView = class {
  constructor(e, t, r) {
    this._controller = e;
    this._window = t;
    this._rewardTileClickCallback = r;
    this.rewardHabbicon.disposesBitmap = true;
    this.rewardActionButton.addEventListener(WindowMouseEvent.CLICK, this.onRewardClaimClicked);
    this.rewardBuyButton?.addEventListener(WindowMouseEvent.CLICK, this.onRewardBuyClicked);
    if (this._rewardTileClickCallback != null && this.rewardTile != null) {
      this._rewardTileWindow = this.rewardHabbiconFrame != null ? this.rewardHabbiconFrame : this.rewardHabbicon;
      this._rewardTileWindow.addEventListener(WindowMouseEvent.CLICK, this.onRewardTileClick);
    }
  }
  static {
    __name(this, "HabbiconRewardPanelView");
  }
  _set = null;
  _rewardTileWindow = null;
  _disposed = false;
  refresh(e, t) {
    this._set = e;
    if (this._set == null || this._set.rewardHabbicon == null) {
      this.rewardPanel.visible = false;
      if (this.rewardBuyContainer != null) {
        this.rewardBuyContainer.visible = false;
      }
      this.rewardActionButton.visible = false;
      this.rewardActionButton.caption = "${habbicon_reward.claim}";
      WindowUtils.disableSection(this.rewardActionButton, true);
      this.clearRewardBitmap();
      return;
    }
    let r = this._set.rewardHabbicon;
    let a = this.isRewardOwned(r);
    let s = this.isRewardClaimable(r);
    let o = this.isRewardBuyable(this._set, r);
    let d = s
      ? this._controller.localizationManager.getLocalization("habbicon_book.reward.claimable", "Reward ready to claim.")
      : a
        ? this._controller.localizationManager.getLocalization("habbicon_book.reward.claimed", "Reward claimed.")
        : this._controller.localizationManager.getLocalization(
            "habbicon_book.reward.locked",
            "Complete this set to unlock the reward.",
          );
    this.rewardPanel.visible = true;
    this.updateRewardBitmap(r);
    this.rewardTitle.text = "${habbicon_book.reward.title}";
    this.rewardDescription.text = d;
    this.rewardActionButton.visible = true;
    this.rewardActionButton.caption = a ? "${habbicon_reward.claimed}" : "${habbicon_reward.claim}";
    WindowUtils.disableSection(this.rewardActionButton, !s);
    if (this.rewardBuyContainer != null) {
      this.rewardBuyContainer.visible = o;
    }
    if (o) {
      this.rewardBuyPrice.visible = this._set.priceCredits > 0 || this._set.priceActivityPoints <= 0;
      this.rewardBuyCreditsAmount.text = Math.max(0, this._set.priceCredits).toString();
      this.rewardBuyCurrencyIcon.fitToSize();
      this.rewardBuyCurrencyIcon.center();
      this.rewardBuyActivityPointsRow.visible = this._set.priceActivityPoints > 0;
      this.rewardBuyActivityPoints.text = Math.max(0, this._set.priceActivityPoints).toString();
      this.rewardBuyActivityPointsIcon.style = ActivityPointTypeEnum.getIconStyleFor(
        this._set.activityPointType,
        this._controller.configuration,
        false,
      );
      this.rewardBuyActivityPointsIcon.fitToSize();
      this.rewardBuyActivityPointsIcon.center();
    }
  }
  dispose() {
    if (!this._disposed) {
      this.rewardActionButton.removeEventListener(WindowMouseEvent.CLICK, this.onRewardClaimClicked);
      this.rewardBuyButton?.removeEventListener(WindowMouseEvent.CLICK, this.onRewardBuyClicked);
      if (this._rewardTileWindow != null) {
        this._rewardTileWindow.removeEventListener(WindowMouseEvent.CLICK, this.onRewardTileClick);
        this._rewardTileWindow = null;
      }
      this.clearRewardBitmap();
      this._controller = null;
      this._window = null;
      this._set = null;
      this._rewardTileClickCallback = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get rewardTile() {
    return null;
  }
  update(e) {}
  updateRewardBitmap(e) {
    let t = HabbiconAssetManager.getPreviewBitmap(e.habbiconId, false);
    this.clearRewardBitmap();
    this.rewardHabbicon.bitmap = t != null ? t.clone() : new BitmapData(40, 40, false, 9408399);
    this.rewardHabbicon.visible = true;
    this.rewardHabbicon.invalidate();
  }
  clearRewardBitmap() {
    if (this.rewardHabbicon.bitmap != null) {
      this.rewardHabbicon.bitmap = null;
      this.rewardHabbicon.invalidate();
    }
  }
  isRewardOwned(e) {
    return e != null && (e.owned || e.favorite);
  }
  isRewardClaimable(e) {
    return e != null && e.claimable && !this.isRewardOwned(e);
  }
  isRewardBuyable(e, t) {
    return e != null && e.canBuy && t != null && !t.owned && !t.favorite && !t.claimable;
  }
  onRewardClaimClicked = __name((e) => {
    let t = this._set != null ? this._set.rewardHabbicon : null;
    if (this.isRewardClaimable(t)) {
      this._controller.claimHabbicon(t.habbiconId);
    }
  }, "onRewardClaimClicked");
  onRewardBuyClicked = __name((e) => {
    let t = this._set != null ? this._set.rewardHabbicon : null;
    if (this.isRewardBuyable(this._set, t)) {
      this._controller.openHabbiconSetPurchaseConfirmation(this._set);
    }
  }, "onRewardBuyClicked");
  onRewardTileClick = __name((e) => {
    if (this._rewardTileClickCallback != null && this.rewardTile != null) {
      this._rewardTileClickCallback(this.rewardTile);
    }
  }, "onRewardTileClick");
  get rewardPanel() {
    return this._window.findChildByName("reward_panel");
  }
  get rewardTitle() {
    return this._window.findChildByName("reward_title");
  }
  get rewardHabbiconFrame() {
    return this._window.findChildByName("reward_habbicon_frame");
  }
  get rewardHabbicon() {
    return this._window.findChildByName("reward_habbicon");
  }
  get rewardDescription() {
    return this._window.findChildByName("reward_description");
  }
  get rewardActionButton() {
    return this._window.findChildByName("reward_action_button");
  }
  get rewardBuyContainer() {
    return this._window.findChildByName("reward_buy_container");
  }
  get rewardBuyCreditsAmount() {
    return this._window.findChildByName("reward_buy_price");
  }
  get rewardBuyPrice() {
    return this._window.findChildByName("reward_buy_credits_row");
  }
  get rewardBuyActivityPointsRow() {
    return this._window.findChildByName("reward_buy_activity_points_row");
  }
  get rewardBuyActivityPoints() {
    return this._window.findChildByName("reward_buy_activity_points");
  }
  get rewardBuyActivityPointsIcon() {
    return this._window.findChildByName("reward_buy_activity_points_icon");
  }
  get rewardBuyCurrencyIcon() {
    return this._window.findChildByName("reward_buy_currency_icon");
  }
  get rewardBuyButton() {
    return this._window.findChildByName("reward_buy_button");
  }
};
