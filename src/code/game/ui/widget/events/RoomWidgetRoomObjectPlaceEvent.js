var RoomWidgetRoomObjectPlaceEvent = class extends RoomWidgetRoomObjectUpdateEvent {
  constructor(t, r, a, s, o, d, c, f, l, b, _, u, p, m, v = false, w = false) {
    super(t, r, a, s, v, w);
    this.wallLocation = o;
    this.x = d;
    this.y = c;
    this.z = f;
    this.direction = l;
    this.placedInRoom = b;
    this.placedOnFloor = _;
    this.placedOnWall = u;
    this.instanceData = p;
    this.placementSource = m;
  }
  static {
    __name(this, "RoomWidgetRoomObjectPlaceEvent");
  }
  static OBJECT_PLACED = "RWROUE_OBJECT_PLACED";
};
