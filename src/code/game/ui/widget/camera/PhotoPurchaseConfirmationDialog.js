var PhotoPurchaseConfirmationDialog = class PhotoPurchaseConfirmationDialog {
  constructor(e, t) {
    this._widget = e;
    this._caption = t;
    this._window = this._widget?.getXmlWindow("photo_purchase_confirmation");
    let r = this._window?.content?.getChildByName("contentlist");
    if (this._widget?.component?.getBoolean("camera.competition.enabled"))
      TextWindowUtils.setHTMLLinkStyle(this._window?.findChildByName("competition_info"), 16777215, 16777215, 16777215);
    else if (r != null) {
      let a = r.getListItemByName("competition_wrapper");
      if (a != null) {
        r.removeListItem(a);
      }
    }
    if (this._widget?.component?.getBoolean("disclaimer.credit_spending.enabled")) this.setDisclaimerAccepted(false);
    else if (r != null) {
      let a = r.getListItemByName("disclaimer");
      if (a != null) {
        r.removeListItem(a);
      }
      this.setDisclaimerAccepted(true);
    }
    if (!this._widget?.component?.getBoolean("camera.photo.publishing.enabled") && r != null) {
      let a = r.getListItemByName("publish_wrapper");
      if (a != null) {
        r.removeListItem(a);
      }
    }
    this._window?.resizeToFitContent();
    this.setState(PhotoPurchaseConfirmationDialog.STATE_LOADING_IMAGE);
    this._window?.center();
    if (this._window != null) {
      this._window.procedure = this.windowEventHandler;
    }
  }
  static {
    __name(this, "PhotoPurchaseConfirmationDialog");
  }
  static STATE_LOADING_IMAGE = "loading_image";
  static STATE_IMAGE_LOADED = "image_loaded";
  static STATE_WAITING_PURCHASE_TO_COMPLETE = "waiting_purchase_to_complete";
  static STATE_WAITING_PUBLISH_TO_COMPLETE = "waiting_publish_to_complete";
  static STATE_WAITING_COMPETITION_SUBMIT_TO_COMPLETE = "waiting_competition_submit_to_complete";
  static STATE_RENDERING_FAILED = "rendering_failed";
  _state = PhotoPurchaseConfirmationDialog.STATE_LOADING_IMAGE;
  _window;
  _image = null;
  _disclaimerAccepted = false;
  _competitionSubmitted = false;
  _publishDisabled = false;
  _extraDataId = null;
  _publishTimer = null;
  _purchaseCount = 0;
  _renderedPhotoLoader = null;
  animateIconToToolbar() {
    if (this._window == null || this._image == null) return;
    let e = this._window.findChildByName("product_image");
    let t = new FlashPoint();
    e?.getGlobalPosition(t);
    let r = new BitmapData(120, 120, true, 0);
    let a = r.width / this._image.width;
    let s = new FlashMatrix(a, 0, 0, a, 0, 0);
    r.draw(this._image, s);
    this._widget?.handler.containerRef?.toolbar?.createTransitionToIcon(HabboToolbarIconEnum.INVENTORY, r, t.x, t.y);
    let o = this._window.findChildByName("status_info");
    if (o) {
      o.caption =
        this._widget?.localizations?.getLocalization("camera.purchase.successful", "camera.purchase.successful") ?? "";
    }
    let d = this._window.findChildByName("buy_button");
    if (d) {
      d.caption =
        this._widget?.localizations?.getLocalization(
          "camera.buy.another.button.text",
          "camera.buy.another.button.text",
        ) ?? "";
    }
    let c = this._window.findChildByName("inventory_link_area");
    if (c) {
      c.visible = true;
    }
    this._purchaseCount++;
    let f = this._window.findChildByName("purchase_count");
    if (f != null) {
      f.caption = "";
      f.caption = this._purchaseCount.toString();
    }
    this.setState(PhotoPurchaseConfirmationDialog.STATE_IMAGE_LOADED);
  }
  loadRenderedPhoto(e) {
    if (this._widget == null) return;
    if (e.length < 1) {
      this.setRenderingFailed();
      this._widget.windowManager?.alert("${generic.alert.title}", "${camera.render.count.info}", 0, null);
      return;
    }
    let t = `${this._widget.component?.getProperty("stories.image_url_base") ?? ""}${e}`;
    this.removeRenderedPhotoLoader();
    this._renderedPhotoLoader = new BitmapFileLoader("image/png");
    this._renderedPhotoLoader.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onImageLoaded);
    this._renderedPhotoLoader.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.onPhotoLoadError);
    this._renderedPhotoLoader.load(new URLRequest(t));
  }
  setRenderingFailed() {
    if (this._window == null) return;
    let e = this._window.findChildByName("product_image");
    if (e != null) {
      this._image = new BitmapData(Math.max(1, e.width), Math.max(1, e.height), false, 0);
      e.bitmap?.dispose();
      e.bitmap = this._image.clone();
    }
    this.setState(PhotoPurchaseConfirmationDialog.STATE_RENDERING_FAILED);
  }
  publishingStatus(e) {
    if (this._window == null) return;
    let t = e.getParser();
    if (t.isOk()) {
      this._extraDataId = t.getExtraDataId();
      this._window.findChildByName("status_info").caption =
        this._widget?.localizations?.getLocalization("camera.publish.successful", "camera.publish.successful") ?? "";
      this._window.findChildByName("publish_explanation").caption =
        this._widget?.localizations?.getLocalization("camera.publish.successful", "camera.publish.successful") ?? "";
      this._window.findChildByName("publish_detailed_explanation").caption =
        this._widget?.localizations?.getLocalization(
          "camera.publish.success.short.info",
          "camera.publish.success.short.info",
        ) ?? "";
      if (this._window.findChildByName("publish_button")) {
        this._window.findChildByName("publish_button").visible = false;
      }
      if (this._window.findChildByName("publish_price_area")) {
        this._window.findChildByName("publish_price_area").visible = false;
      }
      if (this._window.findChildByName("publish_link_area")) {
        this._window.findChildByName("publish_link_area").visible = true;
      }
      if (this._publishTimer != null) {
        this._publishTimer.reset();
      }
    } else {
      let r = t.getSecondsToWait();
      let a = Math.floor(r / 60) + 1;
      let s =
        this._widget?.localizations?.registerParameter?.("camera.publish.wait", "minutes", a.toString()) ??
        this._widget?.localizations?.getLocalization("camera.publish.wait", "camera.publish.wait") ??
        "";
      this._widget?.windowManager?.alert("${generic.alert.title}", s, 0, null);
      this._window.findChildByName("status_info").caption = "";
      if (this._publishTimer == null) {
        this._publishTimer = new Timer(r * 1e3, 1);
        this._publishTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onPublishTimerComplete);
      } else {
        this._publishTimer.reset();
        this._publishTimer.delay = r * 1e3;
      }
      this._publishTimer.start();
    }
    this.setState(PhotoPurchaseConfirmationDialog.STATE_IMAGE_LOADED);
  }
  competitionStatus(e) {
    if (this._window == null || this._window.findChildByName("competition_wrapper") == null) return;
    let t = e.getParser();
    if (t.isOk()) {
      this._window.findChildByName("status_info").caption =
        this._widget?.localizations?.getLocalization(
          "camera.competition.submitted.status",
          "camera.competition.submitted.status",
        ) ?? "";
      this._window.findChildByName("competition_name").caption =
        this._widget?.localizations?.getLocalization(
          "camera.competition.submitted.info",
          "camera.competition.submitted.info",
        ) ?? "";
    } else if (t.getErrorReason() === "too-many-submits") {
      this._window.findChildByName("status_info").caption =
        this._widget?.localizations?.getLocalization("generic.failed", "generic.failed") ?? "";
      this._window.findChildByName("competition_name").caption =
        this._widget?.localizations?.getLocalization(
          "camera.competition.limit.info",
          "camera.competition.limit.info",
        ) ?? "";
    } else if (t.getErrorReason() === "email-not-verified") {
      this._competitionSubmitted = false;
      this._window.findChildByName("status_info").caption =
        this._widget?.localizations?.getLocalization("generic.failed", "generic.failed") ?? "";
      let a = this._widget?.windowManager?.confirm(
        "${generic.alert.title}",
        "${camera.competition.email.not.verified}",
        HabboAlertDialogFlag.BUTTON_OK | HabboAlertDialogFlag.BUTTON_CANCEL,
        this.onEmailVerificationGo,
      );
      a?.setButtonCaption(
        HabboAlertDialogFlag.BUTTON_OK,
        new AlertDialogCaption(
          this._widget?.localizations?.getLocalization("email.settings", "email.settings") ?? "",
          "",
          true,
        ),
      );
      a?.setButtonCaption(
        HabboAlertDialogFlag.BUTTON_CANCEL,
        new AlertDialogCaption(
          this._widget?.localizations?.getLocalization("groupforum.settings.cancel", "groupforum.settings.cancel") ??
            "",
          "",
          true,
        ),
      );
    }
    this.setState(PhotoPurchaseConfirmationDialog.STATE_IMAGE_LOADED);
    let r = this._window.findChildByName("competition_button");
    if (r != null && r.y < 10) {
      r.y = 10;
    }
  }
  setPrices(e, t, r) {
    let a = this._window?.findChildByName("purchase_credit_cost_text");
    if (a) {
      a.text = e.toString();
    }
    let s = this._window?.findChildByName("purchase_ducket_cost_text");
    if (t > 0) {
      if (s) {
        s.text = t.toString();
      }
    } else {
      if (s) {
        s.visible = false;
      }
      if (this._window?.findChildByName("ducket_icon")) {
        this._window.findChildByName("ducket_icon").visible = false;
      }
    }
    let o = this._window?.findChildByName("publish_ducket_cost_text");
    if (o) {
      o.text = r.toString();
    }
  }
  hide() {
    this._window?.dispose();
    this._window = null;
    this._image = null;
    this._widget = null;
    this.removeRenderedPhotoLoader();
    this._publishTimer?.stop();
    this._publishTimer = null;
  }
  removeRenderedPhotoLoader() {
    this._renderedPhotoLoader?.removeEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onImageLoaded);
    this._renderedPhotoLoader?.removeEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.onPhotoLoadError);
    this._renderedPhotoLoader = null;
  }
  checkPurse(e, t) {
    let r = this._widget?.catalog;
    let a = r?.getPurse();
    return (a?.credits ?? 0) < e
      ? (r?.showNotEnoughCreditsAlert(), false)
      : (a?.getActivityPointsForType(ActivityPointTypeEnum.DUCKET) ?? 0) < t
        ? (r?.showNotEnoughActivityPointsAlert(ActivityPointTypeEnum.DUCKET), false)
        : true;
  }
  disableButtons(e) {
    let t = this._window?.findChildByName("buy_button");
    let r = this._window?.findChildByName("publish_button");
    let a = this._window?.findChildByName("competition_button");
    t?.disable();
    r?.disable();
    a?.disable();
    if (e) {
      let s = this._window?.findChildByName("cancel_button");
      if (s) {
        s.caption = this._widget?.localizations?.getLocalization("generic.close", "generic.close") ?? "";
      }
      let o = this._window?.findChildByName("status_info");
      if (o) {
        o.caption =
          this._widget?.localizations?.getLocalization("camera.purchase.pleasewait", "camera.purchase.pleasewait") ??
          "";
      }
    }
  }
  setState(e) {
    if (this._window == null) return;
    this._state = e;
    let t = this._window.findChildByName("buy_button");
    let r = this._window.findChildByName("publish_button");
    let a = this._window.findChildByName("competition_button");
    switch (e) {
      case PhotoPurchaseConfirmationDialog.STATE_LOADING_IMAGE:
        this.disableButtons(false);
        break;
      case PhotoPurchaseConfirmationDialog.STATE_IMAGE_LOADED:
        if (this._disclaimerAccepted) {
          t?.enable();
        }
        if (!this._publishDisabled) {
          r?.enable();
        }
        if (!this._competitionSubmitted) {
          a?.enable();
        }
        break;
      case PhotoPurchaseConfirmationDialog.STATE_WAITING_PURCHASE_TO_COMPLETE:
        this.disableButtons(true);
        if (this._widget?.component?.getBoolean("disclaimer.credit_spending.enabled")) {
          this.setDisclaimerAccepted(false);
        }
        break;
      case PhotoPurchaseConfirmationDialog.STATE_WAITING_PUBLISH_TO_COMPLETE:
        this._publishDisabled = true;
        this.disableButtons(true);
        break;
      case PhotoPurchaseConfirmationDialog.STATE_WAITING_COMPETITION_SUBMIT_TO_COMPLETE:
        this._competitionSubmitted = true;
        this.disableButtons(true);
        break;
      case PhotoPurchaseConfirmationDialog.STATE_RENDERING_FAILED:
        this.disableButtons(false);
        this._window.findChildByName("status_info").caption = "";
        break;
    }
  }
  setImage(e) {
    if (this._window == null) return;
    let t = this._window.findChildByName("product_image");
    if (t == null) return;
    t.bitmap?.dispose();
    t.bitmap = new BitmapData(Math.max(1, t.width), Math.max(1, t.height), true, 0);
    let r = t.width / e.width;
    t.bitmap.draw(e, new FlashMatrix(r, 0, 0, r, 0, 0), null, null, null, true);
    this._image = e;
  }
  onPublishTimerComplete = __name((e) => {
    this._publishDisabled = false;
    this._publishTimer = null;
    if (this._state === PhotoPurchaseConfirmationDialog.STATE_IMAGE_LOADED) {
      this._window?.findChildByName("publish_button")?.enable();
    }
  }, "onPublishTimerComplete");
  onImageLoaded = __name((e) => {
    let t = e.target;
    if (!(t == null || t !== this._renderedPhotoLoader))
      try {
        let r = new PngBitmapDataDecoder().decode(t.bytes);
        if (r != null) {
          this.setImage(r);
          let a = this._window?.findChildByName("status_info");
          if (a) {
            a.caption =
              this._widget?.localizations?.getLocalization("camera.confirm_phase.info", "camera.confirm_phase.info") ??
              "";
          }
          this.setState(PhotoPurchaseConfirmationDialog.STATE_IMAGE_LOADED);
        } else {
          this.setRenderingFailed();
          this._widget?.windowManager?.alert("${generic.alert.title}", "${camera.render.count.info}", 0, null);
        }
      } catch {
        this.setRenderingFailed();
        this._widget?.windowManager?.alert("${generic.alert.title}", "${camera.render.count.info}", 0, null);
      } finally {
        this.removeRenderedPhotoLoader();
      }
  }, "onImageLoaded");
  onPhotoLoadError = __name((e) => {
    this.removeRenderedPhotoLoader();
    this.setRenderingFailed();
    this._widget?.windowManager?.alert("${generic.alert.title}", "${camera.render.count.info}", 0, null);
  }, "onPhotoLoadError");
  onEmailVerificationGo = __name((e, t) => {
    if (t.type === WindowEvent.WINDOW_EVENT_OK) {
      let r = this._widget?.component?.getProperty("email.verification.url") ?? "";
      if (!StringUtil.isEmpty(r)) {
        let a = (this._widget?.component?.getInteger("spaweb", 0) ?? 0) === 1 ? "" : "_blank";
        navigateToURL(new URLRequest(r), a);
      }
    }
    e.dispose();
  }, "onEmailVerificationGo");
  windowEventHandler = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.CLICK && e.type !== WindowMouseEvent.DOUBLE_CLICK))
      switch (t.name) {
        case "spending_disclaimer":
          this.setDisclaimerAccepted(t?.isSelected ?? false);
          return;
        case "competition_button":
          if (this._state === PhotoPurchaseConfirmationDialog.STATE_IMAGE_LOADED) {
            this.setState(PhotoPurchaseConfirmationDialog.STATE_WAITING_COMPETITION_SUBMIT_TO_COMPLETE);
            this._widget?.handler.confirmPhotoCompetitionSubmit();
          }
          return;
        case "buy_button":
          if (
            this._state === PhotoPurchaseConfirmationDialog.STATE_IMAGE_LOADED &&
            this._disclaimerAccepted &&
            this.checkPurse(this._widget?.handler.creditPrice ?? 0, this._widget?.handler.ducketPrice ?? 0)
          ) {
            this.setState(PhotoPurchaseConfirmationDialog.STATE_WAITING_PURCHASE_TO_COMPLETE);
            this._widget?.handler.confirmPhotoPurchase();
          }
          return;
        case "publish_button":
          if (
            this._state === PhotoPurchaseConfirmationDialog.STATE_IMAGE_LOADED &&
            this.checkPurse(0, this._widget?.handler.publishDucketPrice ?? 0)
          ) {
            this.setState(PhotoPurchaseConfirmationDialog.STATE_WAITING_PUBLISH_TO_COMPLETE);
            this._widget?.handler.confirmPhotoPublish();
          }
          return;
        case "inventory_link":
          this._widget?.component?.context.createLinkEvent("inventory/open/furni");
          return;
        case "publish_link": {
          let r = this._widget?.container?.sessionDataManager?.userName ?? "";
          HabboWebTools.openPage(`/profile/${r}/photo/${this._extraDataId ?? ""}`);
          return;
        }
        case "header_button_close":
        case "cancel_button":
          this._widget?.startTakingPhoto("photoPurchaseCancel");
          this.hide();
          return;
      }
  }, "windowEventHandler");
  setDisclaimerAccepted(e) {
    let t = this._window?.findChildByName("buy_button");
    if (t != null) {
      this._disclaimerAccepted = e;
      if (e && this._state === PhotoPurchaseConfirmationDialog.STATE_IMAGE_LOADED) {
        t.enable();
      } else {
        t.disable();
      }
    }
  }
};
