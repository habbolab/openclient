var BuilderAddonsCatalogWidget = class extends CatalogWidget {
  constructor(t, catalog) {
    super(t);
    this._catalog = catalog;
  }
  static {
    __name(this, "BuilderAddonsCatalogWidget");
  }
  init() {
    if (!super.init()) return false;
    this._window.procedure = this.windowProcedure;
    let childByName = this._window?.findChildByName("addons_list");
    let r = childByName?.removeListItemAt(0);
    let a = this._catalog.builderSecondsLeft > 0;
    let offers = this.page?.offers ?? [];
    if (this._window?.findChildByName("trial_warning")) {
      this._window.findChildByName("trial_warning").visible = !a;
    }
    if (childByName == null || r == null) return true;
    let o = 0;
    for (let d of offers) {
      let c = r.clone();
      if (c.findChildByName("item_header")) {
        c.findChildByName("item_header").caption = d.localizationName;
      }
      if (c.findChildByName("item_price")) {
        c.findChildByName("item_price").caption = d.priceInCredits.toString();
      }
      let childByName2 = c.findChildByName("item_buy");
      if (childByName2 != null) {
        childByName2.id = o;
        if (!a) {
          childByName2.disable();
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
      childByName.addListItem(c);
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
