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
    let assetByName = this._component?.assets.getAssetByName("nux_gift_selection_xml");
    this._frame = this._component?.windowManager.buildFromXML(assetByName?.content);
    if (this._frame == null) throw new Error("Failed to construct window from XML!");
    let childByTag = this._frame.findChildByTag("close");
    if (childByTag != null) {
      childByTag.visible = false;
    }
    this.populateStep();
  }
  populateStep() {
    if (this._frame == null || this._component == null || this._giftOptions.length === 0) return;
    let e = this._giftOptions[this._currentIndex];
    let childByName = this._frame.findChildByName("nux_gift_selection_list");
    if (childByName == null) return;
    if (this._optionItemTemplate == null) {
      this._optionItemTemplate = childByName.getListItemAt(0);
    }
    childByName.removeListItems();
    let r = decodeURI(this._component.localizationManager.getLocalization("nux.gift.selection.separator", ", "));
    for (let i = 0; i < e.options.length; i++) {
      let s = e.options[i];
      let o = this._optionItemTemplate?.clone();
      if (o == null) continue;
      let childByName2 = o.getChildByName("option_heading");
      let childByName3 = o.getChildByName("option_button");
      let l = o.getChildByName("option_thumbnail")?.getChildByName("option_bitmap");
      let b = "";
      if (s.productOfferList.length > 0)
        for (let j = 0; j < s.productOfferList.length; j++) {
          let u = s.productOfferList[j];
          b += this.getProductName(u);
          if (j < s.productOfferList.length - 1) {
            b += r;
          }
        }
      if (s.thumbnailUrl != null && l != null) {
        l.assetUri = `${this._component.configuration.getProperty("image.library.url")}${s.thumbnailUrl}`;
      }
      if (childByName2 != null) {
        childByName2.text = b;
      }
      if (childByName3 != null) {
        childByName3.name = i.toString();
        childByName3.procedure = this.onSelectOption;
      }
      childByName.addListItem(o);
    }
    childByName.arrangeListItems();
    if (this._giftOptions.length > 1) {
      this._frame.caption = `${this._component.localizationManager.getLocalization("nux.gift.selection.title")} ${this._currentIndex + 1}/${this._giftOptions.length}`;
    }
    this._frame.center();
  }
  getProductName(e) {
    if (this._component == null) return "";
    if (e.localizationKey != null)
      return this._component.localizationManager.getLocalization(e.localizationKey, e.localizationKey);
    let productData = this._component.catalog.getProductData(e.productCode);
    return productData != null && productData.name !== ""
      ? productData.name
      : this._component.localizationManager.getLocalization(
          `product_${e.productCode}_name`,
          `product_${e.productCode}_name`,
        );
  }
  onSelectOption = __name((e, t) => {
    if (e.type !== WindowMouseEvent.CLICK || this._frame == null || this._component == null) return;
    let r = this._giftOptions[this._currentIndex];
    let childByName = this._frame.findChildByName("nux_gift_selection_list");
    let parent = t.parent;
    let o = childByName != null && parent != null ? childByName.getListItemIndex(parent) : -1;
    if (o !== -1) {
      this._giftSelections.push(new NewUserExperienceGetGiftsSelection(r.dayIndex, r.stepIndex, o));
      this._currentIndex += 1;
      if (this._currentIndex === this._giftOptions.length) {
        this._component.onSendGetGifts(this._giftSelections);
      } else {
        this.show();
      }
    }
  }, "onSelectOption");
  onClose = __name((e) => {
    this.hide();
  }, "onClose");
};
