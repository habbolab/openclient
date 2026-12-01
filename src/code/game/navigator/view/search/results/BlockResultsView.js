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
  constructor(e) {
    this._navigator = e;
  }
  get itemList() {
    return this._itemList;
  }
  set itemList(e) {
    this._itemList = e;
    this._itemList.disableAutodrag = true;
  }
  set categoryElementFactory(e) {
    this._categoryElementFactory = e;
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
    let e = this._navigator.currentResults.resultSet;
    this.applyHotelViewExpansionDefaults(e);
    for (let t = 0; t < e.blocks.length; t++) {
      let r = e.blocks[t];
      let a = this.renderCurrentResultsBlock(
        t,
        (!this.isMinimized(r.searchCode) || this.isSingleBlock(e)) && !r.forceClosed,
      );
      a.id = t;
      this._itemList.addListItem(a);
      this._currentWindowsInItemList.set(t, a);
      this._searchCodesByBlockId.set(t, r.searchCode);
      this._searchCodeViewMode.set(t, r.viewMode);
    }
    this._itemList.arrangeListItems();
  }
  onCategoryShowMoreClicked(e) {
    let t = e.window;
    let r = t ? this._searchCodesByBlockId.get(t.id) : null;
    if (!(!r || !this._navigator.currentResults)) {
      this._navigator.performSearch(r, this._navigator.currentResults.filteringData);
      this._navigator.trackEventLog(
        "browse.expandsearch",
        "Results",
        HabboNewNavigator.getEventLogExtraStringFromSearch(r, this._navigator.currentResults.filteringData),
      );
    }
  }
  onCategoryBackClicked(e) {
    this._navigator.goBack();
  }
  onCategoryCollapseClicked(e) {
    let t = e.window;
    let r = t ? this._searchCodesByBlockId.get(t.id) : null;
    if (!(!t || !r || !this._navigator.currentResults)) {
      this._navigator.sendAddCollapsedCategory(r);
      this._navigator.collapsedCategories.push(r);
      this.replaceBlock(t.id, false);
      this._navigator.trackEventLog(
        "browse.collapsecategory",
        "Results",
        HabboNewNavigator.getEventLogExtraStringFromSearch(r, this._navigator.currentResults.filteringData),
      );
    }
  }
  onCategoryExpandClicked(e) {
    let t = e.window;
    let r = t ? this._searchCodesByBlockId.get(t.id) : null;
    if (!(!t || !r || !this._navigator.currentResults)) {
      this._navigator.sendRemoveCollapsedCategory(r);
      this._navigator.collapsedCategories.splice(this._navigator.collapsedCategories.indexOf(r), 1);
      this.replaceBlock(t.id, true);
      this._navigator.trackEventLog(
        "browse.uncollapsecategory",
        "Results",
        HabboNewNavigator.getEventLogExtraStringFromSearch(r, this._navigator.currentResults.filteringData),
      );
    }
  }
  handleCategoryAddQuickLinkClicked(e) {
    let t = e.window;
    let r = t ? this._searchCodesByBlockId.get(t.id) : null;
    if (r && this._navigator.currentResults) {
      this._navigator.addSavedSearch(r, this._navigator.currentResults.filteringData);
    }
  }
  onCategoryToggleModeClicked(e) {
    let t = e.window;
    let r = t ? this._searchCodesByBlockId.get(t.id) : null;
    let a = t ? this._searchCodeViewMode.get(t.id) : null;
    if (!t || !r || a == null) return;
    let s = this.getToggledViewMode(a);
    this._navigator.toggleSearchCodeViewMode(r, s);
    if (this._navigator.currentResults) {
      this._navigator.currentResults.resultSet.blocks[t.id].viewMode = s;
    }
    this.replaceBlock(t.id, true);
    this._searchCodeViewMode.set(t.id, s);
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
  isSingleBlock(e) {
    return e.blocks.length === 1;
  }
  applyHotelViewExpansionDefaults(e) {
    if (e.searchCodeOriginal !== ViewMode.HOTEL_VIEW_CODE) return;
    let t = this.hasBlock(e, BlockResultsView.HOT_ROOMS_SEARCH_CODE);
    this.setMinimized(BlockResultsView.HOT_ROOMS_SEARCH_CODE, !t);
    if (this.hasBlock(e, BlockResultsView.POPULAR_ROOMS_SEARCH_CODE)) {
      this.setMinimized(BlockResultsView.POPULAR_ROOMS_SEARCH_CODE, t);
    }
  }
  hasBlock(e, t) {
    for (let r of e.blocks) if (r.searchCode === t) return true;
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
    let a = this._itemList.getListItemIndex(r);
    this._itemList.removeListItemAt(a)?.dispose();
    let s = this.renderCurrentResultsBlock(e, t);
    s.id = e;
    this._itemList.addListItemAt(s, a);
    this._currentWindowsInItemList.set(e, s);
  }
};
