var PhotoPurchaseConfirmationDialog = class PhotoPurchaseConfirmationDialog {
  constructor(widget, caption) {
    this._widget = widget;
    this._caption = caption;
    this._window = this._widget?.getXmlWindow("photo_purchase_confirmation");
    let contentlist = this._window?.content?.getChildByName("contentlist");
    if (this._widget?.component?.getBoolean("camera.competition.enabled"))
      TextWindowUtils.setHTMLLinkStyle(this._window?.findChildByName("competition_info"), 16777215, 16777215, 16777215);
    else if (contentlist != null) {
      let competitionWrapper = contentlist.getListItemByName("competition_wrapper");
      if (competitionWrapper != null) {
        contentlist.removeListItem(competitionWrapper);
      }
    }
    if (this._widget?.component?.getBoolean("disclaimer.credit_spending.enabled")) this.setDisclaimerAccepted(false);
    else if (contentlist != null) {
      let disclaimer = contentlist.getListItemByName("disclaimer");
      if (disclaimer != null) {
        contentlist.removeListItem(disclaimer);
      }
      this.setDisclaimerAccepted(true);
    }
    if (!this._widget?.component?.getBoolean("camera.photo.publishing.enabled") && contentlist != null) {
      let publishWrapper = contentlist.getListItemByName("publish_wrapper");
      if (publishWrapper != null) {
        contentlist.removeListItem(publishWrapper);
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
    let productImage = this._window.findChildByName("product_image");
    let flashPoint = new FlashPoint();
    productImage?.getGlobalPosition(flashPoint);
    let bitmapData = new BitmapData(120, 120, true, 0);
    let scale = bitmapData.width / this._image.width;
    let flashMatrix = new FlashMatrix(scale, 0, 0, scale, 0, 0);
    bitmapData.draw(this._image, flashMatrix);
    this._widget?.handler.containerRef?.toolbar?.createTransitionToIcon(
      HabboToolbarIconEnum.INVENTORY,
      bitmapData,
      flashPoint.x,
      flashPoint.y,
    );
    let statusInfo = this._window.findChildByName("status_info");
    if (statusInfo) {
      statusInfo.caption =
        this._widget?.localizations?.getLocalization("camera.purchase.successful", "camera.purchase.successful") ?? "";
    }
    let buyButton = this._window.findChildByName("buy_button");
    if (buyButton) {
      buyButton.caption =
        this._widget?.localizations?.getLocalization(
          "camera.buy.another.button.text",
          "camera.buy.another.button.text",
        ) ?? "";
    }
    let inventoryLinkArea = this._window.findChildByName("inventory_link_area");
    if (inventoryLinkArea) {
      inventoryLinkArea.visible = true;
    }
    this._purchaseCount++;
    let purchaseCountText = this._window.findChildByName("purchase_count");
    if (purchaseCountText != null) {
      purchaseCountText.caption = "";
      purchaseCountText.caption = this._purchaseCount.toString();
    }
    this.setState(PhotoPurchaseConfirmationDialog.STATE_IMAGE_LOADED);
  }
  loadRenderedPhoto(photoPath) {
    if (this._widget == null) return;
    if (photoPath.length < 1) {
      this.setRenderingFailed();
      this._widget.windowManager?.alert("${generic.alert.title}", "${camera.render.count.info}", 0, null);
      return;
    }
    let url = `${this._widget.component?.getProperty("stories.image_url_base") ?? ""}${photoPath}`;
    this.removeRenderedPhotoLoader();
    this._renderedPhotoLoader = new BitmapFileLoader("image/png");
    this._renderedPhotoLoader.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onImageLoaded);
    this._renderedPhotoLoader.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.onPhotoLoadError);
    this._renderedPhotoLoader.load(new URLRequest(url));
  }
  setRenderingFailed() {
    if (this._window == null) return;
    let productImage = this._window.findChildByName("product_image");
    if (productImage != null) {
      this._image = new BitmapData(Math.max(1, productImage.width), Math.max(1, productImage.height), false, 0);
      productImage.bitmap?.dispose();
      productImage.bitmap = this._image.clone();
    }
    this.setState(PhotoPurchaseConfirmationDialog.STATE_RENDERING_FAILED);
  }
  publishingStatus(cameraPublishStatusMessageEvent) {
    if (this._window == null) return;
    let parser = cameraPublishStatusMessageEvent.getParser();
    if (parser.isOk()) {
      this._extraDataId = parser.getExtraDataId();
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
      let secondsToWait = parser.getSecondsToWait();
      let minutes = Math.floor(secondsToWait / 60) + 1;
      let message =
        this._widget?.localizations?.registerParameter?.("camera.publish.wait", "minutes", minutes.toString()) ??
        this._widget?.localizations?.getLocalization("camera.publish.wait", "camera.publish.wait") ??
        "";
      this._widget?.windowManager?.alert("${generic.alert.title}", message, 0, null);
      this._window.findChildByName("status_info").caption = "";
      if (this._publishTimer == null) {
        this._publishTimer = new Timer(secondsToWait * 1e3, 1);
        this._publishTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onPublishTimerComplete);
      } else {
        this._publishTimer.reset();
        this._publishTimer.delay = secondsToWait * 1e3;
      }
      this._publishTimer.start();
    }
    this.setState(PhotoPurchaseConfirmationDialog.STATE_IMAGE_LOADED);
  }
  competitionStatus(competitionStatusMessageEvent) {
    if (this._window == null || this._window.findChildByName("competition_wrapper") == null) return;
    let parser = competitionStatusMessageEvent.getParser();
    if (parser.isOk()) {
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
    } else if (parser.getErrorReason() === "too-many-submits") {
      this._window.findChildByName("status_info").caption =
        this._widget?.localizations?.getLocalization("generic.failed", "generic.failed") ?? "";
      this._window.findChildByName("competition_name").caption =
        this._widget?.localizations?.getLocalization(
          "camera.competition.limit.info",
          "camera.competition.limit.info",
        ) ?? "";
    } else if (parser.getErrorReason() === "email-not-verified") {
      this._competitionSubmitted = false;
      this._window.findChildByName("status_info").caption =
        this._widget?.localizations?.getLocalization("generic.failed", "generic.failed") ?? "";
      let confirmDialog = this._widget?.windowManager?.confirm(
        "${generic.alert.title}",
        "${camera.competition.email.not.verified}",
        HabboAlertDialogFlag.BUTTON_OK | HabboAlertDialogFlag.BUTTON_CANCEL,
        this.onEmailVerificationGo,
      );
      confirmDialog?.setButtonCaption(
        HabboAlertDialogFlag.BUTTON_OK,
        new AlertDialogCaption(
          this._widget?.localizations?.getLocalization("email.settings", "email.settings") ?? "",
          "",
          true,
        ),
      );
      confirmDialog?.setButtonCaption(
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
    let competitionButton = this._window.findChildByName("competition_button");
    if (competitionButton != null && competitionButton.y < 10) {
      competitionButton.y = 10;
    }
  }
  setPrices(creditPrice, ducketPrice, publishDucketPrice) {
    let purchaseCreditCostText = this._window?.findChildByName("purchase_credit_cost_text");
    if (purchaseCreditCostText) {
      purchaseCreditCostText.text = creditPrice.toString();
    }
    let purchaseDucketCostText = this._window?.findChildByName("purchase_ducket_cost_text");
    if (ducketPrice > 0) {
      if (purchaseDucketCostText) {
        purchaseDucketCostText.text = ducketPrice.toString();
      }
    } else {
      if (purchaseDucketCostText) {
        purchaseDucketCostText.visible = false;
      }
      if (this._window?.findChildByName("ducket_icon")) {
        this._window.findChildByName("ducket_icon").visible = false;
      }
    }
    let publishDucketCostText = this._window?.findChildByName("publish_ducket_cost_text");
    if (publishDucketCostText) {
      publishDucketCostText.text = publishDucketPrice.toString();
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
  checkPurse(creditPrice, ducketPrice) {
    let catalog = this._widget?.catalog;
    let purse = catalog?.getPurse();
    return (purse?.credits ?? 0) < creditPrice
      ? (catalog?.showNotEnoughCreditsAlert(), false)
      : (purse?.getActivityPointsForType(ActivityPointTypeEnum.DUCKET) ?? 0) < ducketPrice
        ? (catalog?.showNotEnoughActivityPointsAlert(ActivityPointTypeEnum.DUCKET), false)
        : true;
  }
  disableButtons(waiting) {
    let buyButton = this._window?.findChildByName("buy_button");
    let publishButton = this._window?.findChildByName("publish_button");
    let competitionButton = this._window?.findChildByName("competition_button");
    buyButton?.disable();
    publishButton?.disable();
    competitionButton?.disable();
    if (waiting) {
      let cancelButton = this._window?.findChildByName("cancel_button");
      if (cancelButton) {
        cancelButton.caption = this._widget?.localizations?.getLocalization("generic.close", "generic.close") ?? "";
      }
      let statusInfo = this._window?.findChildByName("status_info");
      if (statusInfo) {
        statusInfo.caption =
          this._widget?.localizations?.getLocalization("camera.purchase.pleasewait", "camera.purchase.pleasewait") ??
          "";
      }
    }
  }
  setState(state) {
    if (this._window == null) return;
    this._state = state;
    let buyButton = this._window.findChildByName("buy_button");
    let publishButton = this._window.findChildByName("publish_button");
    let competitionButton = this._window.findChildByName("competition_button");
    switch (state) {
      case PhotoPurchaseConfirmationDialog.STATE_LOADING_IMAGE:
        this.disableButtons(false);
        break;
      case PhotoPurchaseConfirmationDialog.STATE_IMAGE_LOADED:
        if (this._disclaimerAccepted) {
          buyButton?.enable();
        }
        if (!this._publishDisabled) {
          publishButton?.enable();
        }
        if (!this._competitionSubmitted) {
          competitionButton?.enable();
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
  setImage(image) {
    if (this._window == null) return;
    let productImage = this._window.findChildByName("product_image");
    if (productImage == null) return;
    productImage.bitmap?.dispose();
    productImage.bitmap = new BitmapData(Math.max(1, productImage.width), Math.max(1, productImage.height), true, 0);
    let scale = productImage.width / image.width;
    productImage.bitmap.draw(image, new FlashMatrix(scale, 0, 0, scale, 0, 0), null, null, null, true);
    this._image = image;
  }
  onPublishTimerComplete = __name((event) => {
    this._publishDisabled = false;
    this._publishTimer = null;
    if (this._state === PhotoPurchaseConfirmationDialog.STATE_IMAGE_LOADED) {
      this._window?.findChildByName("publish_button")?.enable();
    }
  }, "onPublishTimerComplete");
  onImageLoaded = __name((event) => {
    let target = event.target;
    if (!(target == null || target !== this._renderedPhotoLoader))
      try {
        let bitmapData = new PngBitmapDataDecoder().decode(target.bytes);
        if (bitmapData != null) {
          this.setImage(bitmapData);
          let statusInfo = this._window?.findChildByName("status_info");
          if (statusInfo) {
            statusInfo.caption =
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
  onPhotoLoadError = __name((event) => {
    this.removeRenderedPhotoLoader();
    this.setRenderingFailed();
    this._widget?.windowManager?.alert("${generic.alert.title}", "${camera.render.count.info}", 0, null);
  }, "onPhotoLoadError");
  onEmailVerificationGo = __name((dialog, event) => {
    if (event.type === WindowEvent.WINDOW_EVENT_OK) {
      let property = this._widget?.component?.getProperty("email.verification.url") ?? "";
      if (!StringUtil.isEmpty(property)) {
        let target = (this._widget?.component?.getInteger("spaweb", 0) ?? 0) === 1 ? "" : "_blank";
        navigateToURL(new URLRequest(property), target);
      }
    }
    dialog.dispose();
  }, "onEmailVerificationGo");
  windowEventHandler = __name((event, target) => {
    if (!(event.type !== WindowMouseEvent.CLICK && event.type !== WindowMouseEvent.DOUBLE_CLICK))
      switch (target.name) {
        case "spending_disclaimer":
          this.setDisclaimerAccepted(target?.isSelected ?? false);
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
          let userName = this._widget?.container?.sessionDataManager?.userName ?? "";
          HabboWebTools.openPage(`/profile/${userName}/photo/${this._extraDataId ?? ""}`);
          return;
        }
        case "header_button_close":
        case "cancel_button":
          this._widget?.startTakingPhoto("photoPurchaseCancel");
          this.hide();
          return;
      }
  }, "windowEventHandler");
  setDisclaimerAccepted(disclaimerAccepted) {
    let buyButton = this._window?.findChildByName("buy_button");
    if (buyButton != null) {
      this._disclaimerAccepted = disclaimerAccepted;
      if (disclaimerAccepted && this._state === PhotoPurchaseConfirmationDialog.STATE_IMAGE_LOADED) {
        buyButton.enable();
      } else {
        buyButton.disable();
      }
    }
  }
};
