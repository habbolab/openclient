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
  showLoading(networkId, t) {
    this.closeDeleteDialog();
    this._networkId = networkId;
    this.nameInput.text = t;
    this.updateName(t);
    this._linkTableView.clear();
    this.statusText.text = "${wiredlink.loading.connections}";
    this.statusText.textColor = 5592405;
    this._window.visible = true;
    this._window.activate();
  }
  showConnections(e) {
    let t = [];
    for (let r of e) t.push(new WiredLinkConnectionTableObject(this._controller, r));
    this._linkTableView.setObjects(t, true);
    this.statusText.text = "";
  }
  showError(e) {
    this.statusText.text = `\${wiredlink.error.${e | 0}}`;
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
  networkRenamed(e) {
    this.updateName(e);
    this.statusText.text = "";
  }
  onNameKeyDown = __name((...e) => {
    if (e[0].keyCode === 13) {
      this._controller.renameNetwork(this._networkId, this.nameInput.text);
    }
  }, "onNameKeyDown");
  onWindowEvent = __name((...e) => {
    let t = e[0];
    let r = e[1];
    if (t.type === WindowMouseEvent.CLICK) {
      if (r.name === "header_button_close") {
        this.hide();
        return;
      }
      if (r.name === "rename_btn") {
        this._controller.renameNetwork(this._networkId, this.nameInput.text);
      }
      if (this._deleteConfirmDialog == null && (r.name === "delete_btn" || r.name === "delete_caption")) {
        this._deleteConfirmDialog = this._windowManager.confirm(
          "${wiredlink.delete.title}",
          "${wiredlink.delete.confirm}",
          0,
          this.onDeleteConfirmed,
        );
      }
    }
  }, "onWindowEvent");
  onDeleteConfirmed = __name((...e) => {
    let t = e[1];
    this.closeDeleteDialog();
    if (t.type === WindowEvent.WINDOW_EVENT_OK) {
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
