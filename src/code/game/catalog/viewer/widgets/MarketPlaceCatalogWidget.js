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
    let e = this.page?.viewer.catalog;
    return e == null ||
      ((this._offerItemTemplate = buildMarketplaceOfferRow(e, this._isEmbedded)), this._offerItemTemplate == null)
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
    let e = this.marketPlace.itemStats;
    if (e == null) return;
    let t = this._window.findChildByName("details_container");
    if (t == null || !t.visible) return;
    let r = t.findChildByName("offer_count");
    if (r != null) {
      this.marketPlace.localization.registerParameter(
        "catalog.marketplace.offer_details.offer_count",
        "count",
        e.offerCount.toString(),
      );
      r.visible = true;
    }
    let s = t.findChildByName("chart_selector")?.getSelected() ?? null;
    if (s == null) return;
    let o = null;
    switch (s.name) {
      case "price_development":
        o = new MarketplaceChart(e.dayOffsets, e.averagePrices);
        break;
      case "trade_volume":
        o = new MarketplaceChart(e.dayOffsets, e.soldAmounts);
        break;
      default:
        return;
    }
    let d = t.findChildByName("chart_bitmap");
    if (d != null) {
      d.bitmap = null;
      d.bitmap = new BitmapData(d.width, d.height, true, 16777215);
      let f = o.draw(d.width, d.height);
      d.bitmap.draw(f);
      f.dispose();
    }
    let c = t.findChildByName("chart_title");
    if (c != null) {
      let f;
      if (o.available) {
        f = `catalog.marketplace.offer_details.chart_title.${s.name}`;
        this.marketPlace.localization.registerParameter(f, "days", e.historyLength.toString());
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
    let t = this._window?.findChildByName("search_selector");
    let r = t?.getSelectableByName(e) ?? null;
    if (r == null) return;
    t?.setSelected(r);
    let a = this._window?.findChildByName("search_container");
    if (a == null) return;
    for (; a.numChildren > 0;) a.removeChildAt(0);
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
    let o = this._dontGetOffers;
    this._dontGetOffers = true;
    let d = this.createWindow(s);
    if (d != null) {
      a.addChild(d);
    }
    this.applyCombineUniquesState();
    let c = this._window?.findChildByName("sort_dropmenu");
    if (c != null) {
      c.populate(this.getSortKeys(this._sortTypes));
      c.selection = 0;
    }
    this.populateOfferSourceMenu();
    this._dontGetOffers = o;
    if (!this._dontGetOffers && (e === "search_by_value" || e === "search_by_activity")) {
      this.doSearch();
    }
  }
  populateOfferSourceMenu() {
    let e = this._window?.findChildByName("offer_source_dropmenu");
    if (e != null) {
      e.populate(["All", "Collectibles", "Furni"]);
      e.selection = this._offerSource;
    }
  }
  getSortKeys(e) {
    return e.map((t) => `\${catalog.marketplace.sort.${t}}`);
  }
  createWindow(e) {
    let t = this.page?.viewer.catalog;
    let a = t?.assets.getAssetByName(e)?.content ?? null;
    return a != null ? t?.windowManager.buildFromXML(a) : null;
  }
  updateStatusDisplay(e, t = -1, r = -1) {
    if (this.marketPlace?.localization == null || this.window == null) return;
    let a = this.window.findChildByName("status_text");
    if (a == null) return;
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
    a.caption = s;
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
    let r = this._offers.getKeys();
    if (r != null) {
      this.updateStatusDisplay(MarketPlaceCatalogWidget.STATUS_SEARCH_RESULTS, r.length, t);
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
    for (let e = 0; e < 5; e++) {
      if (this._populationIndex >= this._offers.length) return true;
      let t = this._offers.getWithIndex(this._populationIndex);
      if (t != null) {
        this.addListItem(t);
      }
      this._populationIndex++;
    }
    return false;
  }
  addListItem(e) {
    if (this._itemList == null || this._offerItemTemplate == null || this.marketPlace?.localization == null) return;
    let t = this._offerItemTemplate.clone();
    if (t == null || t.disposed) return;
    let r = t.findChildByName("item_name");
    if (r != null) {
      r.caption = `\${${this.marketPlace.getNameLocalizationKey(e)}}`;
    }
    let a = t.findChildByName("item_desc");
    if (a != null) {
      a.caption = `\${${this.marketPlace.getDescriptionLocalizationKey(e)}}`;
    }
    let s = t.findChildByName("item_price");
    if (s != null) {
      let d = this.marketPlace.localization.getLocalization("catalog.marketplace.offer.price_public_item.currency");
      d = d.replace("%price%", `${e.price}`);
      d = d.replace("%average%", e.averagePrice !== 0 ? `${e.averagePrice}` : " - ");
      d = d.replace(
        "%currency%",
        this.marketPlace.localization.getLocalization(
          e.isNft ? "catalog.marketplace.offer.emeralds" : "catalog.marketplace.offer.credits",
        ),
      );
      s.caption = d;
    }
    let o = t.findChildByName("offer_count");
    if (o != null) {
      let d = this.marketPlace.localization.getLocalization("catalog.marketplace.offer_count");
      d = d.replace("%count%", `${e.offerCount}`);
      o.caption = d;
    }
    updateItemUsageState(t, e, this.marketPlace.localization);
    if (e.image == null) {
      let d = PooledChatBubble(this.page?.viewer.roomEngine ?? null, e, this);
      if (d != null) {
        if (d.data != null) {
          e.image = d.data;
        }
        e.imageCallback = d.id;
        t.id = d.id;
      }
    }
    if (e.image != null) {
      drawMarketplaceItemImage(t, e.image);
    }
    updateMarketplaceItemOverlays(t, e);
    if (this.marketPlace.isAccountSafetyLocked()) {
      t.findChildByName("buy_button")?.disable();
    }
    this._itemList.addListItem(t);
    t.procedure = this.onOfferListEvent;
  }
  imageReady(e, t) {
    if (this.disposed || this.marketPlace == null || this._itemList == null || this._offers == null) return;
    let r = [];
    if (this._itemList.groupListItemsWithID(e, r) > 0)
      for (let a of r) {
        drawMarketplaceItemImage(a, t);
        a.id = 0;
      }
    for (let a of this._offers.getKeys()) {
      let s = this._offers.getValue(a);
      if (s?.imageCallback === e) {
        s.imageCallback = 0;
        s.image = t;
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
    let r = this._itemList.getListItemIndex(e.window.parent);
    let a = this._offers?.getWithIndex(r);
    if (a != null)
      switch (t.name) {
        case "buy_button":
          this.marketPlace.buyOffer(a.offerId);
          break;
        case "more_button":
          this.showDetails(a);
          break;
      }
  }, "onOfferListEvent");
  showDetails(e) {
    if (this._window == null || this.marketPlace?.localization == null) return;
    this._detailsOffer = e;
    this._window.getChildAt(0).visible = false;
    let t = this._window.findChildByName("details_container");
    if (t != null) t.visible = true;
    else {
      t = this.createWindow("marketplace_offer_details");
      if (t == null) return;
      this._window.addChild(t);
      t.procedure = this.detailsEventHandler;
    }
    t.findChildByName("item_name").caption = `\${${this.marketPlace.getNameLocalizationKey(e)}}`;
    t.findChildByName("item_description").caption = `\${${this.marketPlace.getDescriptionLocalizationKey(e)}}`;
    let r = t.findChildByName("item_count");
    if (r != null) {
      r.visible = false;
    }
    let a = e.isNft ? "catalog.marketplace.offer_details.price.emeralds" : "catalog.marketplace.offer_details.price";
    let s = e.isNft
      ? "catalog.marketplace.offer_details.average_price.emeralds"
      : "catalog.marketplace.offer_details.average_price";
    this.marketPlace.localization.registerParameter(a, "price", e.price.toString());
    this.marketPlace.localization.registerParameter(s, "days", this.marketPlace.averagePricePeriod.toString());
    this.marketPlace.localization.registerParameter(
      s,
      "average",
      e.averagePrice === 0 ? " - " : e.averagePrice.toString(),
    );
    let o = t.findChildByName("item_price");
    let d = t.findChildByName("average_price");
    if (o) {
      o.caption = "${" + a + "}";
    }
    if (d) {
      d.caption = "${" + s + "}";
    }
    if (e.image == null) {
      let _ = PooledChatBubble(this.page?.viewer.roomEngine ?? null, e, this);
      if (_?.data != null) {
        e.image = _.data;
        e.imageCallback = _.id;
      }
    }
    if (e.image != null) {
      let _ = t.findChildByName("item_image");
      if (_ != null) {
        _.bitmap = new BitmapData(_.width, _.height, true, 0);
        _.bitmap.draw(
          e.image,
          new FlashMatrix(1, 0, 0, 1, (_.width - e.image.width) / 2, (_.height - e.image.height) / 2),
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
    if (e.isUniqueLimitedItem) {
      let _ = l?.widget;
      if (_ != null) {
        _.serialNumber = e.stuffData?.uniqueSerialNumber ?? 0;
        _.seriesSize = e.stuffData?.uniqueSeriesSize ?? 0;
      }
      if (l != null) {
        l.visible = true;
      }
    } else if (l != null) {
      l.visible = false;
    }
    let b = t.findChildByName("rarity_item_overlay_widget");
    if ((e.stuffData?.rarityLevel ?? -1) >= 0) {
      let _ = b?.widget;
      if (b != null && _ != null) {
        b.visible = true;
        _.rarityLevel = e.stuffData?.rarityLevel ?? 0;
      }
    } else if (b != null) {
      b.visible = false;
    }
    if (this.marketPlace.isAccountSafetyLocked()) {
      t.findChildByName("buy_button")?.disable();
    }
    this.marketPlace.requestItemStats(e);
  }
  hideDetails() {
    if (this._window == null) return;
    this._detailsOffer = null;
    let e = this._window.findChildByName("details_container");
    if (e != null) {
      e.visible = false;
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
    let s = this._window.findChildByName("min_price_input");
    if (s != null) {
      e = s.text === "" ? -1 : parseInt(s.text);
    }
    let o = this._window.findChildByName("max_price_input");
    if (o != null) {
      t = o.text === "" ? -1 : parseInt(o.text);
    }
    let d = this._window.findChildByName("search_input");
    if (d != null) {
      r = d.text;
    }
    let c = this._window.findChildByName("sort_dropmenu");
    if (c != null && c.selection >= 0 && c.selection < this._sortTypes.length) {
      a = this._sortTypes[c.selection];
    }
    let f = this.getCombineUniquesCheckBox();
    if (f != null) {
      this._combineUniques = f.isSelected;
    }
    if (!this._dontGetOffers) {
      this.marketPlace.requestOffers(e, t, r, a, this._combineUniques, this._offerSource);
    }
  }
  onWidgetEvent = __name((e, t = null) => {
    if (e == null || t == null || this.marketPlace == null) return;
    let r = this.marketPlace.localization;
    let a = this.window?.findChildByName("search_input");
    if (e.type === WindowEvent.WINDOW_EVENT_SELECTED)
      switch (t.name) {
        case "offer_source_dropmenu":
        case "sort_dropmenu": {
          if (t.name === "offer_source_dropmenu") {
            let d = t.selection;
            this._offerSource =
              d === MarketplaceOfferSource.COLLECTIBLES || d === MarketplaceOfferSource.FURNI
                ? d
                : MarketplaceOfferSource.ALL;
          }
          let o = this._window?.findChildByName("search_selector")?.getSelected() ?? null;
          if (!this._dontGetOffers && (o?.name === "search_by_value" || o?.name === "search_by_activity")) {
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
          if (r != null && a != null && a.text === r.getLocalization("catalog.marketplace.search_name")) {
            a.text = "";
          }
          break;
        case "search_button":
          if (r != null && a != null && a.text === r.getLocalization("catalog.marketplace.search_name")) return;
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
    let e = this.getCombineUniquesCheckBox();
    if (e != null) {
      e.isSelected = this._combineUniques;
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
