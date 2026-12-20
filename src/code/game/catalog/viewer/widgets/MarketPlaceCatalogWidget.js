var MarketPlaceCatalogWidget = class MarketPlaceCatalogWidget extends CatalogWidget {
  static {
    __name(this, "MarketPlaceCatalogWidget");
  }
  static STATUS_SEARCHING = 1;
  static STATUS_SEARCH_RESULTS = 2;
  static MAX_SEARCH_STRING_LENGTH = 40;
  static MAX_PRICE_LENGTH = 10;
  _sortTypes = [];
  _detailsOffer = null;
  _itemList = null;
  _offerItemTemplate = null;
  _populationTimer = null;
  _offers = null;
  _populationIndex = 0;
  _dontGetOffers = false;
  _combineUniques = true;
  _offerSource = MarketplaceOfferSource.ALL;
  constructor(e) {
    super(e);
  }
  dispose() {
    this.marketPlace?.registerVisualization(null);
    this._detailsOffer = null;
    this._offers = null;
    this._itemList = null;
    this._offerItemTemplate?.dispose();
    this._offerItemTemplate = null;
    this._populationTimer?.removeEventListener(TimerEvent.TIMER, this.onPopulationTimer);
    this._populationTimer?.stop();
    this._populationTimer = null;
    super.dispose();
  }
  init() {
    if (!super.init() || this.marketPlace == null) return false;
    let catalog = this.page?.viewer.catalog;
    return catalog == null ||
      ((this._offerItemTemplate = buildMarketplaceOfferRow(catalog, this._isEmbedded)), this._offerItemTemplate == null)
      ? false
      : (this.marketPlace.registerVisualization(this), this.displayMainView(), true);
  }
  listUpdatedNotify() {
    this.hideDetails();
    this.updateList();
  }
  removeOfferIds(e) {}
  updateStats() {
    if (this.marketPlace?.localization == null || this._window == null) return;
    let itemStats = this.marketPlace.itemStats;
    if (itemStats == null) return;
    let childByName = this._window.findChildByName("details_container");
    if (childByName == null || !childByName.visible) return;
    let childByName2 = childByName.findChildByName("offer_count");
    if (childByName2 != null) {
      this.marketPlace.localization.registerParameter(
        "catalog.marketplace.offer_details.offer_count",
        "count",
        itemStats.offerCount.toString(),
      );
      childByName2.visible = true;
    }
    let selected = childByName.findChildByName("chart_selector")?.getSelected() ?? null;
    if (selected == null) return;
    let o = null;
    switch (selected.name) {
      case "price_development":
        o = new MarketplaceChart(itemStats.dayOffsets, itemStats.averagePrices);
        break;
      case "trade_volume":
        o = new MarketplaceChart(itemStats.dayOffsets, itemStats.soldAmounts);
        break;
      default:
        return;
    }
    let childByName3 = childByName.findChildByName("chart_bitmap");
    if (childByName3 != null) {
      childByName3.bitmap = null;
      childByName3.bitmap = new BitmapData(childByName3.width, childByName3.height, true, 16777215);
      let f = o.draw(childByName3.width, childByName3.height);
      childByName3.bitmap.draw(f);
      f.dispose();
    }
    let c = childByName.findChildByName("chart_title");
    if (c != null) {
      let f;
      if (o.available) {
        f = `catalog.marketplace.offer_details.chart_title.${selected.name}`;
        this.marketPlace.localization.registerParameter(f, "days", itemStats.historyLength.toString());
      } else {
        f = "catalog.marketplace.offer_details.chart_title.not_available";
      }
      c.caption = this.marketPlace.localization.getLocalization(f);
    }
  }
  get marketPlace() {
    return this.page?.viewer.catalog?.marketPlace ?? null;
  }
  displayMainView() {
    this._dontGetOffers = true;
    this.attachWidgetView(CatalogWidgetEnum.MARKET_PLACE);
    if (this.window != null) {
      this.window.procedure = this.onWidgetEvent;
    }
    this._itemList = this.window?.findChildByName("offer_list");
    this.selectSearchCategory("search_by_activity");
    this._dontGetOffers = false;
    this.doSearch();
  }
  selectSearchCategory(e) {
    let childByName = this._window?.findChildByName("search_selector");
    let selectableByName = childByName?.getSelectableByName(e) ?? null;
    if (selectableByName == null) return;
    childByName?.setSelected(selectableByName);
    let childByName2 = this._window?.findChildByName("search_container");
    if (childByName2 == null) return;
    for (; childByName2.numChildren > 0;) childByName2.removeChildAt(0);
    let s = "";
    switch (e) {
      case "search_by_value":
        s = "marketplace_search_simple";
        this._sortTypes = [1, 2];
        break;
      case "search_by_activity":
        s = "marketplace_search_simple";
        this._sortTypes = [3, 4, 5, 6];
        break;
      case "search_advanced":
        s = "marketplace_search_advanced";
        this._sortTypes = [1, 2, 3, 4, 5, 6];
        break;
      default:
        return;
    }
    let dontGetOffers = this._dontGetOffers;
    this._dontGetOffers = true;
    let window = this.createWindow(s);
    if (window != null) {
      childByName2.addChild(window);
    }
    this.applyCombineUniquesState();
    let childByName3 = this._window?.findChildByName("sort_dropmenu");
    if (childByName3 != null) {
      childByName3.populate(this.getSortKeys(this._sortTypes));
      childByName3.selection = 0;
    }
    this.populateOfferSourceMenu();
    this._dontGetOffers = dontGetOffers;
    if (!this._dontGetOffers && (e === "search_by_value" || e === "search_by_activity")) {
      this.doSearch();
    }
  }
  populateOfferSourceMenu() {
    let childByName = this._window?.findChildByName("offer_source_dropmenu");
    if (childByName != null) {
      childByName.populate(["All", "Collectibles", "Furni"]);
      childByName.selection = this._offerSource;
    }
  }
  getSortKeys(e) {
    return e.map((t) => `\${catalog.marketplace.sort.${t}}`);
  }
  createWindow(e) {
    let catalog = this.page?.viewer.catalog;
    let content = catalog?.assets.getAssetByName(e)?.content ?? null;
    return content != null ? catalog?.windowManager.buildFromXML(content) : null;
  }
  updateStatusDisplay(e, t = -1, r = -1) {
    if (this.marketPlace?.localization == null || this.window == null) return;
    let childByName = this.window.findChildByName("status_text");
    if (childByName == null) return;
    let s = "";
    if (e === MarketPlaceCatalogWidget.STATUS_SEARCHING) {
      s = this.marketPlace.localization.getLocalization("catalog.marketplace.searching");
    } else {
      if (e === MarketPlaceCatalogWidget.STATUS_SEARCH_RESULTS) {
        if (r > 0) {
          s = this.marketPlace.localization.getLocalization("catalog.marketplace.items_found");
          s = s.replace("%count%", `${r}`);
          if (t > 0 && t < r) {
            s += `. ${this.marketPlace.localization.getLocalization("catalog.marketplace.items_shown")}.`;
            s = s.replace("%count%", `${t}`);
          }
        } else {
          s = this.marketPlace.localization.getLocalization("catalog.marketplace.no_items");
        }
      }
    }
    childByName.caption = s;
  }
  updateList() {
    let e = this.marketPlace?.latestOffers();
    let t = this.marketPlace?.totalItemsFound() ?? 0;
    if (
      e == null ||
      ((this._offers = e), this._itemList == null) ||
      (this._itemList.destroyListItems(), this._offerItemTemplate == null)
    )
      return;
    let keys = this._offers.getKeys();
    if (keys != null) {
      this.updateStatusDisplay(MarketPlaceCatalogWidget.STATUS_SEARCH_RESULTS, keys.length, t);
      this._populationTimer ??= new Timer(25);
      this._populationTimer.removeEventListener(TimerEvent.TIMER, this.onPopulationTimer);
      this._populationTimer.addEventListener(TimerEvent.TIMER, this.onPopulationTimer);
      this._populationIndex = 0;
      this.populateList();
      this._populationTimer.start();
    }
  }
  onPopulationTimer = __name((e) => {
    if (this._populationTimer != null && this.populateList()) {
      this._populationTimer.stop();
    }
  }, "onPopulationTimer");
  populateList() {
    if (this._offers == null) return true;
    for (let i = 0; i < 5; i++) {
      if (this._populationIndex >= this._offers.length) return true;
      let withIndex = this._offers.getWithIndex(this._populationIndex);
      if (withIndex != null) {
        this.addListItem(withIndex);
      }
      this._populationIndex++;
    }
    return false;
  }
  addListItem(marketPlaceOfferData) {
    if (this._itemList == null || this._offerItemTemplate == null || this.marketPlace?.localization == null) return;
    let t = this._offerItemTemplate.clone();
    if (t == null || t.disposed) return;
    let childByName = t.findChildByName("item_name");
    if (childByName != null) {
      childByName.caption = `\${${this.marketPlace.getNameLocalizationKey(marketPlaceOfferData)}}`;
    }
    let childByName2 = t.findChildByName("item_desc");
    if (childByName2 != null) {
      childByName2.caption = `\${${this.marketPlace.getDescriptionLocalizationKey(marketPlaceOfferData)}}`;
    }
    let childByName3 = t.findChildByName("item_price");
    if (childByName3 != null) {
      let d = this.marketPlace.localization.getLocalization("catalog.marketplace.offer.price_public_item.currency");
      d = d.replace("%price%", `${marketPlaceOfferData.price}`);
      d = d.replace(
        "%average%",
        marketPlaceOfferData.averagePrice !== 0 ? `${marketPlaceOfferData.averagePrice}` : " - ",
      );
      d = d.replace(
        "%currency%",
        this.marketPlace.localization.getLocalization(
          marketPlaceOfferData.isNft ? "catalog.marketplace.offer.emeralds" : "catalog.marketplace.offer.credits",
        ),
      );
      childByName3.caption = d;
    }
    let o = t.findChildByName("offer_count");
    if (o != null) {
      let d = this.marketPlace.localization.getLocalization("catalog.marketplace.offer_count");
      d = d.replace("%count%", `${marketPlaceOfferData.offerCount}`);
      o.caption = d;
    }
    updateItemUsageState(t, marketPlaceOfferData, this.marketPlace.localization);
    if (marketPlaceOfferData.image == null) {
      let d = PooledChatBubble(this.page?.viewer.roomEngine ?? null, marketPlaceOfferData, this);
      if (d != null) {
        if (d.data != null) {
          marketPlaceOfferData.image = d.data;
        }
        marketPlaceOfferData.imageCallback = d.id;
        t.id = d.id;
      }
    }
    if (marketPlaceOfferData.image != null) {
      drawMarketplaceItemImage(t, marketPlaceOfferData.image);
    }
    updateMarketplaceItemOverlays(t, marketPlaceOfferData);
    if (this.marketPlace.isAccountSafetyLocked()) {
      t.findChildByName("buy_button")?.disable();
    }
    this._itemList.addListItem(t);
    t.procedure = this.onOfferListEvent;
  }
  imageReady(e, bitmapData) {
    if (this.disposed || this.marketPlace == null || this._itemList == null || this._offers == null) return;
    let r = [];
    if (this._itemList.groupListItemsWithID(e, r) > 0)
      for (let a of r) {
        drawMarketplaceItemImage(a, bitmapData);
        a.id = 0;
      }
    for (let a of this._offers.getKeys()) {
      let value = this._offers.getValue(a);
      if (value?.imageCallback === e) {
        value.imageCallback = 0;
        value.image = bitmapData;
      }
    }
  }
  imageFailed(e) {}
  onOfferListEvent = __name((e, t = null) => {
    if (
      e.type !== WindowMouseEvent.CLICK ||
      this._itemList == null ||
      this.marketPlace == null ||
      t == null ||
      e.window?.parent == null
    )
      return;
    let listItemIndex = this._itemList.getListItemIndex(e.window.parent);
    let withIndex = this._offers?.getWithIndex(listItemIndex);
    if (withIndex != null)
      switch (t.name) {
        case "buy_button":
          this.marketPlace.buyOffer(withIndex.offerId);
          break;
        case "more_button":
          this.showDetails(withIndex);
          break;
      }
  }, "onOfferListEvent");
  showDetails(detailsOffer) {
    if (this._window == null || this.marketPlace?.localization == null) return;
    this._detailsOffer = detailsOffer;
    this._window.getChildAt(0).visible = false;
    let t = this._window.findChildByName("details_container");
    if (t != null) t.visible = true;
    else {
      t = this.createWindow("marketplace_offer_details");
      if (t == null) return;
      this._window.addChild(t);
      t.procedure = this.detailsEventHandler;
    }
    t.findChildByName("item_name").caption = `\${${this.marketPlace.getNameLocalizationKey(detailsOffer)}}`;
    t.findChildByName("item_description").caption =
      `\${${this.marketPlace.getDescriptionLocalizationKey(detailsOffer)}}`;
    let childByName = t.findChildByName("item_count");
    if (childByName != null) {
      childByName.visible = false;
    }
    let a = detailsOffer.isNft
      ? "catalog.marketplace.offer_details.price.emeralds"
      : "catalog.marketplace.offer_details.price";
    let s = detailsOffer.isNft
      ? "catalog.marketplace.offer_details.average_price.emeralds"
      : "catalog.marketplace.offer_details.average_price";
    this.marketPlace.localization.registerParameter(a, "price", detailsOffer.price.toString());
    this.marketPlace.localization.registerParameter(s, "days", this.marketPlace.averagePricePeriod.toString());
    this.marketPlace.localization.registerParameter(
      s,
      "average",
      detailsOffer.averagePrice === 0 ? " - " : detailsOffer.averagePrice.toString(),
    );
    let childByName2 = t.findChildByName("item_price");
    let childByName3 = t.findChildByName("average_price");
    if (childByName2) {
      childByName2.caption = "${" + a + "}";
    }
    if (childByName3) {
      childByName3.caption = "${" + s + "}";
    }
    if (detailsOffer.image == null) {
      let _ = PooledChatBubble(this.page?.viewer.roomEngine ?? null, detailsOffer, this);
      if (_?.data != null) {
        detailsOffer.image = _.data;
        detailsOffer.imageCallback = _.id;
      }
    }
    if (detailsOffer.image != null) {
      let childByName = t.findChildByName("item_image");
      if (childByName != null) {
        childByName.bitmap = new BitmapData(childByName.width, childByName.height, true, 0);
        childByName.bitmap.draw(
          detailsOffer.image,
          new FlashMatrix(
            1,
            0,
            0,
            1,
            (childByName.width - detailsOffer.image.width) / 2,
            (childByName.height - detailsOffer.image.height) / 2,
          ),
        );
      }
    }
    let c = t.findChildByName("chart_selector");
    if (c?.getSelectableAt(0) != null) {
      c.setSelected(c.getSelectableAt(0));
    }
    let f = t.findChildByName("chart_bitmap");
    if (f != null) {
      f.bitmap = null;
    }
    let l = t.findChildByName("unique_item_overlay_widget");
    if (detailsOffer.isUniqueLimitedItem) {
      let widget = l?.widget;
      if (widget != null) {
        widget.serialNumber = detailsOffer.stuffData?.uniqueSerialNumber ?? 0;
        widget.seriesSize = detailsOffer.stuffData?.uniqueSeriesSize ?? 0;
      }
      if (l != null) {
        l.visible = true;
      }
    } else if (l != null) {
      l.visible = false;
    }
    let b = t.findChildByName("rarity_item_overlay_widget");
    if ((detailsOffer.stuffData?.rarityLevel ?? -1) >= 0) {
      let widget = b?.widget;
      if (b != null && widget != null) {
        b.visible = true;
        widget.rarityLevel = detailsOffer.stuffData?.rarityLevel ?? 0;
      }
    } else if (b != null) {
      b.visible = false;
    }
    if (this.marketPlace.isAccountSafetyLocked()) {
      t.findChildByName("buy_button")?.disable();
    }
    this.marketPlace.requestItemStats(detailsOffer);
  }
  hideDetails() {
    if (this._window == null) return;
    this._detailsOffer = null;
    let childByName = this._window.findChildByName("details_container");
    if (childByName != null) {
      childByName.visible = false;
    }
    if (this._window.getChildAt(0) != null) {
      this._window.getChildAt(0).visible = true;
    }
  }
  doSearch() {
    if (this.marketPlace == null || this._window == null) return;
    this.updateStatusDisplay(MarketPlaceCatalogWidget.STATUS_SEARCHING);
    let e = -1;
    let t = -1;
    let r = "";
    let a = 1;
    let childByName = this._window.findChildByName("min_price_input");
    if (childByName != null) {
      e = childByName.text === "" ? -1 : parseInt(childByName.text);
    }
    let childByName2 = this._window.findChildByName("max_price_input");
    if (childByName2 != null) {
      t = childByName2.text === "" ? -1 : parseInt(childByName2.text);
    }
    let childByName3 = this._window.findChildByName("search_input");
    if (childByName3 != null) {
      r = childByName3.text;
    }
    let c = this._window.findChildByName("sort_dropmenu");
    if (c != null && c.selection >= 0 && c.selection < this._sortTypes.length) {
      a = this._sortTypes[c.selection];
    }
    let combineUniquesCheckBox = this.getCombineUniquesCheckBox();
    if (combineUniquesCheckBox != null) {
      this._combineUniques = combineUniquesCheckBox.isSelected;
    }
    if (!this._dontGetOffers) {
      this.marketPlace.requestOffers(e, t, r, a, this._combineUniques, this._offerSource);
    }
  }
  onWidgetEvent = __name((e, t = null) => {
    if (e == null || t == null || this.marketPlace == null) return;
    let localization = this.marketPlace.localization;
    let childByName = this.window?.findChildByName("search_input");
    if (e.type === WindowEvent.WINDOW_EVENT_SELECTED)
      switch (t.name) {
        case "offer_source_dropmenu":
        case "sort_dropmenu": {
          if (t.name === "offer_source_dropmenu") {
            let selection = t.selection;
            this._offerSource =
              selection === MarketplaceOfferSource.COLLECTIBLES || selection === MarketplaceOfferSource.FURNI
                ? selection
                : MarketplaceOfferSource.ALL;
          }
          let selected = this._window?.findChildByName("search_selector")?.getSelected() ?? null;
          if (
            !this._dontGetOffers &&
            (selected?.name === "search_by_value" || selected?.name === "search_by_activity")
          ) {
            this.doSearch();
          }
          break;
        }
        case "search_by_value":
        case "search_by_activity":
        case "search_advanced":
          this.selectSearchCategory(t.name);
          break;
        case "combine_uniques_checkbox":
          this._combineUniques = this.getCombineUniquesCheckBox()?.isSelected ?? false;
          if (!this._dontGetOffers) {
            this.doSearch();
          }
          break;
      }
    else if (e.type === WindowEvent.WINDOW_EVENT_UNSELECTED) {
      if (t.name === "combine_uniques_checkbox") {
        this._combineUniques = false;
        if (!this._dontGetOffers) {
          this.doSearch();
        }
      }
    } else if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
        case "search_input":
          if (
            localization != null &&
            childByName != null &&
            childByName.text === localization.getLocalization("catalog.marketplace.search_name")
          ) {
            childByName.text = "";
          }
          break;
        case "search_button":
          if (
            localization != null &&
            childByName != null &&
            childByName.text === localization.getLocalization("catalog.marketplace.search_name")
          )
            return;
          this.doSearch();
          break;
      }
    else if (e.type === WindowEvent.WINDOW_EVENT_CHANGE) {
      let s = t;
      if (s == null) return;
      let o = 0;
      switch (s.name) {
        case "min_price_input":
        case "max_price_input":
          o = MarketPlaceCatalogWidget.MAX_PRICE_LENGTH;
          break;
        case "search_input":
          o = MarketPlaceCatalogWidget.MAX_SEARCH_STRING_LENGTH;
          break;
        default:
          return;
      }
      if (s.text.length > o) {
        s.text = s.text.substring(0, o);
      }
      s.scrollH = 0;
    }
  }, "onWidgetEvent");
  getCombineUniquesCheckBox() {
    return this._window == null ? null : this._window.findChildByName("combine_uniques_checkbox");
  }
  applyCombineUniquesState() {
    let combineUniquesCheckBox = this.getCombineUniquesCheckBox();
    if (combineUniquesCheckBox != null) {
      combineUniquesCheckBox.isSelected = this._combineUniques;
    }
  }
  detailsEventHandler = __name((e, t) => {
    if (!(e == null || t == null)) {
      if (e.type === WindowMouseEvent.CLICK) {
        switch (t.name) {
          case "back_button":
            this.hideDetails();
            break;
          case "buy_button":
            if (this._detailsOffer != null) {
              this.marketPlace?.buyOffer(this._detailsOffer.offerId);
            }
            break;
        }
        return;
      }
      if (e.type === WindowEvent.WINDOW_EVENT_SELECTED)
        switch (t.name) {
          case "price_development":
          case "trade_volume":
            this.updateStats();
            break;
        }
    }
  }, "detailsEventHandler");
};
