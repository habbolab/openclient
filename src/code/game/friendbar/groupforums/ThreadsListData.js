var ThreadsListData = class {
  static {
    __name(this, "ThreadsListData");
  }
  static PAGE_SIZE = 20;
  _totalThreads = 0;
  _startIndex = 0;
  _threads = [];
  _threadsById = new HabboMap();
  constructor(e, t, r) {
    this._totalThreads = e;
    this._startIndex = t;
    this._threads = r;
    for (let a of r) this._threadsById.add(a.threadId, a);
  }
  get totalThreads() {
    return this._totalThreads;
  }
  get startIndex() {
    return this._startIndex;
  }
  get threads() {
    return this._threads;
  }
  get threadsById() {
    return this._threadsById;
  }
  get size() {
    return this._threads.length;
  }
  updateThread(e) {
    if (!this._threadsById.replace(e.threadId, e)) {
      this._threadsById.add(e.threadId, e);
    }
    for (let t = 0; t < this._threads.length; t++)
      if (this._threads[t].threadId === e.threadId) {
        this._threads[t] = e;
        return true;
      }
    return false;
  }
};
