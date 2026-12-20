var BuilderLoyaltyCatalogWidget = class extends CatalogWidget {
  constructor(window, catalog) {
    super(window);
    this._catalog = catalog;
  }
  static {
    __name(this, "BuilderLoyaltyCatalogWidget");
  }
  init() {
    if (!super.init()) return false;
    this._window.procedure = this.windowProcedure;
    let loyaltyList = this._window?.findChildByName("loyalty_list");
    let itemTemplate = loyaltyList?.removeListItemAt(0);
    let offers = this.page?.offers ?? [];
    if (loyaltyList == null || itemTemplate == null) return true;
    let itemIndex = 0;
    for (let offer of offers) {
      let listItem = itemTemplate.clone();
      if (listItem.findChildByName("item_header")) {
        listItem.findChildByName("item_header").caption = offer.localizationName;
      }
      let itemCostBox = listItem.findChildByName("item_cost_box");
      if (itemCostBox) {
        this._catalog.utils.showPriceInContainer(itemCostBox, offer);
      }
      if (listItem.findChildByName("item_buy")) {
        listItem.findChildByName("item_buy").id = itemIndex;
      }
      loyaltyList.addListItem(listItem);
      itemIndex++;
    }
    return true;
  }
  windowProcedure = __name((event, targetWindow) => {
    let mouseEvent = event;
    let target = targetWindow;
    if (mouseEvent?.type !== WindowMouseEvent.CLICK || target?.name !== "item_buy") return;
    let offer = this.page?.offers[target.id];
    if (offer != null) {
      this._catalog.showPurchaseConfirmation(offer, this.page?.pageId ?? -1, "", 1, null);
    }
  }, "windowProcedure");
};
