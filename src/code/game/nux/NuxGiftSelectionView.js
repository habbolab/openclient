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
  constructor(e, t) {
    this._component = e;
    this._giftOptions = t;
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
    let e = this._component?.assets.getAssetByName("nux_gift_selection_xml");
    this._frame = this._component?.windowManager.buildFromXML(e?.content);
    if (this._frame == null) throw new Error("Failed to construct window from XML!");
    let t = this._frame.findChildByTag("close");
    if (t != null) {
      t.visible = false;
    }
    this.populateStep();
  }
  populateStep() {
    if (this._frame == null || this._component == null || this._giftOptions.length === 0) return;
    let e = this._giftOptions[this._currentIndex];
    let t = this._frame.findChildByName("nux_gift_selection_list");
    if (t == null) return;
    if (this._optionItemTemplate == null) {
      this._optionItemTemplate = t.getListItemAt(0);
    }
    t.removeListItems();
    let r = decodeURI(this._component.localizationManager.getLocalization("nux.gift.selection.separator", ", "));
    for (let a = 0; a < e.options.length; a++) {
      let s = e.options[a];
      let o = this._optionItemTemplate?.clone();
      if (o == null) continue;
      let d = o.getChildByName("option_heading");
      let c = o.getChildByName("option_button");
      let l = o.getChildByName("option_thumbnail")?.getChildByName("option_bitmap");
      let b = "";
      if (s.productOfferList.length > 0)
        for (let _ = 0; _ < s.productOfferList.length; _++) {
          let u = s.productOfferList[_];
          b += this.getProductName(u);
          if (_ < s.productOfferList.length - 1) {
            b += r;
          }
        }
      if (s.thumbnailUrl != null && l != null) {
        l.assetUri = `${this._component.configuration.getProperty("image.library.url")}${s.thumbnailUrl}`;
      }
      if (d != null) {
        d.text = b;
      }
      if (c != null) {
        c.name = a.toString();
        c.procedure = this.onSelectOption;
      }
      t.addListItem(o);
    }
    t.arrangeListItems();
    if (this._giftOptions.length > 1) {
      this._frame.caption = `${this._component.localizationManager.getLocalization("nux.gift.selection.title")} ${this._currentIndex + 1}/${this._giftOptions.length}`;
    }
    this._frame.center();
  }
  getProductName(e) {
    if (this._component == null) return "";
    if (e.localizationKey != null)
      return this._component.localizationManager.getLocalization(e.localizationKey, e.localizationKey);
    let t = this._component.catalog.getProductData(e.productCode);
    return t != null && t.name !== ""
      ? t.name
      : this._component.localizationManager.getLocalization(
          `product_${e.productCode}_name`,
          `product_${e.productCode}_name`,
        );
  }
  onSelectOption = __name((e, t) => {
    if (e.type !== WindowMouseEvent.CLICK || this._frame == null || this._component == null) return;
    let r = this._giftOptions[this._currentIndex];
    let a = this._frame.findChildByName("nux_gift_selection_list");
    let s = t.parent;
    let o = a != null && s != null ? a.getListItemIndex(s) : -1;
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
