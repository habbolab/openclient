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
  getTableCell(e) {
    switch (e) {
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
  isPropertyUpdated(e, value) {
    let r = TypeCast.as({ value, classType: WiredLinkConnectionTableObject });
    switch (e) {
      case "room":
        return this._connection.roomName !== r._connection.roomName;
      case "room_id":
        return this._connection.roomId !== r._connection.roomId;
      case "furni":
        return this._connection.furniId !== r._connection.furniId;
      case "receive_local":
        return this._connection.receiveLocal !== r._connection.receiveLocal;
      case "visit":
        return this._connection.roomId !== r._connection.roomId;
    }
    return false;
  }
  isUpdated(e) {
    return ["room", "room_id", "furni", "receive_local", "visit"].some((t) => this.isPropertyUpdated(t, e));
  }
};
