var VideoOfferExtension = class VideoOfferExtension {
  static {
    __name(this, "VideoOfferExtension");
  }
  static EXTENSION_ID = "video_offer";
  static LINK_COLOR_NORMAL = 16777215;
  static LINK_COLOR_HIGHLIGHT = 12247545;
  static CLOSE_COLOR_NORMAL = 6710886;
  static CLOSE_COLOR_OVER = 13421772;
  _toolbar;
  _view = null;
  _textRegion = null;
  _promoCloseIcon = null;
  _closedByUser = false;
  constructor(toolbar) {
    this._toolbar = toolbar;
  }
  get window() {
    if (this._view == null) throw new Error("Video offer extension window is not available.");
    return this._view;
  }
  dispose() {
    if (this._toolbar != null) {
      this._toolbar.extensionView?.detachExtension(VideoOfferExtension.EXTENSION_ID);
      this.destroyWindow();
      this._toolbar = null;
    }
  }
  onClubChanged(inventoryHabboClubEvent) {
    if (this._toolbar != null) {
      if (this.inventory.clubIsExpiring && this._view == null && this.isClubExtensionEnabled()) {
        this._toolbar.extensionView?.detachExtension(VideoOfferExtension.EXTENSION_ID);
        this.destroyWindow();
        return;
      }
      if (!this._closedByUser && this._view == null) {
        this.catalog.videoOffers.load(this);
      }
    }
  }
  offersAvailable(offerCount) {
    if (this._toolbar != null) {
      if (offerCount <= 0 || this._closedByUser || (this.inventory.clubIsExpiring && this.isClubExtensionEnabled())) {
        if (this._view != null) {
          this.destroyWindow();
        }
        return;
      }
      if (this._view == null) {
        this._view = this.createWindow();
      }
    }
  }
  get catalog() {
    if (this._toolbar?.catalog == null) throw new Error("Catalog is not available.");
    return this._toolbar.catalog;
  }
  get connection() {
    return this._toolbar?.connection ?? null;
  }
  get inventory() {
    if (this._toolbar?.inventory == null) throw new Error("Inventory is not available.");
    return this._toolbar.inventory;
  }
  isClubExtensionEnabled() {
    return (
      this.inventory.clubLevel === HabboClubLevelEnum.VIP &&
      this._toolbar?.getBoolean("club.membership.extend.vip.promotion.enabled") === true
    );
  }
  createWindow() {
    if (this._toolbar == null) throw new Error("Toolbar is not available.");
    let assetByName = this._toolbar.assets.getAssetByName("video_offer_promotion_xml");
    let view = this._toolbar.windowManager.buildFromXML(assetByName?.content, 1);
    if (view == null) throw new Error("Failed to construct video offer extension from XML.");
    let localization =
      this._toolbar.localization?.getLocalization(
        "supersaverads.video.promo.offer",
        "Watch a video and earn a credit!",
      ) ?? "Watch a video and earn a credit!";
    let childByName = view.findChildByName("promo_text");
    let childByName2 = view.findChildByName("promo_text_shadow");
    if (childByName != null) {
      childByName.text = localization;
    }
    if (childByName2 != null) {
      childByName2.text = localization;
    }
    let assetByName2 = this._toolbar.assets.getAssetByName("offer_icon_png");
    let childByName3 = view.findChildByName("promo_icon");
    let content = assetByName2?.content;
    if (content != null && childByName3 != null) {
      childByName3.bitmap = new BitmapData(childByName3.width, childByName3.height, true, 0);
      childByName3.bitmap.copyPixels(content, content.rect, new FlashPoint(0, 0));
    }
    this._textRegion = view.findChildByName("text_region");
    this._textRegion?.addEventListener(WindowMouseEvent.CLICK, this.onTextRegionClicked);
    this._textRegion?.addEventListener(WindowMouseEvent.OVER, this.onTextRegionMouseOver);
    this._textRegion?.addEventListener(WindowMouseEvent.OUT, this.onTextRegionMouseOut);
    this._promoCloseIcon = view.findChildByName("promo_close_icon");
    this._promoCloseIcon?.addEventListener(WindowMouseEvent.CLICK, this.onCloseClicked);
    this._promoCloseIcon?.addEventListener(WindowMouseEvent.OVER, this.onCloseMouseOver);
    this._promoCloseIcon?.addEventListener(WindowMouseEvent.OUT, this.onCloseMouseOut);
    this._toolbar.extensionView?.attachExtension(
      VideoOfferExtension.EXTENSION_ID,
      view,
      ExtensionFixedSlotsEnum.SLOT_CLUB_PROMO,
    );
    return view;
  }
  destroyWindow() {
    if (this._textRegion != null) {
      this._textRegion.removeEventListener(WindowMouseEvent.CLICK, this.onTextRegionClicked);
      this._textRegion.removeEventListener(WindowMouseEvent.OVER, this.onTextRegionMouseOver);
      this._textRegion.removeEventListener(WindowMouseEvent.OUT, this.onTextRegionMouseOut);
      this._textRegion = null;
    }
    if (this._promoCloseIcon != null) {
      this._promoCloseIcon.removeEventListener(WindowMouseEvent.CLICK, this.onCloseClicked);
      this._promoCloseIcon.removeEventListener(WindowMouseEvent.OVER, this.onCloseMouseOver);
      this._promoCloseIcon.removeEventListener(WindowMouseEvent.OUT, this.onCloseMouseOut);
      this._promoCloseIcon = null;
    }
    this._view?.dispose();
    this._view = null;
  }
  onCloseClicked = __name((windowMouseEvent) => {
    this._closedByUser = true;
    this.destroyWindow();
    this.connection?.send(
      new EventLogMessageComposer("SuperSaverAds", "client_action", "supersaverads.video.promo.close_clicked"),
    );
  }, "onCloseClicked");
  onCloseMouseOver = __name((windowMouseEvent) => {
    if (this._promoCloseIcon != null) {
      this._promoCloseIcon.color = VideoOfferExtension.CLOSE_COLOR_OVER;
    }
  }, "onCloseMouseOver");
  onCloseMouseOut = __name((windowMouseEvent) => {
    if (this._promoCloseIcon != null) {
      this._promoCloseIcon.color = VideoOfferExtension.CLOSE_COLOR_NORMAL;
    }
  }, "onCloseMouseOut");
  onTextRegionClicked = __name((windowMouseEvent) => {
    if (!this.catalog.videoOffers.launch(VideoOfferTypeEnum.CREDIT)) {
      this.destroyWindow();
    }
  }, "onTextRegionClicked");
  onTextRegionMouseOver = __name((windowMouseEvent) => {
    let childByName = this._view?.findChildByName("promo_text");
    if (childByName != null) {
      childByName.textColor = VideoOfferExtension.LINK_COLOR_HIGHLIGHT;
    }
  }, "onTextRegionMouseOver");
  onTextRegionMouseOut = __name((windowMouseEvent) => {
    let childByName = this._view?.findChildByName("promo_text");
    if (childByName != null) {
      childByName.textColor = VideoOfferExtension.LINK_COLOR_NORMAL;
    }
  }, "onTextRegionMouseOut");
};
