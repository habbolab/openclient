var WiredLinkNetworkTableObject = class WiredLinkNetworkTableObject {
  constructor(controller, network, current) {
    this._controller = controller;
    this._network = network;
    this._current = current;
  }
  static {
    __name(this, "WiredLinkNetworkTableObject");
  }
  get identifier() {
    return this._network.id;
  }
  static compare(e, t) {
    return e._network.linkedInCurrentRoom !== t._network.linkedInCurrentRoom
      ? e._network.linkedInCurrentRoom
        ? -1
        : 1
      : e._network.name.localeCompare(t._network.name) | 0;
  }
  getTableCell(e) {
    switch (e) {
      case "name":
        return new TableCell(TableCell.TYPE_TEXT, this._network.name);
      case "count":
        return new TableCell(TableCell.TYPE_TEXT, String(this._network.connectionCount));
      case "status":
        return !this._current && !this._network.linkedInCurrentRoom
          ? new TableCell(TableCell.TYPE_LINK, "${wiredlink.status.connect}", false, false, null, () =>
              this._controller.save(this._network.id, this._controller.receiveLocal),
            )
          : new TableCell(
              TableCell.TYPE_TEXT,
              this._current ? "${wiredlink.status.connected}" : "${wiredlink.status.linked_in_room}",
              false,
              false,
              null,
              null,
              false,
              null,
              this._current ? 2650950 : 5592405,
            );
      case "manage":
        return new TableCell(TableCell.TYPE_LINK, "${wiredlink.manage}", false, false, null, () =>
          this._controller.getConnections(this._network.id),
        );
    }
    return null;
  }
  isPropertyUpdated(e, value) {
    let r = TypeCast.as({ value, classType: WiredLinkNetworkTableObject });
    switch (e) {
      case "name":
        return this._network.name !== r._network.name;
      case "count":
        return this._network.connectionCount !== r._network.connectionCount;
      case "status":
        return this._network.linkedInCurrentRoom !== r._network.linkedInCurrentRoom || this._current !== r._current;
    }
    return false;
  }
  isUpdated(e) {
    return ["name", "count", "status"].some((t) => this.isPropertyUpdated(t, e));
  }
};
