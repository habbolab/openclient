var WiredVariablesSynchronizer = class WiredVariablesSynchronizer {
  static {
    __name(this, "WiredVariablesSynchronizer");
  }
  static STATUS_IDLE = 0;
  static STATUS_AWAIT_HASH = 1;
  static STATUS_AWAIT_DIFFS = 2;
  static REQUEST_OFFSET = 800;
  static INVALIDATE_REQUEST_OFFSET = 4e3;
  _disposed = false;
  _lastVariablesRequestTime = -1;
  _status = WiredVariablesSynchronizer.STATUS_IDLE;
  _allVariablesHash = 0;
  _variableIdToVariable = null;
  _variableIdToHash = null;
  _listeners = [];
  _events;
  _messageEvents;
  _messageEventsRegistered = false;
  constructor(events) {
    this._events = events;
    this._messageEvents = [
      new WiredAllVariablesHashEvent((event) => this.onAllVariablesHashEvent(event)),
      new WiredAllVariablesDiffsEvent((event) => this.onAllVariablesDiffEvent(event)),
    ];
    this.registerMessageEvents();
  }
  get disposed() {
    return this._disposed;
  }
  getAllVariables(callback, t = true, r = 0) {
    if (
      this._status !== WiredVariablesSynchronizer.STATUS_IDLE &&
      this._lastVariablesRequestTime < getTimer() - WiredVariablesSynchronizer.INVALIDATE_REQUEST_OFFSET
    ) {
      this._status = WiredVariablesSynchronizer.STATUS_IDLE;
    }
    return this._status !== WiredVariablesSynchronizer.STATUS_IDLE
      ? (this.addListener(callback), false)
      : this._lastVariablesRequestTime > getTimer() - WiredVariablesSynchronizer.REQUEST_OFFSET
        ? (callback(this.sortedCachedVariables), true)
        : !t && this._variableIdToVariable != null
          ? (callback(this.sortedCachedVariables), true)
          : ((this._lastVariablesRequestTime = getTimer()),
            (this._status = WiredVariablesSynchronizer.STATUS_AWAIT_HASH),
            this.addListener(callback),
            r !== 0 ? this.onAllVariablesHash(r) : this._events.send(new WiredGetAllVariablesHashMessageComposer()),
            false);
  }
  getCachedVariableById(e) {
    return this._variableIdToVariable?.get(e) ?? null;
  }
  removeListener(callback) {
    let index = this._listeners.indexOf(callback);
    if (index !== -1) {
      this._listeners.splice(index, 1);
    }
  }
  clear() {
    this._listeners = [];
    this._variableIdToVariable = null;
    this._variableIdToHash = null;
    this._allVariablesHash = 0;
    this._lastVariablesRequestTime = -1;
    this._status = WiredVariablesSynchronizer.STATUS_IDLE;
  }
  onCommunicationReady() {
    this.registerMessageEvents();
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._listeners = [];
      this._lastVariablesRequestTime = -1;
      this._status = WiredVariablesSynchronizer.STATUS_IDLE;
      this._allVariablesHash = 0;
      this._variableIdToVariable = null;
      this._variableIdToHash = null;
      this.unregisterMessageEvents();
      this._messageEvents = null;
      this._events = null;
    }
  }
  registerMessageEvents() {
    if (!(this._messageEventsRegistered || this._events?.communication == null)) {
      for (let e of this._messageEvents ?? []) this._events.communication.addHabboConnectionMessageEvent(e);
      this._messageEventsRegistered = true;
    }
  }
  unregisterMessageEvents() {
    if (!(!this._messageEventsRegistered || this._events?.communication == null)) {
      for (let e of this._messageEvents ?? []) this._events.communication.removeHabboConnectionMessageEvent(e);
      this._messageEventsRegistered = false;
    }
  }
  onAllVariablesHashEvent = __name((e) => {
    this.onAllVariablesHash(e.getParser().allVariablesHash);
  }, "onAllVariablesHashEvent");
  onAllVariablesHash(allVariablesHash) {
    if (this._status === WiredVariablesSynchronizer.STATUS_AWAIT_HASH) {
      this._lastVariablesRequestTime = getTimer();
      if (allVariablesHash === this._allVariablesHash) {
        this.updateListeners();
        this._status = WiredVariablesSynchronizer.STATUS_IDLE;
        return;
      }
      this._allVariablesHash = allVariablesHash;
      this._status = WiredVariablesSynchronizer.STATUS_AWAIT_DIFFS;
      this._events.send(new WiredGetAllVariablesDiffsMessageComposer(this._variableIdToHash));
    }
  }
  onAllVariablesDiffEvent = __name((e) => {
    if (this._status !== WiredVariablesSynchronizer.STATUS_AWAIT_DIFFS) return;
    this._lastVariablesRequestTime = getTimer();
    let parser = e.getParser();
    this._allVariablesHash = parser.allVariablesHash;
    if (this._variableIdToVariable == null) {
      this._variableIdToVariable = new Map();
      this._variableIdToHash = new Map();
    }
    this.deleteVariablesInCache(parser.removedVariables ?? []);
    this.updateVariablesInCache(parser.addedOrUpdated ?? new Map());
    if (parser.isLastChunk) {
      this.updateListeners();
      this._status = WiredVariablesSynchronizer.STATUS_IDLE;
    }
  }, "onAllVariablesDiffEvent");
  deleteVariablesInCache(e) {
    for (let t of e) {
      this._variableIdToVariable?.delete(t);
      this._variableIdToHash?.delete(t);
    }
  }
  updateVariablesInCache(e) {
    for (let [t, r] of e) {
      this._variableIdToVariable.set(t.variableId, t);
      this._variableIdToHash.set(t.variableId, r);
    }
  }
  get sortedCachedVariables() {
    if (this._variableIdToVariable == null) return [];
    let e = Array.from(this._variableIdToVariable.values());
    RoomEventsUtil.sortVariables(e);
    return e;
  }
  addListener(callback) {
    if (this._listeners.indexOf(callback) === -1) {
      this._listeners.push(callback);
    }
  }
  updateListeners() {
    let sortedCachedVariables = this.sortedCachedVariables;
    for (let t of this._listeners) t(sortedCachedVariables);
    this._listeners.splice(0, this._listeners.length);
  }
};
