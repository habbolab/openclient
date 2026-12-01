var BuilderAddonsCatalogWidget = class extends CatalogWidget {
  constructor(t, r) {
    super(t);
    this._catalog = r;
  }
  static {
    __name(this, "BuilderAddonsCatalogWidget");
  }
  init() {
    if (!super.init()) return false;
    this._window.procedure = this.windowProcedure;
    let t = this._window?.findChildByName("addons_list");
    let r = t?.removeListItemAt(0);
    let a = this._catalog.builderSecondsLeft > 0;
    let s = this.page?.offers ?? [];
    if (this._window?.findChildByName("trial_warning")) {
      this._window.findChildByName("trial_warning").visible = !a;
    }
    if (t == null || r == null) return true;
    let o = 0;
    for (let d of s) {
      let c = r.clone();
      if (c.findChildByName("item_header")) {
        c.findChildByName("item_header").caption = d.localizationName;
      }
      if (c.findChildByName("item_price")) {
        c.findChildByName("item_price").caption = d.priceInCredits.toString();
      }
      let f = c.findChildByName("item_buy");
      if (f != null) {
        f.id = o;
        if (!a) {
          f.disable();
        }
      }
      if (d.priceInActivityPoints > 0) {
        if (c.findChildByName("diamonds_icon")) {
          c.findChildByName("diamonds_icon").visible = true;
        }
        if (c.findChildByName("diamonds_price")) {
          c.findChildByName("diamonds_price").visible = true;
        }
        if (c.findChildByName("diamonds_price")) {
          c.findChildByName("diamonds_price").caption = d.priceInActivityPoints.toString();
        }
      }
      t.addListItem(c);
      o++;
    }
    return true;
  }
  windowProcedure = __name((t, r) => {
    let a = t;
    let s = r;
    if (a?.type !== WindowMouseEvent.CLICK || s?.name !== "item_buy") return;
    let o = this.page?.offers[s.id];
    if (o != null) {
      this._catalog.showPurchaseConfirmation(o, this.page?.pageId ?? -1, "", 1, null);
    }
  }, "windowProcedure");
};
