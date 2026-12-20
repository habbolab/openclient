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
    let childByName = this._window.findChildByName("txt_title");
    let childByName2 = this._window.findChildByName("txt_description");
    let childByName3 = this._window.findChildByName("txt_price_label");
    let illustration = this._window.findChildByName("bmp_illustration");
    let quantityInput = this._window.findChildByName("quantity_input");
    let itemList = this._window.findChildByName("itemlist");
    if (window?.title != null) {
      window.title.text = this.getLocalization(this._offer.title);
    }
    if (childByName != null) {
      childByName.text = this.getLocalization(this._offer.title);
    }
    if (childByName2 != null) {
      childByName2.text = this.getLocalization(this._offer.description);
      this.setLinkStyle(childByName2);
    }
    if (childByName3 != null) {
      childByName3.text = this.getLocalization("targeted.offer.price.label");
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
      let childByName = this._window.findChildByName("cnt_quantity");
      if (childByName != null) {
        itemList.removeListItem(childByName);
      }
    }
    this._timeLeftText = this.getLocalization("targeted.offer.timeleft", "");
    if (this._offer.expirationTime === 0 && itemList != null) {
      let childByName = this._window.findChildByName("cnt_time_left");
      if (childByName != null) {
        itemList.removeListItem(childByName);
      }
    } else this.startUpdateTimer();
    this._window.procedure = this.onInput;
    this._window.center();
    this.updatePriceText();
    this.updateButtonStates();
  }
  setTimeLeft(timeLeft) {
    let childByName = this._window?.findChildByName("txt_time_left");
    if (childByName == null || ((childByName.text = timeLeft), this._timeLeftText === "")) return;
    let placeholderIndex = Math.max(this._timeLeftText.indexOf("%timeleft%"), 0);
    let childByName2 = this._window?.findChildByName("txt_time_left_label_1");
    let childByName3 = this._window?.findChildByName("txt_time_left_label_2");
    if (childByName2 != null) {
      childByName2.text = this._timeLeftText.substring(0, Math.max(0, placeholderIndex - 1));
    }
    if (childByName3 != null) {
      childByName3.text = this._timeLeftText.substring(placeholderIndex + 10);
    }
  }
  updateButtonStates() {
    if (this._offer == null) return;
    let childByName = this._window?.findChildByName("txt_status");
    let childByName2 = this._window?.findChildByName("btn_buy");
    let childByName3 = this._window?.findChildByName("cnt_quantity");
    let getCreditsButton = this._window?.findChildByName("btn_get_credits");
    let hasEnoughBalance = this._offer.checkPurseBalance(this._controller?.catalog.getPurse() ?? null, this._quantity);
    if (childByName != null && hasEnoughBalance) {
      childByName.text = "";
    }
    if (childByName3 != null) {
      childByName3.visible = this._offer.purchaseLimit > 1;
    }
    if (getCreditsButton != null) {
      getCreditsButton.visible = !hasEnoughBalance;
    }
    if (childByName2 != null) {
      if (hasEnoughBalance && this.isQuantityValid()) {
        childByName2.enable();
      } else {
        childByName2.disable();
      }
    }
    let buttonBar = this._window?.findChildByName("itemlist_buttonbar");
    buttonBar?.arrangeListItems();
    buttonBar?.arrangeListItems();
  }
  updatePriceText() {
    if (this._offer == null) return;
    let childByName = this._window?.findChildByName("txt_price_credits");
    let childByName2 = this._window?.findChildByName("txt_price_activityPoints");
    if (childByName != null) {
      childByName.text = String(this._quantity * this._offer.priceInCredits);
    }
    if (childByName2 != null) {
      childByName2.text = String(this._quantity * this._offer.priceInActivityPoints);
    }
    let childByName3 = this._window?.findChildByName("purchase_cost_box");
    if (childByName3 != null) {
      this._controller?.catalog.utils.showPriceInContainer(childByName3, this._offer, this._quantity);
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
