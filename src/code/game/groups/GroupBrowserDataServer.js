var GroupBrowserDataServer = class GroupBrowserDataServer {
  constructor(r96451f97e724c3) {
    this._r96451f97e724c3 = r96451f97e724c3;
  }
  static {
    __name(this, "GroupBrowserDataServer");
  }
  static PAGE_SIZE = 20;
  static CHUNK_SIZE = 100;
  static PAGES_PER_CHUNK = GroupBrowserDataServer.CHUNK_SIZE / GroupBrowserDataServer.PAGE_SIZE;
  static CHUNK_REFRESH_INTERVAL_MS = 6e4;
  static _reb268df2eb24ff = 3;
  _disposed = false;
  _rae61fc3f2e767a = null;
  _onError = null;
  _r3a04dac2dd688d = -1;
  _query = "";
  _page = 0;
  _r8455a8b05fce49 = -1;
  _rd746775a154dc0 = 0;
  _chunkStates = new Map();
  _requests = new Map();
  _r39d4d59f7c3b52 = new Set();
  requestPage(r3a04dac2dd688d, query, page, rae61fc3f2e767a, onError) {
    if (r3a04dac2dd688d !== this._r3a04dac2dd688d || query !== this._query) {
      this.invalidate();
      this._r3a04dac2dd688d = r3a04dac2dd688d;
      this._query = query;
    }
    this._page = Math.max(0, page);
    this._rae61fc3f2e767a = rae61fc3f2e767a;
    this._onError = onError;
    let r5523d94431c8a5 = this._r5523d94431c8a5;
    let chunkState = this._chunkStates.get(r5523d94431c8a5);
    if (chunkState) {
      this.deliver(chunkState);
    }
    if (!chunkState || this.isStale(chunkState)) {
      this.synchronizeChunk(r5523d94431c8a5);
    }
    this._rc2a987324f3f81();
  }
  onResult(event) {
    let chunkIndex = this._requests.get(event.requestId);
    if (
      this._disposed ||
      chunkIndex == null ||
      (this._requests.delete(event.requestId),
      this._r39d4d59f7c3b52.delete(chunkIndex),
      event._r29479b22697430 !== this._r3a04dac2dd688d ||
        event.normalizedQuery?.toLowerCase() !== this._query.toLowerCase())
    )
      return;
    if (event.resultCode !== 0) {
      if (chunkIndex === this._r5523d94431c8a5) {
        this._onError?.(event.resultCode);
      }
      return;
    }
    if (event.pageSize !== GroupBrowserDataServer.CHUNK_SIZE || !event.entries) return;
    if (this._r8455a8b05fce49 !== event._r64bc5e13ca9876) {
      this._chunkStates.clear();
    }
    this._r8455a8b05fce49 = event._r64bc5e13ca9876;
    let chunkState = { entries: event.entries.slice(), _r54cce3d7ba985e: getTimer() };
    this._chunkStates.set(event.pageIndex, chunkState);
    this._page = Math.min(
      this._page,
      Math.max(0, Math.ceil(this._r8455a8b05fce49 / GroupBrowserDataServer.PAGE_SIZE) - 1),
    );
    if (event.pageIndex === this._r5523d94431c8a5) {
      this.deliver(chunkState);
    } else {
      if (!this._chunkStates.has(this._r5523d94431c8a5)) {
        this.synchronizeChunk(this._r5523d94431c8a5);
      }
    }
    this._rc26409102a4bb7();
    this._rc2a987324f3f81();
  }
  invalidate() {
    this._chunkStates.clear();
    this._requests.clear();
    this._r39d4d59f7c3b52.clear();
    this._r8455a8b05fce49 = -1;
    this._rae61fc3f2e767a = null;
    this._onError = null;
  }
  get _r5523d94431c8a5() {
    return Math.trunc(this._page / GroupBrowserDataServer.PAGES_PER_CHUNK);
  }
  deliver(chunkState) {
    let offset = (this._page % GroupBrowserDataServer.PAGES_PER_CHUNK) * GroupBrowserDataServer.PAGE_SIZE;
    this._rae61fc3f2e767a?.(
      chunkState.entries.slice(offset, offset + GroupBrowserDataServer.PAGE_SIZE),
      this._page,
      this._r8455a8b05fce49,
    );
  }
  synchronizeChunk(chunkIndex) {
    if (
      this._r39d4d59f7c3b52.has(chunkIndex) ||
      (this._r8455a8b05fce49 >= 0 &&
        chunkIndex > 0 &&
        chunkIndex * GroupBrowserDataServer.CHUNK_SIZE >= this._r8455a8b05fce49)
    )
      return;
    let requestId = ++this._rd746775a154dc0;
    this._requests.set(requestId, chunkIndex);
    this._r39d4d59f7c3b52.add(chunkIndex);
    this._r96451f97e724c3?.(
      new SearchGroupsMessageComposer(
        requestId,
        this._r3a04dac2dd688d,
        chunkIndex,
        GroupBrowserDataServer.CHUNK_SIZE,
        this._query,
      ),
    );
  }
  _rc2a987324f3f81() {
    let nextChunkIndex = this._r5523d94431c8a5 + 1;
    if (
      nextChunkIndex * GroupBrowserDataServer.PAGES_PER_CHUNK - 1 - this._page > 1 ||
      this._r8455a8b05fce49 < 0 ||
      nextChunkIndex * GroupBrowserDataServer.CHUNK_SIZE >= this._r8455a8b05fce49
    )
      return;
    let chunkState = this._chunkStates.get(nextChunkIndex);
    if (!chunkState || this.isStale(chunkState)) {
      this.synchronizeChunk(nextChunkIndex);
    }
  }
  isStale(chunkState) {
    return getTimer() - chunkState._r54cce3d7ba985e > GroupBrowserDataServer.CHUNK_REFRESH_INTERVAL_MS;
  }
  _rc26409102a4bb7() {
    if (this._chunkStates.size <= GroupBrowserDataServer._reb268df2eb24ff) return;
    let farthestChunkIndex = -1;
    let farthestDistance = -1;
    for (let chunkIndex of this._chunkStates.keys()) {
      let distance = Math.abs(chunkIndex - this._r5523d94431c8a5);
      if (distance > farthestDistance) {
        farthestDistance = distance;
        farthestChunkIndex = chunkIndex;
      }
    }
    this._chunkStates.delete(farthestChunkIndex);
  }
  dispose() {
    if (!this._disposed) {
      this.invalidate();
      this._r96451f97e724c3 = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
};
