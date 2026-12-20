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
  constructor(window) {
    super(window);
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
  removeOfferIds(offerIds) {}
  updateStats() {
    if (this.marketPlace?.localization == null || this._window == null) return;
    let itemStats = this.marketPlace.itemStats;
    if (itemStats == null) return;
    let detailsContainer = this._window.findChildByName("details_container");
    if (detailsContainer == null || !detailsContainer.visible) return;
    let offerCount = detailsContainer.findChildByName("offer_count");
    if (offerCount != null) {
      this.marketPlace.localization.registerParameter(
        "catalog.marketplace.offer_details.offer_count",
        "count",
        itemStats.offerCount.toString(),
      );
      offerCount.visible = true;
    }
    let selected = detailsContainer.findChildByName("chart_selector")?.getSelected() ?? null;
    if (selected == null) return;
    let chart = null;
    switch (selected.name) {
      case "price_development":
        chart = new MarketplaceChart(itemStats.dayOffsets, itemStats.averagePrices);
        break;
      case "trade_volume":
        chart = new MarketplaceChart(itemStats.dayOffsets, itemStats.soldAmounts);
        break;
      default:
        return;
    }
    let chartBitmap = detailsContainer.findChildByName("chart_bitmap");
    if (chartBitmap != null) {
      chartBitmap.bitmap = null;
      chartBitmap.bitmap = new BitmapData(chartBitmap.width, chartBitmap.height, true, 16777215);
      let chartImage = chart.draw(chartBitmap.width, chartBitmap.height);
      chartBitmap.bitmap.draw(chartImage);
      chartImage.dispose();
    }
    let chartTitle = detailsContainer.findChildByName("chart_title");
    if (chartTitle != null) {
      let chartTitleKey;
      if (chart.available) {
        chartTitleKey = `catalog.marketplace.offer_details.chart_title.${selected.name}`;
        this.marketPlace.localization.registerParameter(chartTitleKey, "days", itemStats.historyLength.toString());
      } else {
        chartTitleKey = "catalog.marketplace.offer_details.chart_title.not_available";
      }
      chartTitle.caption = this.marketPlace.localization.getLocalization(chartTitleKey);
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
  selectSearchCategory(searchCategory) {
    let searchSelector = this._window?.findChildByName("search_selector");
    let selectableByName = searchSelector?.getSelectableByName(searchCategory) ?? null;
    if (selectableByName == null) return;
    searchSelector?.setSelected(selectableByName);
    let searchContainer = this._window?.findChildByName("search_container");
    if (searchContainer == null) return;
    for (; searchContainer.numChildren > 0;) searchContainer.removeChildAt(0);
    let layoutName = "";
    switch (searchCategory) {
      case "search_by_value":
        layoutName = "marketplace_search_simple";
        this._sortTypes = [1, 2];
        break;
      case "search_by_activity":
        layoutName = "marketplace_search_simple";
        this._sortTypes = [3, 4, 5, 6];
        break;
      case "search_advanced":
        layoutName = "marketplace_search_advanced";
        this._sortTypes = [1, 2, 3, 4, 5, 6];
        break;
      default:
        return;
    }
    let dontGetOffers = this._dontGetOffers;
    this._dontGetOffers = true;
    let window = this.createWindow(layoutName);
    if (window != null) {
      searchContainer.addChild(window);
    }
    this.applyCombineUniquesState();
    let sortDropmenu = this._window?.findChildByName("sort_dropmenu");
    if (sortDropmenu != null) {
      sortDropmenu.populate(this.getSortKeys(this._sortTypes));
      sortDropmenu.selection = 0;
    }
    this.populateOfferSourceMenu();
    this._dontGetOffers = dontGetOffers;
    if (!this._dontGetOffers && (searchCategory === "search_by_value" || searchCategory === "search_by_activity")) {
      this.doSearch();
    }
  }
  populateOfferSourceMenu() {
    let offerSourceDropmenu = this._window?.findChildByName("offer_source_dropmenu");
    if (offerSourceDropmenu != null) {
      offerSourceDropmenu.populate(["All", "Collectibles", "Furni"]);
      offerSourceDropmenu.selection = this._offerSource;
    }
  }
  getSortKeys(sortTypes) {
    return sortTypes.map((sortType) => `\${catalog.marketplace.sort.${sortType}}`);
  }
  createWindow(assetName) {
    let catalog = this.page?.viewer.catalog;
    let content = catalog?.assets.getAssetByName(assetName)?.content ?? null;
    return content != null ? catalog?.windowManager.buildFromXML(content) : null;
  }
  updateStatusDisplay(status, shownCount = -1, totalCount = -1) {
    if (this.marketPlace?.localization == null || this.window == null) return;
    let statusTextField = this.window.findChildByName("status_text");
    if (statusTextField == null) return;
    let statusText = "";
    if (status === MarketPlaceCatalogWidget.STATUS_SEARCHING) {
      statusText = this.marketPlace.localization.getLocalization("catalog.marketplace.searching");
    } else {
      if (status === MarketPlaceCatalogWidget.STATUS_SEARCH_RESULTS) {
        if (totalCount > 0) {
          statusText = this.marketPlace.localization.getLocalization("catalog.marketplace.items_found");
          statusText = statusText.replace("%count%", `${totalCount}`);
          if (shownCount > 0 && shownCount < totalCount) {
            statusText += `. ${this.marketPlace.localization.getLocalization("catalog.marketplace.items_shown")}.`;
            statusText = statusText.replace("%count%", `${shownCount}`);
          }
        } else {
          statusText = this.marketPlace.localization.getLocalization("catalog.marketplace.no_items");
        }
      }
    }
    statusTextField.caption = statusText;
  }
  updateList() {
    let latestOffers = this.marketPlace?.latestOffers();
    let totalItemsFound = this.marketPlace?.totalItemsFound() ?? 0;
    if (
      latestOffers == null ||
      ((this._offers = latestOffers), this._itemList == null) ||
      (this._itemList.destroyListItems(), this._offerItemTemplate == null)
    )
      return;
    let keys = this._offers.getKeys();
    if (keys != null) {
      this.updateStatusDisplay(MarketPlaceCatalogWidget.STATUS_SEARCH_RESULTS, keys.length, totalItemsFound);
      this._populationTimer ??= new Timer(25);
      this._populationTimer.removeEventListener(TimerEvent.TIMER, this.onPopulationTimer);
      this._populationTimer.addEventListener(TimerEvent.TIMER, this.onPopulationTimer);
      this._populationIndex = 0;
      this.populateList();
      this._populationTimer.start();
    }
  }
  onPopulationTimer = __name((event) => {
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
    let itemWindow = this._offerItemTemplate.clone();
    if (itemWindow == null || itemWindow.disposed) return;
    let itemName = itemWindow.findChildByName("item_name");
    if (itemName != null) {
      itemName.caption = `\${${this.marketPlace.getNameLocalizationKey(marketPlaceOfferData)}}`;
    }
    let itemDescription = itemWindow.findChildByName("item_desc");
    if (itemDescription != null) {
      itemDescription.caption = `\${${this.marketPlace.getDescriptionLocalizationKey(marketPlaceOfferData)}}`;
    }
    let itemPrice = itemWindow.findChildByName("item_price");
    if (itemPrice != null) {
      let priceText = this.marketPlace.localization.getLocalization(
        "catalog.marketplace.offer.price_public_item.currency",
      );
      priceText = priceText.replace("%price%", `${marketPlaceOfferData.price}`);
      priceText = priceText.replace(
        "%average%",
        marketPlaceOfferData.averagePrice !== 0 ? `${marketPlaceOfferData.averagePrice}` : " - ",
      );
      priceText = priceText.replace(
        "%currency%",
        this.marketPlace.localization.getLocalization(
          marketPlaceOfferData.isNft ? "catalog.marketplace.offer.emeralds" : "catalog.marketplace.offer.credits",
        ),
      );
      itemPrice.caption = priceText;
    }
    let offerCountField = itemWindow.findChildByName("offer_count");
    if (offerCountField != null) {
      let offerCountText = this.marketPlace.localization.getLocalization("catalog.marketplace.offer_count");
      offerCountText = offerCountText.replace("%count%", `${marketPlaceOfferData.offerCount}`);
      offerCountField.caption = offerCountText;
    }
    updateItemUsageState(itemWindow, marketPlaceOfferData, this.marketPlace.localization);
    if (marketPlaceOfferData.image == null) {
      let pooledImage = PooledChatBubble(this.page?.viewer.roomEngine ?? null, marketPlaceOfferData, this);
      if (pooledImage != null) {
        if (pooledImage.data != null) {
          marketPlaceOfferData.image = pooledImage.data;
        }
        marketPlaceOfferData.imageCallback = pooledImage.id;
        itemWindow.id = pooledImage.id;
      }
    }
    if (marketPlaceOfferData.image != null) {
      drawMarketplaceItemImage(itemWindow, marketPlaceOfferData.image);
    }
    updateMarketplaceItemOverlays(itemWindow, marketPlaceOfferData);
    if (this.marketPlace.isAccountSafetyLocked()) {
      itemWindow.findChildByName("buy_button")?.disable();
    }
    this._itemList.addListItem(itemWindow);
    itemWindow.procedure = this.onOfferListEvent;
  }
  imageReady(callbackId, bitmapData) {
    if (this.disposed || this.marketPlace == null || this._itemList == null || this._offers == null) return;
    let listItems = [];
    if (this._itemList.groupListItemsWithID(callbackId, listItems) > 0)
      for (let listItem of listItems) {
        drawMarketplaceItemImage(listItem, bitmapData);
        listItem.id = 0;
      }
    for (let offerId of this._offers.getKeys()) {
      let value = this._offers.getValue(offerId);
      if (value?.imageCallback === callbackId) {
        value.imageCallback = 0;
        value.image = bitmapData;
      }
    }
  }
  imageFailed(callbackId) {}
  onOfferListEvent = __name((event, target = null) => {
    if (
      event.type !== WindowMouseEvent.CLICK ||
      this._itemList == null ||
      this.marketPlace == null ||
      target == null ||
      event.window?.parent == null
    )
      return;
    let listItemIndex = this._itemList.getListItemIndex(event.window.parent);
    let withIndex = this._offers?.getWithIndex(listItemIndex);
    if (withIndex != null)
      switch (target.name) {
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
    let detailsWindow = this._window.findChildByName("details_container");
    if (detailsWindow != null) detailsWindow.visible = true;
    else {
      detailsWindow = this.createWindow("marketplace_offer_details");
      if (detailsWindow == null) return;
      this._window.addChild(detailsWindow);
      detailsWindow.procedure = this.detailsEventHandler;
    }
    detailsWindow.findChildByName("item_name").caption = `\${${this.marketPlace.getNameLocalizationKey(detailsOffer)}}`;
    detailsWindow.findChildByName("item_description").caption =
      `\${${this.marketPlace.getDescriptionLocalizationKey(detailsOffer)}}`;
    let itemCount = detailsWindow.findChildByName("item_count");
    if (itemCount != null) {
      itemCount.visible = false;
    }
    let priceKey = detailsOffer.isNft
      ? "catalog.marketplace.offer_details.price.emeralds"
      : "catalog.marketplace.offer_details.price";
    let averagePriceKey = detailsOffer.isNft
      ? "catalog.marketplace.offer_details.average_price.emeralds"
      : "catalog.marketplace.offer_details.average_price";
    this.marketPlace.localization.registerParameter(priceKey, "price", detailsOffer.price.toString());
    this.marketPlace.localization.registerParameter(
      averagePriceKey,
      "days",
      this.marketPlace.averagePricePeriod.toString(),
    );
    this.marketPlace.localization.registerParameter(
      averagePriceKey,
      "average",
      detailsOffer.averagePrice === 0 ? " - " : detailsOffer.averagePrice.toString(),
    );
    let itemPrice = detailsWindow.findChildByName("item_price");
    let averagePrice = detailsWindow.findChildByName("average_price");
    if (itemPrice) {
      itemPrice.caption = "${" + priceKey + "}";
    }
    if (averagePrice) {
      averagePrice.caption = "${" + averagePriceKey + "}";
    }
    if (detailsOffer.image == null) {
      let pooledImage = PooledChatBubble(this.page?.viewer.roomEngine ?? null, detailsOffer, this);
      if (pooledImage?.data != null) {
        detailsOffer.image = pooledImage.data;
        detailsOffer.imageCallback = pooledImage.id;
      }
    }
    if (detailsOffer.image != null) {
      let itemImage = detailsWindow.findChildByName("item_image");
      if (itemImage != null) {
        itemImage.bitmap = new BitmapData(itemImage.width, itemImage.height, true, 0);
        itemImage.bitmap.draw(
          detailsOffer.image,
          new FlashMatrix(
            1,
            0,
            0,
            1,
            (itemImage.width - detailsOffer.image.width) / 2,
            (itemImage.height - detailsOffer.image.height) / 2,
          ),
        );
      }
    }
    let chartSelector = detailsWindow.findChildByName("chart_selector");
    if (chartSelector?.getSelectableAt(0) != null) {
      chartSelector.setSelected(chartSelector.getSelectableAt(0));
    }
    let chartBitmap = detailsWindow.findChildByName("chart_bitmap");
    if (chartBitmap != null) {
      chartBitmap.bitmap = null;
    }
    let uniqueOverlay = detailsWindow.findChildByName("unique_item_overlay_widget");
    if (detailsOffer.isUniqueLimitedItem) {
      let widget = uniqueOverlay?.widget;
      if (widget != null) {
        widget.serialNumber = detailsOffer.stuffData?.uniqueSerialNumber ?? 0;
        widget.seriesSize = detailsOffer.stuffData?.uniqueSeriesSize ?? 0;
      }
      if (uniqueOverlay != null) {
        uniqueOverlay.visible = true;
      }
    } else if (uniqueOverlay != null) {
      uniqueOverlay.visible = false;
    }
    let rarityOverlay = detailsWindow.findChildByName("rarity_item_overlay_widget");
    if ((detailsOffer.stuffData?.rarityLevel ?? -1) >= 0) {
      let widget = rarityOverlay?.widget;
      if (rarityOverlay != null && widget != null) {
        rarityOverlay.visible = true;
        widget.rarityLevel = detailsOffer.stuffData?.rarityLevel ?? 0;
      }
    } else if (rarityOverlay != null) {
      rarityOverlay.visible = false;
    }
    if (this.marketPlace.isAccountSafetyLocked()) {
      detailsWindow.findChildByName("buy_button")?.disable();
    }
    this.marketPlace.requestItemStats(detailsOffer);
  }
  hideDetails() {
    if (this._window == null) return;
    this._detailsOffer = null;
    let detailsContainer = this._window.findChildByName("details_container");
    if (detailsContainer != null) {
      detailsContainer.visible = false;
    }
    if (this._window.getChildAt(0) != null) {
      this._window.getChildAt(0).visible = true;
    }
  }
  doSearch() {
    if (this.marketPlace == null || this._window == null) return;
    this.updateStatusDisplay(MarketPlaceCatalogWidget.STATUS_SEARCHING);
    let minPrice = -1;
    let maxPrice = -1;
    let searchText = "";
    let sortType = 1;
    let minPriceInput = this._window.findChildByName("min_price_input");
    if (minPriceInput != null) {
      minPrice = minPriceInput.text === "" ? -1 : parseInt(minPriceInput.text);
    }
    let maxPriceInput = this._window.findChildByName("max_price_input");
    if (maxPriceInput != null) {
      maxPrice = maxPriceInput.text === "" ? -1 : parseInt(maxPriceInput.text);
    }
    let searchInput = this._window.findChildByName("search_input");
    if (searchInput != null) {
      searchText = searchInput.text;
    }
    let sortDropMenu = this._window.findChildByName("sort_dropmenu");
    if (sortDropMenu != null && sortDropMenu.selection >= 0 && sortDropMenu.selection < this._sortTypes.length) {
      sortType = this._sortTypes[sortDropMenu.selection];
    }
    let combineUniquesCheckBox = this.getCombineUniquesCheckBox();
    if (combineUniquesCheckBox != null) {
      this._combineUniques = combineUniquesCheckBox.isSelected;
    }
    if (!this._dontGetOffers) {
      this.marketPlace.requestOffers(minPrice, maxPrice, searchText, sortType, this._combineUniques, this._offerSource);
    }
  }
  onWidgetEvent = __name((event, target = null) => {
    if (event == null || target == null || this.marketPlace == null) return;
    let localization = this.marketPlace.localization;
    let searchInput = this.window?.findChildByName("search_input");
    if (event.type === WindowEvent.WINDOW_EVENT_SELECTED)
      switch (target.name) {
        case "offer_source_dropmenu":
        case "sort_dropmenu": {
          if (target.name === "offer_source_dropmenu") {
            let selection = target.selection;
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
          this.selectSearchCategory(target.name);
          break;
        case "combine_uniques_checkbox":
          this._combineUniques = this.getCombineUniquesCheckBox()?.isSelected ?? false;
          if (!this._dontGetOffers) {
            this.doSearch();
          }
          break;
      }
    else if (event.type === WindowEvent.WINDOW_EVENT_UNSELECTED) {
      if (target.name === "combine_uniques_checkbox") {
        this._combineUniques = false;
        if (!this._dontGetOffers) {
          this.doSearch();
        }
      }
    } else if (event.type === WindowMouseEvent.CLICK)
      switch (target.name) {
        case "search_input":
          if (
            localization != null &&
            searchInput != null &&
            searchInput.text === localization.getLocalization("catalog.marketplace.search_name")
          ) {
            searchInput.text = "";
          }
          break;
        case "search_button":
          if (
            localization != null &&
            searchInput != null &&
            searchInput.text === localization.getLocalization("catalog.marketplace.search_name")
          )
            return;
          this.doSearch();
          break;
      }
    else if (event.type === WindowEvent.WINDOW_EVENT_CHANGE) {
      let inputWindow = target;
      if (inputWindow == null) return;
      let maxLength = 0;
      switch (inputWindow.name) {
        case "min_price_input":
        case "max_price_input":
          maxLength = MarketPlaceCatalogWidget.MAX_PRICE_LENGTH;
          break;
        case "search_input":
          maxLength = MarketPlaceCatalogWidget.MAX_SEARCH_STRING_LENGTH;
          break;
        default:
          return;
      }
      if (inputWindow.text.length > maxLength) {
        inputWindow.text = inputWindow.text.substring(0, maxLength);
      }
      inputWindow.scrollH = 0;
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
  detailsEventHandler = __name((event, target) => {
    if (!(event == null || target == null)) {
      if (event.type === WindowMouseEvent.CLICK) {
        switch (target.name) {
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
      if (event.type === WindowEvent.WINDOW_EVENT_SELECTED)
        switch (target.name) {
          case "price_development":
          case "trade_volume":
            this.updateStats();
            break;
        }
    }
  }, "detailsEventHandler");
};
