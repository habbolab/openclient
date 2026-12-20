var UserNameUpdateEvent = class UserNameUpdateEvent extends FlashEvent {
  static {
    __name(this, "UserNameUpdateEvent");
  }
  static NAME_UPDATE = "unue_name_updated";
  _name;
  constructor(name, t = false, r = false) {
    super(UserNameUpdateEvent.NAME_UPDATE, t, r);
    this._name = name;
  }
  get name() {
    return this._name;
  }
};
