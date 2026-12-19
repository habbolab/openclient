var FurniModel = class {
  constructor(e, t, r, a, s, o, d, c) {
    this._controller = e;
    this._windowManager = t;
    this._communication = r;
    this._assets = a;
    this._roomEngine = s;
    this._catalog = o;
    this._soundManager = d;
    this._localization = c;
    this._roomEngine?.events.addEventListener?.(RoomEngineObjectEvent.PLACED, this.onObjectPlaced);
    this._bottomAlignedPreviewTypes =
      this._controller
        ?.getProperty("catalog.preview.alignment.bottom", "")
        ?.split(",")
        .filter((f) => f.length > 0) ?? [];
    this._categorySelection.set(InventoryCategory.FURNITURE, null);
    this._categorySelection.set(InventoryCategory.RENTABLES, null);
    this._view = new FurniView(this);
  }
  static {
    __name(this, "FurniModel");
  }
  _view = null;
  _furniData = [];
  _disposed = false;
  _itemIdInFurniPlacing = -1;
  _isPlacingFurni = false;
  _isListInited = false;
  _bottomAlignedPreviewTypes;
  _isRentablesCategory = false;
  _categorySelection = new Map();
  _category = InventoryCategory.FURNITURE;
  _roomItemToSelect = null;
  _isInRoom = false;
  _showingNfts = true;
  _thumbWindowTemplates = new Map();
  _subCategory = InventorySubCategory.EMPTY;
  get disposed() {
    return this._disposed;
  }
  get controller() {
    if (this._controller == null) throw new Error("FurniModel has been disposed.");
    return this._controller;
  }
  get localization() {
    return this._localization;
  }
  get isTradingOpen() {
    return (
      this._subCategory === InventorySubCategory.TRADING || this._subCategory === InventorySubCategory.WIRED_TRADING
    );
  }
  get roomSession() {
    return this._controller?.roomSession ?? null;
  }
  get roomEngine() {
    return this._roomEngine;
  }
  get furniData() {
    return this._furniData;
  }
  get soundManager() {
    return this._soundManager;
  }
  get showingRentedItems() {
    return this._isRentablesCategory;
  }
  get showingNfts() {
    return this._showingNfts;
  }
  set categorySelection(e) {
    this._categorySelection.set(this._category, e);
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      for (let e of this._furniData) e.dispose();
      this._furniData = [];
      this._view?.dispose();
      this._view = null;
      this._roomEngine?.events.removeEventListener?.(RoomEngineObjectEvent.PLACED, this.onObjectPlaced);
      this._roomEngine = null;
      this._communication = null;
      this._assets = null;
      this._windowManager = null;
      this._catalog = null;
      this._soundManager = null;
      this._localization = null;
      this._controller = null;
      for (let e of this._thumbWindowTemplates.values()) e.dispose();
      this._thumbWindowTemplates.clear();
    }
  }
  createItemWindow(e) {
    let t = this._thumbWindowTemplates.get(e);
    if (t != null) return t.clone();
    let a = this._assets?.getAssetByName(e)?.content;
    if (a == null) return null;
    let s = this._windowManager?.buildFromXML(a);
    return s == null ? null : (this._thumbWindowTemplates.set(e, s), s.clone());
  }
  insertFurniture(e) {
    let t = this._controller?.setInventoryCategoryInit(InventoryCategory.FURNITURE) ?? false;
    let r = new Set(this.addItemToBottom());
    let a = e.getKeys();
    let s = a.filter((c) => !r.has(c));
    let o = Array.from(r.values()).filter((c) => !a.includes(c));
    let d = r.size === 0;
    for (let c of o) this.removeFurni(c);
    for (let c of s) {
      let f = e.getValue(c);
      if (f != null) {
        this.addOrUpdateItem(new FurnitureItem(f), true);
      }
    }
    if (!d && s.length > 0) {
      this.updateItemLocks();
    }
    this.setListInitialized();
    this._view?.addItems(this._furniData);
    if (this.getSelectedItem() == null) {
      this.selectFirstItem();
    }
    this.setViewToState();
    if (t) {
      this._controller?.updateUnseenItemCounts();
      this._controller?.events.dispatchEvent?.(new HabboInventoryCategoryInitializedEvent(InventoryCategory.FURNITURE));
    }
  }
  isListInited() {
    return this._isListInited;
  }
  setListInitialized() {
    this._isListInited = true;
  }
  createGroupItem(e, t, r, a = Number.NaN, s = false) {
    let o = null;
    if (t === FurniCategory.WALL_PAPER) {
      o = this.cloneAssetBitmap("inventory_furni_icon_wallpaper");
    } else {
      if (t === FurniCategory.FLOOR) {
        o = this.cloneAssetBitmap("inventory_furni_icon_floor");
      } else {
        if (t === FurniCategory.LANDSCAPE) {
          o = this.cloneAssetBitmap("inventory_furni_icon_landscape");
        }
      }
    }
    let d = "center";
    let c = this._roomEngine?.getFurnitureType(e) ?? "";
    if (this._bottomAlignedPreviewTypes.includes(c)) {
      d = "bottom";
    }
    return new GroupItem(this, e, t, this._roomEngine, false, r, a, o, s, d);
  }
  createCreditGroupItem(e) {
    return new CreditTradingItem(this, this._windowManager?.assets ?? null, this._roomEngine, e);
  }
  requestInitialization() {
    if (this._communication?.connection != null) {
      if (this._isInRoom) {
        this._communication.connection.send(new RequestFurniInventoryComposer());
      } else {
        this._communication.connection.send(new RequestFurniInventoryWhenNotInRoomComposer());
      }
    }
  }
  categorySwitch(e) {
    if (this._controller?.isVisible && (e === InventoryCategory.FURNITURE || e === InventoryCategory.RENTABLES)) {
      this._category = e;
      this._isRentablesCategory = e === InventoryCategory.RENTABLES;
      this._view?.resetFilters(e);
      this.updateCategorySelection();
      this.updateItemLocks();
    }
  }
  getWindowContainer() {
    this._controller?.checkCategoryInitilization(InventoryCategory.MARKETPLACE);
    return this._view?.getWindowContainer() ?? null;
  }
  closingInventoryView() {
    if (this._view?.isVisible) {
      this.resetUnseenItems();
    }
  }
  updateItemLocks() {
    let e = [];
    let t = this._controller?.activeTradingModel ?? null;
    if (t != null) {
      e.push(...t.getOwnItemIdsInTrade());
    }
    if (this._controller?.recyclerModel != null) {
      e.push(...this._controller.recyclerModel.getOwnItemsInRecycler());
    }
    let r = this._controller?.marketplaceModel?.getOfferItemRefs() ?? [];
    if (r.length > 0) {
      e.push(...r);
    }
    if (e.length === 0) {
      this.removeAllLocks();
      return;
    }
    for (let a of this._furniData) a.updateLocks(e);
    this._view?.updateActionView();
  }
  addLockTo(e) {
    for (let t of this._furniData) t.addLockTo(e);
    this._view?.updateActionView();
  }
  removeLockFrom(e) {
    for (let t of this._furniData) t.removeLockFrom(e);
    this._view?.updateActionView();
  }
  lockAllSellable(e) {
    let t = e.lockAllSellable();
    this._view?.updateActionView();
    return t;
  }
  removeLocksFor(e, t) {
    e.removeLocks(t);
    this._view?.updateActionView();
  }
  showRecyclable(e) {
    for (let t of this._furniData) t.showRecyclable = e;
    this._view?.updateActionView();
  }
  clearFurniList() {
    for (let e of this._furniData) e.dispose();
    this._furniData = [];
    this._view?.clearViews();
  }
  removeUnseenFurniCounter(e) {
    let t = this._controller?.unseenItemTracker;
    let r = this.getItemById(e);
    if (t == null || r == null) return false;
    let a =
      this._category === InventoryCategory.RENTABLES
        ? UnseenItemCategoryEnum.RENTED_FURNI
        : UnseenItemCategoryEnum.OWNED_FURNI;
    if (!t.isUnseen(a, e)) return false;
    let s = t.removeUnseen(a, e);
    if (s) {
      t.resetCategoryIfEmpty(a);
    }
    return s;
  }
  getItemWithStripId(e) {
    return this._furniData.find((t) => t.getItem(e) != null) ?? null;
  }
  getGroupItemByItemTypeId(e, t) {
    return this._furniData.find((r) => r.type === e && t === r.isWallItem) ?? null;
  }
  addOrUpdateItem(e, t) {
    let r =
      !e.groupable &&
      e.category !== FurniCategory.MONSTERPLANT_SEED &&
      e.category !== FurniCategory.FURNI_CHEST &&
      e.category !== FurniCategory.COINS_CHEST
        ? this.addOrUpdateNonGroupableItem(e, t)
        : this.addOrUpdateGroupableItem(e, t);
    if (!t) {
      r.hasUnseenItems = true;
    }
    if (r.isSelected) {
      this._view?.updateActionView();
    }
    this._catalog?.itemAddedToInventory?.(e.type, e.id, e.category);
    this._catalog?.collectorHub.itemAddedToInventory?.(e.type, e.id, e.isWallItem);
    return r;
  }
  setViewToState() {
    this._view?.setViewToState();
  }
  removeFurni(e) {
    for (let t = 0; t < this._furniData.length; t++) {
      let r = this._furniData[t];
      let a = r.remove(e);
      if (a != null) {
        if (r.getTotalCount() <= 0) {
          this._furniData.splice(t, 1);
          this._view?.grid?.itemWasUpdated(r);
          if (r.isSelected) {
            this.selectFirstItem();
          }
          r.dispose();
        } else {
          this._view?.updateActionView();
        }
        this._view?.setViewToState();
        this._catalog?.collectorHub.itemRemovedFromInventory?.(a.type, a.id, a.isWallItem);
        return r;
      }
    }
    return null;
  }
  removeMultipleFurni(e) {
    let t = false;
    for (let r of e) t = this.removeFurni(r) != null || t;
    if (t) {
      this._view?.updateGridFilters();
    }
    return t;
  }
  getSelectedItem() {
    return this._furniData.find((e) => e.isSelected) ?? null;
  }
  selectFirstItem() {
    this.removeSelections();
    let e = this._furniData.find((t) => t.isRented === this._isRentablesCategory) ?? this._furniData[0] ?? null;
    if (e != null) {
      e.isSelected = true;
      e.selectedItemIndex = -1;
      this.categorySelection = e;
    } else {
      this.categorySelection = null;
    }
    this._view?.updateActionView();
  }
  removeSelections() {
    for (let e of this._furniData) e.isSelected = false;
  }
  requestSelectedFurniPlacement(e = false, t = true) {
    let r = this.getSelectedItem();
    if (r == null || r.getUnlockedCount() === 0) return false;
    if (r.selectedItemIndex < 0 && t) {
      r.selectedItemIndex = r.getTotalCount() - 1;
    }
    let a = r.getAt(r.selectedItemIndex);
    if (a == null || (a.isRented && a.flatId > -1)) return false;
    if (
      a.category === FurniCategory.WALL_PAPER ||
      a.category === FurniCategory.FLOOR ||
      a.category === FurniCategory.LANDSCAPE
    ) {
      if (e) return false;
      this._communication?.connection.send(new RequestRoomPropertySet(a.id));
    } else this.requestSelectedFurniToMover(a);
    this._view?.updateActionView();
    return true;
  }
  cancelFurniInMover() {
    this._roomEngine?.cancelRoomObjectInsert();
    this._isPlacingFurni = false;
    this._itemIdInFurniPlacing = -1;
  }
  requestCurrentActionOnSelection() {
    let e = this._controller?.recyclerModel ?? null;
    if (e != null && e.running) {
      this._controller?.recycleSelectedFurni();
      return;
    }
    if (this.isTradingOpen) {
      this.requestSelectedFurniToTrading();
      return;
    }
    this.requestSelectedFurniPlacement(false);
  }
  requestSelectedFurniToTrading(e = 1, t = null) {
    let r = this.getSelectedItem();
    if (r == null) return;
    let a = r.getItemsForTrade(e);
    if (a.length === 0) return;
    let s = null;
    let o = [];
    for (let c of a) {
      o.push(c.id);
      if (s == null) {
        s = c;
      }
    }
    if (s == null) return;
    let d = this._controller?.activeTradingModel ?? null;
    if (d != null) {
      if (d.getOwnItemIdsInTrade().length + o.length <= 1500) {
        if (t != null) {
          t.caption = String(o.length);
        }
        d.requestAddItemsToTrading(o, s.isWallItem, s.type, s.category, s.groupable, s.stuffData);
      } else {
        if (t != null) {
          t.caption = "1";
        }
        this._windowManager?.alert(
          "${trading.items.too_many_items.title}",
          "${trading.items.too_many_items.desc}",
          0,
          (...f) => {
            f[0]?.dispose();
          },
        );
      }
    } else {
      if (t != null) {
        t.caption = "1";
      }
    }
    this._view?.updateActionView();
  }
  requestSelectedFurniSelling() {
    let e = this.getSelectedItem();
    if (!(e == null || e.getOneForSelling() == null)) {
      if (e.isNft()) {
        this._controller?.marketplaceModel?.startOfferMaking(e.peek(), e.className);
      } else {
        this._controller?.marketplaceModel?.requestOfferMaking(e);
      }
    }
  }
  requestSelectedFurniToRecycler() {
    let t = this.getSelectedItem()?.getOneForRecycle() ?? null;
    return t == null ? null : (this._view?.updateActionView(), t);
  }
  gotoRoom() {
    let e = this.getSelectedItem()?.peek() ?? null;
    if (!(e == null || this._communication?.connection == null)) {
      this._communication.connection.send(new OpenFlatConnectionMessageComposer(e.flatId));
      this._roomItemToSelect = e;
    }
  }
  showUseProductSelection() {
    let e = this.getSelectedItem()?.peek() ?? null;
    if (e != null) {
      this._roomEngine?.showUseProductSelection(e.ref, e.type);
    }
  }
  extendRentPeriod() {
    let t = this.getSelectedItem()?.peek() ?? null;
    if (t == null) return;
    let r =
      this._controller?.getFurnitureData(
        t.type,
        t.isWallItem ? ProductTypeEnum.PRODUCT_TYPE_ITEM : ProductTypeEnum.PRODUCT_TYPE_STUFF,
      ) ?? null;
    if (r != null) {
      this._catalog?.openRentConfirmationWindow(r, false, -1, t.id);
    }
  }
  buyRentedItem() {
    let t = this.getSelectedItem()?.peek() ?? null;
    if (t == null) return;
    let r =
      this._controller?.getFurnitureData(
        t.type,
        t.isWallItem ? ProductTypeEnum.PRODUCT_TYPE_ITEM : ProductTypeEnum.PRODUCT_TYPE_STUFF,
      ) ?? null;
    if (r != null) {
      this._catalog?.openRentConfirmationWindow(r, true, -1, t.id);
    }
  }
  subCategorySwitch(e) {
    switch (((this._subCategory = e), e)) {
      case InventorySubCategory.WIRED_TRADING:
      case InventorySubCategory.TRADING:
        this.cancelFurniInMover();
        if (this._view != null && this._showingNfts && this.controller.web3tradeEnabled) {
          this._showingNfts = false;
          this._view.updateGridFilters();
        }
        this._view?.updateActionView();
        break;
      case InventorySubCategory.EMPTY:
        this.removeAllLocks();
        if (this._view != null && !this._showingNfts && this.controller.web3tradeEnabled) {
          this._showingNfts = true;
          this._view.updateGridFilters();
        }
        this._view?.updateActionView();
        break;
    }
  }
  updateActionView() {
    this._view?.updateActionView();
  }
  _rfb5f839bcb1e5f() {
    this._view?._rfb5f839bcb1e5f();
  }
  _rf840f3b5244bb4() {
    this._view?._r93b0d6f4298217();
    this._view?._r55f8e518346ae7();
  }
  updateView() {
    this._view?.updateActionView();
    this._view?.updateGridFilters();
  }
  canUserOfferToTrade() {
    return this._controller?.canUserOfferToTrade() ?? false;
  }
  resetUnseenItems() {
    let e =
      this._category === InventoryCategory.RENTABLES
        ? UnseenItemCategoryEnum.RENTED_FURNI
        : UnseenItemCategoryEnum.OWNED_FURNI;
    this._controller?.unseenItemTracker.resetCategory(e);
    for (let t of this._furniData)
      if (t.hasUnseenItems && t.isRented === (this._category === InventoryCategory.RENTABLES)) {
        t.hasUnseenItems = false;
      }
    this._controller?.updateUnseenItemCounts();
  }
  updateUnseenItemsThumbs(e = null, t = true) {
    if (this._view?.grid == null) return;
    let r = this._controller?.unseenItemTracker.getIds_(UnseenItemCategoryEnum.OWNED_FURNI) ?? [];
    let a = this._controller?.unseenItemTracker.getIds_(UnseenItemCategoryEnum.RENTED_FURNI) ?? [];
    let s = new Set();
    for (let c of r) s.add(c);
    for (let c of a) s.add(c);
    if (s.size === 0) return;
    let o = [];
    let d = e ?? this._furniData;
    for (let c of d) {
      let f = [];
      let l = [];
      let b = c.getFurniIds();
      let _ = false;
      let u = false;
      for (let p of b)
        if (s.has(p)) {
          _ = true;
          if (!(
            this._controller?.unseenItemTracker.isUnseenItemMovedToTop(UnseenItemCategoryEnum.OWNED_FURNI, p) ?? false
          )) {
            u = true;
            f.push(p);
          }
          if (!(
            this._controller?.unseenItemTracker.isUnseenItemMovedToTop(UnseenItemCategoryEnum.RENTED_FURNI, p) ?? false
          )) {
            u = true;
            l.push(p);
          }
          break;
        }
      if (!(!_ || (c.hasUnseenItems && !u))) {
        c.hasUnseenItems = true;
        o.push(c);
        if (u) {
          this.moveItemToTop(c);
          this._controller?.unseenItemTracker.setUnseenItemMovedToTop(UnseenItemCategoryEnum.OWNED_FURNI, f);
          this._controller?.unseenItemTracker.setUnseenItemMovedToTop(UnseenItemCategoryEnum.RENTED_FURNI, l);
        }
      }
    }
    if (o.length > 0 && t) {
      this._view.grid.itemsWereUpdated(o);
    }
  }
  roomEntered() {
    this._isInRoom = true;
    if (this._roomItemToSelect != null) {
      let e = this._roomItemToSelect.isWallItem ? 20 : 10;
      this._roomEngine?.selectRoomObject(this._roomItemToSelect.flatId, Math.abs(this._roomItemToSelect.id), e);
      this._roomItemToSelect = null;
    }
  }
  roomLeft() {
    this._isInRoom = false;
  }
  selectItemById(e) {
    let t = Number.parseInt(e, 10);
    let r = this.getItemById(t) ?? this.getItemById(-t);
    if (r != null) {
      this.categorySelection = r;
    }
  }
  removeAllLocks() {
    for (let e of this._furniData) e.removeAllLocks();
  }
  onObjectPlaced = __name((e) => {
    let t = e instanceof RoomEngineObjectPlacedEvent ? e : null;
    if (!(t == null || !this._isPlacingFurni || t.type !== RoomEngineObjectEvent.PLACED)) {
      this._isPlacingFurni = false;
      if (t.placedInRoom) {
        if (this._category === InventoryCategory.RENTABLES) {
          this._controller?.showView();
        } else {
          if (
            (t.placedInRoom && t.placedOnFloor && -t.objectId === this._itemIdInFurniPlacing) ||
            (t.placedOnWall && t.objectId === this._itemIdInFurniPlacing)
          ) {
            this.attemptPlaceNextFurni();
          }
        }
      } else {
        this._controller?.showView();
        this.cancelFurniInMover();
      }
    }
  }, "onObjectPlaced");
  cloneAssetBitmap(e) {
    return this._windowManager?.assets.getAssetByName(e)?.content?.clone() ?? null;
  }
  addItemToBottom() {
    let e = [];
    for (let t of this._furniData) e.push(...t.getFurniIds());
    return e;
  }
  getItemById(e) {
    return this._furniData.find((t) => t.getItem(e) != null) ?? null;
  }
  requestSelectedFurniToMover(e) {
    let t = e.isWallItem
      ? RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
      : RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    let r = false;
    if (e.category === FurniCategory.POSTER || this.isExternalImageItem(e)) {
      r =
        this._roomEngine?.initializeRoomObjectInsert(
          RoomObjectPlacementSource.INVENTORY,
          e.id,
          t,
          e.type,
          e.stuffData.getLegacyString(),
          null,
          -1,
          -1,
          null,
          true,
        ) ?? false;
    } else {
      r =
        this._roomEngine?.initializeRoomObjectInsert(
          RoomObjectPlacementSource.INVENTORY,
          e.id,
          t,
          e.type,
          String(e.extra),
          e.stuffData,
          e.stuffData.state,
          -1,
          null,
          true,
        ) ?? false;
    }
    if (r) {
      this._itemIdInFurniPlacing = e.ref;
      if (!this._controller?.recyclerModel?.running) {
        this._controller?.closeView();
      }
      this._isPlacingFurni = true;
    }
    return r;
  }
  attemptPlaceNextFurni() {
    let e = this.getSelectedItem();
    if (e == null) return;
    let t = -1;
    if (e.category === FurniCategory.POST_IT) {
      if (e.getTotalCount() > 1) {
        t = 0;
      }
    } else {
      let a = e.selectedItemIndex;
      for (let s = a - 1; s >= 0; s--) {
        let o = e.getAt(s);
        if (o != null && !o.locked) {
          t = s;
          break;
        }
      }
    }
    let r = false;
    if (t !== -1) {
      e.selectedItemIndex = t;
      r = !this.requestSelectedFurniPlacement(false, false);
    } else {
      r = true;
    }
    if (r) {
      e.selectedItemIndex = -1;
      this.cancelFurniInMover();
      this._controller?.showView();
    }
  }
  isExternalImageItem(e) {
    return (
      (this._controller?.getFurnitureData(e.type, ProductTypeEnum.PRODUCT_TYPE_ITEM) ?? null)?.isExternalImageType ??
      false
    );
  }
  isUnseen(e) {
    let t = e.isRented ? UnseenItemCategoryEnum.RENTED_FURNI : UnseenItemCategoryEnum.OWNED_FURNI;
    return this._controller?.unseenItemTracker.isUnseen(t, e.id) ?? false;
  }
  addOrUpdateNonGroupableItem(e, t) {
    for (let s of this._furniData) if (s.type === e.type && s.getItem(e.id) != null) return s;
    let r = this.isUnseen(e);
    let a = this.createGroupItem(e.type, e.category, e.stuffData, e.extra, t);
    a.push(e, r);
    if (r) {
      a.hasUnseenItems = true;
      this.addItemToTop(a);
    } else {
      this.addItemToEnd(a);
    }
    this._view?.grid?.itemWasUpdated(a);
    return a;
  }
  addOrUpdateGroupableItem(e, t) {
    let r = this.isUnseen(e);
    let a = null;
    for (let o of this._furniData)
      if (!(o.type !== e.type || o.isWallItem !== e.isWallItem)) {
        if (e.category === FurniCategory.MONSTERPLANT_SEED) {
          if (o.stuffData.rarityLevel === e.stuffData.rarityLevel) {
            a = o;
            break;
          }
        } else if (e.category === FurniCategory.COINS_CHEST || e.category === FurniCategory.FURNI_CHEST) {
          if (
            o.stuffData.contentsCount === 0 &&
            e.stuffData.contentsCount === 0 &&
            o.stuffData.chestName === "" &&
            e.stuffData.chestName === ""
          ) {
            a = o;
          }
        } else if (o.isGroupable)
          if (e.category === FurniCategory.POSTER) {
            if (o.stuffData.getLegacyString() === e.stuffData.getLegacyString()) {
              a = o;
              break;
            }
          } else if (e.category === FurniCategory.GUILD_FURNI) {
            if (e.stuffData.compare(o.stuffData)) {
              a = o;
              break;
            }
          } else {
            a = o;
            break;
          }
      }
    if (a != null) {
      a.push(e, r);
      if (r) {
        a.hasUnseenItems = true;
        this.moveItemToTop(a);
      }
      this._view?.grid?.itemWasUpdated(a);
      return a;
    }
    let s = this.createGroupItem(e.type, e.category, e.stuffData, e.extra, t);
    s.push(e, r);
    if (r) {
      s.hasUnseenItems = true;
      this.addItemToTop(s);
    } else {
      this.addItemToEnd(s);
    }
    this._view?.grid?.itemWasUpdated(s);
    return s;
  }
  updateCategorySelection() {
    this.removeSelections();
    let e = this._categorySelection.get(this._category) ?? null;
    if (e != null && this._furniData.includes(e)) {
      e.isSelected = true;
      e.selectedItemIndex = -1;
    } else {
      this.selectFirstItem();
    }
    this._view?.updateActionView();
  }
  addItemToTop(e) {
    this._furniData.unshift(e);
  }
  addItemToEnd(e) {
    this._furniData.push(e);
  }
  removeItem(e) {
    let t = this._furniData.indexOf(e);
    if (t > -1) {
      this._furniData.splice(t, 1);
    }
  }
  moveItemToTop(e) {
    this.removeItem(e);
    this.addItemToTop(e);
  }
};
