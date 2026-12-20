var WiredLinkView = class {
  constructor(controller, windowManager) {
    this._controller = controller;
    this._windowManager = windowManager;
    this._window = windowManager.buildFromXML(
      xmlFactory(controller.assets.getAssetByName("wired_link_view_xml").content),
      1,
    );
    this._window.procedure = this.onWindowEvent;
    this._linkTableView = new TableView(windowManager, this.tableContainer, true);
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
    for (let network of this._controller.networks) this._objects.push(this.tableObject(network));
    this._objects.sort((left, right) => WiredLinkNetworkTableObject.compare(left, right));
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
  tableObject(wiredLinkNetwork) {
    return new WiredLinkNetworkTableObject(
      this._controller,
      wiredLinkNetwork,
      wiredLinkNetwork.id === this._controller.selectedNetworkId,
    );
  }
  updateNetworkRows(removedNetworkId, networks) {
    for (let i = this._objects.length - 1; i >= 0; i--)
      if (this._objects[i].identifier === removedNetworkId) {
        this._objects.splice(i, 1);
      }
    for (let network of networks) {
      let replaced = false;
      for (let i = 0; i < this._objects.length; i++)
        if (this._objects[i].identifier === network.id) {
          this._objects[i] = this.tableObject(network);
          replaced = true;
          break;
        }
      if (!replaced) {
        this._objects.push(this.tableObject(network));
      }
    }
    this._objects.sort((left, right) => WiredLinkNetworkTableObject.compare(left, right));
    this._linkTableView.setObjects(this._objects);
  }
  operationSucceeded(operation, removedNetworkId, networks) {
    this.updateNetworkRows(removedNetworkId, networks);
    if (this._connections != null) {
      if (this._connections.networkId === removedNetworkId) {
        this._connections.hide();
      }
      for (let network of networks)
        if (this._connections.networkId === network.id) {
          if (operation === WiredLinkController.RENAME) {
            this._connections.networkRenamed(network.name);
          } else {
            this._connections.updateName(network.name);
          }
        }
    }
    if (operation === WiredLinkController.CREATE)
      for (let network of networks)
        if (this.nameInput.text === network.name) {
          this.nameInput.text = "";
        }
    if (operation === WiredLinkController.SAVE) {
      this.updateReceiveLocal();
    }
    this.updateConnectionText();
    this.setStatus("");
  }
  operationFailed(errorCode, operation) {
    if (operation === WiredLinkController.SAVE) {
      this.updateReceiveLocal();
    }
    if (operation === WiredLinkController.RENAME && this._connections != null && this._connections.networkId !== "0") {
      this._connections.showError(errorCode);
      return;
    }
    if (operation === WiredLinkController.CONNECTIONS || operation === WiredLinkController.DELETE) {
      this._connections.showError(errorCode);
      return;
    }
    this.setStatus(`\${wiredlink.error.${errorCode | 0}}`);
  }
  networkDeleted(networkId) {
    this.updateNetworkRows(networkId, []);
    if (this._connections != null && this._connections.networkId === networkId) {
      this._connections.hide();
    }
    this.updateConnectionText();
    this.setStatus("${wiredlink.deleted}");
  }
  showConnectionsLoading(networkId, networkName) {
    if (this._connections == null) {
      this._connections = new WiredLinkConnectionsView(this._controller, this._windowManager);
    }
    this._connections.showLoading(networkId, networkName);
  }
  showConnections(networkId, connections) {
    this.setStatus("");
    if (this._connections != null && this._connections.networkId === networkId) {
      this._connections.showConnections(connections);
    }
  }
  setStatus(status) {
    this.statusText.text = status;
    this.statusText.visible = status.length > 0;
  }
  updateConnectionText() {
    let network = this._controller.getNetwork(this._controller.selectedNetworkId);
    this.selectedText.text =
      network == null
        ? "${wiredlink.selected.none}"
        : this._controller.localizationManager.getLocalizationWithParams(
            "wiredlink.selected",
            "",
            "name",
            network.name,
          );
  }
  onReceiveLocalChanged = __name((...args) => {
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
  onReceiveLocalInfoClosed = __name((...args) => {
    this.closeReceiveLocalDialog();
  }, "onReceiveLocalInfoClosed");
  closeReceiveLocalDialog() {
    if (this._receiveLocalInfoDialog != null) {
      this._receiveLocalInfoDialog.dispose();
    }
    this._receiveLocalInfoDialog = null;
  }
  onWindowEvent = __name((...args) => {
    let event = args[0];
    let target = args[1];
    if (event.type === WindowMouseEvent.CLICK) {
      if (target.name === "header_button_close") {
        this.hide();
        return;
      }
      switch (target.name) {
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
