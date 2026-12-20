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
  constructor(e) {
    super(e);
  }
  dispose() {
    this.marketPlace?.registerVisualization(null);
    this.clearVisibleItems();
    if (this._itemTemplates != null) {
      for (let e of this._itemTemplates.getValues()) e?.dispose();
      this._itemTemplates.dispose();
      this._itemTemplates = null;
    }
    if (this._itemPools != null) {
      for (let e of this._itemPools.getValues()) this.disposeItemPool(e);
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
    let childByName = this._window?.findChildByName("item_list");
    if (childByName == null || this._itemTemplates == null) return false;
    this._itemTemplates.add(
      MarketPlaceOwnItemStatus.OWN_ITEM_STATUS_OPEN,
      childByName.removeListItem(childByName.getListItemByName("ongoing_item")),
    );
    this._itemTemplates.add(
      MarketPlaceOwnItemStatus.SOLD,
      childByName.removeListItem(childByName.getListItemByName("sold_item")),
    );
    this._itemTemplates.add(
      MarketPlaceOwnItemStatus.EXPIRED,
      childByName.removeListItem(childByName.getListItemByName("expired_item")),
    );
    let childByName2 = this._window?.findChildByName("search_input");
    if (childByName2 != null) {
      childByName2.text = "";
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
  removeOfferIds(e) {
    if (!(this._itemList == null || this._offers == null || this._offerWindowsById == null || e == null)) {
      this._itemList.autoArrangeItems = false;
      for (let t of e) {
        this._offers.remove(t);
        let r = this._offerWindowsById.remove(t);
        if (r == null) continue;
        let a = this._itemList.removeListItem(r);
        if (a != null) {
          this.recycleItemWindow(a);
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
  imageReady(e, bitmapData) {
    if (
      this.disposed ||
      this.marketPlace == null ||
      bitmapData == null ||
      this._itemList == null ||
      this._offers == null
    )
      return;
    let r = [];
    if (this._itemList.groupListItemsWithID(e, r) > 0)
      for (let a of r)
        if (a != null) {
          drawMarketplaceItemImage(a, bitmapData);
          a.id = 0;
        }
    for (let a of this._offers.getValues())
      if (a.imageCallback === e) {
        a.imageCallback = 0;
        a.image = bitmapData;
      }
  }
  imageFailed(e) {}
  showRedeemInfo(e) {
    let childByName = this.window?.findChildByName("redeem_border");
    if (childByName != null) {
      childByName.visible = e;
    }
  }
  updateBottomActionButtons(e) {
    if (this.window == null) return;
    let t = this._offerStateFilter === MarketPlaceOfferState.OPEN;
    let childByName = this.window.findChildByName("recall_all_button");
    if (childByName != null) {
      childByName.visible = t;
      if (e && t) {
        childByName.enable();
      } else {
        childByName.disable();
      }
    }
    let childByName2 = this.window.findChildByName("mark_as_seen_button");
    if (childByName2 != null) {
      childByName2.visible = !t;
      if (e && !t) {
        childByName2.enable();
      } else {
        childByName2.disable();
      }
    }
  }
  applySearchFilter() {
    if (this._allOffers != null) {
      this._offers?.dispose();
      this._offers = new HabboMap();
      for (let e of this._allOffers.getValues())
        if (this.matchesSearch(e)) {
          this._offers.add(e.offerId, e);
        }
      this.updateList(this._offers);
    }
  }
  updateStatusDisplay(e, t = -1) {
    if (this.marketPlace?.localization == null || this.window == null) return;
    let childByName = this.window.findChildByName("status_text");
    if (childByName == null) return;
    let a = "";
    let localization = this.marketPlace.localization;
    if (e === MarketPlaceOwnItemsCatalogWidget.STATUS_SEARCHING) {
      a = localization.getLocalization("catalog.marketplace.searching");
    } else {
      if (e === MarketPlaceOwnItemsCatalogWidget.STATUS_SEARCH_RESULTS) {
        if (t > 0) {
          a = localization.getLocalization("catalog.marketplace.items_found");
          a = a.replace("%count%", `${t}`);
        } else {
          a = localization.getLocalization("catalog.marketplace.no_items");
        }
      }
    }
    childByName.caption = a;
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
      for (let a of keys) {
        let value = map.getValue(a);
        if (value == null) continue;
        let o = this.claimItemWindow(value.status);
        if (o == null || o.disposed) continue;
        let childByName = o.findChildByName("item_name");
        if (childByName != null) {
          childByName.caption = this.marketPlace != null ? `\${${this.marketPlace.getNameLocalizationKey(value)}}` : "";
        }
        let childByName2 = o.findChildByName("item_desc");
        if (childByName2 != null) {
          childByName2.caption =
            this.marketPlace != null ? `\${${this.marketPlace.getDescriptionLocalizationKey(value)}}` : "";
        }
        let childByName3 = o.findChildByName("item_price");
        if (childByName3 != null) {
          let l = value.isNft
            ? value.price + " " + localization.getLocalization("inventory.marketplace.currency.emeralds", "Emeralds")
            : localization.getLocalization("catalog.marketplace.offer.price_own_item");
          l = l.replace("%price%", `${value.price}`);
          childByName3.caption = l;
        }
        if (value.status === MarketPlaceOwnItemStatus.OWN_ITEM_STATUS_OPEN) {
          let childByName = o.findChildByName("item_time");
          if (childByName != null) {
            childByName.caption = formatMarketplaceOfferTimeLeft(value.timeLeftMinutes, localization);
          }
        }
        if (value.status === MarketPlaceOwnItemStatus.SOLD) {
          let childByName = o.findChildByName("item_sold");
          if (childByName != null) {
            childByName.caption = this.getStatusText(
              localization,
              value,
              "catalog.marketplace.offer.sold",
              "catalog.marketplace.offer.sold_at",
            );
          }
        }
        if (value.status === MarketPlaceOwnItemStatus.EXPIRED) {
          let childByName = o.findChildByName("item_expired");
          if (childByName != null) {
            childByName.caption = this.getStatusText(
              localization,
              value,
              "catalog.marketplace.offer.expired",
              "catalog.marketplace.offer.expired_at",
            );
          }
        }
        if (value.image == null) {
          let l = PooledChatBubble(this.page?.viewer.roomEngine ?? null, value, this);
          if (l != null) {
            if (l.data != null) {
              value.image = l.data;
            } else {
              value.imageCallback = l.id;
              o.id = l.id;
            }
          }
        }
        if (value.image != null) {
          drawMarketplaceItemImage(o, value.image);
        }
        updateMarketplaceItemOverlays(o, value);
        this._itemList.addListItem(o);
        this._offerWindowsById?.add(value.offerId, o);
        o.procedure = this.onGridEvent;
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
  onGridEvent = __name((e, t = null) => {
    if (
      e.type !== WindowMouseEvent.CLICK ||
      this.marketPlace == null ||
      t == null ||
      this.window == null ||
      t.name !== "pick_button"
    )
      return;
    let childByName = this.window.findChildByName("item_list");
    if (childByName == null || e.window?.parent == null || this._offers == null) return;
    let listItemIndex = childByName.getListItemIndex(e.window.parent);
    let withIndex = this._offers.getWithIndex(listItemIndex);
    if (withIndex != null) {
      this.marketPlace.redeemExpiredOffer(withIndex.offerId);
    }
  }, "onGridEvent");
  onWidgetEvent = __name((e, t) => {
    t ??= e.target;
    if (e.type === WindowMouseEvent.CLICK) {
      if (this.marketPlace == null || t == null) return;
      if (t.name === "search_button") {
        this.performSearch();
      }
      if (t.name === "cancel_search_btn" || t.parent?.name === "cancel_search_btn") {
        this.clearSearch();
      }
      if (t.name === "recall_all_button") {
        this.marketPlace.windowManager?.confirm(
          "${shop.marketplace.recall.all.button}",
          "${shop.marketplace.recall.all.items}",
          0,
          this.onRecallAllConfirm,
        );
      }
      if (t.name === "mark_as_seen_button") {
        this.marketPlace.windowManager?.confirm(
          "${shop.marketplace.mark.as.seen.button}",
          "${shop.marketplace.mark.as.seen.items}",
          0,
          this.onMarkAsSeenConfirm,
        );
      }
    } else if (e.type === WindowEvent.WINDOW_EVENT_CHANGE) {
      let r = t;
      if (r == null || r.name !== "search_input") return;
      if (r.text.length > MarketPlaceOwnItemsCatalogWidget.MAX_SEARCH_STRING_LENGTH) {
        r.text = r.text.substring(0, MarketPlaceOwnItemsCatalogWidget.MAX_SEARCH_STRING_LENGTH);
      }
      r.scrollH = 0;
      this.updateSearchUiState();
    } else if (e.type === WindowEvent.WINDOW_EVENT_SELECTED) {
      let r = t;
      if (this._ignoreCategorySelectionEvents || r == null || t?.name !== "offer_category_dropmenu") return;
      let categoryForSelection = this.getCategoryForSelection(r.selection);
      if (categoryForSelection !== this._offerStateFilter) {
        this.setSelectedCategory(categoryForSelection);
      }
    } else if (
      e.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN &&
      t?.name === "search_input" &&
      e?.keyCode === Keyboard.ENTER
    ) {
      this.performSearch();
    }
  }, "onWidgetEvent");
  performSearch() {
    if (this.window == null) return;
    let childByName = this.window.findChildByName("search_input");
    if (childByName != null) {
      this._searchText = this.normalizeSearchText(childByName.text);
      this.applySearchFilter();
    }
  }
  clearSearch() {
    if (this.window == null) return;
    let childByName = this.window.findChildByName("search_input");
    if (childByName != null) {
      childByName.text = "";
      childByName.scrollH = 0;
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
    let localization2 = localization.getLocalization(nameLocalizationKey, "");
    let localization3 = localization.getLocalization(descriptionLocalizationKey, "");
    return this.normalizeSearchText(`${localization2} ${localization3}`);
  }
  normalizeSearchText(e) {
    return e == null ? "" : e.toLowerCase();
  }
  updateSearchUiState() {
    if (this.window == null) return;
    let childByName = this.window.findChildByName("search_input");
    let childByName2 = this.window.findChildByName("search_placeholder");
    let childByName3 = this.window.findChildByName("cancel_search_btn");
    let a = childByName != null && childByName.text.length > 0;
    if (childByName2 != null) {
      childByName2.visible = !a;
    }
    if (childByName3 != null) {
      childByName3.visible = a;
    }
  }
  getStatusText(localizationManager, marketPlaceOfferData, r, a) {
    let localization = localizationManager.getLocalization(r, "");
    return marketPlaceOfferData == null ||
      Number.isNaN(marketPlaceOfferData.statusTime) ||
      marketPlaceOfferData.statusTime <= 0
      ? localization
      : localizationManager.getLocalizationWithParams(
          a,
          localization,
          "timestamp",
          this.formatStatusTime(marketPlaceOfferData.statusTime),
        );
  }
  formatStatusTime(e) {
    return new Date(e).toLocaleString();
  }
  populateCategoryDropMenu() {
    if (this.window == null || this.marketPlace?.localization == null) return;
    let childByName = this.window.findChildByName("offer_category_dropmenu");
    if (childByName == null) return;
    let localization = this.marketPlace.localization;
    let r = [
      localization.getLocalization("shop.marketplace.own.offers.category.open", "OPEN"),
      localization.getLocalization("shop.marketplace.own.offers.category.sold", "SOLD"),
      localization.getLocalization("shop.marketplace.own.offers.category.expired", "EXPIRED"),
    ];
    this._ignoreCategorySelectionEvents = true;
    childByName.populate(r);
    childByName.selection = this.getDropMenuSelectionForCategory(this._offerStateFilter);
    this._ignoreCategorySelectionEvents = false;
  }
  setSelectedCategory(offerStateFilter) {
    this._offerStateFilter = offerStateFilter;
    if (this.window != null) {
      let childByName = this.window.findChildByName("offer_category_dropmenu");
      if (childByName != null) {
        let dropMenuSelectionForCategory = this.getDropMenuSelectionForCategory(offerStateFilter);
        if (childByName.selection !== dropMenuSelectionForCategory) {
          this._ignoreCategorySelectionEvents = true;
          childByName.selection = dropMenuSelectionForCategory;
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
  getDropMenuSelectionForCategory(e) {
    switch (e) {
      case MarketPlaceOfferState.SOLD:
        return 1;
      case MarketPlaceOfferState.EXPIRED:
        return 2;
      default:
        return 0;
    }
  }
  getCategoryForSelection(e) {
    switch (e) {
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
  claimItemWindow(e) {
    let itemPool = this.getItemPool(e);
    if (itemPool != null && itemPool.length > 0) return itemPool.pop() ?? null;
    let value = this._itemTemplates?.getValue(e) ?? null;
    return value == null ? null : value.clone();
  }
  recycleItemWindow(e) {
    if (e == null) return;
    let statusForWindow = this.getStatusForWindow(e);
    let itemPool = this.getItemPool(statusForWindow);
    if (itemPool == null || itemPool.length >= MarketPlaceOwnItemsCatalogWidget.ITEM_POOL_MAX_SIZE) {
      e.dispose();
      return;
    }
    this.resetPooledWindow(e);
    itemPool.push(e);
  }
  getItemPool(e) {
    if (this._itemPools == null || e < 0) return null;
    let t = this._itemPools.getValue(e) ?? null;
    if (t == null) {
      t = [];
      this._itemPools.add(e, t);
    }
    return t;
  }
  disposeItemPool(e) {
    if (e != null) {
      for (let t of e) t?.dispose();
      e.length = 0;
    }
  }
  resetPooledWindow(e) {
    e.id = 0;
    e.procedure = null;
    let childByName = e.findChildByName("item_image");
    if (childByName != null) {
      childByName.bitmap = null;
    }
    let childByName2 = e.findChildByName("unique_item_background_bitmap");
    if (childByName2 != null) {
      childByName2.visible = false;
    }
    let childByName3 = e.findChildByName("unique_item_overlay_widget");
    if (childByName3 != null) {
      childByName3.visible = false;
    }
    let s = e.findChildByName("rarity_item_overlay_widget");
    if (s != null) {
      s.visible = false;
    }
  }
  getStatusForWindow(e) {
    if (e == null) return -1;
    switch (e.name) {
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
  onRecallAllConfirm = __name((e, t) => {
    if (e != null) {
      e.dispose();
      !(t?.type !== WindowEvent.WINDOW_EVENT_OK || this.marketPlace == null) && this.marketPlace.recallAllOffers();
    }
  }, "onRecallAllConfirm");
  onMarkAsSeenConfirm = __name((e, t) => {
    if (e != null) {
      e.dispose();
      !(t?.type !== WindowEvent.WINDOW_EVENT_OK || this.marketPlace == null) &&
        this.marketPlace.clearOwnHistory(this._offerStateFilter);
    }
  }, "onMarkAsSeenConfirm");
};
