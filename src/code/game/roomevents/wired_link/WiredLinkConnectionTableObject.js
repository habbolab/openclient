var WiredLinkConnectionTableObject = class WiredLinkConnectionTableObject {
  constructor(controller, connection) {
    this._controller = controller;
    this._connection = connection;
  }
  static {
    __name(this, "WiredLinkConnectionTableObject");
  }
  get identifier() {
    return `${this._connection.roomId}:${this._connection.furniId}`;
  }
  getTableCell(column) {
    switch (column) {
      case "room":
        return new TableCell(TableCell.TYPE_TEXT, this._connection.roomName, false, true, this._connection.roomName);
      case "room_id":
        return new TableCell(TableCell.TYPE_TEXT, String(this._connection.roomId));
      case "furni":
        return new TableCell(TableCell.TYPE_TEXT, String(this._connection.furniId));
      case "receive_local":
        return new TableCell(
          TableCell.TYPE_TEXT,
          this._connection.receiveLocal ? "${wiredlink.receive_local.yes}" : "${wiredlink.receive_local.no}",
        );
      case "visit":
        return new TableCell(TableCell.TYPE_LINK, "${wiredlink.visit_room}", false, false, null, () =>
          this._controller.visitRoom(this._connection.roomId),
        );
    }
    return null;
  }
  isPropertyUpdated(column, value) {
    let other = TypeCast.as({ value, classType: WiredLinkConnectionTableObject });
    switch (column) {
      case "room":
        return this._connection.roomName !== other._connection.roomName;
      case "room_id":
        return this._connection.roomId !== other._connection.roomId;
      case "furni":
        return this._connection.furniId !== other._connection.furniId;
      case "receive_local":
        return this._connection.receiveLocal !== other._connection.receiveLocal;
      case "visit":
        return this._connection.roomId !== other._connection.roomId;
    }
    return false;
  }
  isUpdated(other) {
    return ["room", "room_id", "furni", "receive_local", "visit"].some((column) =>
      this.isPropertyUpdated(column, other),
    );
  }
};
