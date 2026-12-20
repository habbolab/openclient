var BuilderAddonsCatalogWidget = class extends CatalogWidget {
  constructor(window, catalog) {
    super(window);
    this._catalog = catalog;
  }
  static {
    __name(this, "BuilderAddonsCatalogWidget");
  }
  init() {
    if (!super.init()) return false;
    this._window.procedure = this.windowProcedure;
    let childByName = this._window?.findChildByName("addons_list");
    let itemTemplate = childByName?.removeListItemAt(0);
    let hasBuilderTime = this._catalog.builderSecondsLeft > 0;
    let offers = this.page?.offers ?? [];
    if (this._window?.findChildByName("trial_warning")) {
      this._window.findChildByName("trial_warning").visible = !hasBuilderTime;
    }
    if (childByName == null || itemTemplate == null) return true;
    let itemIndex = 0;
    for (let offer of offers) {
      let listItem = itemTemplate.clone();
      if (listItem.findChildByName("item_header")) {
        listItem.findChildByName("item_header").caption = offer.localizationName;
      }
      if (listItem.findChildByName("item_price")) {
        listItem.findChildByName("item_price").caption = offer.priceInCredits.toString();
      }
      let childByName2 = listItem.findChildByName("item_buy");
      if (childByName2 != null) {
        childByName2.id = itemIndex;
        if (!hasBuilderTime) {
          childByName2.disable();
        }
      }
      if (offer.priceInActivityPoints > 0) {
        if (listItem.findChildByName("diamonds_icon")) {
          listItem.findChildByName("diamonds_icon").visible = true;
        }
        if (listItem.findChildByName("diamonds_price")) {
          listItem.findChildByName("diamonds_price").visible = true;
        }
        if (listItem.findChildByName("diamonds_price")) {
          listItem.findChildByName("diamonds_price").caption = offer.priceInActivityPoints.toString();
        }
      }
      childByName.addListItem(listItem);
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
