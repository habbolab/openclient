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
  static compare(first, second) {
    return first._network.linkedInCurrentRoom !== second._network.linkedInCurrentRoom
      ? first._network.linkedInCurrentRoom
        ? -1
        : 1
      : first._network.name.localeCompare(second._network.name) | 0;
  }
  getTableCell(column) {
    switch (column) {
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
  isPropertyUpdated(column, value) {
    let other = TypeCast.as({ value, classType: WiredLinkNetworkTableObject });
    switch (column) {
      case "name":
        return this._network.name !== other._network.name;
      case "count":
        return this._network.connectionCount !== other._network.connectionCount;
      case "status":
        return (
          this._network.linkedInCurrentRoom !== other._network.linkedInCurrentRoom || this._current !== other._current
        );
    }
    return false;
  }
  isUpdated(other) {
    return ["name", "count", "status"].some((column) => this.isPropertyUpdated(column, other));
  }
};
