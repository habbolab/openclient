var NuxGiftSelectionView = class {
  static {
    __name(this, "NuxGiftSelectionView");
  }
  _frame = null;
  _component;
  _optionItemTemplate = null;
  _giftOptions;
  _currentIndex;
  _giftSelections;
  constructor(component, giftOptions) {
    this._component = component;
    this._giftOptions = giftOptions;
    this._currentIndex = 0;
    this._giftSelections = [];
    if (this._component.sessionDataManager.loadProductData(this)) {
      this.show();
    }
  }
  get disposed() {
    return this._component == null;
  }
  productDataReady() {
    this.show();
  }
  dispose() {
    this._frame?.dispose();
    this._frame = null;
    this._component = null;
    this._optionItemTemplate = null;
  }
  hide() {
    this._component?.destroyNuxOfferView();
  }
  show() {
    if (this._frame != null) {
      this._frame.dispose();
    }
    let nuxGiftSelectionXml = this._component?.assets.getAssetByName("nux_gift_selection_xml");
    this._frame = this._component?.windowManager.buildFromXML(nuxGiftSelectionXml?.content);
    if (this._frame == null) throw new Error("Failed to construct window from XML!");
    let close = this._frame.findChildByTag("close");
    if (close != null) {
      close.visible = false;
    }
    this.populateStep();
  }
  populateStep() {
    if (this._frame == null || this._component == null || this._giftOptions.length === 0) return;
    let giftStep = this._giftOptions[this._currentIndex];
    let nuxGiftSelectionList = this._frame.findChildByName("nux_gift_selection_list");
    if (nuxGiftSelectionList == null) return;
    if (this._optionItemTemplate == null) {
      this._optionItemTemplate = nuxGiftSelectionList.getListItemAt(0);
    }
    nuxGiftSelectionList.removeListItems();
    let separator = decodeURI(
      this._component.localizationManager.getLocalization("nux.gift.selection.separator", ", "),
    );
    for (let i = 0; i < giftStep.options.length; i++) {
      let option = giftStep.options[i];
      let item = this._optionItemTemplate?.clone();
      if (item == null) continue;
      let optionHeading = item.getChildByName("option_heading");
      let optionButton = item.getChildByName("option_button");
      let bitmap = item.getChildByName("option_thumbnail")?.getChildByName("option_bitmap");
      let productNames = "";
      if (option.productOfferList.length > 0)
        for (let j = 0; j < option.productOfferList.length; j++) {
          let productOffer = option.productOfferList[j];
          productNames += this.getProductName(productOffer);
          if (j < option.productOfferList.length - 1) {
            productNames += separator;
          }
        }
      if (option.thumbnailUrl != null && bitmap != null) {
        bitmap.assetUri = `${this._component.configuration.getProperty("image.library.url")}${option.thumbnailUrl}`;
      }
      if (optionHeading != null) {
        optionHeading.text = productNames;
      }
      if (optionButton != null) {
        optionButton.name = i.toString();
        optionButton.procedure = this.onSelectOption;
      }
      nuxGiftSelectionList.addListItem(item);
    }
    nuxGiftSelectionList.arrangeListItems();
    if (this._giftOptions.length > 1) {
      this._frame.caption = `${this._component.localizationManager.getLocalization("nux.gift.selection.title")} ${this._currentIndex + 1}/${this._giftOptions.length}`;
    }
    this._frame.center();
  }
  getProductName(productOffer) {
    if (this._component == null) return "";
    if (productOffer.localizationKey != null)
      return this._component.localizationManager.getLocalization(
        productOffer.localizationKey,
        productOffer.localizationKey,
      );
    let productData = this._component.catalog.getProductData(productOffer.productCode);
    return productData != null && productData.name !== ""
      ? productData.name
      : this._component.localizationManager.getLocalization(
          `product_${productOffer.productCode}_name`,
          `product_${productOffer.productCode}_name`,
        );
  }
  onSelectOption = __name((event, window) => {
    if (event.type !== WindowMouseEvent.CLICK || this._frame == null || this._component == null) return;
    let giftStep = this._giftOptions[this._currentIndex];
    let nuxGiftSelectionList = this._frame.findChildByName("nux_gift_selection_list");
    let parent = window.parent;
    let optionIndex =
      nuxGiftSelectionList != null && parent != null ? nuxGiftSelectionList.getListItemIndex(parent) : -1;
    if (optionIndex !== -1) {
      this._giftSelections.push(
        new NewUserExperienceGetGiftsSelection(giftStep.dayIndex, giftStep.stepIndex, optionIndex),
      );
      this._currentIndex += 1;
      if (this._currentIndex === this._giftOptions.length) {
        this._component.onSendGetGifts(this._giftSelections);
      } else {
        this.show();
      }
    }
  }, "onSelectOption");
  onClose = __name((event) => {
    this.hide();
  }, "onClose");
};
