var RoomEngineEvent = class extends FlashEvent {
  constructor(type, roomId, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this._roomId = roomId;
  }
  static {
    __name(this, "RoomEngineEvent");
  }
  static ROOM_ENGINE_INITIALIZED = "REE_ENGINE_INITIALIZED";
  static ROOM_INITIALIZED = "REE_INITIALIZED";
  static ROOM_DISPOSED = "REE_DISPOSED";
  static ROOM_ENGINE_GAME_MODE = "REE_GAME_MODE";
  static ROOM_ENGINE_NORMAL_MODE = "REE_NORMAL_MODE";
  static ROOM_OBJECTS_INITIALIZED = "REE_OBJECTS_INITIALIZED";
  static CINEMATIC_CAMERA_CONTROL = "REE_CINEMATIC_CAMERA_CONTROL";
  static CINEMATIC_CAMERA_MANUAL_ZOOM = "REE_CINEMATIC_CAMERA_MANUAL_ZOOM";
  static ROOM_ZOOMED = "REE_ROOM_ZOOMED";
  static ROOM_ENTRANCE_AFTER_SPECTATE = "REE_ENTRANCE_AFTER_SPECTATE";
  get roomId() {
    return this._roomId;
  }
};
