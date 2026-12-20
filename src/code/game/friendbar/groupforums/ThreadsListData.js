var ThreadsListData = class {
  static {
    __name(this, "ThreadsListData");
  }
  static PAGE_SIZE = 20;
  _totalThreads = 0;
  _startIndex = 0;
  _threads = [];
  _threadsById = new HabboMap();
  constructor(totalThreads, startIndex, threads) {
    this._totalThreads = totalThreads;
    this._startIndex = startIndex;
    this._threads = threads;
    for (let thread of threads) this._threadsById.add(thread.threadId, thread);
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
  updateThread(threadData) {
    if (!this._threadsById.replace(threadData.threadId, threadData)) {
      this._threadsById.add(threadData.threadId, threadData);
    }
    for (let i = 0; i < this._threads.length; i++)
      if (this._threads[i].threadId === threadData.threadId) {
        this._threads[i] = threadData;
        return true;
      }
    return false;
  }
};
