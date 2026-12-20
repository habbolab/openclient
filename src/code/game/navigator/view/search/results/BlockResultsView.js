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
      let r = resultSet.blocks[i];
      let a = this.renderCurrentResultsBlock(
        i,
        (!this.isMinimized(r.searchCode) || this.isSingleBlock(resultSet)) && !r.forceClosed,
      );
      a.id = i;
      this._itemList.addListItem(a);
      this._currentWindowsInItemList.set(i, a);
      this._searchCodesByBlockId.set(i, r.searchCode);
      this._searchCodeViewMode.set(i, r.viewMode);
    }
    this._itemList.arrangeListItems();
  }
  onCategoryShowMoreClicked(windowEvent) {
    let window = windowEvent.window;
    let r = window ? this._searchCodesByBlockId.get(window.id) : null;
    if (!(!r || !this._navigator.currentResults)) {
      this._navigator.performSearch(r, this._navigator.currentResults.filteringData);
      this._navigator.trackEventLog(
        "browse.expandsearch",
        "Results",
        HabboNewNavigator.getEventLogExtraStringFromSearch(r, this._navigator.currentResults.filteringData),
      );
    }
  }
  onCategoryBackClicked(windowEvent) {
    this._navigator.goBack();
  }
  onCategoryCollapseClicked(windowEvent) {
    let window = windowEvent.window;
    let r = window ? this._searchCodesByBlockId.get(window.id) : null;
    if (!(!window || !r || !this._navigator.currentResults)) {
      this._navigator.sendAddCollapsedCategory(r);
      this._navigator.collapsedCategories.push(r);
      this.replaceBlock(window.id, false);
      this._navigator.trackEventLog(
        "browse.collapsecategory",
        "Results",
        HabboNewNavigator.getEventLogExtraStringFromSearch(r, this._navigator.currentResults.filteringData),
      );
    }
  }
  onCategoryExpandClicked(windowEvent) {
    let window = windowEvent.window;
    let r = window ? this._searchCodesByBlockId.get(window.id) : null;
    if (!(!window || !r || !this._navigator.currentResults)) {
      this._navigator.sendRemoveCollapsedCategory(r);
      this._navigator.collapsedCategories.splice(this._navigator.collapsedCategories.indexOf(r), 1);
      this.replaceBlock(window.id, true);
      this._navigator.trackEventLog(
        "browse.uncollapsecategory",
        "Results",
        HabboNewNavigator.getEventLogExtraStringFromSearch(r, this._navigator.currentResults.filteringData),
      );
    }
  }
  handleCategoryAddQuickLinkClicked(event) {
    let window = event.window;
    let r = window ? this._searchCodesByBlockId.get(window.id) : null;
    if (r && this._navigator.currentResults) {
      this._navigator.addSavedSearch(r, this._navigator.currentResults.filteringData);
    }
  }
  onCategoryToggleModeClicked(windowEvent) {
    let window = windowEvent.window;
    let r = window ? this._searchCodesByBlockId.get(window.id) : null;
    let a = window ? this._searchCodeViewMode.get(window.id) : null;
    if (!window || !r || a == null) return;
    let toggledViewMode = this.getToggledViewMode(a);
    this._navigator.toggleSearchCodeViewMode(r, toggledViewMode);
    if (this._navigator.currentResults) {
      this._navigator.currentResults.resultSet.blocks[window.id].viewMode = toggledViewMode;
    }
    this.replaceBlock(window.id, true);
    this._searchCodeViewMode.set(window.id, toggledViewMode);
  }
  get itemListWidth() {
    return this._itemList?.width ?? 0;
  }
  getToggledViewMode(e) {
    return e === ResultsModeEnum.ROWS ? ResultsModeEnum.TILES : ResultsModeEnum.ROWS;
  }
  isMinimized(e) {
    return this._navigator.collapsedCategories.indexOf(e) !== -1;
  }
  isSingleBlock(searchResultSet) {
    return searchResultSet.blocks.length === 1;
  }
  applyHotelViewExpansionDefaults(searchResultSet) {
    if (searchResultSet.searchCodeOriginal !== ViewMode.HOTEL_VIEW_CODE) return;
    let t = this.hasBlock(searchResultSet, BlockResultsView.HOT_ROOMS_SEARCH_CODE);
    this.setMinimized(BlockResultsView.HOT_ROOMS_SEARCH_CODE, !t);
    if (this.hasBlock(searchResultSet, BlockResultsView.POPULAR_ROOMS_SEARCH_CODE)) {
      this.setMinimized(BlockResultsView.POPULAR_ROOMS_SEARCH_CODE, t);
    }
  }
  hasBlock(searchResultSet, t) {
    for (let r of searchResultSet.blocks) if (r.searchCode === t) return true;
    return false;
  }
  setMinimized(e, t) {
    let r = this._navigator.collapsedCategories.indexOf(e);
    for (; r !== -1;) {
      this._navigator.collapsedCategories.splice(r, 1);
      r = this._navigator.collapsedCategories.indexOf(e);
    }
    if (t) {
      this._navigator.collapsedCategories.push(e);
    }
  }
  renderCurrentResultsBlock(e, t) {
    if (!this._categoryElementFactory || !this._navigator.currentResults)
      throw new Error("CategoryElementFactory and current results are required before rendering.");
    let r = this._navigator.currentResults.resultSet.blocks[e];
    let a = r.text === "" ? `\${navigator.searchcode.title.${r.searchCode}}` : r.text;
    if (t) {
      let s =
        !this._navigator.sessionData.isPerkAllowed(PerkEnum.NAVIGATOR_ROOM_THUMBNAIL_CAMERA) &&
        this._navigator.currentResults.searchCodeOriginal !== ViewMode.OFFICIAL_VIEW_CODE
          ? ResultsModeEnum.ROWS
          : r.viewMode;
      return this._categoryElementFactory.getOpenCategoryElement(r.guestRooms, a, e, r.actionAllowed, s);
    }
    return this._categoryElementFactory.getCollapsedCategoryElement(a, e, r.actionAllowed);
  }
  replaceBlock(e, t) {
    if (!this._itemList) return;
    let r = this._currentWindowsInItemList.get(e);
    if (!r) return;
    let listItemIndex = this._itemList.getListItemIndex(r);
    this._itemList.removeListItemAt(listItemIndex)?.dispose();
    let s = this.renderCurrentResultsBlock(e, t);
    s.id = e;
    this._itemList.addListItemAt(s, listItemIndex);
    this._currentWindowsInItemList.set(e, s);
  }
};
