var RoomQueueSet = class {
  static {
    __name(this, "RoomQueueSet");
  }
  _name;
  _target;
  _queues;
  constructor(e, t) {
    this._name = e;
    this._target = t;
    this._queues = new HabboMap();
  }
  get name() {
    return this._name;
  }
  get target() {
    return this._target;
  }
  get queueTypes() {
    return this._queues.getKeys();
  }
  getQueueSize(e) {
    return this._queues.getValue(e) ?? 0;
  }
  addQueue(e, t) {
    this._queues.add(e, t);
  }
};
