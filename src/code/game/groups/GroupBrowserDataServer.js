var GroupBrowserDataServer = class GroupBrowserDataServer {
  constructor(sendMessage) {
    this._sendMessage = sendMessage;
  }
  static {
    __name(this, "GroupBrowserDataServer");
  }
  static PAGE_SIZE = 20;
  static CHUNK_SIZE = 100;
  static PAGES_PER_CHUNK = GroupBrowserDataServer.CHUNK_SIZE / GroupBrowserDataServer.PAGE_SIZE;
  static CHUNK_REFRESH_INTERVAL_MS = 6e4;
  static MAX_CACHED_CHUNKS = 3;
  _disposed = false;
  _onPage = null;
  _onError = null;
  _browseMode = -1;
  _query = "";
  _page = 0;
  _totalEntryCount = -1;
  _lastGroupListRequestId = 0;
  _chunkStates = new Map();
  _requests = new Map();
  _pendingChunkIndices = new Set();
  requestPage(browseMode, query, page, onPage, onError) {
    if (browseMode !== this._browseMode || query !== this._query) {
      this.invalidate();
      this._browseMode = browseMode;
      this._query = query;
    }
    this._page = Math.max(0, page);
    this._onPage = onPage;
    this._onError = onError;
    let currentPageChunkIndex = this.currentPageChunkIndex;
    let chunkState = this._chunkStates.get(currentPageChunkIndex);
    if (chunkState) {
      this.deliver(chunkState);
    }
    if (!chunkState || this.isStale(chunkState)) {
      this.synchronizeChunk(currentPageChunkIndex);
    }
    this.prefetchNextChunk();
  }
  onResult(event) {
    let chunkIndex = this._requests.get(event.requestId);
    if (
      this._disposed ||
      chunkIndex == null ||
      (this._requests.delete(event.requestId),
      this._pendingChunkIndices.delete(chunkIndex),
      event.listType !== this._browseMode || event.normalizedQuery?.toLowerCase() !== this._query.toLowerCase())
    )
      return;
    if (event.resultCode !== 0) {
      if (chunkIndex === this.currentPageChunkIndex) {
        this._onError?.(event.resultCode);
      }
      return;
    }
    if (event.pageSize !== GroupBrowserDataServer.CHUNK_SIZE || !event.entries) return;
    if (this._totalEntryCount !== event.totalResultCount) {
      this._chunkStates.clear();
    }
    this._totalEntryCount = event.totalResultCount;
    let chunkState = { entries: event.entries.slice(), loadedAtMs: getTimer() };
    this._chunkStates.set(event.pageIndex, chunkState);
    this._page = Math.min(
      this._page,
      Math.max(0, Math.ceil(this._totalEntryCount / GroupBrowserDataServer.PAGE_SIZE) - 1),
    );
    if (event.pageIndex === this.currentPageChunkIndex) {
      this.deliver(chunkState);
    } else {
      if (!this._chunkStates.has(this.currentPageChunkIndex)) {
        this.synchronizeChunk(this.currentPageChunkIndex);
      }
    }
    this.evictFarthestChunk();
    this.prefetchNextChunk();
  }
  invalidate() {
    this._chunkStates.clear();
    this._requests.clear();
    this._pendingChunkIndices.clear();
    this._totalEntryCount = -1;
    this._onPage = null;
    this._onError = null;
  }
  get currentPageChunkIndex() {
    return Math.trunc(this._page / GroupBrowserDataServer.PAGES_PER_CHUNK);
  }
  deliver(chunkState) {
    let offset = (this._page % GroupBrowserDataServer.PAGES_PER_CHUNK) * GroupBrowserDataServer.PAGE_SIZE;
    this._onPage?.(
      chunkState.entries.slice(offset, offset + GroupBrowserDataServer.PAGE_SIZE),
      this._page,
      this._totalEntryCount,
    );
  }
  synchronizeChunk(chunkIndex) {
    if (
      this._pendingChunkIndices.has(chunkIndex) ||
      (this._totalEntryCount >= 0 &&
        chunkIndex > 0 &&
        chunkIndex * GroupBrowserDataServer.CHUNK_SIZE >= this._totalEntryCount)
    )
      return;
    let requestId = ++this._lastGroupListRequestId;
    this._requests.set(requestId, chunkIndex);
    this._pendingChunkIndices.add(chunkIndex);
    this._sendMessage?.(
      new SearchGroupsMessageComposer(
        requestId,
        this._browseMode,
        chunkIndex,
        GroupBrowserDataServer.CHUNK_SIZE,
        this._query,
      ),
    );
  }
  prefetchNextChunk() {
    let nextChunkIndex = this.currentPageChunkIndex + 1;
    if (
      nextChunkIndex * GroupBrowserDataServer.PAGES_PER_CHUNK - 1 - this._page > 1 ||
      this._totalEntryCount < 0 ||
      nextChunkIndex * GroupBrowserDataServer.CHUNK_SIZE >= this._totalEntryCount
    )
      return;
    let chunkState = this._chunkStates.get(nextChunkIndex);
    if (!chunkState || this.isStale(chunkState)) {
      this.synchronizeChunk(nextChunkIndex);
    }
  }
  isStale(chunkState) {
    return getTimer() - chunkState.loadedAtMs > GroupBrowserDataServer.CHUNK_REFRESH_INTERVAL_MS;
  }
  evictFarthestChunk() {
    if (this._chunkStates.size <= GroupBrowserDataServer.MAX_CACHED_CHUNKS) return;
    let farthestChunkIndex = -1;
    let farthestDistance = -1;
    for (let chunkIndex of this._chunkStates.keys()) {
      let distance = Math.abs(chunkIndex - this.currentPageChunkIndex);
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
      this._sendMessage = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
};
