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
  _furniCodeInput;
  _searchPreset;
  _tableContainer;
  _tableView = null;
  _showCountText;
  _selectedItem = null;
  _ignoreListeners = false;
  _showingAll = false;
  _listeners = [];
  constructor(e, t, r) {
    super(e, t, r);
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
    this.refreshShowCount();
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
    let e = this._roomEvents.sessionDataManager;
    let t = e.getAllFloorItemDatas();
    let r = e.getAllWallItemDatas();
    for (let s of t) {
      let o = s.fullName;
      if (o === "") continue;
      let d = s.localizedName;
      if (d === "") {
        d = o;
      }
      this._allFurnis.push(new ItemTypeTableObject(new ChestItemType(false, s.id, null), d, o));
    }
    let a = -1;
    for (let s of r) {
      if (s.fullName === "") continue;
      if (s.className === ItemTypeSelectionPreset.TYPE_POSTER) {
        a = s.id;
        continue;
      }
      let o = s.localizedName;
      if (o === "") {
        o = s.fullName;
      }
      this._allFurnis.push(new ItemTypeTableObject(new ChestItemType(true, s.id, null), o, s.fullName));
    }
    if (a !== -1)
      for (let s of ItemTypeSelectionPreset.POSTER_IDS) {
        let o = `${ItemTypeSelectionPreset.TYPE_POSTER}*${s}`;
        let d = `poster_${s}_name`;
        let c = this._roomEvents.localization.getLocalization(d, d);
        this._allFurnis.push(new ItemTypeTableObject(new ChestItemType(true, a, String(s)), c, o));
      }
    this._allFurnis.sort((s, o) => s.localizedName.localeCompare(o.localizedName));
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
    this._tableView.setObjects(this._allFurnis);
    this._showingAll = true;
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
    let e = this._roomEvents.sessionDataManager;
    return this._selectedItem.isWallItem
      ? e.getWallItemData(this._selectedItem.typeId)
      : e.getFloorItemData(this._selectedItem.typeId);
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
  updateFilters() {
    let e;
    let t = this._searchPreset.text.toLowerCase();
    if (t.length < 2) {
      if (this._showingAll) return;
      e = this._allFurnis;
      this._showingAll = true;
    } else {
      let r = t.split(" ");
      e = [];
      e: for (let a of this._allFurnis) {
        for (let s of r) if (!a.matchesSubstring(s)) continue e;
        e.push(a);
      }
      this._showingAll = false;
    }
    this._tableView.setObjects(e);
    this.refreshShowCount();
  }
  set selectedItem(e) {
    this._selectedItem = e;
    this.notifyListeners(e);
    if (e == null) {
      this._furniCodeInput.text = "";
      return;
    }
    let t = this._roomEvents.sessionDataManager;
    let r = e.isWallItem ? t.getWallItemData(e.typeId) : t.getFloorItemData(e.typeId);
    if (r == null) {
      this._selectedItem = null;
      this._furniCodeInput.text = "";
      this.notifyListeners(null);
      return;
    }
    if (e.isWallItem && r.className === ItemTypeSelectionPreset.TYPE_POSTER) {
      this._furniCodeInput.text = `${ItemTypeSelectionPreset.TYPE_POSTER}*${e.legacyPosterId}`;
      return;
    }
    this._furniCodeInput.text = r.fullName;
  }
  addListener(e) {
    this._listeners.push(e);
  }
  notifyListeners(e) {
    for (let t of this._listeners) t(e);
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
    let t = this._tableContainer.width;
    let r = e;
    if (t !== r) {
      this._tableContainer.width = r;
      this._tableView.resizeHorizontally();
    }
  }
  get childPresets() {
    return [this._furniCodeInput, this._searchPreset, this._showCountText];
  }
  dispose() {
    if (!this.disposed) {
      this._tableView.dispose();
      this._tableView = null;
      super.dispose();
      this._selectionList.dispose();
      this._selectionList = null;
      this._allFurnis = null;
      this._furniCodeInput = null;
      this._searchPreset = null;
      this._tableContainer = null;
      this._selectedItem = null;
      this._showCountText = null;
      this._listeners = null;
    }
  }
};
