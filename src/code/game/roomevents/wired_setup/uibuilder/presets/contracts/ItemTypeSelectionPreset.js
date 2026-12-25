var ItemTypeSelectionPreset = class ItemTypeSelectionPreset extends WiredUIPreset {
  static {
    __name(this, "ItemTypeSelectionPreset");
  }
  static COL_FURNI_CODE = "furni_code";
  static COL_FURNI_NAME = "furni_name";
  static COL_FURNI_TYPE = "furni_type";
  static TYPE_POSTER = "poster";
  static POSTER_IDS = [
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31,
    32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 83,
    500, 501, 502, 503, 504, 505, 506, 507, 508, 509, 510, 511, 512, 513, 514, 515, 516, 517, 518, 520, 521, 522, 523,
    1e3, 1001, 1002, 1003, 1004, 1005, 1006, 2e3, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008,
  ];
  _selectionList;
  _allFurnis = [];
  _showingAll = [];
  _filteredFurnis = [];
  _displayedTableObjects = [];
  _searchText = null;
  _searchTerms = [];
  _normalizedSearchTerms = [];
  _furniCodeInput;
  _searchPreset;
  _tableContainer;
  _tableView = null;
  _showCountText;
  _selectedItem = null;
  _ignoreListeners = false;
  _listeners = [];
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset() {
    this._selectionList = this._presetManager.createLayout("vertical_list_view");
    this._selectionList.spacing = this._presetWiredStyle.genericVerticalSpacing;
    this.createAllFurnis();
    this._furniCodeInput = this._presetManager.createNamedTextInput(
      new TextInputParam("", -1, "${wiredcontracts.element.itemtype.furni_code.placeholder}", 150, null, false),
      "${wiredcontracts.element.itemtype.furni_code}",
    );
    this._searchPreset = this._presetManager.createNamedTextInput(
      new TextInputParam("", 220, "", 150),
      "${wiredcontracts.element.itemtype.search}",
    );
    this._tableContainer = this._presetManager.createLayout("container_view");
    this._tableContainer.width = 350;
    this._tableContainer.height = 234;
    this._showCountText = this._presetManager.createText("-", new TextParam(TextParam.MODE_MULTILINE));
    this._showCountText.halfBlend();
    this._selectionList.addListItem(this._furniCodeInput.window);
    this._selectionList.addListItem(this._searchPreset.window);
    this._selectionList.addListItem(this._tableContainer);
    this._selectionList.addListItem(this._showCountText.window);
    this._searchPreset.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onSearchChanged);
    this.createTableView();
    this.updateFilters();
    let events = this._roomEvents.sessionDataManager.events;
    events.addEventListener?.(SessionDataEvent.FURNITURE_NAMES_CHANGED, this.onFurnitureNamesChanged);
    events.addEventListener?.(SessionDataEvent.POSTER_LOCALIZATIONS_LOADED, this.onPosterNamesUpdated);
  }
  refreshShowCount() {
    this._showCountText.text = this.localizations.getLocalizationWithParams(
      "wiredcontracts.element.show_count",
      "",
      "amount",
      String(this._tableView.rowCount),
    );
  }
  createAllFurnis() {
    this._allFurnis = [];
    this._showingAll = [];
    let sessionDataManager = this._roomEvents.sessionDataManager;
    let allFloorItemDatas = sessionDataManager.getAllFloorItemDatas();
    let allWallItemDatas = sessionDataManager.getAllWallItemDatas();
    for (let floorItemData of allFloorItemDatas) {
      let fullName = floorItemData.fullName;
      if (fullName === "") continue;
      let localizedName = floorItemData.localizedName;
      if (localizedName === "") {
        localizedName = fullName;
      }
      this._allFurnis.push(
        new ItemTypeTableObject(
          new ChestItemType(false, floorItemData.id, null),
          localizedName,
          fullName,
          floorItemData.defaultLocalizedName,
          floorItemData.translationLanguage,
        ),
      );
    }
    let posterTypeId = -1;
    for (let wallItemData of allWallItemDatas) {
      if (wallItemData.fullName === "") continue;
      if (wallItemData.className === ItemTypeSelectionPreset.TYPE_POSTER) {
        posterTypeId = wallItemData.id;
        continue;
      }
      let localizedName = wallItemData.localizedName;
      if (localizedName === "") {
        localizedName = wallItemData.fullName;
      }
      this._allFurnis.push(
        new ItemTypeTableObject(
          new ChestItemType(true, wallItemData.id, null),
          localizedName,
          wallItemData.fullName,
          wallItemData.defaultLocalizedName,
          wallItemData.translationLanguage,
        ),
      );
    }
    if (posterTypeId !== -1)
      for (let posterId of ItemTypeSelectionPreset.POSTER_IDS) {
        let posterFullName = `${ItemTypeSelectionPreset.TYPE_POSTER}*${posterId}`;
        let { name: posterName, language: posterLanguage } = this.getPosterNameAndLanguage(posterId);
        this._showingAll.push(
          new ItemTypeTableObject(
            new ChestItemType(true, posterTypeId, String(posterId)),
            posterName,
            posterFullName,
            "",
            posterLanguage,
          ),
        );
      }
    this._allFurnis.sort(ItemTypeSelectionPreset.compareNames);
  }
  createTableView() {
    this._tableView = new TableView(this._roomEvents.windowManager, this._tableContainer, false, false);
    let columns = [
      new TableColumn(
        ItemTypeSelectionPreset.COL_FURNI_NAME,
        "${wiredcontracts.element.itemtype.col.furni_name}",
        0.5,
        TextFieldAutoSize.LEFT,
      ),
      new TableColumn(
        ItemTypeSelectionPreset.COL_FURNI_CODE,
        "${wiredcontracts.element.itemtype.col.furni_code}",
        0.3,
        TextFieldAutoSize.LEFT,
      ),
      new TableColumn(
        ItemTypeSelectionPreset.COL_FURNI_TYPE,
        "${wiredcontracts.element.itemtype.col.furni_type}",
        0.2,
        TextFieldAutoSize.LEFT,
      ),
    ];
    this._tableView.initialize(columns, true, true);
    this._tableView.onRowClickedCallback = this.onListItemClicked;
  }
  onListItemClicked = __name((tableObject) => {
    if (tableObject != null) {
      this.selectedItem = tableObject.chestItemType;
    }
  }, "onListItemClicked");
  get selectedItem() {
    return this._selectedItem;
  }
  get furniDataForSelectedItem() {
    if (this._selectedItem == null) return null;
    let sessionDataManager = this._roomEvents.sessionDataManager;
    return this._selectedItem.isWallItem
      ? sessionDataManager.getWallItemData(this._selectedItem.typeId)
      : sessionDataManager.getFloorItemData(this._selectedItem.typeId);
  }
  resetInteractions() {
    this._ignoreListeners = true;
    this._searchPreset.text = "";
    this._ignoreListeners = false;
    this.updateFilters();
    this._tableView.resetScrollingNextUpdate();
  }
  onSearchChanged = __name((...args) => {
    if (!this._ignoreListeners) {
      this.updateFilters();
    }
  }, "onSearchChanged");
  getPosterNameAndLanguage(posterId) {
    let localizationKey = `poster_${posterId}_name`;
    let localization = this._roomEvents.localization;
    let posterName = localization.getLanguageLocalization(localizationKey, "");
    return posterName
      ? { name: posterName, language: localization.getActiveLocalizationDefinition?.()?.languageCode }
      : { name: localization.getDefaultLocalization(localizationKey, localizationKey) };
  }
  onPosterNamesUpdated = __name(() => {
    let changed = false;
    for (let [index, posterObject] of this._showingAll.entries()) {
      let { name, language } = this.getPosterNameAndLanguage(posterObject.chestItemType.legacyPosterId);
      if (name !== posterObject.localizedName || (posterObject.translationLanguage === "tr") != (language === "tr")) {
        this._showingAll[index] = new ItemTypeTableObject(
          posterObject.chestItemType,
          name,
          posterObject.displayCode,
          "",
          language,
        );
        changed = true;
      }
    }
    if (changed) {
      this.mergeAndShowTableObjects(true);
    }
  }, "onPosterNamesUpdated");
  onFurnitureNamesChanged = __name(() => {
    this.createAllFurnis();
    this._searchText = null;
    this.updateFilters();
  }, "onFurnitureNamesChanged");
  updateFilters() {
    let text = this._searchPreset.text;
    let searchText = text.length < 2 ? "" : text;
    if (searchText !== this._searchText) {
      this._searchText = searchText;
      this._searchTerms = searchText === "" ? [] : searchText.toLowerCase().split(" ");
      this._normalizedSearchTerms = searchText === "" ? [] : StringUtil.toAlphaNumericLow(searchText, "tr").split(" ");
      this._filteredFurnis =
        this._searchTerms.length === 0
          ? this._allFurnis
          : this._allFurnis.filter((tableObject) => this.matchesSearch(tableObject));
      this.mergeAndShowTableObjects();
    }
  }
  matchesSearch(tableObject) {
    return this._searchTerms.every((term, index) =>
      tableObject.matchesSubstring(term, this._normalizedSearchTerms[index]),
    );
  }
  mergeAndShowTableObjects(onlyUpdate = false) {
    let posters = this._showingAll
      .filter((tableObject) => this.matchesSearch(tableObject))
      .sort(ItemTypeSelectionPreset.compareNames);
    let filteredFurnis = this._filteredFurnis;
    let merged = [];
    let furniIndex = 0;
    for (let poster of posters) {
      for (
        ;
        furniIndex < filteredFurnis.length &&
        ItemTypeSelectionPreset.compareNames(filteredFurnis[furniIndex], poster) <= 0;
      )
        merged.push(filteredFurnis[furniIndex++]);
      merged.push(poster);
    }
    for (; furniIndex < filteredFurnis.length;) merged.push(filteredFurnis[furniIndex++]);
    if (
      onlyUpdate &&
      merged.length === this._displayedTableObjects.length &&
      merged.every(
        (tableObject, index) =>
          tableObject === this._displayedTableObjects[index] ||
          tableObject.identifier === this._displayedTableObjects[index].identifier,
      )
    ) {
      for (let [index, tableObject] of merged.entries())
        if (tableObject !== this._displayedTableObjects[index]) {
          this._tableView.updateObject(tableObject);
        }
    } else {
      this._tableView.setObjects(merged);
      this.refreshShowCount();
    }
    this._displayedTableObjects = merged;
  }
  static compareNames(first, second) {
    return first.localizedName.localeCompare(second.localizedName);
  }
  set selectedItem(selectedItem) {
    this._selectedItem = selectedItem;
    this.notifyListeners(selectedItem);
    if (selectedItem == null) {
      this._furniCodeInput.text = "";
      return;
    }
    let sessionDataManager = this._roomEvents.sessionDataManager;
    let itemData = selectedItem.isWallItem
      ? sessionDataManager.getWallItemData(selectedItem.typeId)
      : sessionDataManager.getFloorItemData(selectedItem.typeId);
    if (itemData == null) {
      this._selectedItem = null;
      this._furniCodeInput.text = "";
      this.notifyListeners(null);
      return;
    }
    if (selectedItem.isWallItem && itemData.className === ItemTypeSelectionPreset.TYPE_POSTER) {
      this._furniCodeInput.text = `${ItemTypeSelectionPreset.TYPE_POSTER}*${selectedItem.legacyPosterId}`;
      return;
    }
    this._furniCodeInput.text = itemData.fullName;
  }
  addListener(callback) {
    this._listeners.push(callback);
  }
  notifyListeners(chestItemType) {
    for (let listener of this._listeners) listener(chestItemType);
  }
  get window() {
    return this._selectionList;
  }
  resizeToWidth(targetWidth) {
    super.resizeToWidth(targetWidth);
    this._selectionList.width = targetWidth;
    this._furniCodeInput.resizeToWidth(targetWidth);
    this._searchPreset.resizeToWidth(targetWidth);
    this._showCountText.resizeToWidth(targetWidth);
    let width = this._tableContainer.width;
    let newWidth = targetWidth;
    if (width !== newWidth) {
      this._tableContainer.width = newWidth;
      this._tableView.resizeHorizontally();
    }
  }
  get childPresets() {
    return [this._furniCodeInput, this._searchPreset, this._showCountText];
  }
  dispose() {
    if (this.disposed) return;
    let events = this._roomEvents.sessionDataManager.events;
    events.removeEventListener?.(SessionDataEvent.FURNITURE_NAMES_CHANGED, this.onFurnitureNamesChanged);
    events.removeEventListener?.(SessionDataEvent.POSTER_LOCALIZATIONS_LOADED, this.onPosterNamesUpdated);
    this._tableView.dispose();
    this._tableView = null;
    super.dispose();
    this._selectionList.dispose();
    this._selectionList = null;
    this._allFurnis = [];
    this._showingAll = [];
    this._filteredFurnis = [];
    this._displayedTableObjects = [];
    this._furniCodeInput = null;
    this._searchPreset = null;
    this._tableContainer = null;
    this._selectedItem = null;
    this._showCountText = null;
    this._listeners = null;
  }
};
