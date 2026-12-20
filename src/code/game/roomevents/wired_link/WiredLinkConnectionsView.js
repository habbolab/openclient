var WiredLinkConnectionsView = class {
  constructor(controller, windowManager) {
    this._controller = controller;
    this._windowManager = windowManager;
    this._window = windowManager.buildFromXML(
      xmlFactory(controller.assets.getAssetByName("wired_link_connections_view_xml").content),
      1,
    );
    this._window.procedure = this.onWindowEvent;
    this.nameInput.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onNameKeyDown);
    this._linkTableView = new TableView(windowManager, this.tableContainer, true);
    this._linkTableView.initialize(
      [
        new TableColumn("room", "${wiredlink.column.room}", 0.28, "left"),
        new TableColumn("room_id", "${wiredlink.column.room_id}", 0.2),
        new TableColumn("furni", "${wiredlink.column.furni}", 0.2),
        new TableColumn("receive_local", "${wiredlink.column.receive_local}", 0.2),
        new TableColumn("visit", "", 0.12),
      ],
      true,
      false,
    );
    this.tableEmptyText.visible = false;
    this._window.center();
  }
  static {
    __name(this, "WiredLinkConnectionsView");
  }
  _window;
  _linkTableView;
  _networkId = "0";
  _networkName = "";
  _deleteConfirmDialog = null;
  _disposed = false;
  showLoading(networkId, networkName) {
    this.closeDeleteDialog();
    this._networkId = networkId;
    this.nameInput.text = networkName;
    this.updateName(networkName);
    this._linkTableView.clear();
    this.statusText.text = "${wiredlink.loading.connections}";
    this.statusText.textColor = 5592405;
    this._window.visible = true;
    this._window.activate();
  }
  showConnections(connections) {
    let tableObjects = [];
    for (let connection of connections)
      tableObjects.push(new WiredLinkConnectionTableObject(this._controller, connection));
    this._linkTableView.setObjects(tableObjects, true);
    this.statusText.text = "";
  }
  showError(errorCode) {
    this.statusText.text = `\${wiredlink.error.${errorCode | 0}}`;
    this.statusText.textColor = 11351092;
  }
  updateName(networkName) {
    if (this.nameInput.text === this._networkName) {
      this.nameInput.text = networkName;
    }
    this._networkName = networkName;
    this._window.caption = this._controller.localizationManager.getLocalizationWithParams(
      "wiredlink.connections.title",
      "",
      "name",
      networkName,
    );
  }
  networkRenamed(networkName) {
    this.updateName(networkName);
    this.statusText.text = "";
  }
  onNameKeyDown = __name((...args) => {
    if (args[0].keyCode === 13) {
      this._controller.renameNetwork(this._networkId, this.nameInput.text);
    }
  }, "onNameKeyDown");
  onWindowEvent = __name((...args) => {
    let event = args[0];
    let target = args[1];
    if (event.type === WindowMouseEvent.CLICK) {
      if (target.name === "header_button_close") {
        this.hide();
        return;
      }
      if (target.name === "rename_btn") {
        this._controller.renameNetwork(this._networkId, this.nameInput.text);
      }
      if (this._deleteConfirmDialog == null && (target.name === "delete_btn" || target.name === "delete_caption")) {
        this._deleteConfirmDialog = this._windowManager.confirm(
          "${wiredlink.delete.title}",
          "${wiredlink.delete.confirm}",
          0,
          this.onDeleteConfirmed,
        );
      }
    }
  }, "onWindowEvent");
  onDeleteConfirmed = __name((...args) => {
    let event = args[1];
    this.closeDeleteDialog();
    if (event.type === WindowEvent.WINDOW_EVENT_OK) {
      this._controller.deleteNetwork(this._networkId);
    }
  }, "onDeleteConfirmed");
  closeDeleteDialog() {
    if (this._deleteConfirmDialog != null) {
      this._deleteConfirmDialog.dispose();
    }
    this._deleteConfirmDialog = null;
  }
  hide() {
    this.closeDeleteDialog();
    this._window.visible = false;
    this._networkId = "0";
  }
  get networkId() {
    return this._networkId;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.closeDeleteDialog();
      this._linkTableView.dispose();
      this.nameInput.removeEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onNameKeyDown);
      this._window.procedure = null;
      this._window.dispose();
      this._linkTableView = this._controller = this._windowManager = this._window = null;
    }
  }
  get tableContainer() {
    return this._window.findChildByName("connections_table");
  }
  get tableEmptyText() {
    return this.tableContainer.findChildByName("nothing_to_display_text");
  }
  get statusText() {
    return this._window.findChildByName("status_text");
  }
  get nameInput() {
    return this._window.findChildByName("network_name");
  }
};
