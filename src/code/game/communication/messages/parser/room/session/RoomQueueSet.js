var RoomQueueSet = class {
  static {
    __name(this, "RoomQueueSet");
  }
  _name;
  _target;
  _queues;
  constructor(name, target) {
    this._name = name;
    this._target = target;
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
