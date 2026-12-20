var FurniChestView = class FurniChestView {
  constructor(controller) {
    this._controller = controller;
    this._container = this.roomEvents.getXmlWindow("furni_chest_contents");
    this._itemTemplate = this.itemGrid.removeGridItemAt(0);
    this.withdrawInput.restrict = "0-9";
    this.withdrawButton.addEventListener(WindowMouseEvent.CLICK, this.onWithdrawClick);
    this.viewLogsButton.addEventListener(WindowMouseEvent.CLICK, this.onViewLogsClick);
    this.searchInput.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onSearchChanged);
    this.searchInput.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onSearchMaybeEnter);
    this.searchClearButton.addEventListener(WindowMouseEvent.CLICK, this.onClearSearchClicked);
  }
  static {
    __name(this, "FurniChestView");
  }
  static GRID_OFFSET_SEARCH = 28;
  static SEARCH_MIN_ITEMS = 31;
  static ITEM_POOL_MAX_SIZE = 1e3;
  static ITEM_POOL = [];
  _disposed = false;
  _container;
  _itemTemplate;
  _viewsByItemType = new HabboMap();
  _viewByStorage = new HabboMap();
  _selectedItem = null;
  _furniChestViewItemViews = [];
  _clearingSearch = false;
  _searchParam = "";
  onClearSearchClicked = __name(() => {
    this.clearSearch();
    this.updateGrid();
  }, "onClearSearchClicked");
  onSearchMaybeEnter = __name((event) => {
    if (event.keyCode === 13 && this.searchInput.visible) {
      this._searchParam = this.searchInput.text;
      this.updateGrid();
    }
  }, "onSearchMaybeEnter");
  onSearchChanged = __name(() => {
    if (!this._clearingSearch) {
      this.searchPlaceholder.visible = this.searchInput.text.length === 0;
    }
  }, "onSearchChanged");
  onViewLogsClick = __name(() => {
    if (this._selectedItem?.peek() != null) {
      this._controller.viewLogsWithType(this._selectedItem.peek().type);
    }
  }, "onViewLogsClick");
  onWithdrawClick = __name(() => {
    let amount = Number.parseInt(this.withdrawInput.text, 10);
    if (!Number.isNaN(amount)) {
      if (this._selectedItem?.peek() != null) {
        this._controller.withdrawItemsWithType(this._selectedItem.peek().type, amount);
      }
    }
  }, "onWithdrawClick");
  get itemTemplate() {
    return this._itemTemplate;
  }
  get roomEvents() {
    return this._controller.roomEvents;
  }
  get container() {
    return this._container;
  }
  itemsUpdated(removedStorages, addedStorages) {
    let removedItemViews = new Set();
    let anyRemoved = false;
    let addedItemViews = [];
    for (let removedStorage of removedStorages) {
      let itemView = this.removeStorage(removedStorage);
      if (itemView != null) {
        removedItemViews.add(itemView);
        anyRemoved = true;
        if (itemView === this._selectedItem) {
          this.selectItemView(null);
        }
      }
    }
    for (let addedStorage of addedStorages) {
      let itemView = this.addStorage(addedStorage);
      if (itemView != null) {
        addedItemViews.push(itemView);
      }
    }
    if (anyRemoved || addedItemViews.length > 0) {
      let updatedItemViews = [];
      for (let itemView of this._furniChestViewItemViews)
        if (!removedItemViews.has(itemView)) {
          updatedItemViews.push(itemView);
        }
      for (let addedItemView of addedItemViews) updatedItemViews.push(addedItemView);
      this._furniChestViewItemViews = updatedItemViews;
      this.updateGrid();
      this.maybeSelectNewItemView();
    }
    this._controller.wrapperView.updateUI();
  }
  itemsInitialize(storages) {
    this.clear();
    let itemViews = [];
    for (let storage of storages) {
      let itemView = this.addStorage(storage);
      if (itemView != null) {
        itemViews.push(itemView);
      }
    }
    this._furniChestViewItemViews = itemViews;
    this.updateGrid();
    this.maybeSelectNewItemView();
  }
  addStorage(chestStorage) {
    let reusableGroupedView = FurniChestView.findReusableGroupedView(chestStorage, this._viewsByItemType);
    if (reusableGroupedView != null) {
      reusableGroupedView.add(chestStorage);
      this._viewByStorage.add(chestStorage, reusableGroupedView);
      return null;
    }
    let storages = [chestStorage];
    let itemView = FurniChestView.claimView(this.itemTemplate, this, storages);
    this._viewByStorage.add(chestStorage, itemView);
    let itemTypeKey = FurniChestView.itemTypeKey(chestStorage.type);
    let itemViews = this._viewsByItemType.getValue(itemTypeKey);
    if (itemViews == null) {
      itemViews = [];
      this._viewsByItemType.add(itemTypeKey, itemViews);
    }
    itemViews.push(itemView);
    return itemView;
  }
  removeStorage(chestStorage) {
    let value = this._viewByStorage.getValue(chestStorage) ?? null;
    if (value == null) return null;
    value.remove(chestStorage);
    this._viewByStorage.remove(chestStorage);
    let itemTypeKey = FurniChestView.itemTypeKey(chestStorage.type);
    if (value.numItems === 0) {
      let viewsOfType = this._viewsByItemType.getValue(itemTypeKey);
      if (viewsOfType != null) {
        let index = viewsOfType.indexOf(value);
        if (index !== -1) {
          viewsOfType.splice(index, 1);
        }
        if (viewsOfType.length === 0) {
          this._viewsByItemType.remove(itemTypeKey);
        }
      }
      FurniChestView.recycleView(value);
      return value;
    }
    return null;
  }
  static findReusableGroupedView(chestStorage, map) {
    let type = chestStorage.type;
    let specialType = chestStorage.specialType;
    let stuffData = chestStorage.stuffData;
    let value = map.getValue(FurniChestView.itemTypeKey(type));
    if (value == null || value.length === 0 || stuffData.uniqueSerialNumber > 0) return null;
    if (specialType === FurniCategory.MONSTERPLANT_SEED) {
      let rarityLevel = stuffData.rarityLevel;
      for (let itemView of value) {
        let chestBasedItemSample = itemView.chestBasedItemSample;
        if (chestBasedItemSample != null && rarityLevel === chestBasedItemSample.stuffData.rarityLevel) return itemView;
      }
      return null;
    }
    return value[0];
  }
  static itemTypeKey(chestItemType) {
    return `${chestItemType.isWallItem ? "1" : "0"}-${chestItemType.typeId}-${chestItemType.legacyPosterId}`;
  }
  clear() {
    this.itemGrid.removeGridItems();
    for (let itemView of this._furniChestViewItemViews) FurniChestView.recycleView(itemView);
    this._furniChestViewItemViews = [];
    this._viewsByItemType = new HabboMap();
    this._viewByStorage = new HabboMap();
    this.selectItemView(null);
    this.updatePreviewUI();
  }
  updateGrid() {
    this.updateSearchbarVisibility();
    this.itemGrid.removeGridItems();
    let searchTerms = this._searchParam.length > 0 ? this._searchParam.toLowerCase().split(" ") : null;
    for (let itemView of this._furniChestViewItemViews) {
      if (searchTerms != null) {
        let name = this.getChestStorageName(itemView.peek()).toLowerCase();
        let matches = true;
        for (let term of searchTerms)
          if (name.indexOf(term) === -1) {
            matches = false;
            break;
          }
        if (!matches) continue;
      }
      this.itemGrid.addGridItem(itemView.window);
    }
    this.noItemsText.visible = this.itemGrid.numGridItems === 0;
  }
  updateSearchbarVisibility() {
    if (!this.searchBorder.visible && this._furniChestViewItemViews.length >= FurniChestView.SEARCH_MIN_ITEMS) {
      this.searchBorder.visible = true;
      this.clearSearch();
      this.itemGrid.y += FurniChestView.GRID_OFFSET_SEARCH;
      this.itemGrid.height -= FurniChestView.GRID_OFFSET_SEARCH;
    } else {
      if (this.searchBorder.visible && this._furniChestViewItemViews.length < FurniChestView.SEARCH_MIN_ITEMS) {
        this.searchBorder.visible = false;
        this.clearSearch();
        this.itemGrid.y -= FurniChestView.GRID_OFFSET_SEARCH;
        this.itemGrid.height += FurniChestView.GRID_OFFSET_SEARCH;
      }
    }
  }
  clearSearch() {
    this._clearingSearch = true;
    this.searchInput.text = "";
    this.searchClearButton.visible = false;
    this.searchPlaceholder.visible = true;
    this._searchParam = "";
    this._clearingSearch = false;
  }
  selectItemView(selectedItem) {
    if (this._selectedItem != null) {
      this._selectedItem.deactivate();
      this._selectedItem = null;
    }
    if (selectedItem != null) {
      this._selectedItem = selectedItem;
      this._selectedItem.activate();
    }
    this.updatePreviewUI();
  }
  maybeSelectNewItemView() {
    if (this._selectedItem == null && this._furniChestViewItemViews.length > 0) {
      this.selectItemView(this._furniChestViewItemViews[0]);
    }
  }
  updatePreviewUI() {
    let widget = this.previewWidget.widget;
    if (this._selectedItem?.peek() == null) {
      this.previewFurniName.text = "";
      widget?.clearPreviewer();
      this.viewLogsButton.disable();
      this.withdrawButton.disable();
      this.placeholderPreviewImage.visible = true;
      return;
    }
    this.placeholderPreviewImage.visible = false;
    let chestStorage = this._selectedItem.peek();
    RoomEventsUtil.disableSection(this.viewLogsButton, !this._controller.canRead);
    RoomEventsUtil.disableSection(this.withdrawButton, !this._controller.canWithdraw);
    this.previewFurniName.text = this.getChestStorageName(chestStorage);
    if (widget != null) {
      widget.productInfo = new ChestViewItemTypeRenderableWrapper(chestStorage.type);
    }
  }
  getChestStorageName(chestStorage) {
    return FurniChestView.getChestBasedItemName(
      chestStorage,
      this._controller.localization,
      this._controller.parentController.sessionDataManager,
    );
  }
  static getChestBasedItemName(chestStorage, localizationManager, sessionDataManager) {
    let itemData = null;
    let type = chestStorage.type;
    if (type.isWallItem) {
      if (chestStorage.specialType === FurniCategory.POSTER && type.legacyPosterId !== "")
        return localizationManager.getLocalization(`poster_${type.legacyPosterId}_name`);
      itemData = sessionDataManager.getWallItemData(type.typeId);
    } else itemData = sessionDataManager.getFloorItemData(type.typeId);
    return itemData == null ? "(missing item name)" : itemData.localizedName;
  }
  updateUI() {
    this.updatePreviewUI();
  }
  static claimView(regionWindow, furniChestView, storages) {
    let itemView;
    if (FurniChestView.ITEM_POOL.length > 0) {
      itemView = FurniChestView.ITEM_POOL.pop();
    } else {
      itemView = new FurniChestItemView(regionWindow);
    }
    itemView.initialize(furniChestView, storages);
    return itemView;
  }
  static recycleView(furniChestItemView) {
    if (FurniChestView.ITEM_POOL.length < FurniChestView.ITEM_POOL_MAX_SIZE) {
      furniChestItemView.recycle();
      FurniChestView.ITEM_POOL.push(furniChestItemView);
    } else {
      furniChestItemView.dispose();
    }
  }
  dispose() {
    if (!this._disposed) {
      this._container?.dispose();
      this._container = null;
      this._itemTemplate?.dispose();
      this._itemTemplate = null;
      this._viewsByItemType = null;
      this._viewByStorage = null;
      for (let itemView of this._furniChestViewItemViews ?? []) FurniChestView.recycleView(itemView);
      this._furniChestViewItemViews = null;
      this._selectedItem = null;
      this._controller = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get itemGrid() {
    return this._container.findChildByName("grid_items");
  }
  get searchBorder() {
    return this._container.findChildByName("search_border");
  }
  get searchPlaceholder() {
    return this._container.findChildByName("search_placeholder");
  }
  get searchInput() {
    return this._container.findChildByName("search_input");
  }
  get searchClearButton() {
    return this._container.findChildByName("clear_search_button");
  }
  get noItemsText() {
    return this._container.findChildByName("no_items_text");
  }
  get previewFurniName() {
    return this._container.findChildByName("furni_name");
  }
  get previewWidget() {
    return this._container.findChildByName("preview_image");
  }
  get placeholderPreviewImage() {
    return this._container.findChildByName("placeholder_preview_image");
  }
  get withdrawInput() {
    return this._container.findChildByName("withdraw_input");
  }
  get withdrawButton() {
    return this._container.findChildByName("withdraw_btn");
  }
  get viewLogsButton() {
    return this._container.findChildByName("view_logs_by_furni_btn");
  }
};
