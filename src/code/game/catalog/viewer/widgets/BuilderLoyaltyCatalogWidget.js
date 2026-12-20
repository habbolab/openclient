var BuilderLoyaltyCatalogWidget = class extends CatalogWidget {
  constructor(t, catalog) {
    super(t);
    this._catalog = catalog;
  }
  static {
    __name(this, "BuilderLoyaltyCatalogWidget");
  }
  init() {
    if (!super.init()) return false;
    this._window.procedure = this.windowProcedure;
    let childByName = this._window?.findChildByName("loyalty_list");
    let r = childByName?.removeListItemAt(0);
    let offers = this.page?.offers ?? [];
    if (childByName == null || r == null) return true;
    let s = 0;
    for (let o of offers) {
      let d = r.clone();
      if (d.findChildByName("item_header")) {
        d.findChildByName("item_header").caption = o.localizationName;
      }
      let childByName2 = d.findChildByName("item_cost_box");
      if (childByName2) {
        this._catalog.utils.showPriceInContainer(childByName2, o);
      }
      if (d.findChildByName("item_buy")) {
        d.findChildByName("item_buy").id = s;
      }
      childByName.addListItem(d);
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
