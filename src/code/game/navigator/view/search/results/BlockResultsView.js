var BlockResultsView = class BlockResultsView {
  static {
    __name(this, "BlockResultsView");
  }
  static HOT_ROOMS_SEARCH_CODE = "hot";
  static POPULAR_ROOMS_SEARCH_CODE = "popular";
  _navigator;
  _itemList = null;
  _categoryElementFactory = null;
  _searchCodesByBlockId = new globalThis.Map();
  _currentWindowsInItemList = new globalThis.Map();
  _searchCodeViewMode = new globalThis.Map();
  constructor(navigator) {
    this._navigator = navigator;
  }
  get itemList() {
    return this._itemList;
  }
  set itemList(itemList) {
    this._itemList = itemList;
    this._itemList.disableAutodrag = true;
  }
  set categoryElementFactory(categoryElementFactory) {
    this._categoryElementFactory = categoryElementFactory;
  }
  displayCurrentResults() {
    if (!this._navigator.currentResults || !this._itemList || !this._categoryElementFactory) return;
    this._currentWindowsInItemList = new globalThis.Map();
    this._searchCodesByBlockId = new globalThis.Map();
    this._searchCodeViewMode = new globalThis.Map();
    this._itemList.destroyListItems();
    if (this._navigator.currentResults.resultSet.blocks.length === 0) {
      this._itemList.addListItem(this._categoryElementFactory.getNoResultsElement());
      return;
    }
    let resultSet = this._navigator.currentResults.resultSet;
    this.applyHotelViewExpansionDefaults(resultSet);
    for (let i = 0; i < resultSet.blocks.length; i++) {
      let block = resultSet.blocks[i];
      let blockElement = this.renderCurrentResultsBlock(
        i,
        (!this.isMinimized(block.searchCode) || this.isSingleBlock(resultSet)) && !block.forceClosed,
      );
      blockElement.id = i;
      this._itemList.addListItem(blockElement);
      this._currentWindowsInItemList.set(i, blockElement);
      this._searchCodesByBlockId.set(i, block.searchCode);
      this._searchCodeViewMode.set(i, block.viewMode);
    }
    this._itemList.arrangeListItems();
  }
  onCategoryShowMoreClicked(windowEvent) {
    let window = windowEvent.window;
    let searchCode = window ? this._searchCodesByBlockId.get(window.id) : null;
    if (!(!searchCode || !this._navigator.currentResults)) {
      this._navigator.performSearch(searchCode, this._navigator.currentResults.filteringData);
      this._navigator.trackEventLog(
        "browse.expandsearch",
        "Results",
        HabboNewNavigator.getEventLogExtraStringFromSearch(searchCode, this._navigator.currentResults.filteringData),
      );
    }
  }
  onCategoryBackClicked(windowEvent) {
    this._navigator.goBack();
  }
  onCategoryCollapseClicked(windowEvent) {
    let window = windowEvent.window;
    let searchCode = window ? this._searchCodesByBlockId.get(window.id) : null;
    if (!(!window || !searchCode || !this._navigator.currentResults)) {
      this._navigator.sendAddCollapsedCategory(searchCode);
      this._navigator.collapsedCategories.push(searchCode);
      this.replaceBlock(window.id, false);
      this._navigator.trackEventLog(
        "browse.collapsecategory",
        "Results",
        HabboNewNavigator.getEventLogExtraStringFromSearch(searchCode, this._navigator.currentResults.filteringData),
      );
    }
  }
  onCategoryExpandClicked(windowEvent) {
    let window = windowEvent.window;
    let searchCode = window ? this._searchCodesByBlockId.get(window.id) : null;
    if (!(!window || !searchCode || !this._navigator.currentResults)) {
      this._navigator.sendRemoveCollapsedCategory(searchCode);
      this._navigator.collapsedCategories.splice(this._navigator.collapsedCategories.indexOf(searchCode), 1);
      this.replaceBlock(window.id, true);
      this._navigator.trackEventLog(
        "browse.uncollapsecategory",
        "Results",
        HabboNewNavigator.getEventLogExtraStringFromSearch(searchCode, this._navigator.currentResults.filteringData),
      );
    }
  }
  handleCategoryAddQuickLinkClicked(event) {
    let window = event.window;
    let searchCode = window ? this._searchCodesByBlockId.get(window.id) : null;
    if (searchCode && this._navigator.currentResults) {
      this._navigator.addSavedSearch(searchCode, this._navigator.currentResults.filteringData);
    }
  }
  onCategoryToggleModeClicked(windowEvent) {
    let window = windowEvent.window;
    let searchCode = window ? this._searchCodesByBlockId.get(window.id) : null;
    let viewMode = window ? this._searchCodeViewMode.get(window.id) : null;
    if (!window || !searchCode || viewMode == null) return;
    let toggledViewMode = this.getToggledViewMode(viewMode);
    this._navigator.toggleSearchCodeViewMode(searchCode, toggledViewMode);
    if (this._navigator.currentResults) {
      this._navigator.currentResults.resultSet.blocks[window.id].viewMode = toggledViewMode;
    }
    this.replaceBlock(window.id, true);
    this._searchCodeViewMode.set(window.id, toggledViewMode);
  }
  get itemListWidth() {
    return this._itemList?.width ?? 0;
  }
  getToggledViewMode(viewMode) {
    return viewMode === ResultsModeEnum.ROWS ? ResultsModeEnum.TILES : ResultsModeEnum.ROWS;
  }
  isMinimized(searchCode) {
    return this._navigator.collapsedCategories.indexOf(searchCode) !== -1;
  }
  isSingleBlock(searchResultSet) {
    return searchResultSet.blocks.length === 1;
  }
  applyHotelViewExpansionDefaults(searchResultSet) {
    if (searchResultSet.searchCodeOriginal !== ViewMode.HOTEL_VIEW_CODE) return;
    let hasHotRooms = this.hasBlock(searchResultSet, BlockResultsView.HOT_ROOMS_SEARCH_CODE);
    this.setMinimized(BlockResultsView.HOT_ROOMS_SEARCH_CODE, !hasHotRooms);
    if (this.hasBlock(searchResultSet, BlockResultsView.POPULAR_ROOMS_SEARCH_CODE)) {
      this.setMinimized(BlockResultsView.POPULAR_ROOMS_SEARCH_CODE, hasHotRooms);
    }
  }
  hasBlock(searchResultSet, searchCode) {
    for (let block of searchResultSet.blocks) if (block.searchCode === searchCode) return true;
    return false;
  }
  setMinimized(searchCode, minimized) {
    let index = this._navigator.collapsedCategories.indexOf(searchCode);
    for (; index !== -1;) {
      this._navigator.collapsedCategories.splice(index, 1);
      index = this._navigator.collapsedCategories.indexOf(searchCode);
    }
    if (minimized) {
      this._navigator.collapsedCategories.push(searchCode);
    }
  }
  renderCurrentResultsBlock(blockIndex, expanded) {
    if (!this._categoryElementFactory || !this._navigator.currentResults)
      throw new Error("CategoryElementFactory and current results are required before rendering.");
    let block = this._navigator.currentResults.resultSet.blocks[blockIndex];
    let title = block.text === "" ? `\${navigator.searchcode.title.${block.searchCode}}` : block.text;
    if (expanded) {
      let viewMode =
        !this._navigator.sessionData.isPerkAllowed(PerkEnum.NAVIGATOR_ROOM_THUMBNAIL_CAMERA) &&
        this._navigator.currentResults.searchCodeOriginal !== ViewMode.OFFICIAL_VIEW_CODE
          ? ResultsModeEnum.ROWS
          : block.viewMode;
      return this._categoryElementFactory.getOpenCategoryElement(
        block.guestRooms,
        title,
        blockIndex,
        block.actionAllowed,
        viewMode,
      );
    }
    return this._categoryElementFactory.getCollapsedCategoryElement(title, blockIndex, block.actionAllowed);
  }
  replaceBlock(blockIndex, expanded) {
    if (!this._itemList) return;
    let oldElement = this._currentWindowsInItemList.get(blockIndex);
    if (!oldElement) return;
    let listItemIndex = this._itemList.getListItemIndex(oldElement);
    this._itemList.removeListItemAt(listItemIndex)?.dispose();
    let newElement = this.renderCurrentResultsBlock(blockIndex, expanded);
    newElement.id = blockIndex;
    this._itemList.addListItemAt(newElement, listItemIndex);
    this._currentWindowsInItemList.set(blockIndex, newElement);
  }
};
