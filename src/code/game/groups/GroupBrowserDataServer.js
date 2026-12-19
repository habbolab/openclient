var GroupBrowserDataServer = class GroupBrowserDataServer {
  constructor(e) {
    this._r96451f97e724c3 = e;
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
  requestPage(e, t, r, a, s) {
    if (e !== this._r3a04dac2dd688d || t !== this._query) {
      this.invalidate();
      this._r3a04dac2dd688d = e;
      this._query = t;
    }
    this._page = Math.max(0, r);
    this._rae61fc3f2e767a = a;
    this._onError = s;
    let o = this._r5523d94431c8a5;
    let d = this._chunkStates.get(o);
    if (d) {
      this.deliver(d);
    }
    if (!d || this.isStale(d)) {
      this.synchronizeChunk(o);
    }
    this._rc2a987324f3f81();
  }
  onResult(e) {
    let t = this._requests.get(e.requestId);
    if (
      this._disposed ||
      t == null ||
      (this._requests.delete(e.requestId),
      this._r39d4d59f7c3b52.delete(t),
      e._r29479b22697430 !== this._r3a04dac2dd688d || e.normalizedQuery?.toLowerCase() !== this._query.toLowerCase())
    )
      return;
    if (e.resultCode !== 0) {
      if (t === this._r5523d94431c8a5) {
        this._onError?.(e.resultCode);
      }
      return;
    }
    if (e.pageSize !== GroupBrowserDataServer.CHUNK_SIZE || !e.entries) return;
    if (this._r8455a8b05fce49 !== e._r64bc5e13ca9876) {
      this._chunkStates.clear();
    }
    this._r8455a8b05fce49 = e._r64bc5e13ca9876;
    let r = { entries: e.entries.slice(), _r54cce3d7ba985e: getTimer() };
    this._chunkStates.set(e.pageIndex, r);
    this._page = Math.min(
      this._page,
      Math.max(0, Math.ceil(this._r8455a8b05fce49 / GroupBrowserDataServer.PAGE_SIZE) - 1),
    );
    if (e.pageIndex === this._r5523d94431c8a5) {
      this.deliver(r);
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
  deliver(e) {
    let t = (this._page % GroupBrowserDataServer.PAGES_PER_CHUNK) * GroupBrowserDataServer.PAGE_SIZE;
    this._rae61fc3f2e767a?.(
      e.entries.slice(t, t + GroupBrowserDataServer.PAGE_SIZE),
      this._page,
      this._r8455a8b05fce49,
    );
  }
  synchronizeChunk(e) {
    if (
      this._r39d4d59f7c3b52.has(e) ||
      (this._r8455a8b05fce49 >= 0 && e > 0 && e * GroupBrowserDataServer.CHUNK_SIZE >= this._r8455a8b05fce49)
    )
      return;
    let t = ++this._rd746775a154dc0;
    this._requests.set(t, e);
    this._r39d4d59f7c3b52.add(e);
    this._r96451f97e724c3?.(
      new SearchGroupsMessageComposer(t, this._r3a04dac2dd688d, e, GroupBrowserDataServer.CHUNK_SIZE, this._query),
    );
  }
  _rc2a987324f3f81() {
    let e = this._r5523d94431c8a5 + 1;
    if (
      e * GroupBrowserDataServer.PAGES_PER_CHUNK - 1 - this._page > 1 ||
      this._r8455a8b05fce49 < 0 ||
      e * GroupBrowserDataServer.CHUNK_SIZE >= this._r8455a8b05fce49
    )
      return;
    let r = this._chunkStates.get(e);
    if (!r || this.isStale(r)) {
      this.synchronizeChunk(e);
    }
  }
  isStale(e) {
    return getTimer() - e._r54cce3d7ba985e > GroupBrowserDataServer.CHUNK_REFRESH_INTERVAL_MS;
  }
  _rc26409102a4bb7() {
    if (this._chunkStates.size <= GroupBrowserDataServer._reb268df2eb24ff) return;
    let e = -1;
    let t = -1;
    for (let r of this._chunkStates.keys()) {
      let a = Math.abs(r - this._r5523d94431c8a5);
      if (a > t) {
        t = a;
        e = r;
      }
    }
    this._chunkStates.delete(e);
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
