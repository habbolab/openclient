var VariableLeaderboardPagingState = class VariableLeaderboardPagingState {
  static {
    __name(this, "VariableLeaderboardPagingState");
  }
  static MAX_CLIENT_PAGE_SIZE = 20;
  static SERVER_CHUNK_SIZE = 50;
  _entriesPerPage;
  _clientPage = 0;
  _lastMoveDirection = 0;
  _totalKnown = false;
  _totalCount = 0;
  _subscribedChunkIndices = [];
  constructor(e) {
    this._entriesPerPage = e | 0;
  }
  reset() {
    this._clientPage = 0;
    this._lastMoveDirection = 0;
    this._totalKnown = false;
    this._totalCount = 0;
    this._subscribedChunkIndices = [];
  }
  moveTo(clientPage) {
    clientPage |= 0;
    return !this._totalKnown || clientPage < 0 || clientPage >= this.pageCount || clientPage === this._clientPage
      ? false
      : ((this._lastMoveDirection = clientPage > this._clientPage ? 1 : -1), (this._clientPage = clientPage), true);
  }
  applyExactTotal(e) {
    this._totalKnown = true;
    this._totalCount = Math.max(0, e | 0);
    let t = this.pageCount - 1;
    return this._clientPage <= t ? false : ((this._clientPage = t), (this._lastMoveDirection = -1), true);
  }
  desiredChunkIndices() {
    let e = [this.currentChunkIndex];
    if (this.lastChunkIndex !== this.currentChunkIndex) {
      e.push(this.lastChunkIndex);
      return e;
    }
    if (!this._totalKnown) return e;
    let t = -1;
    if (
      this._lastMoveDirection > 0 &&
      this.firstRowIndex + 3 * this._entriesPerPage >
        (this.currentChunkIndex + 1) * VariableLeaderboardPagingState.SERVER_CHUNK_SIZE &&
      this.currentChunkIndex < this.chunkCount - 1
    ) {
      t = this.currentChunkIndex + 1;
    } else {
      if (
        this._lastMoveDirection < 0 &&
        this.firstRowIndex - 2 * this._entriesPerPage <
          this.currentChunkIndex * VariableLeaderboardPagingState.SERVER_CHUNK_SIZE &&
        this.currentChunkIndex > 0
      ) {
        t = this.currentChunkIndex - 1;
      }
    }
    if (t < 0) {
      for (let r of this._subscribedChunkIndices)
        if (
          r !== this.currentChunkIndex &&
          Math.abs(r - this.currentChunkIndex) === 1 &&
          r >= 0 &&
          r < this.chunkCount
        ) {
          t = r;
          break;
        }
    }
    if (t >= 0) {
      e.push(t);
      e.sort(VariableLeaderboardPagingState.compareInts);
    }
    return e;
  }
  replaceSubscribedChunks(e) {
    this._subscribedChunkIndices = e.slice().sort(VariableLeaderboardPagingState.compareInts);
  }
  get clientPage() {
    return this._clientPage;
  }
  get entriesPerPage() {
    return this._entriesPerPage;
  }
  set entriesPerPage(entriesPerPage) {
    entriesPerPage |= 0;
    if (this._entriesPerPage !== entriesPerPage) {
      this._entriesPerPage = entriesPerPage;
      this._clientPage = 0;
      this._lastMoveDirection = 0;
    }
  }
  get currentChunkIndex() {
    return Math.floor(this.firstRowIndex / VariableLeaderboardPagingState.SERVER_CHUNK_SIZE) | 0;
  }
  get lastChunkIndex() {
    let e = Math.min(this.firstRowIndex + this._entriesPerPage, this._totalCount) | 0;
    return Math.floor(Math.max(this.firstRowIndex, e - 1) / VariableLeaderboardPagingState.SERVER_CHUNK_SIZE) | 0;
  }
  get firstRowIndex() {
    return (this._clientPage * this._entriesPerPage) | 0;
  }
  get totalKnown() {
    return this._totalKnown;
  }
  get totalCount() {
    return this._totalCount;
  }
  get pageCount() {
    return this._totalKnown && this._totalCount > 0 ? Math.ceil(this._totalCount / this._entriesPerPage) | 0 : 1;
  }
  get chunkCount() {
    return this._totalKnown && this._totalCount > 0
      ? Math.ceil(this._totalCount / VariableLeaderboardPagingState.SERVER_CHUNK_SIZE) | 0
      : 1;
  }
  get subscribedChunkIndices() {
    return this._subscribedChunkIndices.slice();
  }
  static compareInts(e, t) {
    return e < t ? -1 : e > t ? 1 : 0;
  }
};
