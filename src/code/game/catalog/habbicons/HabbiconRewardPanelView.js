var HabbiconRewardPanelView = class {
  constructor(controller, window, rewardTileClickCallback) {
    this._controller = controller;
    this._window = window;
    this._rewardTileClickCallback = rewardTileClickCallback;
    this._creditsAmountFontSize = this.rewardBuyCreditsAmount.fontSize;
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
  _creditsAmountFontSize;
  refresh(habbiconSetModel, animate) {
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
    let owned = this.isRewardOwned(rewardHabbicon);
    let claimable = this.isRewardClaimable(rewardHabbicon);
    let buyable = this.isRewardBuyable(this._set, rewardHabbicon);
    let description = claimable
      ? this._controller.localizationManager.getLocalization("habbicon_book.reward.claimable", "Reward ready to claim.")
      : owned
        ? this._controller.localizationManager.getLocalization("habbicon_book.reward.claimed", "Reward claimed.")
        : this._controller.localizationManager.getLocalization(
            "habbicon_book.reward.locked",
            "Complete this set to unlock the reward.",
          );
    this.rewardPanel.visible = true;
    this.updateRewardBitmap(rewardHabbicon);
    this.rewardTitle.text = "${habbicon_book.reward.title}";
    this.rewardDescription.text = description;
    this.rewardActionButton.visible = true;
    this.rewardActionButton.caption = owned ? "${habbicon_reward.claimed}" : "${habbicon_reward.claim}";
    WindowUtils.disableSection(this.rewardActionButton, !claimable);
    if (this.rewardBuyContainer != null) {
      this.rewardBuyContainer.visible = buyable;
    }
    if (buyable) {
      this.refreshBuyPrice(this._set);
    }
  }
  refreshBuyPrice(habbiconSetModel) {
    this.rewardBuyPrice.visible = habbiconSetModel.priceCredits > 0 || habbiconSetModel.priceActivityPoints <= 0;
    this.rewardBuyActivityPointsRow.visible = habbiconSetModel.priceActivityPoints > 0;
    this.rewardBuyCreditsAmount.text = Math.max(0, habbiconSetModel.priceCredits).toString();
    this.rewardBuyCurrencyIcon.text = Math.max(0, habbiconSetModel.priceActivityPoints).toString();
    this.rewardBuyActivityPointsIcon.style = ActivityPointTypeEnum.getIconStyleFor(
      habbiconSetModel.activityPointType,
      this._controller.configuration,
      false,
    );
    let rewardBuyPricesContainer = this.rewardBuyPricesContainer;
    let priceRows = [
      { group: this.rewardBuyPrice, amount: this.rewardBuyCreditsAmount, icon: this.rewardBuyCreditsIcon },
      {
        group: this.rewardBuyActivityPointsRow,
        amount: this.rewardBuyCurrencyIcon,
        icon: this.rewardBuyActivityPointsIcon,
      },
    ].filter(({ group }) => group.visible);
    let iconGap = 2;
    let rowGap = 6;
    for (let { icon: priceIcon } of priceRows) priceIcon.fitToSize();
    let fontSize = this._creditsAmountFontSize;
    let totalWidth;
    do {
      totalWidth = rowGap * (priceRows.length - 1);
      for (let { amount: amountField, icon: priceIcon } of priceRows) {
        amountField.fontSize = fontSize;
        totalWidth += amountField.width + iconGap + priceIcon.width;
      }
    } while (totalWidth > rewardBuyPricesContainer.width && --fontSize > 0);
    let offsetX = Math.round((rewardBuyPricesContainer.width - totalWidth) / 2);
    for (let { group: rowGroup, amount: amountField, icon } of priceRows) {
      amountField.y = Math.round((rewardBuyPricesContainer.height - amountField.height) / 2);
      icon.x = amountField.width + iconGap;
      icon.y = Math.round((rewardBuyPricesContainer.height - icon.height) / 2);
      rowGroup.x = offsetX;
      rowGroup.width = icon.x + icon.width;
      offsetX += rowGroup.width + rowGap;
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
  update(deltaTime) {}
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
  onRewardClaimClicked = __name((event) => {
    let rewardHabbicon = this._set != null ? this._set.rewardHabbicon : null;
    if (this.isRewardClaimable(rewardHabbicon)) {
      this._controller.claimHabbicon(rewardHabbicon.habbiconId);
    }
  }, "onRewardClaimClicked");
  onRewardBuyClicked = __name((event) => {
    let rewardHabbicon = this._set != null ? this._set.rewardHabbicon : null;
    if (this.isRewardBuyable(this._set, rewardHabbicon)) {
      this._controller.openHabbiconSetPurchaseConfirmation(this._set);
    }
  }, "onRewardBuyClicked");
  onRewardTileClick = __name((event) => {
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
  get rewardBuyPricesContainer() {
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
  get rewardBuyCreditsIcon() {
    return this._window.findChildByName("reward_buy_currency_icon");
  }
  get rewardBuyButton() {
    return this._window.findChildByName("reward_buy_button");
  }
};
