var RoomSessionQueueEvent = class RoomSessionQueueEvent extends RoomSessionEvent {
  constructor(roomSession, name, target, isActive = false, openLandingPage = false, bubbles = false) {
    super(RoomSessionQueueEvent.QUEUE_STATUS, roomSession, openLandingPage, bubbles);
    this._name = name;
    this._target = target;
    this._isActive = isActive;
  }
  static {
    __name(this, "RoomSessionQueueEvent");
  }
  static QUEUE_STATUS = "RSQE_QUEUE_STATUS";
  static QUEUE_TYPE_CLUB = "c";
  static QUEUE_TYPE_NORMAL = "d";
  static QUEUE_TARGET_VISITOR = 2;
  static QUEUE_TARGET_SPECTATOR = 1;
  _queues = new HabboMap();
  get isActive() {
    return this._isActive;
  }
  get queueSetName() {
    return this._name;
  }
  get queueSetTarget() {
    return this._target;
  }
  get queueTypes() {
    return this._queues.getKeys();
  }
  getQueueSize(queueType) {
    return this._queues.getValue(queueType) ?? 0;
  }
  addQueue(queueType, size) {
    this._queues.add(queueType, size);
  }
};
