var ClubExtendConfirmationDialog = class ClubExtendConfirmationDialog {
  constructor(e, t) {
    this._controller = e;
    this._offer = t;
  }
  static {
    __name(this, "ClubExtendConfirmationDialog");
  }
  static CREDIT_IMAGE_COUNT = 7;
  static YOUR_PRICE_ICON_BITMAP_ELEMENT_NAME = "your_price_icon_left";
  static EXTEND_TEASER_IMAGE_URL = "${image.library.catalogue.url}catalogue/vip_extend_tsr.png";
  static TEASER_IMAGE_MIME_TYPE = "image/png";
  static ANIMATION_TRIGGER_INTERVAL = 2e3;
  static ANIMATION_FRAME_INTERVAL = 75;
  static LINK_COLOR_DEFAULT = 0;
  static LINK_COLOR_HOVER = 9552639;
  _view = null;
  _maybeLaterRegion = null;
  _maybeLaterLink = null;
  _creditAnimationBitmap = null;
  _creditImages = new Array(ClubExtendConfirmationDialog.CREDIT_IMAGE_COUNT).fill(null);
  _animationTriggerTimer = null;
  _animationFrameTimer = null;
  _animationFrame = 0;
  _animationRound = 0;
  _disposed = false;
  _localizationKey = "catalog.club.extend.";
  dispose() {
    if (!this._disposed) {
      this._offer = null;
      this._controller = null;
      this.clearAnimation();
      this._maybeLaterRegion?.removeEventListener(WindowMouseEvent.OUT, this.onMouseOutLaterRegion);
      this._maybeLaterRegion?.removeEventListener(WindowMouseEvent.OVER, this.onMouseOverLaterRegion);
      this._maybeLaterRegion = null;
      this._maybeLaterLink = null;
      this._creditAnimationBitmap = null;
      for (let e = 0; e < ClubExtendConfirmationDialog.CREDIT_IMAGE_COUNT; e++) {
        this._creditImages[e]?.dispose();
        this._creditImages[e] = null;
      }
      this._view?.dispose();
      this._view = null;
      this._disposed = true;
    }
  }
  showConfirmation() {
    if (
      this._offer == null ||
      this._controller == null ||
      this._disposed ||
      ((this._view = this.createWindow("club_extend_confirmation")), this._view == null)
    )
      return;
    this._view.procedure = this.windowEventHandler;
    this._view.center();
    if (!this._offer.vip) {
      this._localizationKey += "basic.";
      let f = this._view.findChildByName("club_level_icon");
      if (f != null) {
        f.style = HabboIconType.CLUB_ICON_GIGANTIC;
        f.x += 15;
      }
    }
    let e = this._controller.localization;
    this.setCaption("normal_price_price_left", String(this._offer.originalPrice));
    this.setCaption("normal_price_price_right", String(this._offer.originalActivityPointPrice));
    this.setCaption("you_save_price_left", String(this._offer.discountCreditAmount));
    this.setCaption("you_save_price_right", String(this._offer.discountActivityPointAmount));
    this.setCaption("your_price_price_left", String(this._offer.priceCredits));
    this.setCaption("your_price_price_right", String(this._offer.priceActivityPoints));
    if (this._view.title != null) {
      this._view.title.caption = e?.getLocalization(`${this._localizationKey}confirm.caption`) ?? "";
    }
    this.setCaption("extend_title", e?.getLocalization(`${this._localizationKey}confirm.title`) ?? "");
    this.setCaption("normal_price_label", e?.getLocalization(`${this._localizationKey}normal.label`) ?? "");
    this.setCaption("you_save_label", e?.getLocalization(`${this._localizationKey}save.label`) ?? "");
    this.setCaption("your_price_label", e?.getLocalization(`${this._localizationKey}price.label`) ?? "");
    this.setCaption("buy_now_button", e?.getLocalization(`${this._localizationKey}buy.button`) ?? "");
    this.setCaption("maybe_later_link", e?.getLocalization(`${this._localizationKey}later.link`) ?? "");
    let t = "";
    if (this._offer._subscriptionDaysLeft > 1) {
      e?.registerParameter(
        `${this._localizationKey}expiration_days_left`,
        "day",
        this._offer._subscriptionDaysLeft.toString(),
      );
      e?.registerParameter(
        `${this._localizationKey}expiration_days_left`,
        "duration",
        (31 * this._offer.months).toString(),
      );
      t = e?.getLocalization(`${this._localizationKey}expiration_days_left`) ?? "";
    } else {
      t = e?.getLocalization(`${this._localizationKey}expires_today`) ?? "";
    }
    this.setCaption("offer_expiration", t);
    this._maybeLaterRegion = this._view.findChildByName("maybe_later_region");
    this._maybeLaterLink = this._view.findChildByName("maybe_later_link");
    this._maybeLaterRegion?.addEventListener(WindowMouseEvent.OUT, this.onMouseOutLaterRegion);
    this._maybeLaterRegion?.addEventListener(WindowMouseEvent.OVER, this.onMouseOverLaterRegion);
    let r = this.getBitmapDataFromAsset("icon_credit_0");
    this.setElementBitmapData("normal_price_icon_left", r);
    this.setElementBitmapData("you_save_icon_left", r);
    this.setActivityPointIconStyle("normal_price_icon_right");
    this.setActivityPointIconStyle("you_save_icon_right");
    this.setActivityPointIconStyle("your_price_icon_right");
    let a = this._view.findChildByName("club_teaser");
    if (a != null) {
      a.x = 1;
      a.y = this._view.height - 144;
      a.height = 144;
      a.width = 133;
    }
    let s =
      this._controller.config?.interpolate(ClubExtendConfirmationDialog.EXTEND_TEASER_IMAGE_URL) ??
      ClubExtendConfirmationDialog.EXTEND_TEASER_IMAGE_URL;
    if (this._controller.config != null) {
      s = this._controller.config.updateUrlProtocol(s);
    }
    this.loadAssetFromUrl(
      "club_teaser",
      "club_teaser",
      s,
      ClubExtendConfirmationDialog.TEASER_IMAGE_MIME_TYPE,
      this.onTeaserLoaded,
    );
    let o = this._view.findChildByName("itemlist_vertical");
    let d = this._view.findChildByName("total_amount_line");
    let c = this._view.findChildByName("background_container");
    if (o != null && d != null && c != null) {
      c.height = o.y + d.height + d.y;
    }
    this._creditAnimationBitmap = this._view.findChildByName(
      ClubExtendConfirmationDialog.YOUR_PRICE_ICON_BITMAP_ELEMENT_NAME,
    );
    for (let f = 0; f < ClubExtendConfirmationDialog.CREDIT_IMAGE_COUNT; f++) {
      let b = this._controller.assets?.getAssetByName(`icon_credit_${f}`)?.content;
      this._creditImages[f] = b?.clone() ?? null;
    }
    this.startAnimation();
  }
  setActivityPointIconStyle(e) {
    let t = this._view?.findChildByName(e);
    if (t != null && this._offer != null) {
      t.style = ActivityPointTypeEnum.getIconStyleFor(
        this._offer._originalActivityPointType,
        this._controller?.config ?? null,
        true,
      );
    }
  }
  onMouseOutLaterRegion = __name(() => {
    if (this._maybeLaterLink != null) {
      this._maybeLaterLink.textColor = ClubExtendConfirmationDialog.LINK_COLOR_DEFAULT;
    }
  }, "onMouseOutLaterRegion");
  onMouseOverLaterRegion = __name(() => {
    if (this._maybeLaterLink != null) {
      this._maybeLaterLink.textColor = ClubExtendConfirmationDialog.LINK_COLOR_HOVER;
    }
  }, "onMouseOverLaterRegion");
  startAnimation() {
    this.clearAnimation();
    this.setAnimationFrame();
    this._animationTriggerTimer = new Timer(ClubExtendConfirmationDialog.ANIMATION_TRIGGER_INTERVAL);
    this._animationTriggerTimer.addEventListener(TimerEvent.TIMER, this.onAnimationTrigger);
    this._animationTriggerTimer.start();
  }
  clearAnimation() {
    this._animationFrame = 0;
    this._animationRound = 0;
    if (this._animationFrameTimer != null) {
      this._animationFrameTimer.stop();
      this._animationFrameTimer.removeEventListener(TimerEvent.TIMER, this.onAnimationFrame);
      this._animationFrameTimer.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onAnimationFrameComplete);
      this._animationFrameTimer = null;
    }
    if (this._animationTriggerTimer != null) {
      this._animationTriggerTimer.stop();
      this._animationTriggerTimer.removeEventListener(TimerEvent.TIMER, this.onAnimationTrigger);
      this._animationTriggerTimer = null;
    }
  }
  setAnimationFrame() {
    if (this._creditAnimationBitmap == null || this._animationFrame >= ClubExtendConfirmationDialog.CREDIT_IMAGE_COUNT)
      return;
    this._creditAnimationBitmap.bitmap?.dispose();
    let e = this._creditImages[this._animationFrame];
    if (e != null) {
      this._creditAnimationBitmap.bitmap = new BitmapData(
        this._creditAnimationBitmap.width,
        this._creditAnimationBitmap.height,
        true,
        0,
      );
      this._creditAnimationBitmap.bitmap.copyPixels(e, e.rect, new FlashPoint(0, 0));
    }
  }
  startAnimationFrame() {
    this._animationFrameTimer = new Timer(
      ClubExtendConfirmationDialog.ANIMATION_FRAME_INTERVAL,
      ClubExtendConfirmationDialog.CREDIT_IMAGE_COUNT - 1,
    );
    this._animationFrameTimer.addEventListener(TimerEvent.TIMER, this.onAnimationFrame);
    this._animationFrameTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onAnimationFrameComplete);
    this._animationFrameTimer.start();
  }
  onAnimationTrigger = __name(() => {
    this.startAnimationFrame();
  }, "onAnimationTrigger");
  onAnimationFrame = __name(() => {
    this._animationFrame++;
    this.setAnimationFrame();
  }, "onAnimationFrame");
  onAnimationFrameComplete = __name(() => {
    this._animationFrameTimer?.stop();
    this._animationFrameTimer = null;
    this._animationFrame = 0;
    this.setAnimationFrame();
    if (this._animationRound === 0) {
      this._animationRound = 1;
      this.startAnimationFrame();
    } else {
      this._animationRound = 0;
    }
  }, "onAnimationFrameComplete");
  getBitmapDataFromAsset(e) {
    return this._controller?.assets?.getAssetByName(e)?.content ?? null;
  }
  setElementBitmapData(e, t) {
    let r = this._view?.findChildByName(e);
    if (r != null) {
      r.bitmap?.dispose();
      if (t != null) {
        if (r.width !== t.width) {
          r.width = t.width;
        }
        if (r.height !== t.height) {
          r.height = t.height;
        }
        r.bitmap = new BitmapData(r.width, r.height, true, 0);
        r.bitmap.copyPixels(t, t.rect, new FlashPoint(0, 0));
      }
    }
  }
  loadAssetFromUrl(e, t, r, a, s) {
    let o = this.getBitmapDataFromAsset(t);
    if (o != null) {
      this.setElementBitmapData(e, o);
      return true;
    }
    let d = this._controller?.assets?.loadAssetFromFile(t, new URLRequest(r), a);
    return d == null ? false : (d.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, s), true);
  }
  onTeaserLoaded = __name((e) => {
    if (this._disposed) return;
    let t = e.target;
    let r = t != null ? this.getBitmapDataFromAsset(t.assetName) : null;
    this.setElementBitmapData("club_teaser", r);
  }, "onTeaserLoaded");
  windowEventHandler = __name((e, t) => {
    let r = e;
    let a = t;
    if (!(
      r?.type !== WindowMouseEvent.CLICK ||
      a == null ||
      this._controller == null ||
      this._offer == null ||
      this._disposed
    ))
      switch (a.name) {
        case "buy_now_button":
          this._controller.confirmSelection();
          break;
        case "header_button_close":
        case "maybe_later_region":
          this._controller.closeConfirmation();
          break;
        default:
          break;
      }
  }, "windowEventHandler");
  createWindow(e) {
    let r = this._controller?.assets?.getAssetByName(e)?.content ?? null;
    return this._controller?.windowManager == null || r == null || this._disposed
      ? null
      : this._controller.windowManager.buildFromXML(r);
  }
  setCaption(e, t) {
    let r = this._view?.findChildByName(e);
    if (r != null) {
      r.caption = t;
    }
  }
};
