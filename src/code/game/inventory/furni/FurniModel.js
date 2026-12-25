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
        .filter((typeName) => typeName.length > 0) ?? [];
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
      for (let furniItem of this._furniData) furniItem.dispose();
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
      for (let template of this._thumbWindowTemplates.values()) template.dispose();
      this._thumbWindowTemplates.clear();
    }
  }
  createItemWindow(layoutName) {
    let template = this._thumbWindowTemplates.get(layoutName);
    if (template != null) return template.clone();
    let content = this._assets?.getAssetByName(layoutName)?.content;
    if (content == null) return null;
    let itemWindow = this._windowManager?.buildFromXML(content);
    return itemWindow == null ? null : (this._thumbWindowTemplates.set(layoutName, itemWindow), itemWindow.clone());
  }
  insertFurniture(map) {
    let categoryInitialized = this._controller?.setInventoryCategoryInit(InventoryCategory.FURNITURE) ?? false;
    let knownIds = new Set(this.addItemToBottom());
    let keys = map.getKeys();
    let newIds = keys.filter((furniId) => !knownIds.has(furniId));
    let removedIds = Array.from(knownIds.values()).filter((furniId) => !keys.includes(furniId));
    let wasEmpty = knownIds.size === 0;
    for (let removedId of removedIds) this.removeFurni(removedId);
    for (let newId of newIds) {
      let value = map.getValue(newId);
      if (value != null) {
        this.addOrUpdateItem(new FurnitureItem(value), true);
      }
    }
    if (!wasEmpty && newIds.length > 0) {
      this.updateItemLocks();
    }
    this.setListInitialized();
    this._view?.addItems(this._furniData);
    if (this.getSelectedItem() == null) {
      this.selectFirstItem();
    }
    this.setViewToState();
    if (categoryInitialized) {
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
  createGroupItem(itemTypeId, category, stuffData, extra = Number.NaN, holdImageInit = false) {
    let icon = null;
    if (category === FurniCategory.WALL_PAPER) {
      icon = this.cloneAssetBitmap("inventory_furni_icon_wallpaper");
    } else {
      if (category === FurniCategory.FLOOR) {
        icon = this.cloneAssetBitmap("inventory_furni_icon_floor");
      } else {
        if (category === FurniCategory.LANDSCAPE) {
          icon = this.cloneAssetBitmap("inventory_furni_icon_landscape");
        }
      }
    }
    let alignment = "center";
    let furnitureType = this._roomEngine?.getFurnitureType(itemTypeId) ?? "";
    if (this._bottomAlignedPreviewTypes.includes(furnitureType)) {
      alignment = "bottom";
    }
    return new GroupItem(
      this,
      itemTypeId,
      category,
      this._roomEngine,
      false,
      stuffData,
      extra,
      icon,
      holdImageInit,
      alignment,
    );
  }
  createCreditGroupItem(creditValue) {
    return new CreditTradingItem(this, this._windowManager?.assets ?? null, this._roomEngine, creditValue);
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
    let lockedRefs = [];
    let activeTradingModel = this._controller?.activeTradingModel ?? null;
    if (activeTradingModel != null) {
      lockedRefs.push(...activeTradingModel.getOwnItemIdsInTrade());
    }
    if (this._controller?.recyclerModel != null) {
      lockedRefs.push(...this._controller.recyclerModel.getOwnItemsInRecycler());
    }
    let offerItemRefs = this._controller?.marketplaceModel?.getOfferItemRefs() ?? [];
    if (offerItemRefs.length > 0) {
      lockedRefs.push(...offerItemRefs);
    }
    if (lockedRefs.length === 0) {
      this.removeAllLocks();
      return;
    }
    for (let groupItem of this._furniData) groupItem.updateLocks(lockedRefs);
    this._view?.updateActionView();
  }
  addLockTo(itemId) {
    for (let groupItem of this._furniData) groupItem.addLockTo(itemId);
    this._view?.updateActionView();
  }
  removeLockFrom(itemId) {
    for (let groupItem of this._furniData) groupItem.removeLockFrom(itemId);
    this._view?.updateActionView();
  }
  lockAllSellable(groupItem) {
    let lockedItems = groupItem.lockAllSellable();
    this._view?.updateActionView();
    return lockedItems;
  }
  removeLocksFor(groupItem, itemIds) {
    groupItem.removeLocks(itemIds);
    this._view?.updateActionView();
  }
  showRecyclable(showRecyclable) {
    for (let groupItem of this._furniData) groupItem.showRecyclable = showRecyclable;
    this._view?.updateActionView();
  }
  clearFurniList() {
    for (let groupItem of this._furniData) groupItem.dispose();
    this._furniData = [];
    this._view?.clearViews();
  }
  removeUnseenFurniCounter(itemId) {
    let unseenItemTracker = this._controller?.unseenItemTracker;
    let itemById = this.getItemById(itemId);
    if (unseenItemTracker == null || itemById == null) return false;
    let unseenCategory =
      this._category === InventoryCategory.RENTABLES
        ? UnseenItemCategoryEnum.RENTED_FURNI
        : UnseenItemCategoryEnum.OWNED_FURNI;
    if (!unseenItemTracker.isUnseen(unseenCategory, itemId)) return false;
    let removed = unseenItemTracker.removeUnseen(unseenCategory, itemId);
    if (removed) {
      unseenItemTracker.resetCategoryIfEmpty(unseenCategory);
    }
    return removed;
  }
  getItemWithStripId(itemId) {
    return this._furniData.find((groupItem) => groupItem.getItem(itemId) != null) ?? null;
  }
  getGroupItemByItemTypeId(itemTypeId, isWallItem) {
    return (
      this._furniData.find((groupItem) => groupItem.type === itemTypeId && isWallItem === groupItem.isWallItem) ?? null
    );
  }
  addOrUpdateItem(furnitureItem, isInitialLoad) {
    let groupItem =
      !furnitureItem.groupable &&
      furnitureItem.category !== FurniCategory.MONSTERPLANT_SEED &&
      furnitureItem.category !== FurniCategory.FURNI_CHEST &&
      furnitureItem.category !== FurniCategory.COINS_CHEST
        ? this.addOrUpdateNonGroupableItem(furnitureItem, isInitialLoad)
        : this.addOrUpdateGroupableItem(furnitureItem, isInitialLoad);
    if (!isInitialLoad) {
      groupItem.hasUnseenItems = true;
    }
    if (groupItem.isSelected) {
      this._view?.updateActionView();
    }
    this._catalog?.itemAddedToInventory?.(furnitureItem.type, furnitureItem.id, furnitureItem.category);
    this._catalog?.collectorHub.itemAddedToInventory?.(furnitureItem.type, furnitureItem.id, furnitureItem.isWallItem);
    return groupItem;
  }
  setViewToState() {
    this._view?.setViewToState();
  }
  removeFurni(itemId) {
    for (let i = 0; i < this._furniData.length; i++) {
      let groupItem = this._furniData[i];
      let removedItem = groupItem.remove(itemId);
      if (removedItem != null) {
        if (groupItem.getTotalCount() <= 0) {
          this._furniData.splice(i, 1);
          this._view?.grid?.itemWasUpdated(groupItem);
          if (groupItem.isSelected) {
            this.selectFirstItem();
          }
          groupItem.dispose();
        } else {
          this._view?.updateActionView();
        }
        this._view?.setViewToState();
        this._catalog?.collectorHub.itemRemovedFromInventory?.(
          removedItem.type,
          removedItem.id,
          removedItem.isWallItem,
        );
        return groupItem;
      }
    }
    return null;
  }
  removeMultipleFurni(itemIds) {
    let removedAny = false;
    for (let itemId of itemIds) removedAny = this.removeFurni(itemId) != null || removedAny;
    if (removedAny) {
      this._view?.updateGridFilters();
    }
    return removedAny;
  }
  getSelectedItem() {
    return this._furniData.find((groupItem) => groupItem.isSelected) ?? null;
  }
  selectFirstItem() {
    this.removeSelections();
    let groupItem =
      this._furniData.find((groupItem) => groupItem.isRented === this._isRentablesCategory) ??
      this._furniData[0] ??
      null;
    if (groupItem != null) {
      groupItem.isSelected = true;
      groupItem.selectedItemIndex = -1;
      this.categorySelection = groupItem;
    } else {
      this.categorySelection = null;
    }
    this._view?.updateActionView();
  }
  removeSelections() {
    for (let groupItem of this._furniData) groupItem.isSelected = false;
  }
  requestSelectedFurniPlacement(fromDrag = false, selectLastIfNone = true) {
    let selectedItem = this.getSelectedItem();
    if (selectedItem == null || selectedItem.getUnlockedCount() === 0) return false;
    if (selectedItem.selectedItemIndex < 0 && selectLastIfNone) {
      selectedItem.selectedItemIndex = selectedItem.getTotalCount() - 1;
    }
    let furnitureItem = selectedItem.getAt(selectedItem.selectedItemIndex);
    if (furnitureItem == null || (furnitureItem.isRented && furnitureItem.flatId > -1)) return false;
    if (
      furnitureItem.category === FurniCategory.WALL_PAPER ||
      furnitureItem.category === FurniCategory.FLOOR ||
      furnitureItem.category === FurniCategory.LANDSCAPE
    ) {
      if (fromDrag) return false;
      this._communication?.connection.send(new RequestRoomPropertySet(furnitureItem.id));
    } else this.requestSelectedFurniToMover(furnitureItem);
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
  requestSelectedFurniToTrading(count = 1, textFieldWindow = null) {
    let selectedItem = this.getSelectedItem();
    if (selectedItem == null) return;
    let itemsForTrade = selectedItem.getItemsForTrade(count);
    if (itemsForTrade.length === 0) return;
    let firstItem = null;
    let itemIds = [];
    for (let furnitureItem of itemsForTrade) {
      itemIds.push(furnitureItem.id);
      if (firstItem == null) {
        firstItem = furnitureItem;
      }
    }
    if (firstItem == null) return;
    let activeTradingModel = this._controller?.activeTradingModel ?? null;
    if (activeTradingModel != null) {
      if (activeTradingModel.getOwnItemIdsInTrade().length + itemIds.length <= 1500) {
        if (textFieldWindow != null) {
          textFieldWindow.caption = String(itemIds.length);
        }
        activeTradingModel.requestAddItemsToTrading(
          itemIds,
          firstItem.isWallItem,
          firstItem.type,
          firstItem.category,
          firstItem.groupable,
          firstItem.stuffData,
        );
      } else {
        if (textFieldWindow != null) {
          textFieldWindow.caption = "1";
        }
        this._windowManager?.alert(
          "${trading.items.too_many_items.title}",
          "${trading.items.too_many_items.desc}",
          0,
          (...args) => {
            args[0]?.dispose();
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
    let furnitureItem = this.getSelectedItem()?.peek() ?? null;
    if (!(furnitureItem == null || this._communication?.connection == null)) {
      this._communication.connection.send(new OpenFlatConnectionMessageComposer(furnitureItem.flatId));
      this._roomItemToSelect = furnitureItem;
    }
  }
  showUseProductSelection() {
    let furnitureItem = this.getSelectedItem()?.peek() ?? null;
    if (furnitureItem != null) {
      this._roomEngine?.showUseProductSelection(furnitureItem.ref, furnitureItem.type);
    }
  }
  extendRentPeriod() {
    let furnitureItem = this.getSelectedItem()?.peek() ?? null;
    if (furnitureItem == null) return;
    let furnitureData =
      this._controller?.getFurnitureData(
        furnitureItem.type,
        furnitureItem.isWallItem ? ProductTypeEnum.PRODUCT_TYPE_ITEM : ProductTypeEnum.PRODUCT_TYPE_STUFF,
      ) ?? null;
    if (furnitureData != null) {
      this._catalog?.openRentConfirmationWindow(furnitureData, false, -1, furnitureItem.id);
    }
  }
  buyRentedItem() {
    let furnitureItem = this.getSelectedItem()?.peek() ?? null;
    if (furnitureItem == null) return;
    let furnitureData =
      this._controller?.getFurnitureData(
        furnitureItem.type,
        furnitureItem.isWallItem ? ProductTypeEnum.PRODUCT_TYPE_ITEM : ProductTypeEnum.PRODUCT_TYPE_STUFF,
      ) ?? null;
    if (furnitureData != null) {
      this._catalog?.openRentConfirmationWindow(furnitureData, true, -1, furnitureItem.id);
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
  updatePosterItems() {
    this._view?.updatePosterItems();
  }
  refreshLocalizedTexts() {
    this._view?.refreshFilterLabels();
    this._view?.updateRoomLayoutItems();
  }
  updateView() {
    this._view?.updateActionView();
    this._view?.updateGridFilters();
  }
  canUserOfferToTrade() {
    return this._controller?.canUserOfferToTrade() ?? false;
  }
  resetUnseenItems() {
    let unseenCategory =
      this._category === InventoryCategory.RENTABLES
        ? UnseenItemCategoryEnum.RENTED_FURNI
        : UnseenItemCategoryEnum.OWNED_FURNI;
    this._controller?.unseenItemTracker.resetCategory(unseenCategory);
    for (let groupItem of this._furniData)
      if (groupItem.hasUnseenItems && groupItem.isRented === (this._category === InventoryCategory.RENTABLES)) {
        groupItem.hasUnseenItems = false;
      }
    this._controller?.updateUnseenItemCounts();
  }
  updateUnseenItemsThumbs(groupItems = null, notifyGrid = true) {
    if (this._view?.grid == null) return;
    let ids_ = this._controller?.unseenItemTracker.getIds_(UnseenItemCategoryEnum.OWNED_FURNI) ?? [];
    let ids_2 = this._controller?.unseenItemTracker.getIds_(UnseenItemCategoryEnum.RENTED_FURNI) ?? [];
    let unseenIds = new Set();
    for (let ownedId of ids_) unseenIds.add(ownedId);
    for (let rentedId of ids_2) unseenIds.add(rentedId);
    if (unseenIds.size === 0) return;
    let updatedItems = [];
    let candidates = groupItems ?? this._furniData;
    for (let groupItem of candidates) {
      let ownedIdsToMove = [];
      let rentedIdsToMove = [];
      let furniIds = groupItem.getFurniIds();
      let hasUnseenId = false;
      let needsMoveToTop = false;
      for (let furniId of furniIds)
        if (unseenIds.has(furniId)) {
          hasUnseenId = true;
          if (!(
            this._controller?.unseenItemTracker.isUnseenItemMovedToTop(UnseenItemCategoryEnum.OWNED_FURNI, furniId) ??
            false
          )) {
            needsMoveToTop = true;
            ownedIdsToMove.push(furniId);
          }
          if (!(
            this._controller?.unseenItemTracker.isUnseenItemMovedToTop(UnseenItemCategoryEnum.RENTED_FURNI, furniId) ??
            false
          )) {
            needsMoveToTop = true;
            rentedIdsToMove.push(furniId);
          }
          break;
        }
      if (!(!hasUnseenId || (groupItem.hasUnseenItems && !needsMoveToTop))) {
        groupItem.hasUnseenItems = true;
        updatedItems.push(groupItem);
        if (needsMoveToTop) {
          this.moveItemToTop(groupItem);
          this._controller?.unseenItemTracker.setUnseenItemMovedToTop(
            UnseenItemCategoryEnum.OWNED_FURNI,
            ownedIdsToMove,
          );
          this._controller?.unseenItemTracker.setUnseenItemMovedToTop(
            UnseenItemCategoryEnum.RENTED_FURNI,
            rentedIdsToMove,
          );
        }
      }
    }
    if (updatedItems.length > 0 && notifyGrid) {
      this._view.grid.itemsWereUpdated(updatedItems);
    }
  }
  roomEntered() {
    this._isInRoom = true;
    if (this._roomItemToSelect != null) {
      let objectCategory = this._roomItemToSelect.isWallItem ? 20 : 10;
      this._roomEngine?.selectRoomObject(
        this._roomItemToSelect.flatId,
        Math.abs(this._roomItemToSelect.id),
        objectCategory,
      );
      this._roomItemToSelect = null;
    }
  }
  roomLeft() {
    this._isInRoom = false;
  }
  selectItemById(itemId) {
    let parsedId = Number.parseInt(itemId, 10);
    let itemById = this.getItemById(parsedId) ?? this.getItemById(-parsedId);
    if (itemById != null) {
      this.categorySelection = itemById;
    }
  }
  removeAllLocks() {
    for (let groupItem of this._furniData) groupItem.removeAllLocks();
  }
  onObjectPlaced = __name((event) => {
    let placedEvent = event instanceof RoomEngineObjectPlacedEvent ? event : null;
    if (!(placedEvent == null || !this._isPlacingFurni || placedEvent.type !== RoomEngineObjectEvent.PLACED)) {
      this._isPlacingFurni = false;
      if (placedEvent.placedInRoom) {
        if (this._category === InventoryCategory.RENTABLES) {
          this._controller?.showView();
        } else {
          if (
            (placedEvent.placedInRoom &&
              placedEvent.placedOnFloor &&
              -placedEvent.objectId === this._itemIdInFurniPlacing) ||
            (placedEvent.placedOnWall && placedEvent.objectId === this._itemIdInFurniPlacing)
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
  cloneAssetBitmap(assetName) {
    return this._windowManager?.assets.getAssetByName(assetName)?.content?.clone() ?? null;
  }
  addItemToBottom() {
    let furniIds = [];
    for (let groupItem of this._furniData) furniIds.push(...groupItem.getFurniIds());
    return furniIds;
  }
  getItemById(itemId) {
    return this._furniData.find((groupItem) => groupItem.getItem(itemId) != null) ?? null;
  }
  requestSelectedFurniToMover(furnitureItem) {
    let objectCategory = furnitureItem.isWallItem
      ? RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM
      : RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    let isInserting = false;
    if (furnitureItem.category === FurniCategory.POSTER || this.isExternalImageItem(furnitureItem)) {
      isInserting =
        this._roomEngine?.initializeRoomObjectInsert(
          RoomObjectPlacementSource.INVENTORY,
          furnitureItem.id,
          objectCategory,
          furnitureItem.type,
          furnitureItem.stuffData.getLegacyString(),
          null,
          -1,
          -1,
          null,
          true,
        ) ?? false;
    } else {
      isInserting =
        this._roomEngine?.initializeRoomObjectInsert(
          RoomObjectPlacementSource.INVENTORY,
          furnitureItem.id,
          objectCategory,
          furnitureItem.type,
          String(furnitureItem.extra),
          furnitureItem.stuffData,
          furnitureItem.stuffData.state,
          -1,
          null,
          true,
        ) ?? false;
    }
    if (isInserting) {
      this._itemIdInFurniPlacing = furnitureItem.ref;
      if (!this._controller?.recyclerModel?.running) {
        this._controller?.closeView();
      }
      this._isPlacingFurni = true;
    }
    return isInserting;
  }
  attemptPlaceNextFurni() {
    let selectedItem = this.getSelectedItem();
    if (selectedItem == null) return;
    let nextIndex = -1;
    if (selectedItem.category === FurniCategory.POST_IT) {
      if (selectedItem.getTotalCount() > 1) {
        nextIndex = 0;
      }
    } else {
      let selectedItemIndex = selectedItem.selectedItemIndex;
      for (let i = selectedItemIndex - 1; i >= 0; i--) {
        let furnitureItem = selectedItem.getAt(i);
        if (furnitureItem != null && !furnitureItem.locked) {
          nextIndex = i;
          break;
        }
      }
    }
    let isFinished = false;
    if (nextIndex !== -1) {
      selectedItem.selectedItemIndex = nextIndex;
      isFinished = !this.requestSelectedFurniPlacement(false, false);
    } else {
      isFinished = true;
    }
    if (isFinished) {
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
    let unseenCategory = furnitureItem.isRented
      ? UnseenItemCategoryEnum.RENTED_FURNI
      : UnseenItemCategoryEnum.OWNED_FURNI;
    return this._controller?.unseenItemTracker.isUnseen(unseenCategory, furnitureItem.id) ?? false;
  }
  addOrUpdateNonGroupableItem(furnitureItem, holdImageInit) {
    for (let existingGroup of this._furniData)
      if (existingGroup.type === furnitureItem.type && existingGroup.getItem(furnitureItem.id) != null)
        return existingGroup;
    let isUnseen = this.isUnseen(furnitureItem);
    let groupItem = this.createGroupItem(
      furnitureItem.type,
      furnitureItem.category,
      furnitureItem.stuffData,
      furnitureItem.extra,
      holdImageInit,
    );
    groupItem.push(furnitureItem, isUnseen);
    if (isUnseen) {
      groupItem.hasUnseenItems = true;
      this.addItemToTop(groupItem);
    } else {
      this.addItemToEnd(groupItem);
    }
    this._view?.grid?.itemWasUpdated(groupItem);
    return groupItem;
  }
  addOrUpdateGroupableItem(furnitureItem, holdImageInit) {
    let isUnseen = this.isUnseen(furnitureItem);
    let matchingGroup = null;
    for (let existingGroup of this._furniData)
      if (!(existingGroup.type !== furnitureItem.type || existingGroup.isWallItem !== furnitureItem.isWallItem)) {
        if (furnitureItem.category === FurniCategory.MONSTERPLANT_SEED) {
          if (existingGroup.stuffData.rarityLevel === furnitureItem.stuffData.rarityLevel) {
            matchingGroup = existingGroup;
            break;
          }
        } else if (
          furnitureItem.category === FurniCategory.COINS_CHEST ||
          furnitureItem.category === FurniCategory.FURNI_CHEST
        ) {
          if (
            existingGroup.stuffData.contentsCount === 0 &&
            furnitureItem.stuffData.contentsCount === 0 &&
            existingGroup.stuffData.chestName === "" &&
            furnitureItem.stuffData.chestName === ""
          ) {
            matchingGroup = existingGroup;
          }
        } else if (existingGroup.isGroupable)
          if (furnitureItem.category === FurniCategory.POSTER) {
            if (existingGroup.stuffData.getLegacyString() === furnitureItem.stuffData.getLegacyString()) {
              matchingGroup = existingGroup;
              break;
            }
          } else if (furnitureItem.category === FurniCategory.GUILD_FURNI) {
            if (furnitureItem.stuffData.compare(existingGroup.stuffData)) {
              matchingGroup = existingGroup;
              break;
            }
          } else {
            matchingGroup = existingGroup;
            break;
          }
      }
    if (matchingGroup != null) {
      matchingGroup.push(furnitureItem, isUnseen);
      if (isUnseen) {
        matchingGroup.hasUnseenItems = true;
        this.moveItemToTop(matchingGroup);
      }
      this._view?.grid?.itemWasUpdated(matchingGroup);
      return matchingGroup;
    }
    let groupItem = this.createGroupItem(
      furnitureItem.type,
      furnitureItem.category,
      furnitureItem.stuffData,
      furnitureItem.extra,
      holdImageInit,
    );
    groupItem.push(furnitureItem, isUnseen);
    if (isUnseen) {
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
    let selectedItem = this._categorySelection.get(this._category) ?? null;
    if (selectedItem != null && this._furniData.includes(selectedItem)) {
      selectedItem.isSelected = true;
      selectedItem.selectedItemIndex = -1;
    } else {
      this.selectFirstItem();
    }
    this._view?.updateActionView();
  }
  addItemToTop(groupItem) {
    this._furniData.unshift(groupItem);
  }
  addItemToEnd(groupItem) {
    this._furniData.push(groupItem);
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
