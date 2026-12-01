var WiredLinkView = class {
  constructor(e, t) {
    this._controller = e;
    this._windowManager = t;
    this._window = t.buildFromXML(xmlFactory(e.assets.getAssetByName("wired_link_view_xml").content), 1);
    this._window.procedure = this.onWindowEvent;
    this._linkTableView = new TableView(t, this.tableContainer, true);
    this._linkTableView.initialize(
      [
        new TableColumn("name", "${wiredlink.column.name}", 0.44, "left"),
        new TableColumn("count", "${wiredlink.column.count}", 0.22),
        new TableColumn("status", "${wiredlink.column.status}", 0.21),
        new TableColumn("manage", "", 0.13),
      ],
      true,
      true,
    );
    this.receiveCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onReceiveLocalChanged);
    this.receiveCheckbox.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onReceiveLocalChanged);
    this.tableEmptyText.visible = false;
    this._window.center();
  }
  static {
    __name(this, "WiredLinkView");
  }
  _window;
  _linkTableView;
  _connections = null;
  _receiveLocalInfoDialog = null;
  _objects = [];
  _disposed = false;
  showConfiguration() {
    this.closeReceiveLocalDialog();
    this._objects.length = 0;
    for (let e of this._controller.networks) this._objects.push(this.tableObject(e));
    this._objects.sort((e, t) => WiredLinkNetworkTableObject.compare(e, t));
    this._linkTableView.setObjects(this._objects, true);
    this.updateReceiveLocal();
    this.updateConnectionText();
    this.nameInput.text = "";
    this.setStatus("");
    if (this._connections != null) {
      this._connections.hide();
    }
    this._window.visible = true;
    this._window.activate();
  }
  updateReceiveLocal() {
    if (this._controller.receiveLocal) {
      this.receiveCheckbox.select();
    } else {
      this.receiveCheckbox.unselect();
    }
  }
  tableObject(e) {
    return new WiredLinkNetworkTableObject(this._controller, e, e.id === this._controller.selectedNetworkId);
  }
  updateNetworkRows(e, t) {
    for (let r = this._objects.length - 1; r >= 0; r--)
      if (this._objects[r].identifier === e) {
        this._objects.splice(r, 1);
      }
    for (let r of t) {
      let a = false;
      for (let s = 0; s < this._objects.length; s++)
        if (this._objects[s].identifier === r.id) {
          this._objects[s] = this.tableObject(r);
          a = true;
          break;
        }
      if (!a) {
        this._objects.push(this.tableObject(r));
      }
    }
    this._objects.sort((r, a) => WiredLinkNetworkTableObject.compare(r, a));
    this._linkTableView.setObjects(this._objects);
  }
  operationSucceeded(e, t, r) {
    this.updateNetworkRows(t, r);
    if (this._connections != null) {
      if (this._connections.networkId === t) {
        this._connections.hide();
      }
      for (let a of r)
        if (this._connections.networkId === a.id) {
          if (e === WiredLinkController.RENAME) {
            this._connections.networkRenamed(a.name);
          } else {
            this._connections.updateName(a.name);
          }
        }
    }
    if (e === WiredLinkController.CREATE)
      for (let a of r)
        if (this.nameInput.text === a.name) {
          this.nameInput.text = "";
        }
    if (e === WiredLinkController.SAVE) {
      this.updateReceiveLocal();
    }
    this.updateConnectionText();
    this.setStatus("");
  }
  operationFailed(e, t) {
    if (t === WiredLinkController.SAVE) {
      this.updateReceiveLocal();
    }
    if (t === WiredLinkController.RENAME && this._connections != null && this._connections.networkId !== "0") {
      this._connections.showError(e);
      return;
    }
    if (t === WiredLinkController.CONNECTIONS || t === WiredLinkController.DELETE) {
      this._connections.showError(e);
      return;
    }
    this.setStatus(`\${wiredlink.error.${e | 0}}`);
  }
  networkDeleted(e) {
    this.updateNetworkRows(e, []);
    if (this._connections != null && this._connections.networkId === e) {
      this._connections.hide();
    }
    this.updateConnectionText();
    this.setStatus("${wiredlink.deleted}");
  }
  showConnectionsLoading(e, t) {
    if (this._connections == null) {
      this._connections = new WiredLinkConnectionsView(this._controller, this._windowManager);
    }
    this._connections.showLoading(e, t);
  }
  showConnections(e, t) {
    this.setStatus("");
    if (this._connections != null && this._connections.networkId === e) {
      this._connections.showConnections(t);
    }
  }
  setStatus(e) {
    this.statusText.text = e;
    this.statusText.visible = e.length > 0;
  }
  updateConnectionText() {
    let e = this._controller.getNetwork(this._controller.selectedNetworkId);
    this.selectedText.text =
      e == null
        ? "${wiredlink.selected.none}"
        : this._controller.localizationManager.getLocalizationWithParams("wiredlink.selected", "", "name", e.name);
  }
  onReceiveLocalChanged = __name((...e) => {
    if (this.receiveCheckbox.isSelected !== this._controller.receiveLocal) {
      this._controller.setReceiveLocal(this.receiveCheckbox.isSelected);
    }
  }, "onReceiveLocalChanged");
  showReceiveLocalInfo() {
    if (this._receiveLocalInfoDialog == null) {
      this._receiveLocalInfoDialog = this._windowManager.alert(
        "${wiredlink.receive.local.title}",
        "${wiredlink.receive.local.info}",
        0,
        this.onReceiveLocalInfoClosed,
      );
    }
  }
  onReceiveLocalInfoClosed = __name((...e) => {
    this.closeReceiveLocalDialog();
  }, "onReceiveLocalInfoClosed");
  closeReceiveLocalDialog() {
    if (this._receiveLocalInfoDialog != null) {
      this._receiveLocalInfoDialog.dispose();
    }
    this._receiveLocalInfoDialog = null;
  }
  onWindowEvent = __name((...e) => {
    let t = e[0];
    let r = e[1];
    if (t.type === WindowMouseEvent.CLICK) {
      if (r.name === "header_button_close") {
        this.hide();
        return;
      }
      switch (r.name) {
        case "create_btn":
          this._controller.createNetwork(this.nameInput.text);
          break;
        case "clear_btn":
        case "clear_caption":
          this._controller.save("0", this._controller.receiveLocal);
          break;
        case "receive_label_region":
        case "receive_label":
          if (this.receiveCheckbox.isSelected) {
            this.receiveCheckbox.unselect();
          } else {
            this.receiveCheckbox.select();
          }
          break;
      }
    }
  }, "onWindowEvent");
  hide() {
    this.closeReceiveLocalDialog();
    if (this._connections != null) {
      this._connections.hide();
    }
    this._window.visible = false;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.closeReceiveLocalDialog();
      this.receiveCheckbox.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onReceiveLocalChanged);
      this.receiveCheckbox.removeEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onReceiveLocalChanged);
      this._linkTableView.dispose();
      if (this._connections != null) {
        this._connections.dispose();
      }
      this._window.procedure = null;
      this._window.dispose();
      this._linkTableView = this._window = this._objects = this._controller = this._windowManager = null;
      this._connections = null;
    }
  }
  get tableContainer() {
    return this._window.findChildByName("table_view");
  }
  get selectedText() {
    return this._window.findChildByName("selected_text");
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
  get receiveCheckbox() {
    return this._window.findChildByName("receive_local");
  }
};
