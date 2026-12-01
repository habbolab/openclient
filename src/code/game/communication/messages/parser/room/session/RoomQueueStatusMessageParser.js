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
  parse(e) {
    this._queueSets.reset();
    this._flatId = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = e.readString();
      let s = e.readInteger();
      if (r === 0) {
        this._activeTarget = s;
      }
      let o = new RoomQueueSet(a, s);
      let d = e.readInteger();
      for (let c = 0; c < d; c++) o.addQueue(e.readString(), e.readInteger());
      this._queueSets.add(o.target, o);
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
