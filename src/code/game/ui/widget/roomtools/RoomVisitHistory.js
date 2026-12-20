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
  updateRoomName(flatId, roomName) {
    for (let entry of this._history)
      if (entry.flatId === flatId) {
        entry.roomName = roomName;
      }
  }
  onRoomEntered(flatId, roomName) {
    this.updateRoomName(flatId, roomName);
    if (this._history.length === 0) {
      this.appendEntry(flatId, roomName);
      return;
    }
    this.normalizeCurrentIndex();
    let currentRoom = this.currentRoom;
    if (currentRoom != null && currentRoom.flatId === flatId) {
      currentRoom.roomName = roomName;
      return;
    }
    if (this._currentIndex < this._history.length - 1) {
      this.reverseSuffix(this._currentIndex, this._history.length - 1);
    }
    let lastEntry = this._history.length > 0 ? this._history[this._history.length - 1] : null;
    if (lastEntry != null && lastEntry.flatId === flatId) {
      lastEntry.roomName = roomName;
      this._currentIndex = this._history.length - 1;
      return;
    }
    this.appendEntry(flatId, roomName);
  }
  getRawHistory() {
    return this.copyEntries(this._history);
  }
  getHistoryView() {
    let view = [];
    let seenFlatIds = new Set();
    for (let i = this._history.length - 1; i >= 0; i--) {
      let entry = this._history[i];
      if (entry == null) continue;
      let flatIdKey = String(entry.flatId);
      if (!seenFlatIds.has(flatIdKey)) {
        seenFlatIds.add(flatIdKey);
        view.unshift(entry.copy());
      }
    }
    return view;
  }
  appendEntry(flatId, roomName) {
    this._history.push(new RoomVisitHistoryEntry(flatId, roomName));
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
  reverseSuffix(startIndex, endIndex) {
    if (this._history.length !== 0)
      for (
        startIndex = Math.max(0, startIndex), endIndex = Math.min(endIndex, this._history.length - 1);
        startIndex < endIndex;
      ) {
        let swapped = this._history[startIndex];
        this._history[startIndex] = this._history[endIndex];
        this._history[endIndex] = swapped;
        startIndex++;
        endIndex--;
      }
  }
  copyEntries(entries) {
    let copies = [];
    for (let entry of entries) copies.push(entry.copy());
    return copies;
  }
};
