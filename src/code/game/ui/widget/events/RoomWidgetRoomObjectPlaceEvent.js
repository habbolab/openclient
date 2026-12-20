var RoomWidgetRoomObjectPlaceEvent = class extends RoomWidgetRoomObjectUpdateEvent {
  constructor(
    t,
    r,
    a,
    s,
    wallLocation,
    d,
    c,
    f,
    direction,
    placedInRoom,
    placedOnFloor,
    placedOnWall,
    instanceData,
    placementSource,
    v = false,
    w = false,
  ) {
    super(t, r, a, s, v, w);
    this.wallLocation = wallLocation;
    this.x = d;
    this.y = c;
    this.z = f;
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
