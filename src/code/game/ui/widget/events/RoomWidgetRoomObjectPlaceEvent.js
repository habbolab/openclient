var RoomWidgetRoomObjectPlaceEvent = class extends RoomWidgetRoomObjectUpdateEvent {
  constructor(
    type,
    objectId,
    category,
    roomId,
    wallLocation,
    x,
    y,
    z,
    direction,
    placedInRoom,
    placedOnFloor,
    placedOnWall,
    instanceData,
    placementSource,
    bubbles = false,
    cancelable = false,
  ) {
    super(type, objectId, category, roomId, bubbles, cancelable);
    this.wallLocation = wallLocation;
    this.x = x;
    this.y = y;
    this.z = z;
    this.direction = direction;
    this.placedInRoom = placedInRoom;
    this.placedOnFloor = placedOnFloor;
    this.placedOnWall = placedOnWall;
    this.instanceData = instanceData;
    this.placementSource = placementSource;
  }
  static {
    __name(this, "RoomWidgetRoomObjectPlaceEvent");
  }
  static OBJECT_PLACED = "RWROUE_OBJECT_PLACED";
};
