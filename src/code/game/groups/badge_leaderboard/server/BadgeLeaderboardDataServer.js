var BadgeLeaderboardDataServer = class BadgeLeaderboardDataServer {
  constructor(sendMessageCallback) {
    this._sendMessageCallback = sendMessageCallback;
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
  requestPage(e, t, activePage, activeCallback) {
    if (this._disposed || activeCallback == null) return;
    if (activePage < 0) {
      activePage = 0;
    }
    let context = this.getContext(e, t);
    this._activeContextKey = context.key;
    this._activePage = activePage;
    this._activeCallback = activeCallback;
    this._activeRequestId++;
    this._activeDeliveredChunkSyncTime = -1;
    this._deliveredRequestId = -1;
    let o = this.resolvePage(context, activePage);
    if (o != null) {
      this.deliverPage(o);
      if (o.isStale) {
        this.synchronizeChunk(context, o.chunkIndex);
      }
    } else {
      let chunkIndex = this.getChunkIndex(activePage);
      if (this.canChunkExist(context, chunkIndex)) {
        this.synchronizeChunk(context, chunkIndex);
      } else {
        this.deliverPage(
          new BadgeLeaderboardResolvedPage(
            new BadgeLeaderboardPageData(e, t, activePage, context.totalEntries, [], context.ownEntry),
            chunkIndex,
            -1,
            false,
          ),
        );
      }
    }
    this.prefetchAroundPage(context, activePage);
  }
  onBadgeLeaderboardResult(badgeLeaderboardResultMessageParser) {
    if (
      this._disposed ||
      badgeLeaderboardResultMessageParser == null ||
      badgeLeaderboardResultMessageParser.size !== BadgeLeaderboardDataServer.CHUNK_SIZE
    )
      return;
    let context = this.getContext(badgeLeaderboardResultMessageParser.type, badgeLeaderboardResultMessageParser.rarity);
    let timer = getTimer();
    let badgeLeaderboardDataServerChunk = new BadgeLeaderboardDataServerChunk(
      badgeLeaderboardResultMessageParser.page,
      badgeLeaderboardResultMessageParser.totalEntries,
      badgeLeaderboardResultMessageParser.entries == null ? [] : badgeLeaderboardResultMessageParser.entries.concat(),
      badgeLeaderboardResultMessageParser.ownEntry,
      timer,
    );
    context.chunks.set(badgeLeaderboardDataServerChunk.chunkIndex, badgeLeaderboardDataServerChunk);
    context.inFlightChunkIndices.set(badgeLeaderboardDataServerChunk.chunkIndex, false);
    context.totalEntries = badgeLeaderboardResultMessageParser.totalEntries;
    context.ownEntry = badgeLeaderboardResultMessageParser.ownEntry;
    if (this._activeContextKey === context.key) {
      this.deliverActivePageIfAvailable(context);
      this.prefetchAroundPage(context, this._activePage);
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
  deliverActivePageIfAvailable(badgeLeaderboardDataServerContext) {
    let t = this.resolvePage(badgeLeaderboardDataServerContext, this._activePage);
    if (t != null) {
      this.deliverPage(t);
    }
  }
  deliverPage(badgeLeaderboardResolvedPage) {
    if (!(
      this._activeCallback == null ||
      badgeLeaderboardResolvedPage == null ||
      this._disposed ||
      badgeLeaderboardResolvedPage.data.page !== this._activePage ||
      this.getContextKey(badgeLeaderboardResolvedPage.data.type, badgeLeaderboardResolvedPage.data.rarity) !==
        this._activeContextKey ||
      (this._deliveredRequestId === this._activeRequestId &&
        this._activeDeliveredChunkSyncTime === badgeLeaderboardResolvedPage.chunkSyncTime)
    )) {
      this._deliveredRequestId = this._activeRequestId;
      this._activeDeliveredChunkSyncTime = badgeLeaderboardResolvedPage.chunkSyncTime;
      this._activeCallback(badgeLeaderboardResolvedPage.data);
    }
  }
  resolvePage(badgeLeaderboardDataServerContext, t) {
    let chunkIndex = this.getChunkIndex(t);
    let a = badgeLeaderboardDataServerContext.chunks.get(chunkIndex) ?? null;
    if (a == null) return null;
    let o = (t % BadgeLeaderboardDataServer.PAGES_PER_CHUNK) * BadgeLeaderboardDataServer.PAGE_SIZE;
    let d = [];
    let c = Math.max(0, Math.min(BadgeLeaderboardDataServer.PAGE_SIZE, a.entries.length - o));
    for (let i = 0; i < c; i++) d.push(a.entries[o + i]);
    let ownEntry = a.ownEntry ?? badgeLeaderboardDataServerContext.ownEntry;
    let l = getTimer() - a.lastSynchronizedAt > BadgeLeaderboardDataServer.CHUNK_REFRESH_INTERVAL_MS;
    return new BadgeLeaderboardResolvedPage(
      new BadgeLeaderboardPageData(
        badgeLeaderboardDataServerContext.type,
        badgeLeaderboardDataServerContext.rarity,
        t,
        a.totalEntries,
        d,
        ownEntry,
      ),
      chunkIndex,
      a.lastSynchronizedAt,
      l,
    );
  }
  prefetchAroundPage(badgeLeaderboardDataServerContext, t) {
    let chunkIndex = this.getChunkIndex(t);
    if (
      (chunkIndex + 1) * BadgeLeaderboardDataServer.PAGES_PER_CHUNK - 1 - t >
      BadgeLeaderboardDataServer.PREFETCH_BOUNDARY_DISTANCE
    )
      return;
    let s = chunkIndex + 1;
    if (!this.canChunkExist(badgeLeaderboardDataServerContext, s)) return;
    let o = badgeLeaderboardDataServerContext.chunks.get(s) ?? null;
    if (o == null || getTimer() - o.lastSynchronizedAt > BadgeLeaderboardDataServer.CHUNK_REFRESH_INTERVAL_MS) {
      this.synchronizeChunk(badgeLeaderboardDataServerContext, s);
    }
  }
  synchronizeChunk(badgeLeaderboardDataServerContext, t) {
    if (!(
      this._disposed ||
      badgeLeaderboardDataServerContext == null ||
      this._sendMessageCallback == null ||
      !this.canChunkExist(badgeLeaderboardDataServerContext, t) ||
      (badgeLeaderboardDataServerContext.inFlightChunkIndices.get(t) ?? false)
    )) {
      badgeLeaderboardDataServerContext.inFlightChunkIndices.set(t, true);
      this._sendMessageCallback(
        new GetBadgeLeaderboardMessageComposer(
          badgeLeaderboardDataServerContext.type,
          badgeLeaderboardDataServerContext.rarity,
          t,
          BadgeLeaderboardDataServer.CHUNK_SIZE,
        ),
      );
    }
  }
  canChunkExist(badgeLeaderboardDataServerContext, t) {
    return t < 0
      ? false
      : badgeLeaderboardDataServerContext.totalEntries < 0
        ? true
        : t * BadgeLeaderboardDataServer.CHUNK_SIZE < badgeLeaderboardDataServerContext.totalEntries;
  }
  getContext(e, t) {
    let contextKey = this.getContextKey(e, t);
    let a = this._contexts.get(contextKey) ?? null;
    if (a == null) {
      a = new BadgeLeaderboardDataServerContext(e, t, contextKey);
      this._contexts.set(contextKey, a);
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
