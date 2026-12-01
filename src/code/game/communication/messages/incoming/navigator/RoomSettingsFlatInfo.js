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
  set allowFurniMoving(e) {
    this._allowFurniMoving = e;
  }
  get doorMode() {
    return this._doorMode;
  }
  set doorMode(e) {
    this._doorMode = e;
  }
  get id() {
    return this._id;
  }
  set id(e) {
    this._id = e;
  }
  get ownerName() {
    return this._ownerName;
  }
  set ownerName(e) {
    this._ownerName = e;
  }
  get type() {
    return this._type;
  }
  set type(e) {
    this._type = e;
  }
  get name() {
    return this._name;
  }
  set name(e) {
    this._name = e;
  }
  get description() {
    return this._description;
  }
  set description(e) {
    this._description = e;
  }
  get showOwnerName() {
    return this._showOwnerName;
  }
  set showOwnerName(e) {
    this._showOwnerName = e;
  }
  get allowTrading() {
    return this._allowTrading;
  }
  set allowTrading(e) {
    this._allowTrading = e;
  }
  get categoryAlertKey() {
    return this._categoryAlertKey;
  }
  set categoryAlertKey(e) {
    this._categoryAlertKey = e;
  }
  get password() {
    return this._password;
  }
  set password(e) {
    this._password = e;
  }
};
