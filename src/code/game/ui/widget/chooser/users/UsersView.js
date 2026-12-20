var UsersView = class UsersView {
  constructor(widget, title) {
    this._widget = widget;
    this._title = title;
  }
  static {
    __name(this, "UsersView");
  }
  static COLUMN_USER_NAME = "name";
  static COLUMN_TYPE = "type";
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
    this.populateWithFilters();
  }
  createWindow() {
    let newUserChooserView = this._widget.assets?.getAssetByName("new_user_chooser_view");
    if (newUserChooserView?.content != null) {
      this._window = this._widget.windowManager?.buildFromXML(newUserChooserView.content);
      if (this._window != null) {
        this._window.caption = this._title;
        this.createTable();
        this.closeButton?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
        this.searchTextInput?.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onSearchChanged);
        this.typeDropdown?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onTypeChanged);
        this.clearButton?.addEventListener(WindowMouseEvent.CLICK, this.onClearClicked);
        if (this._window.parent != null) {
          this._window.x = this._window.parent.width - this._window.width - 10;
          this._window.y = 10;
        }
      }
    }
  }
  onClearClicked = __name((event) => {
    if (!(this._ignoreListeners || this.searchTextInput == null)) {
      this.searchTextInput.text = "";
      this.onSearchChanged(null);
    }
  }, "onClearClicked");
  onTypeChanged = __name((event) => {
    if (!this._ignoreListeners) {
      this.populateWithFilters();
    }
  }, "onTypeChanged");
  onSearchChanged = __name((event) => {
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
    let searchText = (this.searchTextInput?.text ?? "").toLowerCase();
    let selectedType = this.typeDropdown?.selection ?? 0;
    if (selectedType === 3) {
      selectedType = 4;
    }
    let filteredItems = [];
    for (let item of this._widget.items ?? [])
      if (!(
        (searchText.length > 0 && item.lowerCaseName.indexOf(searchText) === -1) ||
        (selectedType > 0 && item.type !== selectedType)
      )) {
        filteredItems.push(item);
      }
    this.populate(filteredItems);
    if (this.amountIndicator != null) {
      this.amountIndicator.text =
        this._widget.localizations?.getLocalizationWithParams(
          "new_user_chooser.amount_indicator",
          "",
          "amount",
          filteredItems.length.toString(),
        ) ?? "";
    }
  }
  populate(items) {
    let tableObjects = [];
    for (let item of items) tableObjects.push(new UsersChooserTableObject(item));
    this._tableView?.setObjects(tableObjects);
  }
  createTable() {
    let tableViewContainer = this.tableViewContainer;
    if (tableViewContainer == null || this._widget.windowManager == null) return;
    this._tableView = new TableView(this._widget.windowManager, tableViewContainer, true);
    let columns = [
      new TableColumn(
        UsersView.COLUMN_USER_NAME,
        this.localize("new_user_chooser.col.name"),
        0.65,
        TextFieldAutoSize.LEFT,
      ),
      new TableColumn(UsersView.COLUMN_TYPE, this.localize("new_user_chooser.col.type"), 0.35, TextFieldAutoSize.LEFT),
    ];
    this._tableView.initialize(columns, true, true);
    this._tableView.onRowClickedCallback = this.onListItemClicked;
    this._tableView.onRowHoveredCallback = (event) => {
      this._widget.itemHoverCallback?.(this, event?.chooserItem ?? null);
    };
  }
  hideWindow() {
    if (this._window != null) {
      this._tableView?.dispose();
      this._tableView = null;
      this._window.dispose();
      this._window = null;
    }
  }
  onListItemClicked = __name((event) => {
    let chooserItem = event?.chooserItem ?? null;
    if (chooserItem != null) {
      this._widget.choose(chooserItem.id, chooserItem.category);
    }
  }, "onListItemClicked");
  onClose = __name((event) => {
    this.hideWindow();
  }, "onClose");
  localize(key) {
    return this._widget.localizations?.getLocalization(key, key) ?? key;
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
  get typeDropdown() {
    return this._window?.findChildByName("type_dropdown");
  }
  get clearButton() {
    return this._window?.findChildByName("clear_button");
  }
  get amountIndicator() {
    return this._window?.findChildByName("amount_indicator");
  }
};
