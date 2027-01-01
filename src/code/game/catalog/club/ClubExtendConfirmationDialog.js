var ClubExtendConfirmationDialog = class ClubExtendConfirmationDialog {
  constructor(controller, offer) {
    this._controller = controller;
    this._offer = offer;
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
      for (let i = 0; i < ClubExtendConfirmationDialog.CREDIT_IMAGE_COUNT; i++) {
        this._creditImages[i]?.dispose();
        this._creditImages[i] = null;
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
      let clubLevelIcon = this._view.findChildByName("club_level_icon");
      if (clubLevelIcon != null) {
        clubLevelIcon.style = HabboIconType.CLUB_ICON_GIGANTIC;
        clubLevelIcon.x += 15;
      }
    }
    let localization = this._controller.localization;
    this.setCaption("normal_price_price_left", String(this._offer.originalPrice));
    this.setCaption("normal_price_price_right", String(this._offer.originalActivityPointPrice));
    this.setCaption("you_save_price_left", String(this._offer.discountCreditAmount));
    this.setCaption("you_save_price_right", String(this._offer.discountActivityPointAmount));
    this.setCaption("your_price_price_left", String(this._offer.priceCredits));
    this.setCaption("your_price_price_right", String(this._offer.priceActivityPoints));
    if (this._view.title != null) {
      this._view.title.caption = localization?.getLocalization(`${this._localizationKey}confirm.caption`) ?? "";
    }
    this.setCaption("extend_title", localization?.getLocalization(`${this._localizationKey}confirm.title`) ?? "");
    this.setCaption("normal_price_label", localization?.getLocalization(`${this._localizationKey}normal.label`) ?? "");
    this.setCaption("you_save_label", localization?.getLocalization(`${this._localizationKey}save.label`) ?? "");
    this.setCaption("your_price_label", localization?.getLocalization(`${this._localizationKey}price.label`) ?? "");
    this.setCaption("buy_now_button", localization?.getLocalization(`${this._localizationKey}buy.button`) ?? "");
    this.setCaption("maybe_later_link", localization?.getLocalization(`${this._localizationKey}later.link`) ?? "");
    let expirationCaption = "";
    if (this._offer._subscriptionDaysLeft > 1) {
      localization?.registerParameter(
        `${this._localizationKey}expiration_days_left`,
        "day",
        this._offer._subscriptionDaysLeft.toString(),
      );
      localization?.registerParameter(
        `${this._localizationKey}expiration_days_left`,
        "duration",
        (31 * this._offer.months).toString(),
      );
      expirationCaption = localization?.getLocalization(`${this._localizationKey}expiration_days_left`) ?? "";
    } else {
      expirationCaption = localization?.getLocalization(`${this._localizationKey}expires_today`) ?? "";
    }
    this.setCaption("offer_expiration", expirationCaption);
    this._maybeLaterRegion = this._view.findChildByName("maybe_later_region");
    this._maybeLaterLink = this._view.findChildByName("maybe_later_link");
    this._maybeLaterRegion?.addEventListener(WindowMouseEvent.OUT, this.onMouseOutLaterRegion);
    this._maybeLaterRegion?.addEventListener(WindowMouseEvent.OVER, this.onMouseOverLaterRegion);
    let bitmapDataFromAsset = this.getBitmapDataFromAsset("icon_credit_0");
    this.setElementBitmapData("normal_price_icon_left", bitmapDataFromAsset);
    this.setElementBitmapData("you_save_icon_left", bitmapDataFromAsset);
    this.setActivityPointIconStyle("normal_price_icon_right");
    this.setActivityPointIconStyle("you_save_icon_right");
    this.setActivityPointIconStyle("your_price_icon_right");
    let clubTeaser = this._view.findChildByName("club_teaser");
    if (clubTeaser != null) {
      clubTeaser.x = 1;
      clubTeaser.y = this._view.height - 144;
      clubTeaser.height = 144;
      clubTeaser.width = 133;
    }
    let teaserImageUrl =
      this._controller.config?.interpolate(ClubExtendConfirmationDialog.EXTEND_TEASER_IMAGE_URL) ??
      ClubExtendConfirmationDialog.EXTEND_TEASER_IMAGE_URL;
    if (this._controller.config != null) {
      teaserImageUrl = this._controller.config.updateUrlProtocol(teaserImageUrl);
    }
    this.loadAssetFromUrl(
      "club_teaser",
      "club_teaser",
      teaserImageUrl,
      ClubExtendConfirmationDialog.TEASER_IMAGE_MIME_TYPE,
      this.onTeaserLoaded,
    );
    let itemlistVertical = this._view.findChildByName("itemlist_vertical");
    let totalAmountLine = this._view.findChildByName("total_amount_line");
    let backgroundElement = this._view.findChildByName("background_container");
    if (itemlistVertical != null && totalAmountLine != null && backgroundElement != null) {
      backgroundElement.height = itemlistVertical.y + totalAmountLine.height + totalAmountLine.y;
    }
    this._creditAnimationBitmap = this._view.findChildByName(
      ClubExtendConfirmationDialog.YOUR_PRICE_ICON_BITMAP_ELEMENT_NAME,
    );
    for (let i = 0; i < ClubExtendConfirmationDialog.CREDIT_IMAGE_COUNT; i++) {
      let content = this._controller.assets?.getAssetByName(`icon_credit_${i}`)?.content;
      this._creditImages[i] = content?.clone() ?? null;
    }
    this.startAnimation();
  }
  setActivityPointIconStyle(iconElementName) {
    let iconElement = this._view?.findChildByName(iconElementName);
    if (iconElement != null && this._offer != null) {
      iconElement.style = ActivityPointTypeEnum.getIconStyleFor(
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
    let creditFrameImage = this._creditImages[this._animationFrame];
    if (creditFrameImage != null) {
      this._creditAnimationBitmap.bitmap = new BitmapData(
        this._creditAnimationBitmap.width,
        this._creditAnimationBitmap.height,
        true,
        0,
      );
      this._creditAnimationBitmap.bitmap.copyPixels(creditFrameImage, creditFrameImage.rect, new FlashPoint(0, 0));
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
  getBitmapDataFromAsset(assetName) {
    return this._controller?.assets?.getAssetByName(assetName)?.content ?? null;
  }
  setElementBitmapData(elementName, bitmapData) {
    let element = this._view?.findChildByName(elementName);
    if (element != null) {
      element.bitmap?.dispose();
      if (bitmapData != null) {
        if (element.width !== bitmapData.width) {
          element.width = bitmapData.width;
        }
        if (element.height !== bitmapData.height) {
          element.height = bitmapData.height;
        }
        element.bitmap = new BitmapData(element.width, element.height, true, 0);
        element.bitmap.copyPixels(bitmapData, bitmapData.rect, new FlashPoint(0, 0));
      }
    }
  }
  loadAssetFromUrl(elementName, assetName, url, mimeType, callback) {
    let bitmapDataFromAsset = this.getBitmapDataFromAsset(assetName);
    if (bitmapDataFromAsset != null) {
      this.setElementBitmapData(elementName, bitmapDataFromAsset);
      return true;
    }
    let assetFromFile = this._controller?.assets?.loadAssetFromFile(assetName, new URLRequest(url), mimeType);
    return assetFromFile == null
      ? false
      : (assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, callback), true);
  }
  onTeaserLoaded = __name((event) => {
    if (this._disposed) return;
    let target = event.target;
    let teaserBitmapData = target != null ? this.getBitmapDataFromAsset(target.assetName) : null;
    this.setElementBitmapData("club_teaser", teaserBitmapData);
  }, "onTeaserLoaded");
  windowEventHandler = __name((rawEvent, rawElement) => {
    let clickEvent = rawEvent;
    let clickedElement = rawElement;
    if (!(
      clickEvent?.type !== WindowMouseEvent.CLICK ||
      clickedElement == null ||
      this._controller == null ||
      this._offer == null ||
      this._disposed
    ))
      switch (clickedElement.name) {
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
  createWindow(assetName) {
    let content = this._controller?.assets?.getAssetByName(assetName)?.content ?? null;
    return this._controller?.windowManager == null || content == null || this._disposed
      ? null
      : this._controller.windowManager.buildFromXML(content);
  }
  setCaption(elementName, captionText) {
    let element = this._view?.findChildByName(elementName);
    if (element != null) {
      element.caption = captionText;
    }
  }
};
