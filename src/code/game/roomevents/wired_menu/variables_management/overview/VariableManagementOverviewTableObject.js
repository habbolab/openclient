var VariableManagementOverviewTableObject = class {
  constructor(controller, element, variable) {
    this._controller = controller;
    this._element = element;
    this._variable = variable;
  }
  static {
    __name(this, "VariableManagementOverviewTableObject");
  }
  get identifier() {
    return `${this._element.entityType}-${this._element.entityId}`;
  }
  get element() {
    return this._element;
  }
  get variable() {
    return this._variable;
  }
  getTableCell(columnId) {
    switch (columnId) {
      case VariableManagementOverviewView.LOG_COLUMN_USERTYPE:
        return new TableCell(
          TableCell.TYPE_TEXT,
          this.localize(`wiredfurni.params.usertype.${this._element.entityType}`),
        );
      case VariableManagementOverviewView.LOG_COLUMN_NAME:
        return this._element.entityType === RoomObjectTypeEnum.OBJECT_TYPE_USER
          ? new TableCell(TableCell.TYPE_LINK, this._element.entityName, false, true, null, this.onClickUsername)
          : new TableCell(TableCell.TYPE_TEXT, this._element.entityName, false, true);
      case VariableManagementOverviewView.LOG_COLUMN_CREATION_TIME:
        return new TableCell(TableCell.TYPE_TEXT, this._element.storage.creationTimeStr, false, true);
      case VariableManagementOverviewView.LOG_COLUMN_LAST_UPDATE_TIME:
        return new TableCell(TableCell.TYPE_TEXT, this._element.storage.lastUpdateTimeStr, false, true);
      case VariableManagementOverviewView.LOG_COLUMN_VALUE:
        return VariableValueTableObject.createVariableValueCell(
          this._variable,
          this._element.storage.value,
          this.localization,
          false,
          false,
        );
      case VariableManagementOverviewView.LOG_COLUMN_MANAGE:
        return new TableCell(
          TableCell.TYPE_LINK,
          this.localize("wiredmenu.variable_management.manage"),
          false,
          false,
          null,
          this.onClickManage,
        );
      default:
        return new TableCell(TableCell.TYPE_TEXT, "");
    }
  }
  isPropertyUpdated(columnId, tableObject) {
    let otherObject = tableObject;
    return columnId === VariableManagementOverviewView.LOG_COLUMN_CREATION_TIME
      ? this._element.storage.creationTime !== otherObject.element.storage.creationTime
      : columnId === VariableManagementOverviewView.LOG_COLUMN_LAST_UPDATE_TIME
        ? this._element.storage.lastUpdateTime !== otherObject.element.storage.lastUpdateTime
        : columnId === VariableManagementOverviewView.LOG_COLUMN_VALUE
          ? this._element.storage.value !== otherObject.element.storage.value ||
            this._variable.hasValue !== otherObject.variable.hasValue
          : false;
  }
  isUpdated(tableObject) {
    return (
      this.isPropertyUpdated(VariableManagementOverviewView.LOG_COLUMN_CREATION_TIME, tableObject) ||
      this.isPropertyUpdated(VariableManagementOverviewView.LOG_COLUMN_LAST_UPDATE_TIME, tableObject) ||
      this.isPropertyUpdated(VariableManagementOverviewView.LOG_COLUMN_VALUE, tableObject)
    );
  }
  onClickUsername = __name(() => {
    this._controller.send(new GetExtendedProfileMessageComposer(this._element.entityId, true));
  }, "onClickUsername");
  onClickManage = __name(() => {
    this._controller.send(new WiredGetUserPermanentVariablesComposer(this._element.entityType, this._element.entityId));
  }, "onClickManage");
  localize(key) {
    return this.localization.getLocalization(key);
  }
  get localization() {
    return this._controller.localizationManager;
  }
};
