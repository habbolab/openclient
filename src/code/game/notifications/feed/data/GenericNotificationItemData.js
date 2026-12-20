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
  set title(title) {
    this._title = title;
  }
  get timeStamp() {
    return this._timeStamp;
  }
  set timeStamp(timeStamp) {
    this._timeStamp = timeStamp;
  }
  get description() {
    return this._description;
  }
  set description(description) {
    this._description = description;
  }
  get decorationImage() {
    return this._decorationImage;
  }
  set decorationImage(decorationImage) {
    this._decorationImage = decorationImage;
  }
  get iconImage() {
    return this._iconImage;
  }
  set iconImage(iconImage) {
    this._iconImage = iconImage;
  }
  get buttonAction() {
    return this._buttonAction;
  }
  set buttonAction(buttonAction) {
    this._buttonAction = buttonAction;
  }
  get buttonCaption() {
    return this._buttonCaption;
  }
  set buttonCaption(buttonCaption) {
    this._buttonCaption = buttonCaption;
  }
};
