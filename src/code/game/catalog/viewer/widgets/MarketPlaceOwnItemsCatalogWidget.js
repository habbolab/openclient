var MarketPlaceOwnItemsCatalogWidget = class MarketPlaceOwnItemsCatalogWidget extends CatalogWidget {
  static {
    __name(this, "MarketPlaceOwnItemsCatalogWidget");
  }
  static ITEM_POOL_MAX_SIZE = 2e3;
  static STATUS_SEARCHING = 1;
  static STATUS_SEARCH_RESULTS = 2;
  static MAX_SEARCH_STRING_LENGTH = 40;
  _itemTemplates = new HabboMap();
  _itemPools = new HabboMap();
  _itemList = null;
  _allOffers = null;
  _offers = null;
  _offerWindowsById = new HabboMap();
  _searchText = "";
  _offerStateFilter = MarketPlaceOfferState.OPEN;
  _ignoreCategorySelectionEvents = false;
  constructor(window) {
    super(window);
  }
  dispose() {
    this.marketPlace?.registerVisualization(null);
    this.clearVisibleItems();
    if (this._itemTemplates != null) {
      for (let template of this._itemTemplates.getValues()) template?.dispose();
      this._itemTemplates.dispose();
      this._itemTemplates = null;
    }
    if (this._itemPools != null) {
      for (let itemPool of this._itemPools.getValues()) this.disposeItemPool(itemPool);
      this._itemPools.dispose();
      this._itemPools = null;
    }
    this._offerWindowsById?.dispose();
    this._offerWindowsById = null;
    this._offers?.dispose();
    this._offers = null;
    this._allOffers = null;
    super.dispose();
  }
  init() {
    if (!super.init() || this.marketPlace?.windowManager == null) return false;
    this.displayMainView();
    let itemList = this._window?.findChildByName("item_list");
    if (itemList == null || this._itemTemplates == null) return false;
    this._itemTemplates.add(
      MarketPlaceOwnItemStatus.OWN_ITEM_STATUS_OPEN,
      itemList.removeListItem(itemList.getListItemByName("ongoing_item")),
    );
    this._itemTemplates.add(
      MarketPlaceOwnItemStatus.SOLD,
      itemList.removeListItem(itemList.getListItemByName("sold_item")),
    );
    this._itemTemplates.add(
      MarketPlaceOwnItemStatus.EXPIRED,
      itemList.removeListItem(itemList.getListItemByName("expired_item")),
    );
    let searchInput = this._window?.findChildByName("search_input");
    if (searchInput != null) {
      searchInput.text = "";
    }
    this.updateSearchUiState();
    this.populateCategoryDropMenu();
    this.marketPlace.registerVisualization(this);
    this.setSelectedCategory(MarketPlaceOfferState.OPEN);
    return true;
  }
  listUpdatedNotify() {
    if (this.marketPlace != null) {
      this._allOffers = this.marketPlace.latestOwnOffers();
      this.applySearchFilter();
    }
  }
  removeOfferIds(offerIds) {
    if (!(this._itemList == null || this._offers == null || this._offerWindowsById == null || offerIds == null)) {
      this._itemList.autoArrangeItems = false;
      for (let offerId of offerIds) {
        this._offers.remove(offerId);
        let offerWindow = this._offerWindowsById.remove(offerId);
        if (offerWindow == null) continue;
        let removedWindow = this._itemList.removeListItem(offerWindow);
        if (removedWindow != null) {
          this.recycleItemWindow(removedWindow);
        }
      }
      this._itemList.autoArrangeItems = true;
      this.updateListSummary();
    }
  }
  updateStats() {}
  displayMainView() {
    this.attachWidgetView(CatalogWidgetEnum.MARKET_PLACE_OWN_ITEMS);
    if (this.window != null) {
      this.window.procedure = this.onWidgetEvent;
    }
    this._itemList = this.window?.findChildByName("item_list");
  }
  imageReady(callbackId, bitmapData) {
    if (
      this.disposed ||
      this.marketPlace == null ||
      bitmapData == null ||
      this._itemList == null ||
      this._offers == null
    )
      return;
    let listItems = [];
    if (this._itemList.groupListItemsWithID(callbackId, listItems) > 0)
      for (let listItem of listItems)
        if (listItem != null) {
          drawMarketplaceItemImage(listItem, bitmapData);
          listItem.id = 0;
        }
    for (let offer of this._offers.getValues())
      if (offer.imageCallback === callbackId) {
        offer.imageCallback = 0;
        offer.image = bitmapData;
      }
  }
  imageFailed(callbackId) {}
  showRedeemInfo(visible) {
    let redeemBorder = this.window?.findChildByName("redeem_border");
    if (redeemBorder != null) {
      redeemBorder.visible = visible;
    }
  }
  updateBottomActionButtons(hasOffers) {
    if (this.window == null) return;
    let isOpenFilter = this._offerStateFilter === MarketPlaceOfferState.OPEN;
    let recallAllButton = this.window.findChildByName("recall_all_button");
    if (recallAllButton != null) {
      recallAllButton.visible = isOpenFilter;
      if (hasOffers && isOpenFilter) {
        recallAllButton.enable();
      } else {
        recallAllButton.disable();
      }
    }
    let markAsSeenButton = this.window.findChildByName("mark_as_seen_button");
    if (markAsSeenButton != null) {
      markAsSeenButton.visible = !isOpenFilter;
      if (hasOffers && !isOpenFilter) {
        markAsSeenButton.enable();
      } else {
        markAsSeenButton.disable();
      }
    }
  }
  applySearchFilter() {
    if (this._allOffers != null) {
      this._offers?.dispose();
      this._offers = new HabboMap();
      for (let offer of this._allOffers.getValues())
        if (this.matchesSearch(offer)) {
          this._offers.add(offer.offerId, offer);
        }
      this.updateList(this._offers);
    }
  }
  updateStatusDisplay(status, itemCount = -1) {
    if (this.marketPlace?.localization == null || this.window == null) return;
    let statusTextField = this.window.findChildByName("status_text");
    if (statusTextField == null) return;
    let statusText = "";
    let localization = this.marketPlace.localization;
    if (status === MarketPlaceOwnItemsCatalogWidget.STATUS_SEARCHING) {
      statusText = localization.getLocalization("catalog.marketplace.searching");
    } else {
      if (status === MarketPlaceOwnItemsCatalogWidget.STATUS_SEARCH_RESULTS) {
        if (itemCount > 0) {
          statusText = localization.getLocalization("catalog.marketplace.items_found");
          statusText = statusText.replace("%count%", `${itemCount}`);
        } else {
          statusText = localization.getLocalization("catalog.marketplace.no_items");
        }
      }
    }
    statusTextField.caption = statusText;
  }
  get marketPlace() {
    return this.page?.viewer.catalog?.marketPlace ?? null;
  }
  updateList(map) {
    if (map == null || this.marketPlace?.localization == null || this.window == null || this._itemList == null) return;
    let localization = this.marketPlace.localization;
    this.clearVisibleItems();
    let keys = map.getKeys();
    if (keys != null) {
      for (let offerId of keys) {
        let value = map.getValue(offerId);
        if (value == null) continue;
        let itemWindow = this.claimItemWindow(value.status);
        if (itemWindow == null || itemWindow.disposed) continue;
        let itemName = itemWindow.findChildByName("item_name");
        if (itemName != null) {
          itemName.caption = this.marketPlace != null ? `\${${this.marketPlace.getNameLocalizationKey(value)}}` : "";
        }
        let itemDescription = itemWindow.findChildByName("item_desc");
        if (itemDescription != null) {
          itemDescription.caption =
            this.marketPlace != null ? `\${${this.marketPlace.getDescriptionLocalizationKey(value)}}` : "";
        }
        let itemPrice = itemWindow.findChildByName("item_price");
        if (itemPrice != null) {
          let priceText = value.isNft
            ? value.price + " " + localization.getLocalization("inventory.marketplace.currency.emeralds", "Emeralds")
            : localization.getLocalization("catalog.marketplace.offer.price_own_item");
          priceText = priceText.replace("%price%", `${value.price}`);
          itemPrice.caption = priceText;
        }
        if (value.status === MarketPlaceOwnItemStatus.OWN_ITEM_STATUS_OPEN) {
          let itemTime = itemWindow.findChildByName("item_time");
          if (itemTime != null) {
            itemTime.caption = formatMarketplaceOfferTimeLeft(value.timeLeftMinutes, localization);
          }
        }
        if (value.status === MarketPlaceOwnItemStatus.SOLD) {
          let itemSold = itemWindow.findChildByName("item_sold");
          if (itemSold != null) {
            itemSold.caption = this.getStatusText(
              localization,
              value,
              "catalog.marketplace.offer.sold",
              "catalog.marketplace.offer.sold_at",
            );
          }
        }
        if (value.status === MarketPlaceOwnItemStatus.EXPIRED) {
          let itemExpired = itemWindow.findChildByName("item_expired");
          if (itemExpired != null) {
            itemExpired.caption = this.getStatusText(
              localization,
              value,
              "catalog.marketplace.offer.expired",
              "catalog.marketplace.offer.expired_at",
            );
          }
        }
        if (value.image == null) {
          let pooledImage = PooledChatBubble(this.page?.viewer.roomEngine ?? null, value, this);
          if (pooledImage != null) {
            if (pooledImage.data != null) {
              value.image = pooledImage.data;
            } else {
              value.imageCallback = pooledImage.id;
              itemWindow.id = pooledImage.id;
            }
          }
        }
        if (value.image != null) {
          drawMarketplaceItemImage(itemWindow, value.image);
        }
        updateMarketplaceItemOverlays(itemWindow, value);
        this._itemList.addListItem(itemWindow);
        this._offerWindowsById?.add(value.offerId, itemWindow);
        itemWindow.procedure = this.onGridEvent;
      }
      this.updateListSummary();
    }
  }
  updateListSummary() {
    if (!(
      this.marketPlace?.localization == null ||
      this._allOffers == null ||
      this._offers == null ||
      this.window == null
    )) {
      this.updateStatusDisplay(MarketPlaceOwnItemsCatalogWidget.STATUS_SEARCH_RESULTS, this._offers.length);
      this.showRedeemInfo(true);
      this.updateBottomActionButtons(this._allOffers.length > 0);
    }
  }
  onGridEvent = __name((event, target = null) => {
    if (
      event.type !== WindowMouseEvent.CLICK ||
      this.marketPlace == null ||
      target == null ||
      this.window == null ||
      target.name !== "pick_button"
    )
      return;
    let itemList = this.window.findChildByName("item_list");
    if (itemList == null || event.window?.parent == null || this._offers == null) return;
    let listItemIndex = itemList.getListItemIndex(event.window.parent);
    let withIndex = this._offers.getWithIndex(listItemIndex);
    if (withIndex != null) {
      this.marketPlace.redeemExpiredOffer(withIndex.offerId);
    }
  }, "onGridEvent");
  onWidgetEvent = __name((event, target) => {
    target ??= event.target;
    if (event.type === WindowMouseEvent.CLICK) {
      if (this.marketPlace == null || target == null) return;
      if (target.name === "search_button") {
        this.performSearch();
      }
      if (target.name === "cancel_search_btn" || target.parent?.name === "cancel_search_btn") {
        this.clearSearch();
      }
      if (target.name === "recall_all_button") {
        this.marketPlace.windowManager?.confirm(
          "${shop.marketplace.recall.all.button}",
          "${shop.marketplace.recall.all.items}",
          0,
          this.onRecallAllConfirm,
        );
      }
      if (target.name === "mark_as_seen_button") {
        this.marketPlace.windowManager?.confirm(
          "${shop.marketplace.mark.as.seen.button}",
          "${shop.marketplace.mark.as.seen.items}",
          0,
          this.onMarkAsSeenConfirm,
        );
      }
    } else if (event.type === WindowEvent.WINDOW_EVENT_CHANGE) {
      let searchInput = target;
      if (searchInput == null || searchInput.name !== "search_input") return;
      if (searchInput.text.length > MarketPlaceOwnItemsCatalogWidget.MAX_SEARCH_STRING_LENGTH) {
        searchInput.text = searchInput.text.substring(0, MarketPlaceOwnItemsCatalogWidget.MAX_SEARCH_STRING_LENGTH);
      }
      searchInput.scrollH = 0;
      this.updateSearchUiState();
    } else if (event.type === WindowEvent.WINDOW_EVENT_SELECTED) {
      let categoryDropMenu = target;
      if (this._ignoreCategorySelectionEvents || categoryDropMenu == null || target?.name !== "offer_category_dropmenu")
        return;
      let categoryForSelection = this.getCategoryForSelection(categoryDropMenu.selection);
      if (categoryForSelection !== this._offerStateFilter) {
        this.setSelectedCategory(categoryForSelection);
      }
    } else if (
      event.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN &&
      target?.name === "search_input" &&
      event?.keyCode === Keyboard.ENTER
    ) {
      this.performSearch();
    }
  }, "onWidgetEvent");
  performSearch() {
    if (this.window == null) return;
    let searchInput = this.window.findChildByName("search_input");
    if (searchInput != null) {
      this._searchText = this.normalizeSearchText(searchInput.text);
      this.applySearchFilter();
    }
  }
  clearSearch() {
    if (this.window == null) return;
    let searchInput = this.window.findChildByName("search_input");
    if (searchInput != null) {
      searchInput.text = "";
      searchInput.scrollH = 0;
    }
    this._searchText = "";
    this.updateSearchUiState();
    this.applySearchFilter();
  }
  matchesSearch(marketPlaceOfferData) {
    return this._searchText === ""
      ? true
      : this.getOfferSearchText(marketPlaceOfferData).indexOf(this._searchText) >= 0;
  }
  getOfferSearchText(marketPlaceOfferData) {
    if (marketPlaceOfferData == null || this.marketPlace?.localization == null) return "";
    let localization = this.marketPlace.localization;
    let nameLocalizationKey = this.marketPlace.getNameLocalizationKey(marketPlaceOfferData);
    let descriptionLocalizationKey = this.marketPlace.getDescriptionLocalizationKey(marketPlaceOfferData);
    let localizedName = localization.getLocalization(nameLocalizationKey, "");
    let localizedDescription = localization.getLocalization(descriptionLocalizationKey, "");
    return this.normalizeSearchText(`${localizedName} ${localizedDescription}`);
  }
  normalizeSearchText(text) {
    return text == null ? "" : text.toLowerCase();
  }
  updateSearchUiState() {
    if (this.window == null) return;
    let searchInput = this.window.findChildByName("search_input");
    let searchPlaceholder = this.window.findChildByName("search_placeholder");
    let cancelSearchButton = this.window.findChildByName("cancel_search_btn");
    let hasSearchText = searchInput != null && searchInput.text.length > 0;
    if (searchPlaceholder != null) {
      searchPlaceholder.visible = !hasSearchText;
    }
    if (cancelSearchButton != null) {
      cancelSearchButton.visible = hasSearchText;
    }
  }
  getStatusText(localizationManager, marketPlaceOfferData, baseKey, timestampKey) {
    let localization = localizationManager.getLocalization(baseKey, "");
    return marketPlaceOfferData == null ||
      Number.isNaN(marketPlaceOfferData.statusTime) ||
      marketPlaceOfferData.statusTime <= 0
      ? localization
      : localizationManager.getLocalizationWithParams(
          timestampKey,
          localization,
          "timestamp",
          this.formatStatusTime(marketPlaceOfferData.statusTime),
        );
  }
  formatStatusTime(statusTime) {
    return new Date(statusTime).toLocaleString();
  }
  populateCategoryDropMenu() {
    if (this.window == null || this.marketPlace?.localization == null) return;
    let offerCategoryDropmenu = this.window.findChildByName("offer_category_dropmenu");
    if (offerCategoryDropmenu == null) return;
    let localization = this.marketPlace.localization;
    let categoryNames = [
      localization.getLocalization("shop.marketplace.own.offers.category.open", "OPEN"),
      localization.getLocalization("shop.marketplace.own.offers.category.sold", "SOLD"),
      localization.getLocalization("shop.marketplace.own.offers.category.expired", "EXPIRED"),
    ];
    this._ignoreCategorySelectionEvents = true;
    offerCategoryDropmenu.populate(categoryNames);
    offerCategoryDropmenu.selection = this.getDropMenuSelectionForCategory(this._offerStateFilter);
    this._ignoreCategorySelectionEvents = false;
  }
  setSelectedCategory(offerStateFilter) {
    this._offerStateFilter = offerStateFilter;
    if (this.window != null) {
      let offerCategoryDropmenu = this.window.findChildByName("offer_category_dropmenu");
      if (offerCategoryDropmenu != null) {
        let dropMenuSelectionForCategory = this.getDropMenuSelectionForCategory(offerStateFilter);
        if (offerCategoryDropmenu.selection !== dropMenuSelectionForCategory) {
          this._ignoreCategorySelectionEvents = true;
          offerCategoryDropmenu.selection = dropMenuSelectionForCategory;
          this._ignoreCategorySelectionEvents = false;
        }
      }
    }
    this.clearCurrentOffersView();
    this.updateBottomActionButtons(false);
    this.marketPlace?.requestOwnItems(offerStateFilter);
  }
  clearCurrentOffersView() {
    this.clearVisibleItems();
    this._offers?.dispose();
    this._offers = null;
    this._allOffers = null;
    this.updateStatusDisplay(MarketPlaceOwnItemsCatalogWidget.STATUS_SEARCHING);
    this.showRedeemInfo(false);
  }
  getDropMenuSelectionForCategory(offerState) {
    switch (offerState) {
      case MarketPlaceOfferState.SOLD:
        return 1;
      case MarketPlaceOfferState.EXPIRED:
        return 2;
      default:
        return 0;
    }
  }
  getCategoryForSelection(selection) {
    switch (selection) {
      case 1:
        return MarketPlaceOfferState.SOLD;
      case 2:
        return MarketPlaceOfferState.EXPIRED;
      default:
        return MarketPlaceOfferState.OPEN;
    }
  }
  clearVisibleItems() {
    if (this._itemList != null) {
      for (this._itemList.autoArrangeItems = false; this._itemList.numListItems > 0;)
        this.recycleItemWindow(this._itemList.removeListItemAt(0));
      this._itemList.autoArrangeItems = true;
      this._offerWindowsById?.reset();
    }
  }
  claimItemWindow(status) {
    let itemPool = this.getItemPool(status);
    if (itemPool != null && itemPool.length > 0) return itemPool.pop() ?? null;
    let value = this._itemTemplates?.getValue(status) ?? null;
    return value == null ? null : value.clone();
  }
  recycleItemWindow(itemWindow) {
    if (itemWindow == null) return;
    let statusForWindow = this.getStatusForWindow(itemWindow);
    let itemPool = this.getItemPool(statusForWindow);
    if (itemPool == null || itemPool.length >= MarketPlaceOwnItemsCatalogWidget.ITEM_POOL_MAX_SIZE) {
      itemWindow.dispose();
      return;
    }
    this.resetPooledWindow(itemWindow);
    itemPool.push(itemWindow);
  }
  getItemPool(status) {
    if (this._itemPools == null || status < 0) return null;
    let itemPool = this._itemPools.getValue(status) ?? null;
    if (itemPool == null) {
      itemPool = [];
      this._itemPools.add(status, itemPool);
    }
    return itemPool;
  }
  disposeItemPool(itemPool) {
    if (itemPool != null) {
      for (let itemWindow of itemPool) itemWindow?.dispose();
      itemPool.length = 0;
    }
  }
  resetPooledWindow(itemWindow) {
    itemWindow.id = 0;
    itemWindow.procedure = null;
    let itemImage = itemWindow.findChildByName("item_image");
    if (itemImage != null) {
      itemImage.bitmap = null;
    }
    let uniqueItemBackgroundBitmap = itemWindow.findChildByName("unique_item_background_bitmap");
    if (uniqueItemBackgroundBitmap != null) {
      uniqueItemBackgroundBitmap.visible = false;
    }
    let uniqueItemOverlayWidget = itemWindow.findChildByName("unique_item_overlay_widget");
    if (uniqueItemOverlayWidget != null) {
      uniqueItemOverlayWidget.visible = false;
    }
    let rarityOverlay = itemWindow.findChildByName("rarity_item_overlay_widget");
    if (rarityOverlay != null) {
      rarityOverlay.visible = false;
    }
  }
  getStatusForWindow(itemWindow) {
    if (itemWindow == null) return -1;
    switch (itemWindow.name) {
      case "ongoing_item":
        return MarketPlaceOwnItemStatus.OWN_ITEM_STATUS_OPEN;
      case "sold_item":
        return MarketPlaceOwnItemStatus.SOLD;
      case "expired_item":
        return MarketPlaceOwnItemStatus.EXPIRED;
      default:
        return -1;
    }
  }
  onRecallAllConfirm = __name((dialog, event) => {
    if (dialog != null) {
      dialog.dispose();
      !(event?.type !== WindowEvent.WINDOW_EVENT_OK || this.marketPlace == null) && this.marketPlace.recallAllOffers();
    }
  }, "onRecallAllConfirm");
  onMarkAsSeenConfirm = __name((dialog, event) => {
    if (dialog != null) {
      dialog.dispose();
      !(event?.type !== WindowEvent.WINDOW_EVENT_OK || this.marketPlace == null) &&
        this.marketPlace.clearOwnHistory(this._offerStateFilter);
    }
  }, "onMarkAsSeenConfirm");
};
