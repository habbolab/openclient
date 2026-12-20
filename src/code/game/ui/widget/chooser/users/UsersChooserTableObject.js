var UsersChooserTableObject = class {
  constructor(chooserItem) {
    this._chooserItem = chooserItem;
  }
  static {
    __name(this, "UsersChooserTableObject");
  }
  get chooserItem() {
    return this._chooserItem;
  }
  get identifier() {
    return `${this._chooserItem.type}-${this._chooserItem.id}`;
  }
  getTableCell(columnName) {
    switch (columnName) {
      case UsersView.COLUMN_USER_NAME:
        return new TableCell(TableCell.TYPE_TEXT, this._chooserItem.name, false, true);
      case UsersView.COLUMN_TYPE:
        return new TableCell(TableCell.TYPE_TEXT, `\${new_user_chooser.usertype.${this._chooserItem.type}}`);
      default:
        return new TableCell(TableCell.TYPE_TEXT, "");
    }
  }
  isPropertyUpdated(columnIndex, value) {
    return false;
  }
  isUpdated(other) {
    return false;
  }
};
