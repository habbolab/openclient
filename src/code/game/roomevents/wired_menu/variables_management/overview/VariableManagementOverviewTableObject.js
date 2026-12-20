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
  getTableCell(e) {
    switch (e) {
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
  isPropertyUpdated(e, t) {
    let r = t;
    return e === VariableManagementOverviewView.LOG_COLUMN_CREATION_TIME
      ? this._element.storage.creationTime !== r.element.storage.creationTime
      : e === VariableManagementOverviewView.LOG_COLUMN_LAST_UPDATE_TIME
        ? this._element.storage.lastUpdateTime !== r.element.storage.lastUpdateTime
        : e === VariableManagementOverviewView.LOG_COLUMN_VALUE
          ? this._element.storage.value !== r.element.storage.value || this._variable.hasValue !== r.variable.hasValue
          : false;
  }
  isUpdated(e) {
    return (
      this.isPropertyUpdated(VariableManagementOverviewView.LOG_COLUMN_CREATION_TIME, e) ||
      this.isPropertyUpdated(VariableManagementOverviewView.LOG_COLUMN_LAST_UPDATE_TIME, e) ||
      this.isPropertyUpdated(VariableManagementOverviewView.LOG_COLUMN_VALUE, e)
    );
  }
  onClickUsername = __name(() => {
    this._controller.send(new GetExtendedProfileMessageComposer(this._element.entityId, true));
  }, "onClickUsername");
  onClickManage = __name(() => {
    this._controller.send(new WiredGetUserPermanentVariablesComposer(this._element.entityType, this._element.entityId));
  }, "onClickManage");
  localize(e) {
    return this.localization.getLocalization(e);
  }
  get localization() {
    return this._controller.localizationManager;
  }
};
