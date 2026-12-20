var TargetedOfferDialogView = class TargetedOfferDialogView extends OfferView {
  static {
    __name(this, "TargetedOfferDialogView");
  }
  static IMAGE_DEFAULT_URL = "targetedoffers/offer_default.png";
  _quantity = 1;
  constructor(offerController, targetedOffer) {
    super(offerController, targetedOffer);
  }
  buildWindow(layoutName) {
    if (this._controller?.catalog.windowManager == null || this._offer == null) return;
    let content = this._controller.catalog.assets.getAssetByName(layoutName)?.content;
    if (
      content == null ||
      ((this._window = this._controller.catalog.windowManager.buildFromXML(content)), this._window == null)
    )
      return;
    let window = this._window;
    let textTitle = this._window.findChildByName("txt_title");
    let textDescription = this._window.findChildByName("txt_description");
    let textPriceLabel = this._window.findChildByName("txt_price_label");
    let illustration = this._window.findChildByName("bmp_illustration");
    let quantityInput = this._window.findChildByName("quantity_input");
    let itemList = this._window.findChildByName("itemlist");
    if (window?.title != null) {
      window.title.text = this.getLocalization(this._offer.title);
    }
    if (textTitle != null) {
      textTitle.text = this.getLocalization(this._offer.title);
    }
    if (textDescription != null) {
      textDescription.text = this.getLocalization(this._offer.description);
      this.setLinkStyle(textDescription);
    }
    if (textPriceLabel != null) {
      textPriceLabel.text = this.getLocalization("targeted.offer.price.label");
    }
    if (illustration != null) {
      let property = this._controller.catalog.getProperty("image.library.url");
      let previewImageOverride = this.getPreviewImageOverride(this._offer);
      let imagePath =
        previewImageOverride.length > 0
          ? previewImageOverride
          : this._offer.imageUrl.length > 0
            ? this._offer.imageUrl
            : TargetedOfferDialogView.IMAGE_DEFAULT_URL;
      illustration.assetUri = `${property}${imagePath}`;
    }
    let purchaseCostBox = this._window.findChildByName("purchase_cost_box");
    if (purchaseCostBox != null) {
      this._controller.catalog.utils.showPriceInContainer(purchaseCostBox, this._offer, this._quantity);
    }
    if (quantityInput != null) {
      quantityInput.text = String(this._quantity);
      quantityInput.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onQuantityInputEvent);
    } else if (this._offer.purchaseLimit <= 1 && itemList != null) {
      let cntQuantity = this._window.findChildByName("cnt_quantity");
      if (cntQuantity != null) {
        itemList.removeListItem(cntQuantity);
      }
    }
    this._timeLeftText = this.getLocalization("targeted.offer.timeleft", "");
    if (this._offer.expirationTime === 0 && itemList != null) {
      let cntTimeLeft = this._window.findChildByName("cnt_time_left");
      if (cntTimeLeft != null) {
        itemList.removeListItem(cntTimeLeft);
      }
    } else this.startUpdateTimer();
    this._window.procedure = this.onInput;
    this._window.center();
    this.updatePriceText();
    this.updateButtonStates();
  }
  setTimeLeft(timeLeft) {
    let textTimeLeft = this._window?.findChildByName("txt_time_left");
    if (textTimeLeft == null || ((textTimeLeft.text = timeLeft), this._timeLeftText === "")) return;
    let placeholderIndex = Math.max(this._timeLeftText.indexOf("%timeleft%"), 0);
    let timeLeftLabel1 = this._window?.findChildByName("txt_time_left_label_1");
    let timeLeftLabel2 = this._window?.findChildByName("txt_time_left_label_2");
    if (timeLeftLabel1 != null) {
      timeLeftLabel1.text = this._timeLeftText.substring(0, Math.max(0, placeholderIndex - 1));
    }
    if (timeLeftLabel2 != null) {
      timeLeftLabel2.text = this._timeLeftText.substring(placeholderIndex + 10);
    }
  }
  updateButtonStates() {
    if (this._offer == null) return;
    let textStatus = this._window?.findChildByName("txt_status");
    let buttonBuy = this._window?.findChildByName("btn_buy");
    let cntQuantity = this._window?.findChildByName("cnt_quantity");
    let getCreditsButton = this._window?.findChildByName("btn_get_credits");
    let hasEnoughBalance = this._offer.checkPurseBalance(this._controller?.catalog.getPurse() ?? null, this._quantity);
    if (textStatus != null && hasEnoughBalance) {
      textStatus.text = "";
    }
    if (cntQuantity != null) {
      cntQuantity.visible = this._offer.purchaseLimit > 1;
    }
    if (getCreditsButton != null) {
      getCreditsButton.visible = !hasEnoughBalance;
    }
    if (buttonBuy != null) {
      if (hasEnoughBalance && this.isQuantityValid()) {
        buttonBuy.enable();
      } else {
        buttonBuy.disable();
      }
    }
    let buttonBar = this._window?.findChildByName("itemlist_buttonbar");
    buttonBar?.arrangeListItems();
    buttonBar?.arrangeListItems();
  }
  updatePriceText() {
    if (this._offer == null) return;
    let textPriceCredits = this._window?.findChildByName("txt_price_credits");
    let textPriceActivityPoints = this._window?.findChildByName("txt_price_activityPoints");
    if (textPriceCredits != null) {
      textPriceCredits.text = String(this._quantity * this._offer.priceInCredits);
    }
    if (textPriceActivityPoints != null) {
      textPriceActivityPoints.text = String(this._quantity * this._offer.priceInActivityPoints);
    }
    let purchaseCostBox = this._window?.findChildByName("purchase_cost_box");
    if (purchaseCostBox != null) {
      this._controller?.catalog.utils.showPriceInContainer(purchaseCostBox, this._offer, this._quantity);
    }
  }
  onInput = __name((event, target) => {
    if (!(event.type !== WindowMouseEvent.DOWN || this._controller == null || this._offer == null))
      switch (target.name) {
        case "header_button_close":
          this._controller.minimizeOffer(this._offer);
          break;
        case "btn_get_credits":
          this._controller.purchaseCredits(this._offer);
          break;
        case "btn_buy":
          if (!this.isQuantityValid()) return;
          this._controller.showConfirmation(this._offer, this._quantity);
          break;
      }
  }, "onInput");
  isQuantityValid() {
    return this._quantity >= 1 && this._quantity <= this._offer.purchaseLimit;
  }
  onQuantityInputEvent = __name((event) => {
    let target = event.target;
    if (target == null || this._offer == null) return;
    let quantity = Number.parseInt(target.text, 10);
    if (
      (quantity === 0 && target.text !== "") ||
      Number.isNaN(quantity) ||
      quantity > 999 ||
      quantity > this._offer.purchaseLimit
    ) {
      target.text = String(this._quantity);
      return;
    }
    this._quantity = quantity;
    this.updatePriceText();
    this.updateButtonStates();
  }, "onQuantityInputEvent");
  setLinkStyle(textWindow) {
    new FlashStyleSheet().setStyle("a:link", { textDecoration: "underline" });
  }
  getPreviewImageOverride(targetedOffer) {
    return this._controller?.catalog.getProperty(`targeted.offer.override.preview_image.${targetedOffer.id}`) ?? "";
  }
};
