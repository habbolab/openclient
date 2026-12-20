var HabbiconRewardPanelView = class {
  constructor(controller, window, rewardTileClickCallback) {
    this._controller = controller;
    this._window = window;
    this._rewardTileClickCallback = rewardTileClickCallback;
    this._r2bcc50037732f9 = this.rewardBuyCreditsAmount.fontSize;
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
  _r2bcc50037732f9;
  refresh(habbiconSetModel, t) {
    this._set = habbiconSetModel;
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
    let rewardHabbicon = this._set.rewardHabbicon;
    let a = this.isRewardOwned(rewardHabbicon);
    let s = this.isRewardClaimable(rewardHabbicon);
    let o = this.isRewardBuyable(this._set, rewardHabbicon);
    let d = s
      ? this._controller.localizationManager.getLocalization("habbicon_book.reward.claimable", "Reward ready to claim.")
      : a
        ? this._controller.localizationManager.getLocalization("habbicon_book.reward.claimed", "Reward claimed.")
        : this._controller.localizationManager.getLocalization(
            "habbicon_book.reward.locked",
            "Complete this set to unlock the reward.",
          );
    this.rewardPanel.visible = true;
    this.updateRewardBitmap(rewardHabbicon);
    this.rewardTitle.text = "${habbicon_book.reward.title}";
    this.rewardDescription.text = d;
    this.rewardActionButton.visible = true;
    this.rewardActionButton.caption = a ? "${habbicon_reward.claimed}" : "${habbicon_reward.claim}";
    WindowUtils.disableSection(this.rewardActionButton, !s);
    if (this.rewardBuyContainer != null) {
      this.rewardBuyContainer.visible = o;
    }
    if (o) {
      this._r642e70a4fd3645(this._set);
    }
  }
  _r642e70a4fd3645(e) {
    this.rewardBuyPrice.visible = e.priceCredits > 0 || e.priceActivityPoints <= 0;
    this.rewardBuyActivityPointsRow.visible = e.priceActivityPoints > 0;
    this.rewardBuyCreditsAmount.text = Math.max(0, e.priceCredits).toString();
    this.rewardBuyCurrencyIcon.text = Math.max(0, e.priceActivityPoints).toString();
    this.rewardBuyActivityPointsIcon.style = ActivityPointTypeEnum.getIconStyleFor(
      e.activityPointType,
      this._controller.configuration,
      false,
    );
    let rabfc77f35770f3 = this._rabfc77f35770f3;
    let r = [
      { group: this.rewardBuyPrice, amount: this.rewardBuyCreditsAmount, icon: this._r03d7dd67f252c3 },
      {
        group: this.rewardBuyActivityPointsRow,
        amount: this.rewardBuyCurrencyIcon,
        icon: this.rewardBuyActivityPointsIcon,
      },
    ].filter(({ group: f }) => f.visible);
    let a = 2;
    let s = 6;
    for (let { icon: f } of r) f.fitToSize();
    let o = this._r2bcc50037732f9;
    let d;
    do {
      d = s * (r.length - 1);
      for (let { amount: f, icon: l } of r) {
        f.fontSize = o;
        d += f.width + a + l.width;
      }
    } while (d > rabfc77f35770f3.width && --o > 0);
    let c = Math.round((rabfc77f35770f3.width - d) / 2);
    for (let { group: f, amount: l, icon: b } of r) {
      l.y = Math.round((rabfc77f35770f3.height - l.height) / 2);
      b.x = l.width + a;
      b.y = Math.round((rabfc77f35770f3.height - b.height) / 2);
      f.x = c;
      f.width = b.x + b.width;
      c += f.width + s;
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
  updateRewardBitmap(habbiconEntryModel) {
    let previewBitmap = HabbiconAssetManager.getPreviewBitmap(habbiconEntryModel.habbiconId, false);
    this.clearRewardBitmap();
    this.rewardHabbicon.bitmap = previewBitmap != null ? previewBitmap.clone() : new BitmapData(40, 40, false, 9408399);
    this.rewardHabbicon.visible = true;
    this.rewardHabbicon.invalidate();
  }
  clearRewardBitmap() {
    if (this.rewardHabbicon.bitmap != null) {
      this.rewardHabbicon.bitmap = null;
      this.rewardHabbicon.invalidate();
    }
  }
  isRewardOwned(habbiconEntryModel) {
    return habbiconEntryModel != null && (habbiconEntryModel.owned || habbiconEntryModel.favorite);
  }
  isRewardClaimable(habbiconEntryModel) {
    return habbiconEntryModel != null && habbiconEntryModel.claimable && !this.isRewardOwned(habbiconEntryModel);
  }
  isRewardBuyable(habbiconSetModel, habbiconEntryModel) {
    return (
      habbiconSetModel != null &&
      habbiconSetModel.canBuy &&
      habbiconEntryModel != null &&
      !habbiconEntryModel.owned &&
      !habbiconEntryModel.favorite &&
      !habbiconEntryModel.claimable
    );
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
  get _rabfc77f35770f3() {
    return this._window.findChildByName("reward_buy_prices");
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
  get rewardBuyCurrencyIcon() {
    return this._window.findChildByName("reward_buy_activity_points");
  }
  get rewardBuyActivityPointsIcon() {
    return this._window.findChildByName("reward_buy_activity_points_icon");
  }
  get _r03d7dd67f252c3() {
    return this._window.findChildByName("reward_buy_currency_icon");
  }
  get rewardBuyButton() {
    return this._window.findChildByName("reward_buy_button");
  }
};
