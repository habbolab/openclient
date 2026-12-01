var BadgeLeaderboardDataServer = class BadgeLeaderboardDataServer {
  constructor(e) {
    this._sendMessageCallback = e;
  }
  static {
    __name(this, "BadgeLeaderboardDataServer");
  }
  static PAGE_SIZE = BadgeLeaderboardUtil.PAGE_SIZE;
  static CHUNK_SIZE = 50;
  static PAGES_PER_CHUNK = BadgeLeaderboardDataServer.CHUNK_SIZE / BadgeLeaderboardDataServer.PAGE_SIZE;
  static CHUNK_REFRESH_INTERVAL_MS = 60 * 1e3;
  static PREFETCH_BOUNDARY_DISTANCE = 1;
  _disposed = false;
  _contexts = new Map();
  _activeContextKey = null;
  _activePage = 0;
  _activeCallback = null;
  _activeRequestId = 0;
  _activeDeliveredChunkSyncTime = -1;
  _deliveredRequestId = -1;
  requestPage(e, t, r, a) {
    if (this._disposed || a == null) return;
    if (r < 0) {
      r = 0;
    }
    let s = this.getContext(e, t);
    this._activeContextKey = s.key;
    this._activePage = r;
    this._activeCallback = a;
    this._activeRequestId++;
    this._activeDeliveredChunkSyncTime = -1;
    this._deliveredRequestId = -1;
    let o = this.resolvePage(s, r);
    if (o != null) {
      this.deliverPage(o);
      if (o.isStale) {
        this.synchronizeChunk(s, o.chunkIndex);
      }
    } else {
      let d = this.getChunkIndex(r);
      if (this.canChunkExist(s, d)) {
        this.synchronizeChunk(s, d);
      } else {
        this.deliverPage(
          new BadgeLeaderboardResolvedPage(
            new BadgeLeaderboardPageData(e, t, r, s.totalEntries, [], s.ownEntry),
            d,
            -1,
            false,
          ),
        );
      }
    }
    this.prefetchAroundPage(s, r);
  }
  onBadgeLeaderboardResult(e) {
    if (this._disposed || e == null || e.size !== BadgeLeaderboardDataServer.CHUNK_SIZE) return;
    let t = this.getContext(e.type, e.rarity);
    let r = getTimer();
    let a = new BadgeLeaderboardDataServerChunk(
      e.page,
      e.totalEntries,
      e.entries == null ? [] : e.entries.concat(),
      e.ownEntry,
      r,
    );
    t.chunks.set(a.chunkIndex, a);
    t.inFlightChunkIndices.set(a.chunkIndex, false);
    t.totalEntries = e.totalEntries;
    t.ownEntry = e.ownEntry;
    if (this._activeContextKey === t.key) {
      this.deliverActivePageIfAvailable(t);
      this.prefetchAroundPage(t, this._activePage);
    }
  }
  dispose() {
    if (!this._disposed) {
      this._sendMessageCallback = null;
      this._contexts.clear();
      this._activeContextKey = null;
      this._activeCallback = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  deliverActivePageIfAvailable(e) {
    let t = this.resolvePage(e, this._activePage);
    if (t != null) {
      this.deliverPage(t);
    }
  }
  deliverPage(e) {
    if (!(
      this._activeCallback == null ||
      e == null ||
      this._disposed ||
      e.data.page !== this._activePage ||
      this.getContextKey(e.data.type, e.data.rarity) !== this._activeContextKey ||
      (this._deliveredRequestId === this._activeRequestId && this._activeDeliveredChunkSyncTime === e.chunkSyncTime)
    )) {
      this._deliveredRequestId = this._activeRequestId;
      this._activeDeliveredChunkSyncTime = e.chunkSyncTime;
      this._activeCallback(e.data);
    }
  }
  resolvePage(e, t) {
    let r = this.getChunkIndex(t);
    let a = e.chunks.get(r) ?? null;
    if (a == null) return null;
    let o = (t % BadgeLeaderboardDataServer.PAGES_PER_CHUNK) * BadgeLeaderboardDataServer.PAGE_SIZE;
    let d = [];
    let c = Math.max(0, Math.min(BadgeLeaderboardDataServer.PAGE_SIZE, a.entries.length - o));
    for (let b = 0; b < c; b++) d.push(a.entries[o + b]);
    let f = a.ownEntry ?? e.ownEntry;
    let l = getTimer() - a.lastSynchronizedAt > BadgeLeaderboardDataServer.CHUNK_REFRESH_INTERVAL_MS;
    return new BadgeLeaderboardResolvedPage(
      new BadgeLeaderboardPageData(e.type, e.rarity, t, a.totalEntries, d, f),
      r,
      a.lastSynchronizedAt,
      l,
    );
  }
  prefetchAroundPage(e, t) {
    let r = this.getChunkIndex(t);
    if (
      (r + 1) * BadgeLeaderboardDataServer.PAGES_PER_CHUNK - 1 - t >
      BadgeLeaderboardDataServer.PREFETCH_BOUNDARY_DISTANCE
    )
      return;
    let s = r + 1;
    if (!this.canChunkExist(e, s)) return;
    let o = e.chunks.get(s) ?? null;
    if (o == null || getTimer() - o.lastSynchronizedAt > BadgeLeaderboardDataServer.CHUNK_REFRESH_INTERVAL_MS) {
      this.synchronizeChunk(e, s);
    }
  }
  synchronizeChunk(e, t) {
    if (!(
      this._disposed ||
      e == null ||
      this._sendMessageCallback == null ||
      !this.canChunkExist(e, t) ||
      (e.inFlightChunkIndices.get(t) ?? false)
    )) {
      e.inFlightChunkIndices.set(t, true);
      this._sendMessageCallback(
        new GetBadgeLeaderboardMessageComposer(e.type, e.rarity, t, BadgeLeaderboardDataServer.CHUNK_SIZE),
      );
    }
  }
  canChunkExist(e, t) {
    return t < 0 ? false : e.totalEntries < 0 ? true : t * BadgeLeaderboardDataServer.CHUNK_SIZE < e.totalEntries;
  }
  getContext(e, t) {
    let r = this.getContextKey(e, t);
    let a = this._contexts.get(r) ?? null;
    if (a == null) {
      a = new BadgeLeaderboardDataServerContext(e, t, r);
      this._contexts.set(r, a);
    }
    return a;
  }
  getChunkIndex(e) {
    return Math.trunc(e / BadgeLeaderboardDataServer.PAGES_PER_CHUNK);
  }
  getContextKey(e, t) {
    return `${e}:${t}`;
  }
};
