var GenericNotificationItemData = class {
  static {
    __name(this, "GenericNotificationItemData");
  }
  _title = "";
  _timeStamp = 0;
  _description = "";
  _decorationImage = null;
  _iconImage = null;
  _buttonAction = "";
  _buttonCaption = "";
  get title() {
    return this._title;
  }
  set title(e) {
    this._title = e;
  }
  get timeStamp() {
    return this._timeStamp;
  }
  set timeStamp(e) {
    this._timeStamp = e;
  }
  get description() {
    return this._description;
  }
  set description(e) {
    this._description = e;
  }
  get decorationImage() {
    return this._decorationImage;
  }
  set decorationImage(e) {
    this._decorationImage = e;
  }
  get iconImage() {
    return this._iconImage;
  }
  set iconImage(e) {
    this._iconImage = e;
  }
  get buttonAction() {
    return this._buttonAction;
  }
  set buttonAction(e) {
    this._buttonAction = e;
  }
  get buttonCaption() {
    return this._buttonCaption;
  }
  set buttonCaption(e) {
    this._buttonCaption = e;
  }
};
