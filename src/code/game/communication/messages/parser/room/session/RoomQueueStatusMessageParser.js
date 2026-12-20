var RoomQueueStatusMessageParser = class {
  static {
    __name(this, "RoomQueueStatusMessageParser");
  }
  _flatId = 0;
  _queueSets = new HabboMap();
  _activeTarget = 0;
  get flatId() {
    return this._flatId;
  }
  get activeTarget() {
    return this._activeTarget;
  }
  flush() {
    this._queueSets.reset();
    return true;
  }
  parse(wrapper) {
    this._queueSets.reset();
    this._flatId = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let a = wrapper.readString();
      let s = wrapper.readInteger();
      if (i === 0) {
        this._activeTarget = s;
      }
      let roomQueueSet = new RoomQueueSet(a, s);
      let count = wrapper.readInteger();
      for (let j = 0; j < count; j++) roomQueueSet.addQueue(wrapper.readString(), wrapper.readInteger());
      this._queueSets.add(roomQueueSet.target, roomQueueSet);
    }
    return true;
  }
  getQueueSetTargets() {
    return this._queueSets.getKeys();
  }
  getQueueSet(e) {
    return this._queueSets.getValue(e) ?? null;
  }
};
