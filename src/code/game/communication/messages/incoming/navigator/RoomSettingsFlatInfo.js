var RoomSettingsFlatInfo = class {
  static {
    __name(this, "RoomSettingsFlatInfo");
  }
  static DOORMODE_CLOSED = 1;
  static DOORMODE_INVISIBLE = 3;
  static DOORMODE_NOOBS_ONLY = 4;
  static DOORMODE_OPEN = 0;
  static DOORMODE_PASSWORD = 2;
  _allowFurniMoving = false;
  _doorMode = 0;
  _id = 0;
  _ownerName = "";
  _type = "";
  _name = "";
  _description = "";
  _showOwnerName = false;
  _allowTrading = false;
  _categoryAlertKey = false;
  _password = "";
  get allowFurniMoving() {
    return this._allowFurniMoving;
  }
  set allowFurniMoving(allowFurniMoving) {
    this._allowFurniMoving = allowFurniMoving;
  }
  get doorMode() {
    return this._doorMode;
  }
  set doorMode(doorMode) {
    this._doorMode = doorMode;
  }
  get id() {
    return this._id;
  }
  set id(id) {
    this._id = id;
  }
  get ownerName() {
    return this._ownerName;
  }
  set ownerName(ownerName) {
    this._ownerName = ownerName;
  }
  get type() {
    return this._type;
  }
  set type(type) {
    this._type = type;
  }
  get name() {
    return this._name;
  }
  set name(name) {
    this._name = name;
  }
  get description() {
    return this._description;
  }
  set description(description) {
    this._description = description;
  }
  get showOwnerName() {
    return this._showOwnerName;
  }
  set showOwnerName(showOwnerName) {
    this._showOwnerName = showOwnerName;
  }
  get allowTrading() {
    return this._allowTrading;
  }
  set allowTrading(allowTrading) {
    this._allowTrading = allowTrading;
  }
  get categoryAlertKey() {
    return this._categoryAlertKey;
  }
  set categoryAlertKey(categoryAlertKey) {
    this._categoryAlertKey = categoryAlertKey;
  }
  get password() {
    return this._password;
  }
  set password(password) {
    this._password = password;
  }
};
