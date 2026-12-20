var ClubDiscountPromoExtension = class ClubDiscountPromoExtension {
  static {
    __name(this, "ClubDiscountPromoExtension");
  }
  static EXTENSION_ID = "club_promo";
  static ICON_STYLE_VIP = 14;
  static LINK_COLOR_NORMAL = 16777215;
  static LINK_COLOR_HIGHLIGHT = 12247545;
  _toolbar;
  _view = null;
  _disposed = false;
  _flashingAnimation = null;
  _animTimer = null;
  _flashAnimFrame = 0;
  _animBlockMoveAmount = 0;
  _triggerTimer = null;
  _flashBitmap = null;
  _expirationTimer = null;
  constructor(toolbar) {
    this._toolbar = toolbar;
  }
  dispose() {
    if (!(this._disposed || this._toolbar == null)) {
      this._toolbar.extensionView?.detachExtension(ClubDiscountPromoExtension.EXTENSION_ID);
      this.clearAnimation();
      this.destroyWindow();
      this._toolbar = null;
      this._disposed = true;
    }
  }
  onClubChanged(inventoryHabboClubEvent) {
    if (this._toolbar != null)
      if (this._toolbar.inventory?.clubIsExpiring && this._view == null && this.isExtensionEnabled()) {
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
        this._toolbar.extensionView?.attachExtension(
          ClubDiscountPromoExtension.EXTENSION_ID,
          this._view,
          ExtensionFixedSlotsEnum.SLOT_CLUB_PROMO,
        );
      } else {
        this._toolbar.extensionView?.detachExtension(ClubDiscountPromoExtension.EXTENSION_ID);
        this.destroyWindow();
      }
  }
  createWindow() {
    if (this._toolbar == null) throw new Error("Toolbar is not available.");
    let clubDiscountPromotionXml = this._toolbar.assets.getAssetByName("club_discount_promotion_xml");
    let view = this._toolbar.windowManager.buildFromXML(clubDiscountPromotionXml?.content, 1);
    if (view == null) throw new Error("Failed to construct club discount promo from XML.");
    this._flashingAnimation = view.findChildByName("flashing_animation");
    if (this._flashingAnimation != null) {
      let extendHilitePng = this._toolbar.assets.getAssetByName("extend_hilite_png");
      this._flashBitmap = extendHilitePng?.content;
      if (this._flashBitmap != null) {
        this._flashingAnimation.bitmap = this._flashBitmap.clone();
      }
      this._flashingAnimation.visible = false;
    }
    let textRegion = view.findChildByName("text_region");
    textRegion?.addEventListener(WindowMouseEvent.CLICK, this.onTextRegionClicked);
    textRegion?.addEventListener(WindowMouseEvent.OVER, this.onTextRegionMouseOver);
    textRegion?.addEventListener(WindowMouseEvent.OUT, this.onTextRegionMouseOut);
    this.assignState(view);
    return view;
  }
  destroyWindow() {
    this._view?.dispose();
    this._view = null;
    this._flashingAnimation = null;
    this.animate(false);
    this.destroyExpirationTimer();
  }
  assignState(view = this._view) {
    if (!(view == null || this._toolbar?.inventory == null)) {
      switch (this._toolbar.inventory.clubLevel) {
        case HabboClubLevelEnum.NO_CLUB:
          this.setText("${discount.bar.no.club.promo}");
          this.setClubIcon(ClubDiscountPromoExtension.ICON_STYLE_VIP);
          break;
        case HabboClubLevelEnum.VIP:
          this.setText("${discount.bar.vip.expiring}");
          this.setClubIcon(ClubDiscountPromoExtension.ICON_STYLE_VIP);
          break;
      }
      this.animate(true);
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
    this._toolbar?.extensionView?.detachExtension(ClubDiscountPromoExtension.EXTENSION_ID);
    this.destroyWindow();
  }, "onExtendOfferExpire");
  isExtensionEnabled() {
    return (
      this._toolbar?.inventory?.clubLevel === HabboClubLevelEnum.VIP &&
      this._toolbar.getBoolean("club.membership.extend.vip.promotion.enabled")
    );
  }
  setText(text) {
    if (this._view == null) return;
    let promoText = this._view.findChildByName("promo_text");
    let promoTextShadow = this._view.findChildByName("promo_text_shadow");
    if (promoText != null) {
      promoText.text = text;
    }
    if (promoTextShadow != null) {
      promoTextShadow.text = text;
    }
  }
  animate(start) {
    if (start) {
      this._triggerTimer?.stop();
      this._triggerTimer = new Timer(15e3);
      this._triggerTimer.addEventListener(TimerEvent.TIMER, this.onTriggerTimer);
      this._triggerTimer.start();
    } else {
      this._triggerTimer?.stop();
      this._triggerTimer = null;
      this.clearAnimation();
    }
  }
  clearAnimation() {
    if (this._flashingAnimation != null) {
      this._flashingAnimation.visible = false;
      this._flashingAnimation.bitmap = null;
      this._view?.invalidate();
      this._animTimer?.stop();
      this._animTimer = null;
    }
  }
  onTriggerTimer = __name((timerEvent) => {
    if (this._flashingAnimation?.context != null) {
      this._flashingAnimation.visible = true;
      this.resetAnimationVariables();
      this.startAnimationTimer();
    }
  }, "onTriggerTimer");
  resetAnimationVariables() {
    if (!(this._flashingAnimation == null || this._flashBitmap == null || this._view == null)) {
      this._flashingAnimation.x = 3;
      this._flashingAnimation.y = 3;
      this._flashingAnimation.bitmap = this._flashBitmap.clone();
      this._flashingAnimation.height = this._view.height - 6;
      this._flashingAnimation.width = this._flashingAnimation.bitmap.width;
      this._flashingAnimation.invalidate();
      this._animBlockMoveAmount = this._view.width - 7 - this._flashingAnimation.bitmap.width;
      this._flashAnimFrame = 0;
    }
  }
  startAnimationTimer() {
    this._animTimer = new Timer(25, 26);
    this._animTimer.addEventListener(TimerEvent.TIMER, this.onAnimationTimer);
    this._animTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onAnimationTimerComplete);
    this._animTimer.start();
  }
  onAnimationTimer = __name((timerEvent) => {
    if (!(this._flashingAnimation == null || this._flashBitmap == null || this._view == null)) {
      this._flashingAnimation.x = 3 + (this._flashAnimFrame / 20) * this._animBlockMoveAmount;
      if (this._flashingAnimation.x > this._animBlockMoveAmount) {
        let clippedWidth = this._view.width - 4 - this._flashingAnimation.x;
        let bitmapData = new BitmapData(clippedWidth, this._flashBitmap.height, true, 0);
        bitmapData.copyPixels(
          this._flashBitmap,
          new FlashRectangle(0, 0, clippedWidth, this._flashBitmap.height),
          new FlashPoint(0, 0),
        );
        this._flashingAnimation.bitmap = bitmapData;
        this._flashingAnimation.width = clippedWidth;
      }
      this._flashingAnimation.invalidate();
      this._flashAnimFrame++;
    }
  }, "onAnimationTimer");
  onAnimationTimerComplete = __name((timerEvent) => {
    this.clearAnimation();
  }, "onAnimationTimerComplete");
  setClubIcon(iconStyle) {
    let clubIcon = this._view?.findChildByName("club_icon");
    if (clubIcon != null) {
      clubIcon.style = iconStyle;
      clubIcon.invalidate();
    }
  }
  onTextRegionClicked = __name((windowMouseEvent) => {
    if (this._toolbar?.inventory?.clubLevel === HabboClubLevelEnum.VIP) {
      this._toolbar.connection?.send(
        new EventLogMessageComposer("DiscountPromo", "discount", "client.club.extend.discount.clicked"),
      );
      this._toolbar.connection?.send(new GetHabboClubExtendOfferMessageComposer());
    }
  }, "onTextRegionClicked");
  onTextRegionMouseOver = __name((windowMouseEvent) => {
    let promoText = this._view?.findChildByName("promo_text");
    if (promoText != null) {
      promoText.textColor = ClubDiscountPromoExtension.LINK_COLOR_HIGHLIGHT;
    }
  }, "onTextRegionMouseOver");
  onTextRegionMouseOut = __name((windowMouseEvent) => {
    let promoText = this._view?.findChildByName("promo_text");
    if (promoText != null) {
      promoText.textColor = ClubDiscountPromoExtension.LINK_COLOR_NORMAL;
    }
  }, "onTextRegionMouseOut");
};
