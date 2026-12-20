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
  requestPage(type, rarity, activePage, activeCallback) {
    if (this._disposed || activeCallback == null) return;
    if (activePage < 0) {
      activePage = 0;
    }
    let context = this.getContext(type, rarity);
    this._activeContextKey = context.key;
    this._activePage = activePage;
    this._activeCallback = activeCallback;
    this._activeRequestId++;
    this._activeDeliveredChunkSyncTime = -1;
    this._deliveredRequestId = -1;
    let resolvedPage = this.resolvePage(context, activePage);
    if (resolvedPage != null) {
      this.deliverPage(resolvedPage);
      if (resolvedPage.isStale) {
        this.synchronizeChunk(context, resolvedPage.chunkIndex);
      }
    } else {
      let chunkIndex = this.getChunkIndex(activePage);
      if (this.canChunkExist(context, chunkIndex)) {
        this.synchronizeChunk(context, chunkIndex);
      } else {
        this.deliverPage(
          new BadgeLeaderboardResolvedPage(
            new BadgeLeaderboardPageData(type, rarity, activePage, context.totalEntries, [], context.ownEntry),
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
    let resolvedPage = this.resolvePage(badgeLeaderboardDataServerContext, this._activePage);
    if (resolvedPage != null) {
      this.deliverPage(resolvedPage);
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
  resolvePage(badgeLeaderboardDataServerContext, page) {
    let chunkIndex = this.getChunkIndex(page);
    let chunk = badgeLeaderboardDataServerContext.chunks.get(chunkIndex) ?? null;
    if (chunk == null) return null;
    let offset = (page % BadgeLeaderboardDataServer.PAGES_PER_CHUNK) * BadgeLeaderboardDataServer.PAGE_SIZE;
    let entries = [];
    let count = Math.max(0, Math.min(BadgeLeaderboardDataServer.PAGE_SIZE, chunk.entries.length - offset));
    for (let i = 0; i < count; i++) entries.push(chunk.entries[offset + i]);
    let ownEntry = chunk.ownEntry ?? badgeLeaderboardDataServerContext.ownEntry;
    let isStale = getTimer() - chunk.lastSynchronizedAt > BadgeLeaderboardDataServer.CHUNK_REFRESH_INTERVAL_MS;
    return new BadgeLeaderboardResolvedPage(
      new BadgeLeaderboardPageData(
        badgeLeaderboardDataServerContext.type,
        badgeLeaderboardDataServerContext.rarity,
        page,
        chunk.totalEntries,
        entries,
        ownEntry,
      ),
      chunkIndex,
      chunk.lastSynchronizedAt,
      isStale,
    );
  }
  prefetchAroundPage(badgeLeaderboardDataServerContext, page) {
    let chunkIndex = this.getChunkIndex(page);
    if (
      (chunkIndex + 1) * BadgeLeaderboardDataServer.PAGES_PER_CHUNK - 1 - page >
      BadgeLeaderboardDataServer.PREFETCH_BOUNDARY_DISTANCE
    )
      return;
    let nextChunkIndex = chunkIndex + 1;
    if (!this.canChunkExist(badgeLeaderboardDataServerContext, nextChunkIndex)) return;
    let nextChunk = badgeLeaderboardDataServerContext.chunks.get(nextChunkIndex) ?? null;
    if (
      nextChunk == null ||
      getTimer() - nextChunk.lastSynchronizedAt > BadgeLeaderboardDataServer.CHUNK_REFRESH_INTERVAL_MS
    ) {
      this.synchronizeChunk(badgeLeaderboardDataServerContext, nextChunkIndex);
    }
  }
  synchronizeChunk(badgeLeaderboardDataServerContext, chunkIndex) {
    if (!(
      this._disposed ||
      badgeLeaderboardDataServerContext == null ||
      this._sendMessageCallback == null ||
      !this.canChunkExist(badgeLeaderboardDataServerContext, chunkIndex) ||
      (badgeLeaderboardDataServerContext.inFlightChunkIndices.get(chunkIndex) ?? false)
    )) {
      badgeLeaderboardDataServerContext.inFlightChunkIndices.set(chunkIndex, true);
      this._sendMessageCallback(
        new GetBadgeLeaderboardMessageComposer(
          badgeLeaderboardDataServerContext.type,
          badgeLeaderboardDataServerContext.rarity,
          chunkIndex,
          BadgeLeaderboardDataServer.CHUNK_SIZE,
        ),
      );
    }
  }
  canChunkExist(badgeLeaderboardDataServerContext, chunkIndex) {
    return chunkIndex < 0
      ? false
      : badgeLeaderboardDataServerContext.totalEntries < 0
        ? true
        : chunkIndex * BadgeLeaderboardDataServer.CHUNK_SIZE < badgeLeaderboardDataServerContext.totalEntries;
  }
  getContext(type, rarity) {
    let contextKey = this.getContextKey(type, rarity);
    let context = this._contexts.get(contextKey) ?? null;
    if (context == null) {
      context = new BadgeLeaderboardDataServerContext(type, rarity, contextKey);
      this._contexts.set(contextKey, context);
    }
    return context;
  }
  getChunkIndex(page) {
    return Math.trunc(page / BadgeLeaderboardDataServer.PAGES_PER_CHUNK);
  }
  getContextKey(type, rarity) {
    return `${type}:${rarity}`;
  }
};
