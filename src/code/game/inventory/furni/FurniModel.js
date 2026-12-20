var FurniModel = class {
  constructor(controller, windowManager, communication, assets, roomEngine, catalog, soundManager, localization) {
    this._controller = controller;
    this._windowManager = windowManager;
    this._communication = communication;
    this._assets = assets;
    this._roomEngine = roomEngine;
    this._catalog = catalog;
    this._soundManager = soundManager;
    this._localization = localization;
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
  set categorySelection(groupItem) {
    this._categorySelection.set(this._category, groupItem);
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
    let content = this._assets?.getAssetByName(e)?.content;
    if (content == null) return null;
    let s = this._windowManager?.buildFromXML(content);
    return s == null ? null : (this._thumbWindowTemplates.set(e, s), s.clone());
  }
  insertFurniture(map) {
    let t = this._controller?.setInventoryCategoryInit(InventoryCategory.FURNITURE) ?? false;
    let r = new Set(this.addItemToBottom());
    let keys = map.getKeys();
    let s = keys.filter((c) => !r.has(c));
    let o = Array.from(r.values()).filter((c) => !keys.includes(c));
    let d = r.size === 0;
    for (let c of o) this.removeFurni(c);
    for (let c of s) {
      let value = map.getValue(c);
      if (value != null) {
        this.addOrUpdateItem(new FurnitureItem(value), true);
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
  createGroupItem(e, t, stuffData, a = Number.NaN, s = false) {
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
    let furnitureType = this._roomEngine?.getFurnitureType(e) ?? "";
    if (this._bottomAlignedPreviewTypes.includes(furnitureType)) {
      d = "bottom";
    }
    return new GroupItem(this, e, t, this._roomEngine, false, stuffData, a, o, s, d);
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
  categorySwitch(category) {
    if (
      this._controller?.isVisible &&
      (category === InventoryCategory.FURNITURE || category === InventoryCategory.RENTABLES)
    ) {
      this._category = category;
      this._isRentablesCategory = category === InventoryCategory.RENTABLES;
      this._view?.resetFilters(category);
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
    let activeTradingModel = this._controller?.activeTradingModel ?? null;
    if (activeTradingModel != null) {
      e.push(...activeTradingModel.getOwnItemIdsInTrade());
    }
    if (this._controller?.recyclerModel != null) {
      e.push(...this._controller.recyclerModel.getOwnItemsInRecycler());
    }
    let offerItemRefs = this._controller?.marketplaceModel?.getOfferItemRefs() ?? [];
    if (offerItemRefs.length > 0) {
      e.push(...offerItemRefs);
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
  lockAllSellable(groupItem) {
    let t = groupItem.lockAllSellable();
    this._view?.updateActionView();
    return t;
  }
  removeLocksFor(groupItem, t) {
    groupItem.removeLocks(t);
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
    let unseenItemTracker = this._controller?.unseenItemTracker;
    let itemById = this.getItemById(e);
    if (unseenItemTracker == null || itemById == null) return false;
    let a =
      this._category === InventoryCategory.RENTABLES
        ? UnseenItemCategoryEnum.RENTED_FURNI
        : UnseenItemCategoryEnum.OWNED_FURNI;
    if (!unseenItemTracker.isUnseen(a, e)) return false;
    let s = unseenItemTracker.removeUnseen(a, e);
    if (s) {
      unseenItemTracker.resetCategoryIfEmpty(a);
    }
    return s;
  }
  getItemWithStripId(e) {
    return this._furniData.find((t) => t.getItem(e) != null) ?? null;
  }
  getGroupItemByItemTypeId(e, t) {
    return this._furniData.find((r) => r.type === e && t === r.isWallItem) ?? null;
  }
  addOrUpdateItem(furnitureItem, t) {
    let r =
      !furnitureItem.groupable &&
      furnitureItem.category !== FurniCategory.MONSTERPLANT_SEED &&
      furnitureItem.category !== FurniCategory.FURNI_CHEST &&
      furnitureItem.category !== FurniCategory.COINS_CHEST
        ? this.addOrUpdateNonGroupableItem(furnitureItem, t)
        : this.addOrUpdateGroupableItem(furnitureItem, t);
    if (!t) {
      r.hasUnseenItems = true;
    }
    if (r.isSelected) {
      this._view?.updateActionView();
    }
    this._catalog?.itemAddedToInventory?.(furnitureItem.type, furnitureItem.id, furnitureItem.category);
    this._catalog?.collectorHub.itemAddedToInventory?.(furnitureItem.type, furnitureItem.id, furnitureItem.isWallItem);
    return r;
  }
  setViewToState() {
    this._view?.setViewToState();
  }
  removeFurni(e) {
    for (let i = 0; i < this._furniData.length; i++) {
      let r = this._furniData[i];
      let a = r.remove(e);
      if (a != null) {
        if (r.getTotalCount() <= 0) {
          this._furniData.splice(i, 1);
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
    let selectedItem = this.getSelectedItem();
    if (selectedItem == null || selectedItem.getUnlockedCount() === 0) return false;
    if (selectedItem.selectedItemIndex < 0 && t) {
      selectedItem.selectedItemIndex = selectedItem.getTotalCount() - 1;
    }
    let a = selectedItem.getAt(selectedItem.selectedItemIndex);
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
    let recyclerModel = this._controller?.recyclerModel ?? null;
    if (recyclerModel != null && recyclerModel.running) {
      this._controller?.recycleSelectedFurni();
      return;
    }
    if (this.isTradingOpen) {
      this.requestSelectedFurniToTrading();
      return;
    }
    this.requestSelectedFurniPlacement(false);
  }
  requestSelectedFurniToTrading(e = 1, textFieldWindow = null) {
    let selectedItem = this.getSelectedItem();
    if (selectedItem == null) return;
    let itemsForTrade = selectedItem.getItemsForTrade(e);
    if (itemsForTrade.length === 0) return;
    let s = null;
    let o = [];
    for (let c of itemsForTrade) {
      o.push(c.id);
      if (s == null) {
        s = c;
      }
    }
    if (s == null) return;
    let activeTradingModel = this._controller?.activeTradingModel ?? null;
    if (activeTradingModel != null) {
      if (activeTradingModel.getOwnItemIdsInTrade().length + o.length <= 1500) {
        if (textFieldWindow != null) {
          textFieldWindow.caption = String(o.length);
        }
        activeTradingModel.requestAddItemsToTrading(o, s.isWallItem, s.type, s.category, s.groupable, s.stuffData);
      } else {
        if (textFieldWindow != null) {
          textFieldWindow.caption = "1";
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
      if (textFieldWindow != null) {
        textFieldWindow.caption = "1";
      }
    }
    this._view?.updateActionView();
  }
  requestSelectedFurniSelling() {
    let selectedItem = this.getSelectedItem();
    if (!(selectedItem == null || selectedItem.getOneForSelling() == null)) {
      if (selectedItem.isNft()) {
        this._controller?.marketplaceModel?.startOfferMaking(selectedItem.peek(), selectedItem.className);
      } else {
        this._controller?.marketplaceModel?.requestOfferMaking(selectedItem);
      }
    }
  }
  requestSelectedFurniToRecycler() {
    let oneForRecycle = this.getSelectedItem()?.getOneForRecycle() ?? null;
    return oneForRecycle == null ? null : (this._view?.updateActionView(), oneForRecycle);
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
    let furnitureData =
      this._controller?.getFurnitureData(
        t.type,
        t.isWallItem ? ProductTypeEnum.PRODUCT_TYPE_ITEM : ProductTypeEnum.PRODUCT_TYPE_STUFF,
      ) ?? null;
    if (furnitureData != null) {
      this._catalog?.openRentConfirmationWindow(furnitureData, false, -1, t.id);
    }
  }
  buyRentedItem() {
    let t = this.getSelectedItem()?.peek() ?? null;
    if (t == null) return;
    let furnitureData =
      this._controller?.getFurnitureData(
        t.type,
        t.isWallItem ? ProductTypeEnum.PRODUCT_TYPE_ITEM : ProductTypeEnum.PRODUCT_TYPE_STUFF,
      ) ?? null;
    if (furnitureData != null) {
      this._catalog?.openRentConfirmationWindow(furnitureData, true, -1, t.id);
    }
  }
  subCategorySwitch(subCategory) {
    switch (((this._subCategory = subCategory), subCategory)) {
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
    let ids_ = this._controller?.unseenItemTracker.getIds_(UnseenItemCategoryEnum.OWNED_FURNI) ?? [];
    let ids_2 = this._controller?.unseenItemTracker.getIds_(UnseenItemCategoryEnum.RENTED_FURNI) ?? [];
    let s = new Set();
    for (let c of ids_) s.add(c);
    for (let c of ids_2) s.add(c);
    if (s.size === 0) return;
    let o = [];
    let d = e ?? this._furniData;
    for (let c of d) {
      let f = [];
      let l = [];
      let furniIds = c.getFurniIds();
      let _ = false;
      let u = false;
      for (let p of furniIds)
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
    let itemById = this.getItemById(t) ?? this.getItemById(-t);
    if (itemById != null) {
      this.categorySelection = itemById;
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
  requestSelectedFurniToMover(furnitureItem) {
    let t = furnitureItem.isWallItem
      ? RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
      : RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    let r = false;
    if (furnitureItem.category === FurniCategory.POSTER || this.isExternalImageItem(furnitureItem)) {
      r =
        this._roomEngine?.initializeRoomObjectInsert(
          RoomObjectPlacementSource.INVENTORY,
          furnitureItem.id,
          t,
          furnitureItem.type,
          furnitureItem.stuffData.getLegacyString(),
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
          furnitureItem.id,
          t,
          furnitureItem.type,
          String(furnitureItem.extra),
          furnitureItem.stuffData,
          furnitureItem.stuffData.state,
          -1,
          null,
          true,
        ) ?? false;
    }
    if (r) {
      this._itemIdInFurniPlacing = furnitureItem.ref;
      if (!this._controller?.recyclerModel?.running) {
        this._controller?.closeView();
      }
      this._isPlacingFurni = true;
    }
    return r;
  }
  attemptPlaceNextFurni() {
    let selectedItem = this.getSelectedItem();
    if (selectedItem == null) return;
    let t = -1;
    if (selectedItem.category === FurniCategory.POST_IT) {
      if (selectedItem.getTotalCount() > 1) {
        t = 0;
      }
    } else {
      let selectedItemIndex = selectedItem.selectedItemIndex;
      for (let i = selectedItemIndex - 1; i >= 0; i--) {
        let o = selectedItem.getAt(i);
        if (o != null && !o.locked) {
          t = i;
          break;
        }
      }
    }
    let r = false;
    if (t !== -1) {
      selectedItem.selectedItemIndex = t;
      r = !this.requestSelectedFurniPlacement(false, false);
    } else {
      r = true;
    }
    if (r) {
      selectedItem.selectedItemIndex = -1;
      this.cancelFurniInMover();
      this._controller?.showView();
    }
  }
  isExternalImageItem(furnitureItem) {
    return (
      (this._controller?.getFurnitureData(furnitureItem.type, ProductTypeEnum.PRODUCT_TYPE_ITEM) ?? null)
        ?.isExternalImageType ?? false
    );
  }
  isUnseen(furnitureItem) {
    let t = furnitureItem.isRented ? UnseenItemCategoryEnum.RENTED_FURNI : UnseenItemCategoryEnum.OWNED_FURNI;
    return this._controller?.unseenItemTracker.isUnseen(t, furnitureItem.id) ?? false;
  }
  addOrUpdateNonGroupableItem(furnitureItem, t) {
    for (let s of this._furniData) if (s.type === furnitureItem.type && s.getItem(furnitureItem.id) != null) return s;
    let r = this.isUnseen(furnitureItem);
    let groupItem = this.createGroupItem(
      furnitureItem.type,
      furnitureItem.category,
      furnitureItem.stuffData,
      furnitureItem.extra,
      t,
    );
    groupItem.push(furnitureItem, r);
    if (r) {
      groupItem.hasUnseenItems = true;
      this.addItemToTop(groupItem);
    } else {
      this.addItemToEnd(groupItem);
    }
    this._view?.grid?.itemWasUpdated(groupItem);
    return groupItem;
  }
  addOrUpdateGroupableItem(furnitureItem, t) {
    let r = this.isUnseen(furnitureItem);
    let a = null;
    for (let o of this._furniData)
      if (!(o.type !== furnitureItem.type || o.isWallItem !== furnitureItem.isWallItem)) {
        if (furnitureItem.category === FurniCategory.MONSTERPLANT_SEED) {
          if (o.stuffData.rarityLevel === furnitureItem.stuffData.rarityLevel) {
            a = o;
            break;
          }
        } else if (
          furnitureItem.category === FurniCategory.COINS_CHEST ||
          furnitureItem.category === FurniCategory.FURNI_CHEST
        ) {
          if (
            o.stuffData.contentsCount === 0 &&
            furnitureItem.stuffData.contentsCount === 0 &&
            o.stuffData.chestName === "" &&
            furnitureItem.stuffData.chestName === ""
          ) {
            a = o;
          }
        } else if (o.isGroupable)
          if (furnitureItem.category === FurniCategory.POSTER) {
            if (o.stuffData.getLegacyString() === furnitureItem.stuffData.getLegacyString()) {
              a = o;
              break;
            }
          } else if (furnitureItem.category === FurniCategory.GUILD_FURNI) {
            if (furnitureItem.stuffData.compare(o.stuffData)) {
              a = o;
              break;
            }
          } else {
            a = o;
            break;
          }
      }
    if (a != null) {
      a.push(furnitureItem, r);
      if (r) {
        a.hasUnseenItems = true;
        this.moveItemToTop(a);
      }
      this._view?.grid?.itemWasUpdated(a);
      return a;
    }
    let groupItem = this.createGroupItem(
      furnitureItem.type,
      furnitureItem.category,
      furnitureItem.stuffData,
      furnitureItem.extra,
      t,
    );
    groupItem.push(furnitureItem, r);
    if (r) {
      groupItem.hasUnseenItems = true;
      this.addItemToTop(groupItem);
    } else {
      this.addItemToEnd(groupItem);
    }
    this._view?.grid?.itemWasUpdated(groupItem);
    return groupItem;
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
  addItemToTop(groupItem) {
    this._furniData.unshift(groupItem);
  }
  addItemToEnd(e) {
    this._furniData.push(e);
  }
  removeItem(groupItem) {
    let index = this._furniData.indexOf(groupItem);
    if (index > -1) {
      this._furniData.splice(index, 1);
    }
  }
  moveItemToTop(groupItem) {
    this.removeItem(groupItem);
    this.addItemToTop(groupItem);
  }
};
