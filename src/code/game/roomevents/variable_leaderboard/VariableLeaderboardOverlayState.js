var VariableLeaderboardOverlayState = class {
  constructor(descriptor) {
    this._descriptor = descriptor;
    this._paging = new VariableLeaderboardPagingState(descriptor.entriesPerPage);
    this._renderedRows = Array(VariableLeaderboardPagingState.MAX_CLIENT_PAGE_SIZE).fill(null);
  }
  static {
    __name(this, "VariableLeaderboardOverlayState");
  }
  _selectedVariableId = null;
  _paging;
  _chunkStates = {};
  _subscribedVariableId = null;
  _view = null;
  _viewAttached = false;
  _editDraft = null;
  _descriptorDirty = true;
  _renderedSelection = null;
  _renderedSelectionSet = false;
  _renderedBodyState = -1;
  _renderedPageNumber = -1;
  _renderedPageCount = -1;
  _renderedPreviousEnabled = false;
  _renderedNextEnabled = false;
  _renderedRows;
  _renderedRowsInitialized = false;
  offers(variableId) {
    if (variableId == null) return false;
    for (let choice of this._descriptor.choices) if (choice.variableId === variableId) return true;
    return false;
  }
  applyDescriptor(descriptor) {
    this._descriptor = descriptor;
    this._descriptorDirty = true;
  }
  resetQueryScope(selectedVariableId) {
    this._selectedVariableId = selectedVariableId;
    this._paging.reset();
    this._chunkStates = {};
    this._subscribedVariableId = null;
    this.invalidateVisibleRendering();
  }
  replaceSubscription(chunkIndices) {
    let sortedChunkIndices = chunkIndices.slice();
    sortedChunkIndices.sort((left, right) => (left < right ? -1 : left > right ? 1 : 0));
    let subscribedChunkIndices = this._paging.subscribedChunkIndices;
    if (
      this._subscribedVariableId === this._selectedVariableId &&
      subscribedChunkIndices.length === sortedChunkIndices.length &&
      subscribedChunkIndices.every((chunkIndex, index) => chunkIndex === sortedChunkIndices[index])
    )
      return false;
    this._subscribedVariableId = this._selectedVariableId;
    this._paging.replaceSubscribedChunks(sortedChunkIndices);
    for (let chunkKey in this._chunkStates)
      if (!sortedChunkIndices.includes(Number(chunkKey) | 0)) {
        delete this._chunkStates[chunkKey];
      }
    for (let chunkIndex of sortedChunkIndices)
      if (this._chunkStates[String(chunkIndex)] == null) {
        this._chunkStates[String(chunkIndex)] = new VariableLeaderboardChunkState();
      }
    return true;
  }
  clearSubscription() {
    this._subscribedVariableId = null;
    this._paging.replaceSubscribedChunks([]);
    this._chunkStates = {};
    this.invalidateVisibleRendering();
  }
  getChunk(chunkIndex) {
    return this._chunkStates[String(chunkIndex | 0)] ?? null;
  }
  hasRequestedChunk(chunkIndex) {
    return this._paging.subscribedChunkIndices.includes(chunkIndex | 0);
  }
  set view(view) {
    this._view = view;
    this._viewAttached = false;
    this.invalidateViewRendering();
  }
  get view() {
    return this._view;
  }
  invalidateViewRendering() {
    this._descriptorDirty = true;
    this._renderedSelection = null;
    this._renderedSelectionSet = false;
    this._renderedBodyState = this._renderedPageNumber = this._renderedPageCount = -1;
    this._renderedPreviousEnabled = this._renderedNextEnabled = false;
    this.invalidateVisibleRendering();
  }
  invalidateVisibleRendering() {
    this._renderedRows = Array(VariableLeaderboardPagingState.MAX_CLIENT_PAGE_SIZE).fill(null);
    this._renderedRowsInitialized = false;
  }
  disposeView() {
    if (this._view != null) {
      this._view.dispose();
      this._view = null;
    }
    this._viewAttached = false;
  }
  get overlayInstanceId() {
    return this._descriptor.overlayInstanceId;
  }
  get descriptor() {
    return this._descriptor;
  }
  get selectedVariableId() {
    return this._selectedVariableId;
  }
  get paging() {
    return this._paging;
  }
  get subscribedVariableId() {
    return this._subscribedVariableId;
  }
  get viewAttached() {
    return this._viewAttached;
  }
  set viewAttached(viewAttached) {
    this._viewAttached = !!viewAttached;
  }
  get editDraft() {
    return this._editDraft;
  }
  set editDraft(editDraft) {
    this._editDraft = editDraft;
  }
  get descriptorDirty() {
    return this._descriptorDirty;
  }
  markDescriptorRendered() {
    this._descriptorDirty = false;
  }
  get renderedSelection() {
    return this._renderedSelection;
  }
  get renderedSelectionSet() {
    return this._renderedSelectionSet;
  }
  markRenderedSelection(renderedSelection) {
    this._renderedSelection = renderedSelection;
    this._renderedSelectionSet = true;
  }
  get renderedBodyState() {
    return this._renderedBodyState;
  }
  set renderedBodyState(renderedBodyState) {
    this._renderedBodyState = renderedBodyState | 0;
  }
  get renderedPageNumber() {
    return this._renderedPageNumber;
  }
  get renderedPageCount() {
    return this._renderedPageCount;
  }
  get renderedPreviousEnabled() {
    return this._renderedPreviousEnabled;
  }
  get renderedNextEnabled() {
    return this._renderedNextEnabled;
  }
  markRenderedPager(pageNumber, pageCount, previousEnabled, nextEnabled) {
    this._renderedPageNumber = pageNumber | 0;
    this._renderedPageCount = pageCount | 0;
    this._renderedPreviousEnabled = !!previousEnabled;
    this._renderedNextEnabled = !!nextEnabled;
  }
  renderedRowAt(index) {
    index |= 0;
    if (index < 0 || index >= this._renderedRows.length)
      throw new RangeError("Fixed leaderboard row vector index out of bounds");
    return this._renderedRows[index];
  }
  setRenderedRowAt(index, variableLeaderboardRowData) {
    index |= 0;
    if (index < 0 || index >= this._renderedRows.length)
      throw new RangeError("Fixed leaderboard row vector index out of bounds");
    this._renderedRows[index] = variableLeaderboardRowData;
  }
  get renderedRowsInitialized() {
    return this._renderedRowsInitialized;
  }
  markRenderedRowsInitialized() {
    this._renderedRowsInitialized = true;
  }
};
