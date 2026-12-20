var RoomObjectRoomAdEvent = class RoomObjectRoomAdEvent extends RoomObjectEvent {
  constructor(type, roomObject, imageUrl = "", clickUrl = "", bubbles = false, cancelable = false) {
    super(type, roomObject, bubbles, cancelable);
    this._imageUrl = imageUrl;
    this._clickUrl = clickUrl;
  }
  static {
    __name(this, "RoomObjectRoomAdEvent");
  }
  static ROOM_AD_FURNI_CLICK = "RORAE_ROOM_AD_FURNI_CLICK";
  static ROOM_AD_FURNI_DOUBLE_CLICK = "RORAE_ROOM_AD_FURNI_DOUBLE_CLICK";
  static ROOM_AD_LOAD_IMAGE = "RORAE_ROOM_AD_LOAD_IMAGE";
  static ROOM_AD_TOOLTIP_HIDE = "RORAE_ROOM_AD_TOOLTIP_HIDE";
  static ROOM_AD_TOOLTIP_SHOW = "RORAE_ROOM_AD_TOOLTIP_SHOW";
  get clickUrl() {
    return this._clickUrl;
  }
  get imageUrl() {
    return this._imageUrl;
  }
  clone() {
    return new RoomObjectRoomAdEvent(
      this.type,
      this.object,
      this.imageUrl,
      this.clickUrl,
      this.bubbles,
      this.cancelable,
    );
  }
};
