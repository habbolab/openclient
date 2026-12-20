var RoomVisitHistory = class RoomVisitHistory {
  static {
    __name(this, "RoomVisitHistory");
  }
  static MAX_HISTORY_LENGTH = 20;
  static _shared = new RoomVisitHistory();
  _history = [];
  _currentIndex = -1;
  static get shared() {
    return RoomVisitHistory._shared;
  }
  get currentIndex() {
    return this._currentIndex;
  }
  get length() {
    return this._history.length;
  }
  get currentRoom() {
    return this._currentIndex < 0 || this._currentIndex >= this._history.length
      ? null
      : (this._history[this._currentIndex] ?? null);
  }
  canGoBack_() {
    return this._currentIndex > 0 && this._history.length > 0;
  }
  canGoForward_() {
    return this._currentIndex >= 0 && this._currentIndex < this._history.length - 1;
  }
  goBack() {
    return this.canGoBack_() ? (this._currentIndex--, this._history[this._currentIndex] ?? null) : null;
  }
  goForward() {
    return this.canGoForward_() ? (this._currentIndex++, this._history[this._currentIndex] ?? null) : null;
  }
  updateRoomName(e, t) {
    for (let r of this._history)
      if (r.flatId === e) {
        r.roomName = t;
      }
  }
  onRoomEntered(e, t) {
    this.updateRoomName(e, t);
    if (this._history.length === 0) {
      this.appendEntry(e, t);
      return;
    }
    this.normalizeCurrentIndex();
    let currentRoom = this.currentRoom;
    if (currentRoom != null && currentRoom.flatId === e) {
      currentRoom.roomName = t;
      return;
    }
    if (this._currentIndex < this._history.length - 1) {
      this.reverseSuffix(this._currentIndex, this._history.length - 1);
    }
    let a = this._history.length > 0 ? this._history[this._history.length - 1] : null;
    if (a != null && a.flatId === e) {
      a.roomName = t;
      this._currentIndex = this._history.length - 1;
      return;
    }
    this.appendEntry(e, t);
  }
  getRawHistory() {
    return this.copyEntries(this._history);
  }
  getHistoryView() {
    let e = [];
    let t = new Set();
    for (let i = this._history.length - 1; i >= 0; i--) {
      let a = this._history[i];
      if (a == null) continue;
      let s = String(a.flatId);
      if (!t.has(s)) {
        t.add(s);
        e.unshift(a.copy());
      }
    }
    return e;
  }
  appendEntry(e, t) {
    this._history.push(new RoomVisitHistoryEntry(e, t));
    this._currentIndex = this._history.length - 1;
    this.trimToMaxLength();
  }
  trimToMaxLength() {
    for (; this._history.length > RoomVisitHistory.MAX_HISTORY_LENGTH;) {
      this._history.shift();
      this._currentIndex--;
    }
    this.normalizeCurrentIndex();
  }
  normalizeCurrentIndex() {
    if (this._history.length === 0) {
      this._currentIndex = -1;
    } else {
      if (this._currentIndex < 0) {
        this._currentIndex = 0;
      } else {
        if (this._currentIndex >= this._history.length) {
          this._currentIndex = this._history.length - 1;
        }
      }
    }
  }
  reverseSuffix(e, t) {
    if (this._history.length !== 0)
      for (e = Math.max(0, e), t = Math.min(t, this._history.length - 1); e < t;) {
        let r = this._history[e];
        this._history[e] = this._history[t];
        this._history[t] = r;
        e++;
        t--;
      }
  }
  copyEntries(e) {
    let t = [];
    for (let r of e) t.push(r.copy());
    return t;
  }
};
