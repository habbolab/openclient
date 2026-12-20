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
  constructor(entriesPerPage) {
    this._entriesPerPage = entriesPerPage | 0;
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
  applyExactTotal(totalCount) {
    this._totalKnown = true;
    this._totalCount = Math.max(0, totalCount | 0);
    let lastPage = this.pageCount - 1;
    return this._clientPage <= lastPage ? false : ((this._clientPage = lastPage), (this._lastMoveDirection = -1), true);
  }
  desiredChunkIndices() {
    let chunkIndices = [this.currentChunkIndex];
    if (this.lastChunkIndex !== this.currentChunkIndex) {
      chunkIndices.push(this.lastChunkIndex);
      return chunkIndices;
    }
    if (!this._totalKnown) return chunkIndices;
    let extraChunkIndex = -1;
    if (
      this._lastMoveDirection > 0 &&
      this.firstRowIndex + 3 * this._entriesPerPage >
        (this.currentChunkIndex + 1) * VariableLeaderboardPagingState.SERVER_CHUNK_SIZE &&
      this.currentChunkIndex < this.chunkCount - 1
    ) {
      extraChunkIndex = this.currentChunkIndex + 1;
    } else {
      if (
        this._lastMoveDirection < 0 &&
        this.firstRowIndex - 2 * this._entriesPerPage <
          this.currentChunkIndex * VariableLeaderboardPagingState.SERVER_CHUNK_SIZE &&
        this.currentChunkIndex > 0
      ) {
        extraChunkIndex = this.currentChunkIndex - 1;
      }
    }
    if (extraChunkIndex < 0) {
      for (let subscribedIndex of this._subscribedChunkIndices)
        if (
          subscribedIndex !== this.currentChunkIndex &&
          Math.abs(subscribedIndex - this.currentChunkIndex) === 1 &&
          subscribedIndex >= 0 &&
          subscribedIndex < this.chunkCount
        ) {
          extraChunkIndex = subscribedIndex;
          break;
        }
    }
    if (extraChunkIndex >= 0) {
      chunkIndices.push(extraChunkIndex);
      chunkIndices.sort(VariableLeaderboardPagingState.compareInts);
    }
    return chunkIndices;
  }
  replaceSubscribedChunks(chunkIndices) {
    this._subscribedChunkIndices = chunkIndices.slice().sort(VariableLeaderboardPagingState.compareInts);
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
    let endRowIndex = Math.min(this.firstRowIndex + this._entriesPerPage, this._totalCount) | 0;
    return (
      Math.floor(Math.max(this.firstRowIndex, endRowIndex - 1) / VariableLeaderboardPagingState.SERVER_CHUNK_SIZE) | 0
    );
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
  static compareInts(left, right) {
    return left < right ? -1 : left > right ? 1 : 0;
  }
};
