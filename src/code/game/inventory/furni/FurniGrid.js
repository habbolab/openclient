var furniSortOptions = [
  ["classic", "Default order"],
  ["newest", "Newest"],
  ["oldest", "Oldest"],
  ["most_owned", "Most owned"],
  ["least_owned", "Least owned"],
  ["name_az", "Name A\u2013Z"],
  ["name_za", "Name Z\u2013A"],
];
var FurniGrid = class FurniGrid {
  constructor(grid, pages) {
    this._grid = grid;
    this._pages = pages;
    if (this._grid != null) {
      this._grid.shouldRebuildGridOnResize = false;
    }
    if (this._pages != null) {
      this._pageTemplate = this._pages.removeListItemAt(0);
    }
  }
  static {
    __name(this, "FurniGrid");
  }
  _items = [];
  _passedItems = [];
  _pageTemplate = null;
  _itemsPerPage = 200;
  _currentPage = -1;
  _currentPageItems = [];
  _filter = "";
  _turkishNormalizedFilter = "";
  _furniSortOrder = "classic";
  _showingRentedItems = false;
  _mergeRentedItems = false;
  _showingNfts = true;
  _mainFilter = InventoryFilterTypeHelper.MAIN_ALL;
  _typeFilter = InventoryFilterTypeHelper.FILTER_TYPE_ANY;
  _wiredTradeRequirements = null;
  get visibleCount() {
    return this._grid?.numGridItems ?? 0;
  }
  get currentPageItems() {
    return this._currentPageItems;
  }
  get pageCount() {
    return Math.floor(this._passedItems.length / this._itemsPerPage) + 1;
  }
  dispose() {
    this._grid = null;
    this._pages = null;
    this._pageTemplate = null;
    this._items = [];
    this._passedItems = [];
    this._currentPageItems = [];
  }
  clearGrid() {
    this._grid?.removeGridItems();
    this._grid?.destroyGridItems();
  }
  setFilter(
    mainFilter,
    typeFilter,
    showingRentedItems,
    mergeRentedItems,
    searchText,
    showingNfts,
    furniSortOrder = "classic",
  ) {
    this._mainFilter = mainFilter;
    this._typeFilter = typeFilter;
    this._showingRentedItems = showingRentedItems;
    this._mergeRentedItems = mergeRentedItems;
    this._showingNfts = showingNfts;
    this._furniSortOrder = furniSortOrder;
    this.setSearchFilter(searchText);
    this._wiredTradeRequirements = null;
    this.update();
  }
  setFilterByWired(mainFilter, typeFilter, searchText, wiredTradeRequirements) {
    this._mainFilter = mainFilter;
    this._typeFilter = typeFilter;
    this._showingRentedItems = false;
    this._mergeRentedItems = true;
    this._showingNfts = false;
    this._furniSortOrder = "classic";
    this.setSearchFilter(searchText);
    this._wiredTradeRequirements = wiredTradeRequirements;
    this.update();
  }
  setSearchFilter(searchText) {
    this._filter = searchText.toLowerCase();
    this._turkishNormalizedFilter = StringUtil.toAlphaNumericLow(searchText, "tr");
  }
  itemWasUpdated(item) {
    if (this.passFilter(item) || this._passedItems.includes(item)) {
      this.update();
    }
  }
  itemsWereUpdated(items) {
    if (items.some((item) => this.passFilter(item) || this._passedItems.includes(item))) {
      this.update();
    }
  }
  getFirstThumb() {
    return this._grid?.getGridItemAt(0);
  }
  setItems(items) {
    this._items = items;
    this.update();
  }
  updateFurniExtra(isAffected) {
    let isCustomSort =
      !(!this._mergeRentedItems && this._showingRentedItems) &&
      this._furniSortOrder !== "classic" &&
      this._furniSortOrder !== "newest" &&
      this._furniSortOrder !== "oldest";
    if (this._filter === "" && !isCustomSort) return false;
    let affectedItems = this._items.filter(isAffected);
    if (affectedItems.length === 0) return false;
    let unaffectedPassedItems = this._passedItems.filter((item) => !isAffected(item));
    let affectedPassedItems = affectedItems.filter((item) => this.passFilter(item));
    let map = new Map();
    for (let [index, item] of this._items.entries()) map.set(item, index);
    let sortComparator = this.getSortComparator();
    let compare = __name(
      (itemA, itemB) => (sortComparator?.(itemA, itemB) ?? 0) || map.get(itemA) - map.get(itemB),
      "compare",
    );
    affectedPassedItems.sort(compare);
    let mergedItems = [];
    let mergeIndex = 0;
    for (let affectedItem of affectedPassedItems) {
      let low = mergeIndex;
      let high = unaffectedPassedItems.length;
      for (; low < high;) {
        let middle = Math.floor((low + high) / 2);
        if (compare(unaffectedPassedItems[middle], affectedItem) <= 0) {
          low = middle + 1;
        } else {
          high = middle;
        }
      }
      for (; mergeIndex < low;) mergedItems.push(unaffectedPassedItems[mergeIndex++]);
      mergedItems.push(affectedItem);
    }
    for (; mergeIndex < unaffectedPassedItems.length;) mergedItems.push(unaffectedPassedItems[mergeIndex++]);
    return this.setPassedItems(mergedItems);
  }
  update() {
    let filteredItems = this._items.filter((item) => this.passFilter(item));
    let sortComparator = this.getSortComparator();
    if (sortComparator != null) {
      filteredItems.sort(sortComparator);
    }
    this.setPassedItems(filteredItems);
  }
  setPassedItems(passedItems) {
    return passedItems.length === this._passedItems.length &&
      passedItems.every((item, index) => item === this._passedItems[index])
      ? false
      : ((this._passedItems = passedItems), this.changeToPage(this._currentPage, true), this.updatePaging(), true);
  }
  getSortComparator() {
    return !this._mergeRentedItems && this._showingRentedItems
      ? FurniGrid.compareRentedItems
      : this._furniSortOrder === "classic"
        ? null
        : (itemA, itemB) => this.compareItems(itemA, itemB);
  }
  static compareRentedItems(itemA, itemB) {
    let furnitureA = itemA.peek();
    let furnitureB = itemB.peek();
    if (furnitureA == null || furnitureB == null) return 0;
    let rentStartedDiff = Number(furnitureB.hasRentPeriodStarted) - Number(furnitureA.hasRentPeriodStarted);
    return rentStartedDiff !== 0 ? rentStartedDiff : furnitureA.secondsToExpiration - furnitureB.secondsToExpiration;
  }
  compareItems(itemA, itemB) {
    let unseenDiff = Number(itemB.hasUnseenItems) - Number(itemA.hasUnseenItems);
    if (unseenDiff !== 0) return unseenDiff;
    if (this._furniSortOrder === "newest") return itemB._creationIndex - itemA._creationIndex;
    if (this._furniSortOrder === "oldest") return itemA._creationIndex - itemB._creationIndex;
    if (this._furniSortOrder === "most_owned" && itemA.itemCount !== itemB.itemCount)
      return itemB.itemCount - itemA.itemCount;
    if (this._furniSortOrder === "least_owned" && itemA.itemCount !== itemB.itemCount)
      return itemA.itemCount - itemB.itemCount;
    let nameOrder = itemA.name.localeCompare(itemB.name, void 0, { sensitivity: "base" });
    return this._furniSortOrder === "name_za" ? -nameOrder : nameOrder;
  }
  changeToPage(page, force = false) {
    let clampedPage = Math.max(0, Math.min(page, this.pageCount - 1));
    if (this._currentPage === clampedPage && !force) return;
    this._currentPage = clampedPage;
    let startIndex = clampedPage * this._itemsPerPage;
    let endIndex = Math.min(startIndex + this._itemsPerPage, this._passedItems.length);
    let pageItems = [];
    let pageWindows = [];
    for (let i = startIndex; i < endIndex; i++) {
      let item = this._passedItems[i];
      let window = item.window;
      if (window != null) {
        pageItems.push(item);
        pageWindows.push(window);
      }
    }
    let grid = this._grid;
    if (!(
      pageItems.length === this._currentPageItems.length &&
      pageItems.every((pageItem, index) => pageItem === this._currentPageItems[index]) &&
      (grid == null ||
        (grid.numGridItems === pageWindows.length &&
          pageWindows.every((pageWindow, index) => pageWindow === grid.getGridItemAt(index))))
    )) {
      this.clearGrid();
      for (let itemWindow of pageWindows) grid?.addGridItem(itemWindow);
      this._currentPageItems = pageItems;
    }
  }
  updatePaging() {
    if (this._pages == null || this._pageTemplate == null) return;
    let pageCount = this.pageCount;
    this._pages.visible = pageCount > 1;
    if (this._currentPage >= pageCount) {
      this._currentPage = pageCount - 1;
    }
    this._currentPage = Math.max(this._currentPage, 0);
    if (pageCount !== this._pages.numListItems) {
      for (let i = 0; i < this._pages.numListItems; i++) {
        let pageItem = this._pages.getListItemAt(i);
        pageItem?.removeEventListener(WindowMouseEvent.CLICK, this.onPageEventProc);
        pageItem?.removeEventListener(WindowMouseEvent.OVER, this.onPageEventProc);
        pageItem?.removeEventListener(WindowMouseEvent.OUT, this.onPageEventProc);
      }
      this._pages.destroyListItems();
      for (let i = 0; i < pageCount; i++) {
        let pageItem = this._pageTemplate.clone();
        pageItem.id = i;
        pageItem.name = `page_${i}`;
        pageItem.addEventListener(WindowMouseEvent.CLICK, this.onPageEventProc);
        pageItem.addEventListener(WindowMouseEvent.OVER, this.onPageEventProc);
        pageItem.addEventListener(WindowMouseEvent.OUT, this.onPageEventProc);
        this._pages.addListItem(pageItem);
      }
    }
    for (let i = 0; i < pageCount; i++) {
      let page = this._pages.getListItemAt(i)?.findChildByTag("PAGE");
      if (page != null) {
        page.text = i.toString();
        if (i === this._currentPage) {
          page.underline = true;
          page.textColor = 16711680;
        } else {
          page.underline = false;
          page.textColor = 0;
        }
      }
    }
  }
  onPageEventProc = __name((...args) => {
    let event = args[0];
    let pageIndex = event?.window?.id ?? -1;
    let page = event?.window?.findChildByTag("PAGE");
    if (!(event == null || page == null || pageIndex < 0))
      switch (event.type) {
        case WindowMouseEvent.CLICK:
          this.changeToPage(pageIndex);
          this.updatePaging();
          break;
        case WindowMouseEvent.OVER:
          page.textColor = 16711680;
          break;
        case WindowMouseEvent.OUT:
          if (pageIndex !== this._currentPage) {
            page.textColor = 0;
          }
          break;
      }
  }, "onPageEventProc");
  passFilter(item) {
    if (
      !this.passMainFilter(item) ||
      !this.passTypeFilter(item) ||
      (!this._mergeRentedItems && this._showingRentedItems !== item.isRented) ||
      (!this._showingNfts && item.isNft())
    )
      return false;
    if (this._filter.length > 0) {
      let nameLanguageCode = item.nameLanguageCode;
      let searchableName = StringUtil.toAlphaNumericLow(item.name, nameLanguageCode);
      let nameQuery = nameLanguageCode === "tr" ? this._turkishNormalizedFilter : this._filter;
      let description = item.description.toLowerCase();
      let chestName = item.stuffData.chestName.toLowerCase();
      if (
        !searchableName.includes(nameQuery) &&
        !description.includes(this._filter) &&
        !chestName.includes(this._filter) &&
        !item.furniData?.defaultLocalizedName?.toLowerCase().includes(this._filter)
      )
        return false;
    }
    return !(this._wiredTradeRequirements != null && !this._wiredTradeRequirements.canOfferFurni(item));
  }
  passMainFilter(item) {
    switch (this._mainFilter) {
      case InventoryFilterTypeHelper.MAIN_ALL:
        return true;
      case InventoryFilterTypeHelper.MAIN_FLOOR_ITEMS:
        return !item.isWallItem;
      case InventoryFilterTypeHelper.MAIN_WALL_ITEMS:
        return item.isWallItem && !InventoryFilterTypeHelper.isRoomLayout(item);
      case InventoryFilterTypeHelper.MAIN_ROOM_LAYOUT:
        return InventoryFilterTypeHelper.isRoomLayout(item);
      default:
        return true;
    }
  }
  passTypeFilter(item) {
    if (this._typeFilter === InventoryFilterTypeHelper.FILTER_TYPE_ANY) return true;
    if (this._mainFilter === InventoryFilterTypeHelper.MAIN_OTHERS)
      return InventoryFilterTypeHelper.matchesOtherFilter(item, this._typeFilter);
    if (InventoryFilterTypeHelper.isAttributeFilter(this._mainFilter))
      return (
        InventoryFilterTypeHelper.getAttributeValue(item, this._mainFilter).trim().toLowerCase() === this._typeFilter
      );
    switch (this._typeFilter) {
      case InventoryFilterTypeHelper.TYPE_SITTABLE:
        return InventoryFilterTypeHelper.isSittable(item);
      case InventoryFilterTypeHelper.TYPE_LAYABLE:
        return InventoryFilterTypeHelper.isLayable(item);
      case InventoryFilterTypeHelper.TYPE_TILES_OR_RUGS:
        return InventoryFilterTypeHelper.isTilesOrRugs(item);
      case InventoryFilterTypeHelper.TYPE_LTD:
        return InventoryFilterTypeHelper.isLtd(item);
      case InventoryFilterTypeHelper.TYPE_WIRED:
        return InventoryFilterTypeHelper.isWired(item);
      case InventoryFilterTypeHelper.TYPE_CREDIT_FURNI:
        return InventoryFilterTypeHelper.isCreditFurni(item);
      case InventoryFilterTypeHelper.TYPE_CLOTHES:
        return InventoryFilterTypeHelper.isClothes(item);
      case InventoryFilterTypeHelper.TYPE_PET_FOOD:
        return InventoryFilterTypeHelper.isPetFood(item);
      case InventoryFilterTypeHelper.TYPE_COLLECTIBLES:
        return InventoryFilterTypeHelper.isCollectible(item);
      case InventoryFilterTypeHelper.TYPE_TRADABLE:
        return InventoryFilterTypeHelper.isTradable(item);
      case InventoryFilterTypeHelper.TYPE_NON_TRADABLE:
        return InventoryFilterTypeHelper.isNonTradable(item);
      case InventoryFilterTypeHelper.TYPE_RECYCLABLE:
        return InventoryFilterTypeHelper.isRecyclable(item);
      case InventoryFilterTypeHelper.TYPE_WINDOWS:
        return InventoryFilterTypeHelper.isWindow(item);
      case InventoryFilterTypeHelper.TYPE_DIMMERS:
        return InventoryFilterTypeHelper.isDimmer(item);
      case InventoryFilterTypeHelper.TYPE_STICKIES:
        return InventoryFilterTypeHelper.isStickie(item);
      case InventoryFilterTypeHelper.TYPE_PAINTINGS:
        return InventoryFilterTypeHelper.isPainting(item);
      case InventoryFilterTypeHelper.TYPE_FLOORS:
        return InventoryFilterTypeHelper.isFloor(item);
      case InventoryFilterTypeHelper.TYPE_WALLPAPERS:
        return InventoryFilterTypeHelper.isWallpaper(item);
      case InventoryFilterTypeHelper.TYPE_LANDSCAPE:
        return InventoryFilterTypeHelper.isLandscape(item);
      default:
        return true;
    }
  }
};
