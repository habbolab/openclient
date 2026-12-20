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
  onSearchMaybeEnter = __name((e) => {
    if (e.keyCode === 13 && this.searchInput.visible) {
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
    let e = Number.parseInt(this.withdrawInput.text, 10);
    if (!Number.isNaN(e)) {
      if (this._selectedItem?.peek() != null) {
        this._controller.withdrawItemsWithType(this._selectedItem.peek().type, e);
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
  itemsUpdated(e, t) {
    let r = new Set();
    let a = false;
    let s = [];
    for (let o of e) {
      let d = this.removeStorage(o);
      if (d != null) {
        r.add(d);
        a = true;
        if (d === this._selectedItem) {
          this.selectItemView(null);
        }
      }
    }
    for (let o of t) {
      let d = this.addStorage(o);
      if (d != null) {
        s.push(d);
      }
    }
    if (a || s.length > 0) {
      let o = [];
      for (let d of this._furniChestViewItemViews)
        if (!r.has(d)) {
          o.push(d);
        }
      for (let d of s) o.push(d);
      this._furniChestViewItemViews = o;
      this.updateGrid();
      this.maybeSelectNewItemView();
    }
    this._controller.wrapperView.updateUI();
  }
  itemsInitialize(e) {
    this.clear();
    let t = [];
    for (let r of e) {
      let a = this.addStorage(r);
      if (a != null) {
        t.push(a);
      }
    }
    this._furniChestViewItemViews = t;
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
    let r = [chestStorage];
    let a = FurniChestView.claimView(this.itemTemplate, this, r);
    this._viewByStorage.add(chestStorage, a);
    let s = FurniChestView.itemTypeKey(chestStorage.type);
    let o = this._viewsByItemType.getValue(s);
    if (o == null) {
      o = [];
      this._viewsByItemType.add(s, o);
    }
    o.push(a);
    return a;
  }
  removeStorage(chestStorage) {
    let value = this._viewByStorage.getValue(chestStorage) ?? null;
    if (value == null) return null;
    value.remove(chestStorage);
    this._viewByStorage.remove(chestStorage);
    let r = FurniChestView.itemTypeKey(chestStorage.type);
    if (value.numItems === 0) {
      let value2 = this._viewsByItemType.getValue(r);
      if (value2 != null) {
        let index = value2.indexOf(value);
        if (index !== -1) {
          value2.splice(index, 1);
        }
        if (value2.length === 0) {
          this._viewsByItemType.remove(r);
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
      for (let c of value) {
        let chestBasedItemSample = c.chestBasedItemSample;
        if (chestBasedItemSample != null && rarityLevel === chestBasedItemSample.stuffData.rarityLevel) return c;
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
    for (let e of this._furniChestViewItemViews) FurniChestView.recycleView(e);
    this._furniChestViewItemViews = [];
    this._viewsByItemType = new HabboMap();
    this._viewByStorage = new HabboMap();
    this.selectItemView(null);
    this.updatePreviewUI();
  }
  updateGrid() {
    this.updateSearchbarVisibility();
    this.itemGrid.removeGridItems();
    let e = this._searchParam.length > 0 ? this._searchParam.toLowerCase().split(" ") : null;
    for (let t of this._furniChestViewItemViews) {
      if (e != null) {
        let r = this.getChestStorageName(t.peek()).toLowerCase();
        let a = true;
        for (let s of e)
          if (r.indexOf(s) === -1) {
            a = false;
            break;
          }
        if (!a) continue;
      }
      this.itemGrid.addGridItem(t.window);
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
    let t = this._selectedItem.peek();
    RoomEventsUtil.disableSection(this.viewLogsButton, !this._controller.canRead);
    RoomEventsUtil.disableSection(this.withdrawButton, !this._controller.canWithdraw);
    this.previewFurniName.text = this.getChestStorageName(t);
    if (widget != null) {
      widget.productInfo = new ChestViewItemTypeRenderableWrapper(t.type);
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
    let a = null;
    let type = chestStorage.type;
    if (type.isWallItem) {
      if (chestStorage.specialType === FurniCategory.POSTER && type.legacyPosterId !== "")
        return localizationManager.getLocalization(`poster_${type.legacyPosterId}_name`);
      a = sessionDataManager.getWallItemData(type.typeId);
    } else a = sessionDataManager.getFloorItemData(type.typeId);
    return a == null ? "(missing item name)" : a.localizedName;
  }
  updateUI() {
    this.updatePreviewUI();
  }
  static claimView(regionWindow, furniChestView, r) {
    let a;
    if (FurniChestView.ITEM_POOL.length > 0) {
      a = FurniChestView.ITEM_POOL.pop();
    } else {
      a = new FurniChestItemView(regionWindow);
    }
    a.initialize(furniChestView, r);
    return a;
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
      for (let e of this._furniChestViewItemViews ?? []) FurniChestView.recycleView(e);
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
