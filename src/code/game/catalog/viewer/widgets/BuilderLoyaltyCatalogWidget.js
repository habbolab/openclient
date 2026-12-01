var BuilderLoyaltyCatalogWidget = class extends CatalogWidget {
  constructor(t, r) {
    super(t);
    this._catalog = r;
  }
  static {
    __name(this, "BuilderLoyaltyCatalogWidget");
  }
  init() {
    if (!super.init()) return false;
    this._window.procedure = this.windowProcedure;
    let t = this._window?.findChildByName("loyalty_list");
    let r = t?.removeListItemAt(0);
    let a = this.page?.offers ?? [];
    if (t == null || r == null) return true;
    let s = 0;
    for (let o of a) {
      let d = r.clone();
      if (d.findChildByName("item_header")) {
        d.findChildByName("item_header").caption = o.localizationName;
      }
      let c = d.findChildByName("item_cost_box");
      if (c) {
        this._catalog.utils.showPriceInContainer(c, o);
      }
      if (d.findChildByName("item_buy")) {
        d.findChildByName("item_buy").id = s;
      }
      t.addListItem(d);
      s++;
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
