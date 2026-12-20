var CitizenshipVipDiscountPromoExtension = class {
  static {
    __name(this, "CitizenshipVipDiscountPromoExtension");
  }
  _toolbar;
  _view = null;
  _expanded = true;
  _originalHeight = 216;
  _expirationTimer = null;
  constructor(toolbar) {
    this._toolbar = toolbar;
  }
  dispose() {
    if (this._toolbar != null) {
      this.extensionView?.detachExtension(ToolbarDisplayExtensionIds.CLUB_PROMO);
      this.destroyWindow();
      this._toolbar = null;
    }
  }
  onClubChanged(inventoryHabboClubEvent) {
    if (this._toolbar != null)
      if (this._toolbar.inventory?.citizenshipVipIsExpiring && this._view == null && this.isExtensionEnabled()) {
        this._view = this.createWindow();
        if (this._expirationTimer != null) {
          this.destroyExpirationTimer();
        }
        let clubMinutesUntilExpiration = this._toolbar.inventory.clubMinutesUntilExpiration;
        if (clubMinutesUntilExpiration < 1440 && clubMinutesUntilExpiration > 0) {
          this._expirationTimer = new Timer(clubMinutesUntilExpiration * 60 * 1e3, 1);
          this._expirationTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onExtendOfferExpire);
          this._expirationTimer.start();
        }
        this.assignState();
        if (!this._toolbar.extensionView?.hasExtension(ToolbarDisplayExtensionIds.VIP_QUESTS)) {
          this._toolbar.extensionView?.attachExtension(
            ToolbarDisplayExtensionIds.CLUB_PROMO,
            this._view,
            ExtensionFixedSlotsEnum.SLOT_CLUB_PROMO,
          );
        }
      } else {
        this._toolbar.extensionView?.detachExtension(ToolbarDisplayExtensionIds.VIP_QUESTS);
        this.destroyWindow();
      }
  }
  get extensionView() {
    return this._toolbar?.extensionView ?? null;
  }
  createWindow() {
    if (this._toolbar == null) throw new Error("Toolbar is not available.");
    let discountPromotionV2Xml = this._toolbar.assets.getAssetByName("vip_discount_promotion_v2_xml");
    let view = this._toolbar.windowManager.buildFromXML(discountPromotionV2Xml?.content, 1);
    if (view == null) throw new Error("Failed to construct citizenship VIP discount promo from XML.");
    view.findChildByName("extend_button")?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    view.findChildByName("minimize_region")?.addEventListener(WindowMouseEvent.CLICK, this.onMinMax);
    view.findChildByName("maximize_region")?.addEventListener(WindowMouseEvent.CLICK, this.onMinMax);
    this._originalHeight = view.height;
    return view;
  }
  destroyWindow() {
    this._view?.dispose();
    this._view = null;
    this.destroyExpirationTimer();
  }
  onButtonClicked = __name((windowMouseEvent) => {
    if (this._toolbar?.inventory?.clubLevel === HabboClubLevelEnum.VIP) {
      this._toolbar.connection?.send(
        new EventLogMessageComposer("DiscountPromo", "citizenshipdiscount", "client.club.extend.discount.clicked"),
      );
      this._toolbar.connection?.send(new GetHabboClubExtendOfferMessageComposer());
    }
  }, "onButtonClicked");
  assignState() {
    if (this._view != null) {
      this._view.findChildByName("content_itemlist").visible = this._expanded;
      this._view.findChildByName("promo_img").visible = this._expanded;
      this._view.height = this._expanded ? this._originalHeight : 33;
    }
  }
  destroyExpirationTimer() {
    if (this._expirationTimer != null) {
      this._expirationTimer.stop();
      this._expirationTimer.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onExtendOfferExpire);
      this._expirationTimer = null;
    }
  }
  onExtendOfferExpire = __name((timerEvent) => {
    this._toolbar?.extensionView?.detachExtension(ToolbarDisplayExtensionIds.CLUB_PROMO);
    this.destroyWindow();
  }, "onExtendOfferExpire");
  isExtensionEnabled() {
    return (
      this._toolbar?.inventory?.clubLevel === HabboClubLevelEnum.VIP &&
      this._toolbar.getBoolean("club.membership.extend.vip.promotion.enabled")
    );
  }
  onMinMax = __name((windowMouseEvent) => {
    this._expanded = !this._expanded;
    this.assignState();
  }, "onMinMax");
};
