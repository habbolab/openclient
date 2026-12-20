var UserNameUpdateEvent = class UserNameUpdateEvent extends FlashEvent {
  static {
    __name(this, "UserNameUpdateEvent");
  }
  static NAME_UPDATE = "unue_name_updated";
  _name;
  constructor(name, bubbles = false, cancelable = false) {
    super(UserNameUpdateEvent.NAME_UPDATE, bubbles, cancelable);
    this._name = name;
  }
  get name() {
    return this._name;
  }
};
