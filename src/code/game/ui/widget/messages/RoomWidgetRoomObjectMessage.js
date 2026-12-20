var RoomWidgetRoomObjectMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetRoomObjectMessage");
  }
  static GET_AVATAR_LIST = "RWROM_GET_AVATAR_LIST";
  static GET_OBJECT_INFO = "RWROM_GET_OBJECT_INFO";
  static GET_OBJECT_NAME = "RWROM_GET_OBJECT_NAME";
  static GET_OWN_CHARACTER_INFO = "RWROM_GET_OWN_CHARACTER_INFO";
  static SELECT_OBJECT = "RWROM_SELECT_OBJECT";
  _id;
  _category;
  constructor(type, id, category) {
    super(type);
    this._id = id;
    this._category = category;
  }
  get id() {
    return this._id;
  }
  get category() {
    return this._category;
  }
};
