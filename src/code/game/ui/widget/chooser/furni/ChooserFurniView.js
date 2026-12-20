var ChooserFurniView = class ChooserFurniView {
  constructor(widget, title) {
    this._widget = widget;
    this._title = title;
  }
  static {
    __name(this, "FurniView");
  }
  static COLUMN_FURNI_NAME = "name";
  static COLUMN_FURNI_OWNER = "owner";
  static COLUMN_ID = "id";
  _tableView = null;
  _window = null;
  _ignoreListeners = false;
  dispose() {
    this.hideWindow();
  }
  isOpen() {
    return this._window != null && this._window.visible;
  }
  clearHover() {
    this._tableView?.onHover(null);
  }
  onItemsChanged() {
    if (this._window == null) {
      this.createWindow();
    }
    this.constructOwners();
    this.populateWithFilters();
  }
  createWindow() {
    let assetByName = this._widget.assets?.getAssetByName("new_furni_chooser_view");
    if (assetByName?.content != null) {
      this._window = this._widget.windowManager?.buildFromXML(assetByName.content);
      if (this._window != null) {
        this._window.caption = this._title;
        this.createTable();
        this.closeButton?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
        this.searchTextInput?.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onSearchChanged);
        this.usernameDropDown?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onUsernameChanged);
        this.clearButton?.addEventListener(WindowMouseEvent.CLICK, this.onClearClicked);
        if (this._window.parent != null) {
          this._window.x = this._window.parent.width - this._window.width - 10;
          this._window.y = 10;
        }
      }
    }
  }
  onClearClicked = __name((e) => {
    if (!(this._ignoreListeners || this.searchTextInput == null)) {
      this.searchTextInput.text = "";
      this.onSearchChanged(null);
    }
  }, "onClearClicked");
  onUsernameChanged = __name((e) => {
    if (!this._ignoreListeners) {
      this.populateWithFilters();
    }
  }, "onUsernameChanged");
  onSearchChanged = __name((e) => {
    if (this._ignoreListeners || this.searchTextInput == null) return;
    let text = this.searchTextInput.text ?? "";
    if (this.clearButton != null) {
      this.clearButton.visible = text.length > 0;
    }
    if (this.textPlaceholder != null) {
      this.textPlaceholder.visible = text.length === 0;
    }
    this.populateWithFilters();
  }, "onSearchChanged");
  populateWithFilters() {
    let e = (this.searchTextInput?.text ?? "").toLowerCase().split(" ");
    let selection = this.usernameDropDown?.selection ?? 0;
    let r = this.usernameDropDown?.enumerateSelection() ?? [];
    let a = selection > 0 ? String(r[selection]) : null;
    let s = [];
    e: for (let o of this._widget.items ?? []) {
      for (let d of e) if (o.lowerCaseName.indexOf(d) === -1) continue e;
      if (!(a != null && o.owner !== a)) {
        s.push(o);
      }
    }
    this.populate(s);
    if (this.amountIndicator != null) {
      this.amountIndicator.text =
        this._widget.localizations?.getLocalizationWithParams(
          "new_furni_chooser.amount_indicator",
          "",
          "amount",
          s.length.toString(),
        ) ?? "";
    }
  }
  constructOwners() {
    let usernameDropDown = this.usernameDropDown;
    if (usernameDropDown == null) return;
    this._ignoreListeners = true;
    let t = new Set();
    let r = [];
    r.push(this.localize("new_furni_chooser.owner_selector.default"));
    for (let s of this._widget.items ?? [])
      if (!t.has(s.owner)) {
        r.push(s.owner ?? "");
        t.add(s.owner);
      }
    let a = usernameDropDown.enumerateSelection();
    if (
      usernameDropDown.numMenuItems !== r.length ||
      (usernameDropDown.numMenuItems === 1 && String(a[0] ?? "") === "")
    ) {
      usernameDropDown.populate(r);
      usernameDropDown.selection = 0;
      if (r.length <= 2) {
        usernameDropDown.disable();
        usernameDropDown.blend = 0.5;
      } else {
        usernameDropDown.enable();
        usernameDropDown.blend = 1;
      }
    }
    this._ignoreListeners = false;
  }
  populate(e) {
    let t = [];
    for (let r of e) t.push(new FurniChooserTableObject(r));
    this._tableView?.setObjects(t);
  }
  createTable() {
    let tableViewContainer = this.tableViewContainer;
    if (tableViewContainer == null || this._widget.windowManager == null) return;
    this._tableView = new TableView(this._widget.windowManager, tableViewContainer, true);
    let t = [
      new TableColumn(
        ChooserFurniView.COLUMN_FURNI_NAME,
        this.localize("new_furni_chooser.col.name"),
        0.5,
        TextFieldAutoSize.LEFT,
      ),
      new TableColumn(
        ChooserFurniView.COLUMN_FURNI_OWNER,
        this.localize("new_furni_chooser.col.owner"),
        0.25,
        TextFieldAutoSize.LEFT,
      ),
      new TableColumn(
        ChooserFurniView.COLUMN_ID,
        this.localize("new_furni_chooser.col.id"),
        0.25,
        TextFieldAutoSize.LEFT,
      ),
    ];
    this._tableView.initialize(t, true, true);
    this._tableView.onRowClickedCallback = this.onListItemClicked;
    this._tableView.onRowHoveredCallback = (event) => {
      this._widget.itemHoverCallback?.(this, event?.chooserItem ?? null);
    };
  }
  hideWindow() {
    this._widget.clearHighlight();
    if (this._window != null) {
      this._tableView?.dispose();
      this._tableView = null;
      this._window.dispose();
      this._window = null;
    }
  }
  onListItemClicked = __name((e) => {
    let chooserItem = e?.chooserItem ?? null;
    if (chooserItem != null) {
      this._widget.choose(chooserItem.id, chooserItem.category);
    }
  }, "onListItemClicked");
  onClose = __name((e) => {
    this.hideWindow();
  }, "onClose");
  localize(e) {
    return this._widget.localizations?.getLocalization(e, e) ?? e;
  }
  get closeButton() {
    return this._window?.findChildByTag("close") ?? null;
  }
  get tableViewContainer() {
    return this._window?.findChildByName("table_container");
  }
  get textPlaceholder() {
    return this._window?.findChildByName("search_placeholder");
  }
  get searchTextInput() {
    return this._window?.findChildByName("text_input");
  }
  get usernameDropDown() {
    return this._window?.findChildByName("username_dropdown");
  }
  get clearButton() {
    return this._window?.findChildByName("clear_button");
  }
  get amountIndicator() {
    return this._window?.findChildByName("amount_indicator");
  }
};
