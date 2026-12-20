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
  _r362de2d0c3714b = [];
  _rc81436e08e8d97 = [];
  _searchText = null;
  _searchTerms = [];
  _r4c2398cf6f7b19 = [];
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
    events.addEventListener?.(SessionDataEvent._rdafd2ce947d42d, this._rf895dd3dc85e72);
    events.addEventListener?.(SessionDataEvent._rff375bf51cf176, this._r9e166d1e3e98d2);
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
    for (let s of allFloorItemDatas) {
      let fullName = s.fullName;
      if (fullName === "") continue;
      let d = s.localizedName;
      if (d === "") {
        d = fullName;
      }
      this._allFurnis.push(
        new ItemTypeTableObject(
          new ChestItemType(false, s.id, null),
          d,
          fullName,
          s._r7a595823f57f08,
          s._rbfe288ce7df3d7,
        ),
      );
    }
    let a = -1;
    for (let s of allWallItemDatas) {
      if (s.fullName === "") continue;
      if (s.className === ItemTypeSelectionPreset.TYPE_POSTER) {
        a = s.id;
        continue;
      }
      let o = s.localizedName;
      if (o === "") {
        o = s.fullName;
      }
      this._allFurnis.push(
        new ItemTypeTableObject(
          new ChestItemType(true, s.id, null),
          o,
          s.fullName,
          s._r7a595823f57f08,
          s._rbfe288ce7df3d7,
        ),
      );
    }
    if (a !== -1)
      for (let s of ItemTypeSelectionPreset.POSTER_IDS) {
        let o = `${ItemTypeSelectionPreset.TYPE_POSTER}*${s}`;
        let { name: d, language: c } = this._r982f16804e2569(s);
        this._showingAll.push(new ItemTypeTableObject(new ChestItemType(true, a, String(s)), d, o, "", c));
      }
    this._allFurnis.sort(ItemTypeSelectionPreset.compareNames);
  }
  createTableView() {
    this._tableView = new TableView(this._roomEvents.windowManager, this._tableContainer, false, false);
    let e = [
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
    this._tableView.initialize(e, true, true);
    this._tableView.onRowClickedCallback = this.onListItemClicked;
  }
  onListItemClicked = __name((e) => {
    if (e != null) {
      this.selectedItem = e.chestItemType;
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
  onSearchChanged = __name((...e) => {
    if (!this._ignoreListeners) {
      this.updateFilters();
    }
  }, "onSearchChanged");
  _r982f16804e2569(e) {
    let t = `poster_${e}_name`;
    let localization = this._roomEvents.localization;
    let a = localization._r3d86b014dec240(t, "");
    return a
      ? { name: a, language: localization.getActiveLocalizationDefinition?.()?.languageCode }
      : { name: localization._r003f477508e8e2(t, t) };
  }
  _r9e166d1e3e98d2 = __name(() => {
    let e = false;
    for (let [t, r] of this._showingAll.entries()) {
      let { name: a, language: s } = this._r982f16804e2569(r.chestItemType.legacyPosterId);
      if (a !== r.localizedName || (r._rbfe288ce7df3d7 === "tr") != (s === "tr")) {
        this._showingAll[t] = new ItemTypeTableObject(r.chestItemType, a, r.displayCode, "", s);
        e = true;
      }
    }
    if (e) {
      this._r0b958e6b93af88(true);
    }
  }, "_r9e166d1e3e98d2");
  _rf895dd3dc85e72 = __name(() => {
    this.createAllFurnis();
    this._searchText = null;
    this.updateFilters();
  }, "_rf895dd3dc85e72");
  updateFilters() {
    let text = this._searchPreset.text;
    let t = text.length < 2 ? "" : text;
    if (t !== this._searchText) {
      this._searchText = t;
      this._searchTerms = t === "" ? [] : t.toLowerCase().split(" ");
      this._r4c2398cf6f7b19 = t === "" ? [] : StringUtil.toAlphaNumericLow(t, "tr").split(" ");
      this._r362de2d0c3714b =
        this._searchTerms.length === 0 ? this._allFurnis : this._allFurnis.filter((r) => this.matchesSearch(r));
      this._r0b958e6b93af88();
    }
  }
  matchesSearch(e) {
    return this._searchTerms.every((t, r) => e.matchesSubstring(t, this._r4c2398cf6f7b19[r]));
  }
  _r0b958e6b93af88(e = false) {
    let t = this._showingAll.filter((o) => this.matchesSearch(o)).sort(ItemTypeSelectionPreset.compareNames);
    let r362de2d0c3714b = this._r362de2d0c3714b;
    let a = [];
    let s = 0;
    for (let o of t) {
      for (; s < r362de2d0c3714b.length && ItemTypeSelectionPreset.compareNames(r362de2d0c3714b[s], o) <= 0;)
        a.push(r362de2d0c3714b[s++]);
      a.push(o);
    }
    for (; s < r362de2d0c3714b.length;) a.push(r362de2d0c3714b[s++]);
    if (
      e &&
      a.length === this._rc81436e08e8d97.length &&
      a.every((o, d) => o === this._rc81436e08e8d97[d] || o.identifier === this._rc81436e08e8d97[d].identifier)
    ) {
      for (let [o, d] of a.entries())
        if (d !== this._rc81436e08e8d97[o]) {
          this._tableView.updateObject(d);
        }
    } else {
      this._tableView.setObjects(a);
      this.refreshShowCount();
    }
    this._rc81436e08e8d97 = a;
  }
  static compareNames(e, t) {
    return e.localizedName.localeCompare(t.localizedName);
  }
  set selectedItem(selectedItem) {
    this._selectedItem = selectedItem;
    this.notifyListeners(selectedItem);
    if (selectedItem == null) {
      this._furniCodeInput.text = "";
      return;
    }
    let sessionDataManager = this._roomEvents.sessionDataManager;
    let r = selectedItem.isWallItem
      ? sessionDataManager.getWallItemData(selectedItem.typeId)
      : sessionDataManager.getFloorItemData(selectedItem.typeId);
    if (r == null) {
      this._selectedItem = null;
      this._furniCodeInput.text = "";
      this.notifyListeners(null);
      return;
    }
    if (selectedItem.isWallItem && r.className === ItemTypeSelectionPreset.TYPE_POSTER) {
      this._furniCodeInput.text = `${ItemTypeSelectionPreset.TYPE_POSTER}*${selectedItem.legacyPosterId}`;
      return;
    }
    this._furniCodeInput.text = r.fullName;
  }
  addListener(callback) {
    this._listeners.push(callback);
  }
  notifyListeners(chestItemType) {
    for (let t of this._listeners) t(chestItemType);
  }
  get window() {
    return this._selectionList;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._selectionList.width = e;
    this._furniCodeInput.resizeToWidth(e);
    this._searchPreset.resizeToWidth(e);
    this._showCountText.resizeToWidth(e);
    let width = this._tableContainer.width;
    let r = e;
    if (width !== r) {
      this._tableContainer.width = r;
      this._tableView.resizeHorizontally();
    }
  }
  get childPresets() {
    return [this._furniCodeInput, this._searchPreset, this._showCountText];
  }
  dispose() {
    if (this.disposed) return;
    let events = this._roomEvents.sessionDataManager.events;
    events.removeEventListener?.(SessionDataEvent._rdafd2ce947d42d, this._rf895dd3dc85e72);
    events.removeEventListener?.(SessionDataEvent._rff375bf51cf176, this._r9e166d1e3e98d2);
    this._tableView.dispose();
    this._tableView = null;
    super.dispose();
    this._selectionList.dispose();
    this._selectionList = null;
    this._allFurnis = [];
    this._showingAll = [];
    this._r362de2d0c3714b = [];
    this._rc81436e08e8d97 = [];
    this._furniCodeInput = null;
    this._searchPreset = null;
    this._tableContainer = null;
    this._selectedItem = null;
    this._showCountText = null;
    this._listeners = null;
  }
};
