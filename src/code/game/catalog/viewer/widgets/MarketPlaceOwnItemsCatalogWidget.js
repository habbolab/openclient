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
    let e = this._window?.findChildByName("item_list");
    if (e == null || this._itemTemplates == null) return false;
    this._itemTemplates.add(
      MarketPlaceOwnItemStatus.OWN_ITEM_STATUS_OPEN,
      e.removeListItem(e.getListItemByName("ongoing_item")),
    );
    this._itemTemplates.add(MarketPlaceOwnItemStatus.SOLD, e.removeListItem(e.getListItemByName("sold_item")));
    this._itemTemplates.add(MarketPlaceOwnItemStatus.EXPIRED, e.removeListItem(e.getListItemByName("expired_item")));
    let t = this._window?.findChildByName("search_input");
    if (t != null) {
      t.text = "";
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
  imageReady(e, t) {
    if (this.disposed || this.marketPlace == null || t == null || this._itemList == null || this._offers == null)
      return;
    let r = [];
    if (this._itemList.groupListItemsWithID(e, r) > 0)
      for (let a of r)
        if (a != null) {
          drawMarketplaceItemImage(a, t);
          a.id = 0;
        }
    for (let a of this._offers.getValues())
      if (a.imageCallback === e) {
        a.imageCallback = 0;
        a.image = t;
      }
  }
  imageFailed(e) {}
  showRedeemInfo(e) {
    let t = this.window?.findChildByName("redeem_border");
    if (t != null) {
      t.visible = e;
    }
  }
  updateBottomActionButtons(e) {
    if (this.window == null) return;
    let t = this._offerStateFilter === MarketPlaceOfferState.OPEN;
    let r = this.window.findChildByName("recall_all_button");
    if (r != null) {
      r.visible = t;
      if (e && t) {
        r.enable();
      } else {
        r.disable();
      }
    }
    let a = this.window.findChildByName("mark_as_seen_button");
    if (a != null) {
      a.visible = !t;
      if (e && !t) {
        a.enable();
      } else {
        a.disable();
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
    let r = this.window.findChildByName("status_text");
    if (r == null) return;
    let a = "";
    let s = this.marketPlace.localization;
    if (e === MarketPlaceOwnItemsCatalogWidget.STATUS_SEARCHING) {
      a = s.getLocalization("catalog.marketplace.searching");
    } else {
      if (e === MarketPlaceOwnItemsCatalogWidget.STATUS_SEARCH_RESULTS) {
        if (t > 0) {
          a = s.getLocalization("catalog.marketplace.items_found");
          a = a.replace("%count%", `${t}`);
        } else {
          a = s.getLocalization("catalog.marketplace.no_items");
        }
      }
    }
    r.caption = a;
  }
  get marketPlace() {
    return this.page?.viewer.catalog?.marketPlace ?? null;
  }
  updateList(e) {
    if (e == null || this.marketPlace?.localization == null || this.window == null || this._itemList == null) return;
    let t = this.marketPlace.localization;
    this.clearVisibleItems();
    let r = e.getKeys();
    if (r != null) {
      for (let a of r) {
        let s = e.getValue(a);
        if (s == null) continue;
        let o = this.claimItemWindow(s.status);
        if (o == null || o.disposed) continue;
        let d = o.findChildByName("item_name");
        if (d != null) {
          d.caption = this.marketPlace != null ? `\${${this.marketPlace.getNameLocalizationKey(s)}}` : "";
        }
        let c = o.findChildByName("item_desc");
        if (c != null) {
          c.caption = this.marketPlace != null ? `\${${this.marketPlace.getDescriptionLocalizationKey(s)}}` : "";
        }
        let f = o.findChildByName("item_price");
        if (f != null) {
          let l = s.isNft
            ? s.price + " " + t.getLocalization("inventory.marketplace.currency.emeralds", "Emeralds")
            : t.getLocalization("catalog.marketplace.offer.price_own_item");
          l = l.replace("%price%", `${s.price}`);
          f.caption = l;
        }
        if (s.status === MarketPlaceOwnItemStatus.OWN_ITEM_STATUS_OPEN) {
          let l = o.findChildByName("item_time");
          if (l != null) {
            l.caption = formatMarketplaceOfferTimeLeft(s.timeLeftMinutes, t);
          }
        }
        if (s.status === MarketPlaceOwnItemStatus.SOLD) {
          let l = o.findChildByName("item_sold");
          if (l != null) {
            l.caption = this.getStatusText(t, s, "catalog.marketplace.offer.sold", "catalog.marketplace.offer.sold_at");
          }
        }
        if (s.status === MarketPlaceOwnItemStatus.EXPIRED) {
          let l = o.findChildByName("item_expired");
          if (l != null) {
            l.caption = this.getStatusText(
              t,
              s,
              "catalog.marketplace.offer.expired",
              "catalog.marketplace.offer.expired_at",
            );
          }
        }
        if (s.image == null) {
          let l = PooledChatBubble(this.page?.viewer.roomEngine ?? null, s, this);
          if (l != null) {
            if (l.data != null) {
              s.image = l.data;
            } else {
              s.imageCallback = l.id;
              o.id = l.id;
            }
          }
        }
        if (s.image != null) {
          drawMarketplaceItemImage(o, s.image);
        }
        updateMarketplaceItemOverlays(o, s);
        this._itemList.addListItem(o);
        this._offerWindowsById?.add(s.offerId, o);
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
    let r = this.window.findChildByName("item_list");
    if (r == null || e.window?.parent == null || this._offers == null) return;
    let a = r.getListItemIndex(e.window.parent);
    let s = this._offers.getWithIndex(a);
    if (s != null) {
      this.marketPlace.redeemExpiredOffer(s.offerId);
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
      let a = this.getCategoryForSelection(r.selection);
      if (a !== this._offerStateFilter) {
        this.setSelectedCategory(a);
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
    let e = this.window.findChildByName("search_input");
    if (e != null) {
      this._searchText = this.normalizeSearchText(e.text);
      this.applySearchFilter();
    }
  }
  clearSearch() {
    if (this.window == null) return;
    let e = this.window.findChildByName("search_input");
    if (e != null) {
      e.text = "";
      e.scrollH = 0;
    }
    this._searchText = "";
    this.updateSearchUiState();
    this.applySearchFilter();
  }
  matchesSearch(e) {
    return this._searchText === "" ? true : this.getOfferSearchText(e).indexOf(this._searchText) >= 0;
  }
  getOfferSearchText(e) {
    if (e == null || this.marketPlace?.localization == null) return "";
    let t = this.marketPlace.localization;
    let r = this.marketPlace.getNameLocalizationKey(e);
    let a = this.marketPlace.getDescriptionLocalizationKey(e);
    let s = t.getLocalization(r, "");
    let o = t.getLocalization(a, "");
    return this.normalizeSearchText(`${s} ${o}`);
  }
  normalizeSearchText(e) {
    return e == null ? "" : e.toLowerCase();
  }
  updateSearchUiState() {
    if (this.window == null) return;
    let e = this.window.findChildByName("search_input");
    let t = this.window.findChildByName("search_placeholder");
    let r = this.window.findChildByName("cancel_search_btn");
    let a = e != null && e.text.length > 0;
    if (t != null) {
      t.visible = !a;
    }
    if (r != null) {
      r.visible = a;
    }
  }
  getStatusText(e, t, r, a) {
    let s = e.getLocalization(r, "");
    return t == null || Number.isNaN(t.statusTime) || t.statusTime <= 0
      ? s
      : e.getLocalizationWithParams(a, s, "timestamp", this.formatStatusTime(t.statusTime));
  }
  formatStatusTime(e) {
    return new Date(e).toLocaleString();
  }
  populateCategoryDropMenu() {
    if (this.window == null || this.marketPlace?.localization == null) return;
    let e = this.window.findChildByName("offer_category_dropmenu");
    if (e == null) return;
    let t = this.marketPlace.localization;
    let r = [
      t.getLocalization("shop.marketplace.own.offers.category.open", "OPEN"),
      t.getLocalization("shop.marketplace.own.offers.category.sold", "SOLD"),
      t.getLocalization("shop.marketplace.own.offers.category.expired", "EXPIRED"),
    ];
    this._ignoreCategorySelectionEvents = true;
    e.populate(r);
    e.selection = this.getDropMenuSelectionForCategory(this._offerStateFilter);
    this._ignoreCategorySelectionEvents = false;
  }
  setSelectedCategory(e) {
    this._offerStateFilter = e;
    if (this.window != null) {
      let t = this.window.findChildByName("offer_category_dropmenu");
      if (t != null) {
        let r = this.getDropMenuSelectionForCategory(e);
        if (t.selection !== r) {
          this._ignoreCategorySelectionEvents = true;
          t.selection = r;
          this._ignoreCategorySelectionEvents = false;
        }
      }
    }
    this.clearCurrentOffersView();
    this.updateBottomActionButtons(false);
    this.marketPlace?.requestOwnItems(e);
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
    let t = this.getItemPool(e);
    if (t != null && t.length > 0) return t.pop() ?? null;
    let r = this._itemTemplates?.getValue(e) ?? null;
    return r == null ? null : r.clone();
  }
  recycleItemWindow(e) {
    if (e == null) return;
    let t = this.getStatusForWindow(e);
    let r = this.getItemPool(t);
    if (r == null || r.length >= MarketPlaceOwnItemsCatalogWidget.ITEM_POOL_MAX_SIZE) {
      e.dispose();
      return;
    }
    this.resetPooledWindow(e);
    r.push(e);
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
    let t = e.findChildByName("item_image");
    if (t != null) {
      t.bitmap = null;
    }
    let r = e.findChildByName("unique_item_background_bitmap");
    if (r != null) {
      r.visible = false;
    }
    let a = e.findChildByName("unique_item_overlay_widget");
    if (a != null) {
      a.visible = false;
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
