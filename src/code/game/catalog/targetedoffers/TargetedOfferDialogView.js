var TargetedOfferDialogView = class TargetedOfferDialogView extends OfferView {
  static {
    __name(this, "TargetedOfferDialogView");
  }
  static IMAGE_DEFAULT_URL = "targetedoffers/offer_default.png";
  _quantity = 1;
  constructor(e, t) {
    super(e, t);
  }
  buildWindow(e) {
    if (this._controller?.catalog.windowManager == null || this._offer == null) return;
    let t = this._controller.catalog.assets.getAssetByName(e)?.content;
    if (t == null || ((this._window = this._controller.catalog.windowManager.buildFromXML(t)), this._window == null))
      return;
    let r = this._window;
    let a = this._window.findChildByName("txt_title");
    let s = this._window.findChildByName("txt_description");
    let o = this._window.findChildByName("txt_price_label");
    let d = this._window.findChildByName("bmp_illustration");
    let c = this._window.findChildByName("quantity_input");
    let f = this._window.findChildByName("itemlist");
    if (r?.title != null) {
      r.title.text = this.getLocalization(this._offer.title);
    }
    if (a != null) {
      a.text = this.getLocalization(this._offer.title);
    }
    if (s != null) {
      s.text = this.getLocalization(this._offer.description);
      this.setLinkStyle(s);
    }
    if (o != null) {
      o.text = this.getLocalization("targeted.offer.price.label");
    }
    if (d != null) {
      let b = this._controller.catalog.getProperty("image.library.url");
      let _ = this.getPreviewImageOverride(this._offer);
      let u =
        _.length > 0
          ? _
          : this._offer.imageUrl.length > 0
            ? this._offer.imageUrl
            : TargetedOfferDialogView.IMAGE_DEFAULT_URL;
      d.assetUri = `${b}${u}`;
    }
    let l = this._window.findChildByName("purchase_cost_box");
    if (l != null) {
      this._controller.catalog.utils.showPriceInContainer(l, this._offer, this._quantity);
    }
    if (c != null) {
      c.text = String(this._quantity);
      c.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onQuantityInputEvent);
    } else if (this._offer.purchaseLimit <= 1 && f != null) {
      let b = this._window.findChildByName("cnt_quantity");
      if (b != null) {
        f.removeListItem(b);
      }
    }
    this._timeLeftText = this.getLocalization("targeted.offer.timeleft", "");
    if (this._offer.expirationTime === 0 && f != null) {
      let b = this._window.findChildByName("cnt_time_left");
      if (b != null) {
        f.removeListItem(b);
      }
    } else this.startUpdateTimer();
    this._window.procedure = this.onInput;
    this._window.center();
    this.updatePriceText();
    this.updateButtonStates();
  }
  setTimeLeft(e) {
    let t = this._window?.findChildByName("txt_time_left");
    if (t == null || ((t.text = e), this._timeLeftText === "")) return;
    let r = Math.max(this._timeLeftText.indexOf("%timeleft%"), 0);
    let a = this._window?.findChildByName("txt_time_left_label_1");
    let s = this._window?.findChildByName("txt_time_left_label_2");
    if (a != null) {
      a.text = this._timeLeftText.substring(0, Math.max(0, r - 1));
    }
    if (s != null) {
      s.text = this._timeLeftText.substring(r + 10);
    }
  }
  updateButtonStates() {
    if (this._offer == null) return;
    let e = this._window?.findChildByName("txt_status");
    let t = this._window?.findChildByName("btn_buy");
    let r = this._window?.findChildByName("cnt_quantity");
    let a = this._window?.findChildByName("btn_get_credits");
    let s = this._offer.checkPurseBalance(this._controller?.catalog.getPurse() ?? null, this._quantity);
    if (e != null && s) {
      e.text = "";
    }
    if (r != null) {
      r.visible = this._offer.purchaseLimit > 1;
    }
    if (a != null) {
      a.visible = !s;
    }
    if (t != null) {
      if (s && this.isQuantityValid()) {
        t.enable();
      } else {
        t.disable();
      }
    }
    let o = this._window?.findChildByName("itemlist_buttonbar");
    o?.arrangeListItems();
    o?.arrangeListItems();
  }
  updatePriceText() {
    if (this._offer == null) return;
    let e = this._window?.findChildByName("txt_price_credits");
    let t = this._window?.findChildByName("txt_price_activityPoints");
    if (e != null) {
      e.text = String(this._quantity * this._offer.priceInCredits);
    }
    if (t != null) {
      t.text = String(this._quantity * this._offer.priceInActivityPoints);
    }
    let r = this._window?.findChildByName("purchase_cost_box");
    if (r != null) {
      this._controller?.catalog.utils.showPriceInContainer(r, this._offer, this._quantity);
    }
  }
  onInput = __name((e, t) => {
    if (!(e.type !== WindowMouseEvent.DOWN || this._controller == null || this._offer == null))
      switch (t.name) {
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
  onQuantityInputEvent = __name((e) => {
    let t = e.target;
    if (t == null || this._offer == null) return;
    let r = Number.parseInt(t.text, 10);
    if ((r === 0 && t.text !== "") || Number.isNaN(r) || r > 999 || r > this._offer.purchaseLimit) {
      t.text = String(this._quantity);
      return;
    }
    this._quantity = r;
    this.updatePriceText();
    this.updateButtonStates();
  }, "onQuantityInputEvent");
  setLinkStyle(e) {
    new FlashStyleSheet().setStyle("a:link", { textDecoration: "underline" });
  }
  getPreviewImageOverride(e) {
    return this._controller?.catalog.getProperty(`targeted.offer.override.preview_image.${e.id}`) ?? "";
  }
};
