var RewardCollectibleItemRenderer = class extends AbstractCollectibleItemRenderer {
  constructor(collectiblesController, rewardClaim, clickTarget, rewardClaimsTab) {
    let baseItemWrapper = new BaseItemWrapper(rewardClaim.claimItem);
    super(collectiblesController, baseItemWrapper, clickTarget);
    this._collectiblesController = collectiblesController;
    this._rewardClaim = rewardClaim;
    this._rewardClaimsTab = rewardClaimsTab;
    this._itemWrapper = baseItemWrapper;
    this.refreshVisuals();
  }
  static {
    __name(this, "RewardCollectibleItemRenderer");
  }
  _itemWrapper;
  updateVisuals() {
    if (this.nameText != null) {
      this.nameText.caption = this._collectiblesController.getProductName(this._itemWrapper);
    }
    if (this.amountText != null) {
      this.amountText.caption = `x${this._rewardClaim.claimLimit - this._rewardClaim.claimedAmount}`;
    }
    if (this.collectionText != null) {
      this.collectionText.caption = `<b>${this.localization.getLocalization("collectibles.claim.collection")}</b> ${this.collectionName}`;
    }
    if (this.walletText != null) {
      this.walletText.caption = this._rewardClaim.wallet;
    }
  }
  updateExpiresText(formattedExpiryDate) {
    if (this.expiresText != null) {
      this.expiresText.caption = `<b>${this.localization.getLocalization("collectibles.claim.expiration")}</b> ${formattedExpiryDate}`;
    }
  }
  get item() {
    return this.renderableItem.baseItem;
  }
  get rewardClaim() {
    return this._rewardClaim;
  }
  onClick(windowMouseEvent) {}
  get borderOutline() {
    return this.container?.findChildByName("border_outline");
  }
  get borderBackground() {
    return this.container?.findChildByName("border_background");
  }
  get amountText() {
    return this.container?.findChildByTag("AMOUNT_TITLE");
  }
  get amountTextBorder() {
    return this.container?.findChildByName("text_border");
  }
  get bitmapWindow() {
    return this.container?.findChildByTag("BITMAP");
  }
  get unknownImageWindow() {
    return this.container?.findChildByName("unknown_image");
  }
  get badgeImageWindow() {
    return this.container?.findChildByName("badge_image_widget");
  }
  get petImageWindow() {
    return this.container?.findChildByName("pet_image_widget");
  }
  get nameText() {
    return this.container?.findChildByTag("NAME_TITLE");
  }
  get walletText() {
    return this.container?.findChildByName("wallet_text");
  }
  get collectionText() {
    return this.container?.findChildByName("collection_text");
  }
  get expiresText() {
    return this.container?.findChildByName("expires_text");
  }
  get localization() {
    return this._collectiblesController.localizationManager;
  }
  get collectionName() {
    let localization = this.localization.getLocalization(`collectibles.set.${this._rewardClaim.claimItem.setId}`, "");
    return localization !== "" ? localization : this._rewardClaim.claimItem.defaultCollectionName;
  }
};
