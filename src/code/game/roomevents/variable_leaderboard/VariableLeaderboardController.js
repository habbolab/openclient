var VariableLeaderboardController = class VariableLeaderboardController {
  constructor(roomEvents, context, avatarRenderManager = null, groupsManager = null) {
    this._roomEvents = roomEvents;
    this._context = context;
    this._avatarRenderManager = avatarRenderManager;
    this._groupsManager = groupsManager;
    this._communication = roomEvents.communication;
    this._roomEngine = roomEvents.roomEngine;
    this._messageEvents = [
      new VariableLeaderboardSnapshotMessageEvent((event) => this.onSnapshot(event)),
      new VariableLeaderboardChunkUpdateMessageEvent((event) => this.onChunkUpdate(event)),
      new RoomEntryInfoMessageEvent((event) => this.onRoomEntryInfo(event)),
      new CloseConnectionMessageEvent((event) => this.onRoomConnectionClosed(event)),
    ];
    for (let messageEvent of this._messageEvents) this._communication.addHabboConnectionMessageEvent(messageEvent);
    this.ensureContextReceiver();
  }
  static {
    __name(this, "VariableLeaderboardController");
  }
  static BODY_LOADING = 0;
  static BODY_AVAILABLE = 1;
  static BODY_NO_ENTRIES = 2;
  static MAX_OVERLAYS = 4;
  static MAX_CHOICES = 10;
  static RELATIVE_TIME_REFRESH_INTERVAL_MS = 3e4;
  static NULL_VARIABLE_ID = "0";
  _communication;
  _roomEngine;
  _messageEvents;
  _hasActiveRoom = false;
  _activeRoomId = 0;
  _snapshotReceived = false;
  _overlays = {};
  _overlayOrder = [];
  _host = null;
  _variableLeaderboardControllerHostContainer = null;
  _updateReceiverRegistered = false;
  _draftView = null;
  _draftViewAttached = false;
  _relativeTimeRefreshElapsedMs = 0;
  _editing = false;
  _editContext = null;
  _editDraft = null;
  _editOverlayInstanceId = 0;
  _editLocationCallback = null;
  _disposed = false;
  roomSessionStarted() {
    this.clearRoomState();
  }
  roomSessionEnded() {
    this.clearRoomState();
  }
  roomDisposed(roomId) {
    if (this._hasActiveRoom && (roomId | 0) === this._activeRoomId) {
      this.clearRoomState();
    }
  }
  onRoomConnectionClosed(closeConnectionMessageEvent) {
    this.clearRoomState();
  }
  onRoomEntryInfo(roomEntryInfoMessageEvent) {
    let guestRoomId = roomEntryInfoMessageEvent.getParser().guestRoomId;
    if (guestRoomId !== 0) {
      if (this._hasActiveRoom && this._activeRoomId === guestRoomId) {
        this.tryBindHost();
        return;
      }
      this.clearRoomState();
      this._hasActiveRoom = true;
      this._activeRoomId = guestRoomId;
      this._roomEvents.send(
        new VariableLeaderboardReplaceSubscriptionMessageComposer(
          0,
          0,
          VariableLeaderboardController.NULL_VARIABLE_ID,
          [],
        ),
      );
      this.tryBindHost();
    }
  }
  onSnapshot(variableLeaderboardSnapshotMessageEvent) {
    if (!this._hasActiveRoom) return;
    let parser = variableLeaderboardSnapshotMessageEvent.getParser();
    if (!parser.valid) return;
    let snapshotReceived = this._snapshotReceived;
    this._snapshotReceived = true;
    let receivedOverlayIds = new Set();
    let changed = false;
    for (let descriptor of parser.descriptors) {
      receivedOverlayIds.add(String(descriptor.overlayInstanceId));
      changed = this.applyDescriptor(descriptor) || changed;
    }
    let knownOverlayIds = this._overlayOrder.concat();
    for (let overlayId of knownOverlayIds)
      if (!receivedOverlayIds.has(String(overlayId))) {
        changed = this.applyRemoval(overlayId) || changed;
      }
    if (changed || !snapshotReceived) {
      this.synchronizeViews();
    }
  }
  applyDescriptor(variableLeaderboardDescriptorData) {
    if (!VariableLeaderboardController.isDescriptorStructurallyValid(variableLeaderboardDescriptorData)) return false;
    let key = String(variableLeaderboardDescriptorData.overlayInstanceId);
    let overlayState = this._overlays[key];
    if (overlayState != null && variableLeaderboardDescriptorData.queryRevision < overlayState.descriptor.queryRevision)
      return false;
    if (overlayState == null) {
      if (this._overlayOrder.length >= VariableLeaderboardController.MAX_OVERLAYS) return false;
      overlayState = new VariableLeaderboardOverlayState(variableLeaderboardDescriptorData);
      overlayState.resetQueryScope(
        VariableLeaderboardController.resolveSelection(variableLeaderboardDescriptorData, null),
      );
      if (
        this._editing &&
        this._editContext != null &&
        this._editContext.published &&
        variableLeaderboardDescriptorData.overlayInstanceId === this._editOverlayInstanceId
      ) {
        overlayState.editDraft = this._editDraft;
      }
      this._overlays[key] = overlayState;
      this._overlayOrder.push(variableLeaderboardDescriptorData.overlayInstanceId);
      if (this._host != null) {
        this.bootstrapSubscription(overlayState);
      }
    } else {
      let queryRevision = overlayState.descriptor.queryRevision;
      let selectedVariableId = overlayState.selectedVariableId;
      overlayState.applyDescriptor(variableLeaderboardDescriptorData);
      let resolvedSelection = VariableLeaderboardController.resolveSelection(
        variableLeaderboardDescriptorData,
        selectedVariableId,
      );
      if (
        variableLeaderboardDescriptorData.queryRevision !== queryRevision ||
        resolvedSelection !== selectedVariableId
      ) {
        overlayState.resetQueryScope(resolvedSelection);
        if (this._host != null) {
          this.bootstrapSubscription(overlayState);
        }
      }
      this.refreshView(overlayState);
      this.projectView(overlayState);
    }
    return true;
  }
  applyRemoval(overlayInstanceId) {
    let key = String(overlayInstanceId | 0);
    let overlayState = this._overlays[key];
    if (overlayState == null) return false;
    if (this._editing && this._editOverlayInstanceId === overlayInstanceId) {
      this.endLocationEdit();
    }
    this.removeStateView(overlayState);
    delete this._overlays[key];
    let index = this._overlayOrder.indexOf(overlayInstanceId);
    if (index >= 0) {
      this._overlayOrder.splice(index, 1);
    }
    return true;
  }
  onChunkUpdate(variableLeaderboardChunkUpdateMessageEvent) {
    if (!this._hasActiveRoom || !this._snapshotReceived) return;
    let parser = variableLeaderboardChunkUpdateMessageEvent.getParser();
    if (!parser.valid) return;
    let overlayState = this._overlays[String(parser.overlayInstanceId)];
    if (
      overlayState == null ||
      parser.queryRevision !== overlayState.descriptor.queryRevision ||
      parser.selectedVariableId !== overlayState.selectedVariableId ||
      !overlayState.hasRequestedChunk(parser.chunkIndex)
    )
      return;
    let chunk = overlayState.getChunk(parser.chunkIndex);
    if (!(chunk == null || parser.rows.length > VariableLeaderboardPagingState.SERVER_CHUNK_SIZE)) {
      chunk.applyRows(parser.rows);
      overlayState.paging.applyExactTotal(parser.totalCount);
      this.reconcileSubscription(overlayState);
      this.refreshView(overlayState);
    }
  }
  selectVariable(overlayInstanceId, variableId) {
    let overlayState = this._overlays[String(overlayInstanceId | 0)];
    return overlayState == null ||
      variableId == null ||
      variableId === overlayState.selectedVariableId ||
      !overlayState.offers(variableId)
      ? false
      : (overlayState.resetQueryScope(variableId),
        this.bootstrapSubscription(overlayState),
        this.refreshView(overlayState),
        true);
  }
  showPreviousPage(overlayInstanceId) {
    return this.movePage(overlayInstanceId, -1);
  }
  showNextPage(overlayInstanceId) {
    return this.movePage(overlayInstanceId, 1);
  }
  movePage(overlayInstanceId, delta) {
    let overlayState = this._overlays[String(overlayInstanceId | 0)];
    return overlayState == null || !overlayState.paging.moveTo(overlayState.paging.clientPage + (delta | 0))
      ? false
      : (this.reconcileSubscription(overlayState), this.refreshView(overlayState), true);
  }
  bootstrapSubscription(variableLeaderboardOverlayState) {
    if (variableLeaderboardOverlayState.selectedVariableId == null) {
      variableLeaderboardOverlayState.clearSubscription();
      this.refreshView(variableLeaderboardOverlayState);
      return;
    }
    this.reconcileSubscription(variableLeaderboardOverlayState);
  }
  reconcileSubscription(variableLeaderboardOverlayState) {
    if (!this._hasActiveRoom || !this._snapshotReceived || variableLeaderboardOverlayState.selectedVariableId == null)
      return;
    let chunkIndices = variableLeaderboardOverlayState.paging.desiredChunkIndices();
    if (variableLeaderboardOverlayState.replaceSubscription(chunkIndices)) {
      this._roomEvents.send(
        new VariableLeaderboardReplaceSubscriptionMessageComposer(
          variableLeaderboardOverlayState.overlayInstanceId,
          variableLeaderboardOverlayState.descriptor.queryRevision,
          variableLeaderboardOverlayState.selectedVariableId,
          variableLeaderboardOverlayState.paging.subscribedChunkIndices,
        ),
      );
    }
  }
  updateViewDependencies(avatarRenderManager, groupsManager) {
    if (!(
      this._disposed ||
      (this._avatarRenderManager === avatarRenderManager && this._groupsManager === groupsManager)
    )) {
      this._avatarRenderManager = avatarRenderManager;
      this._groupsManager = groupsManager;
      for (let overlayInstanceId of this._overlayOrder) {
        let overlayState = this._overlays[String(overlayInstanceId)];
        if (overlayState != null && overlayState.view != null && !overlayState.view.disposed) {
          overlayState.view.setDependencies(avatarRenderManager, groupsManager);
        }
      }
      if (this._draftView != null && !this._draftView.disposed) {
        this._draftView.setDependencies(avatarRenderManager, groupsManager);
      }
    }
  }
  synchronizeViews() {
    if (!(this._host == null || this._variableLeaderboardControllerHostContainer == null)) {
      for (let overlayInstanceId of this._overlayOrder) {
        let overlayState = this._overlays[String(overlayInstanceId)];
        if (overlayState != null) {
          if (overlayState.view != null && overlayState.view.disposed) {
            overlayState.view = null;
          }
          if (overlayState.view == null) {
            let variableLeaderboardView = new VariableLeaderboardView(this._roomEvents, this, overlayInstanceId);
            variableLeaderboardView.setDependencies(this._avatarRenderManager, this._groupsManager);
            overlayState.view = variableLeaderboardView;
          }
          if (!(overlayState.view == null || overlayState.view.window == null)) {
            if (!overlayState.viewAttached) {
              overlayState.viewAttached = this.attachToBackgroundLayer(overlayState.view.window);
            }
            if (overlayState.viewAttached) {
              this.refreshView(overlayState);
              this.projectView(overlayState);
            }
          }
        }
      }
      this.synchronizeDraftView();
      this.applyLocationEditVisuals();
    }
  }
  synchronizeDraftView() {
    if (!(
      !this._editing ||
      this._editContext == null ||
      this._editContext.published ||
      this._editDraft == null ||
      this._host == null ||
      this._variableLeaderboardControllerHostContainer == null
    )) {
      if (this._draftView != null && this._draftView.disposed) {
        this._draftView = null;
        this._draftViewAttached = false;
      }
      if (this._draftView == null) {
        this._draftView = new VariableLeaderboardView(this._roomEvents, this, 0);
        this._draftView.setDependencies(this._avatarRenderManager, this._groupsManager);
        this.initializeDraftView();
      }
      !(this._draftView == null || this._draftView.window == null) &&
        (this._draftViewAttached || (this._draftViewAttached = this.attachToBackgroundLayer(this._draftView.window)),
        this._draftViewAttached && this.projectDraftView());
    }
  }
  initializeDraftView() {
    let draftDescriptor = VariableLeaderboardController.createDraftDescriptor(this._editDraft, this._editContext);
    let selectedVariableId = draftDescriptor.choices.length === 0 ? null : draftDescriptor.defaultVariableId;
    this._draftView.setDescriptor(draftDescriptor, selectedVariableId);
    this._draftView.setEditDraft(this._editDraft, this._editContext);
    this._draftView.setBodyState(VariableLeaderboardController.BODY_NO_ENTRIES);
    this._draftView.setPager(1, 1, false, false);
  }
  static createDraftDescriptor(variableLeaderboardConfig, variableLeaderboardContext) {
    let columns = variableLeaderboardConfig.columns.map(
      (column) => new VariableLeaderboardColumnData(column.type, column.label, column.width),
    );
    let choices = variableLeaderboardContext.choices.map(
      (choice) =>
        new VariableLeaderboardChoiceData(
          choice.variableId,
          variableLeaderboardConfig.displayOverrideFor(choice.variableId) ??
            VariableLeaderboardDisplayNameFormatter.suggest(choice.technicalName),
        ),
    );
    let location = variableLeaderboardConfig.location;
    let defaultVariableId = choices.length === 0 ? this.NULL_VARIABLE_ID : choices[0].variableId;
    return new VariableLeaderboardDescriptorData(
      0,
      0,
      variableLeaderboardConfig.title,
      variableLeaderboardConfig.description,
      new VariableLeaderboardLocationData(location.tileX, location.tileY, location.offsetX, location.altitude),
      variableLeaderboardConfig.sortMode,
      columns,
      choices,
      defaultVariableId,
      variableLeaderboardConfig.pageSizeOption,
    );
  }
  applyLocationEditVisuals() {
    for (let overlayInstanceId of this._overlayOrder) {
      let overlayState = this._overlays[String(overlayInstanceId)];
      if (overlayState == null || overlayState.view == null || overlayState.view.disposed) continue;
      let isEditedOverlay =
        this._editing &&
        this._editContext != null &&
        this._editContext.published &&
        overlayInstanceId === this._editOverlayInstanceId;
      overlayState.view.setLocationEditState(isEditedOverlay, this._editing && !isEditedOverlay);
    }
    if (this._draftView != null && !this._draftView.disposed) {
      this._draftView.setLocationEditState(
        this._editing && this._editContext != null && !this._editContext.published,
        false,
      );
    }
  }
  refreshView(variableLeaderboardOverlayState) {
    let view = variableLeaderboardOverlayState.view;
    if (view == null || view.disposed || !variableLeaderboardOverlayState.viewAttached) return;
    let entriesPerPage =
      variableLeaderboardOverlayState.editDraft == null
        ? variableLeaderboardOverlayState.descriptor.entriesPerPage
        : variableLeaderboardOverlayState.editDraft.entriesPerPage;
    if (variableLeaderboardOverlayState.paging.entriesPerPage !== entriesPerPage) {
      variableLeaderboardOverlayState.paging.entriesPerPage = entriesPerPage;
      variableLeaderboardOverlayState.invalidateVisibleRendering();
      this.reconcileSubscription(variableLeaderboardOverlayState);
    }
    if (variableLeaderboardOverlayState.descriptorDirty) {
      view.setDescriptor(
        variableLeaderboardOverlayState.descriptor,
        variableLeaderboardOverlayState.selectedVariableId,
      );
      variableLeaderboardOverlayState.markDescriptorRendered();
      if (variableLeaderboardOverlayState.editDraft != null) {
        view.setEditDraft(variableLeaderboardOverlayState.editDraft, this._editContext);
      }
    }
    if (
      !variableLeaderboardOverlayState.renderedSelectionSet ||
      variableLeaderboardOverlayState.renderedSelection !== variableLeaderboardOverlayState.selectedVariableId
    ) {
      view.setSelection(variableLeaderboardOverlayState.selectedVariableId);
      variableLeaderboardOverlayState.markRenderedSelection(variableLeaderboardOverlayState.selectedVariableId);
    }
    let bodyState = this.getBodyState(variableLeaderboardOverlayState);
    if (variableLeaderboardOverlayState.renderedBodyState !== bodyState) {
      view.setBodyState(bodyState);
      variableLeaderboardOverlayState.renderedBodyState = bodyState;
    }
    let previousEnabled =
      variableLeaderboardOverlayState.paging.totalKnown &&
      variableLeaderboardOverlayState.paging.totalCount > 0 &&
      variableLeaderboardOverlayState.paging.clientPage > 0;
    let nextEnabled =
      variableLeaderboardOverlayState.paging.totalKnown &&
      variableLeaderboardOverlayState.paging.totalCount > 0 &&
      variableLeaderboardOverlayState.paging.clientPage + 1 < variableLeaderboardOverlayState.paging.pageCount;
    let pageNumber = variableLeaderboardOverlayState.paging.clientPage + 1;
    if (
      variableLeaderboardOverlayState.renderedPageNumber !== pageNumber ||
      variableLeaderboardOverlayState.renderedPageCount !== variableLeaderboardOverlayState.paging.pageCount ||
      variableLeaderboardOverlayState.renderedPreviousEnabled !== previousEnabled ||
      variableLeaderboardOverlayState.renderedNextEnabled !== nextEnabled
    ) {
      view.setPager(pageNumber, variableLeaderboardOverlayState.paging.pageCount, previousEnabled, nextEnabled);
      variableLeaderboardOverlayState.markRenderedPager(
        pageNumber,
        variableLeaderboardOverlayState.paging.pageCount,
        previousEnabled,
        nextEnabled,
      );
    }
    let now = Date.now();
    for (let i = 0; i < VariableLeaderboardPagingState.MAX_CLIENT_PAGE_SIZE; i++) {
      let row = null;
      let rowIndex = variableLeaderboardOverlayState.paging.firstRowIndex + i;
      if (
        bodyState === VariableLeaderboardController.BODY_AVAILABLE &&
        i < entriesPerPage &&
        rowIndex < variableLeaderboardOverlayState.paging.totalCount
      ) {
        row = variableLeaderboardOverlayState
          .getChunk(Math.floor(rowIndex / VariableLeaderboardPagingState.SERVER_CHUNK_SIZE))
          .rowAt(rowIndex % VariableLeaderboardPagingState.SERVER_CHUNK_SIZE);
      }
      if (
        !variableLeaderboardOverlayState.renderedRowsInitialized ||
        !VariableLeaderboardController.rowsEqual(row, variableLeaderboardOverlayState.renderedRowAt(i))
      ) {
        if (row == null) {
          view.clearRowAt(i);
        } else {
          view.setRowAt(i, row, now);
        }
        variableLeaderboardOverlayState.setRenderedRowAt(i, row);
      }
    }
    variableLeaderboardOverlayState.markRenderedRowsInitialized();
  }
  getBodyState(variableLeaderboardOverlayState) {
    if (
      variableLeaderboardOverlayState.selectedVariableId == null ||
      (variableLeaderboardOverlayState.paging.totalKnown && variableLeaderboardOverlayState.paging.totalCount === 0)
    )
      return VariableLeaderboardController.BODY_NO_ENTRIES;
    for (
      let i = variableLeaderboardOverlayState.paging.currentChunkIndex;
      i <= variableLeaderboardOverlayState.paging.lastChunkIndex;
      i++
    ) {
      let chunk = variableLeaderboardOverlayState.getChunk(i);
      if (chunk == null || !chunk.hasSuccessfulPayload) return VariableLeaderboardController.BODY_LOADING;
    }
    return VariableLeaderboardController.BODY_AVAILABLE;
  }
  projectView(variableLeaderboardOverlayState) {
    if (
      this._host == null ||
      variableLeaderboardOverlayState.view == null ||
      variableLeaderboardOverlayState.view.disposed ||
      !variableLeaderboardOverlayState.viewAttached
    )
      return;
    let roomViewRect = this._host.getRoomViewRect();
    if (roomViewRect == null || this._host.roomSession == null) return;
    let anchor = VariableLeaderboardLocationProjector.project(
      this._roomEngine,
      this._host.roomSession.roomId,
      this.effectiveLocation(variableLeaderboardOverlayState),
      roomViewRect.width,
      roomViewRect.height,
      this._host.getFirstCanvasId(),
    );
    if (anchor != null) {
      variableLeaderboardOverlayState.view.setAnchor(
        anchor,
        VariableLeaderboardLocationProjector.getScale(
          this._roomEngine,
          this._host.roomSession.roomId,
          this._host.getFirstCanvasId(),
        ),
      );
    }
  }
  projectDraftView() {
    if (
      this._host == null ||
      this._draftView == null ||
      this._draftView.disposed ||
      !this._draftViewAttached ||
      this._editDraft == null
    )
      return;
    let roomViewRect = this._host.getRoomViewRect();
    if (roomViewRect == null || this._host.roomSession == null) return;
    let anchor = VariableLeaderboardLocationProjector.project(
      this._roomEngine,
      this._host.roomSession.roomId,
      this._editDraft.location,
      roomViewRect.width,
      roomViewRect.height,
      this._host.getFirstCanvasId(),
    );
    if (anchor != null) {
      this._draftView.setAnchor(
        anchor,
        VariableLeaderboardLocationProjector.getScale(
          this._roomEngine,
          this._host.roomSession.roomId,
          this._host.getFirstCanvasId(),
        ),
      );
    }
  }
  effectiveLocation(variableLeaderboardOverlayState) {
    return variableLeaderboardOverlayState.editDraft != null
      ? variableLeaderboardOverlayState.editDraft.location
      : variableLeaderboardOverlayState.descriptor.location;
  }
  tryBindHost() {
    if (!this._hasActiveRoom || this._roomEvents.roomUI == null) return;
    let desktop = this._roomEvents.roomUI.desktop;
    if (
      desktop == null ||
      desktop.roomSession == null ||
      desktop.roomSession.roomId !== this._activeRoomId ||
      desktop.getFirstCanvasId() === 0
    )
      return;
    let widget = desktop.getWidget(RoomWidgetEnum.HIGH_SCORE_DISPLAY);
    let mainWindow = widget == null ? null : widget.mainWindow;
    let hostContainer = mainWindow != null && typeof mainWindow.addChild == "function" ? mainWindow : null;
    if (!(
      hostContainer == null ||
      hostContainer.disposed ||
      (this._host === desktop && this._variableLeaderboardControllerHostContainer === hostContainer)
    )) {
      this.detachHost();
      this._host = desktop;
      this._variableLeaderboardControllerHostContainer = hostContainer;
      this.bootstrapMissingSubscriptions();
      this.synchronizeViews();
    }
  }
  bootstrapMissingSubscriptions() {
    for (let overlayInstanceId of this._overlayOrder) {
      let overlayState = this._overlays[String(overlayInstanceId)];
      if (
        overlayState != null &&
        overlayState.selectedVariableId != null &&
        overlayState.subscribedVariableId == null
      ) {
        this.bootstrapSubscription(overlayState);
      }
    }
  }
  detachHost() {
    if (!(this._host == null && this._variableLeaderboardControllerHostContainer == null)) {
      for (let overlayInstanceId of this._overlayOrder) {
        let overlayState = this._overlays[String(overlayInstanceId)];
        if (overlayState != null && overlayState.view != null && overlayState.viewAttached) {
          this.detachFromBackgroundLayer(overlayState.view.window);
          overlayState.viewAttached = false;
        }
      }
      if (this._draftView != null && this._draftViewAttached) {
        this.detachFromBackgroundLayer(this._draftView.window);
        this._draftViewAttached = false;
      }
      this._variableLeaderboardControllerHostContainer = null;
      this._host = null;
    }
  }
  attachToBackgroundLayer(windowModel) {
    return windowModel == null ||
      this._variableLeaderboardControllerHostContainer == null ||
      this._variableLeaderboardControllerHostContainer.disposed
      ? false
      : (windowModel.parent !== this._variableLeaderboardControllerHostContainer &&
          this._variableLeaderboardControllerHostContainer.addChild(windowModel),
        true);
  }
  detachFromBackgroundLayer(windowModel) {
    if (
      windowModel != null &&
      this._variableLeaderboardControllerHostContainer != null &&
      !this._variableLeaderboardControllerHostContainer.disposed &&
      windowModel.parent === this._variableLeaderboardControllerHostContainer
    ) {
      this._variableLeaderboardControllerHostContainer.removeChild(windowModel);
    }
  }
  ensureContextReceiver() {
    if (!this._disposed && !this._updateReceiverRegistered) {
      this._context.registerUpdateReceiver(this, 1);
      this._updateReceiverRegistered = true;
    }
  }
  update(deltaMs) {
    if (this._disposed) return;
    let hostBound = false;
    if (this._host == null) {
      this.tryBindHost();
      hostBound = this._host != null;
    } else {
      if (
        !this._hasActiveRoom ||
        this._variableLeaderboardControllerHostContainer == null ||
        this._variableLeaderboardControllerHostContainer.disposed ||
        this._host.roomSession == null ||
        this._host.roomSession.roomId !== this._activeRoomId ||
        this._host.getFirstCanvasId() === 0
      ) {
        this.detachHost();
      }
    }
    if (!hostBound) {
      this.synchronizeViews();
    }
    this._relativeTimeRefreshElapsedMs += deltaMs >>> 0;
    if (this._relativeTimeRefreshElapsedMs >= VariableLeaderboardController.RELATIVE_TIME_REFRESH_INTERVAL_MS) {
      this._relativeTimeRefreshElapsedMs = 0;
      let now = Date.now();
      for (let overlayInstanceId of this._overlayOrder) {
        let overlayState = this._overlays[String(overlayInstanceId)];
        if (
          overlayState != null &&
          overlayState.view != null &&
          !overlayState.view.disposed &&
          overlayState.viewAttached
        ) {
          overlayState.view.refreshRelativeTimes(now);
        }
      }
    }
  }
  beginLocationEdit(editContext, editDraft, editLocationCallback) {
    if (!this._hasActiveRoom || editContext == null || editDraft == null || editLocationCallback == null) return false;
    if (this._editing) {
      this.endLocationEdit();
    }
    this._editing = true;
    this._editContext = editContext;
    this._editDraft = editDraft;
    this._editOverlayInstanceId = editContext.published ? editContext.overlayInstanceId : 0;
    this._editLocationCallback = editLocationCallback;
    let overlayState = this._overlays[String(this._editOverlayInstanceId)];
    if (overlayState != null) {
      overlayState.editDraft = editDraft;
      if (overlayState.view != null && !overlayState.view.disposed) {
        overlayState.view.setEditDraft(editDraft, editContext);
      }
    }
    this.synchronizeViews();
    this.applyLocationEditVisuals();
    if (overlayState != null) {
      this.projectView(overlayState);
    } else {
      this.projectDraftView();
    }
    return true;
  }
  updateEditDraft(editDraft) {
    if (!this._editing || editDraft == null) return;
    this._editDraft = editDraft;
    let overlayState = this._overlays[String(this._editOverlayInstanceId)];
    if (overlayState != null) {
      overlayState.editDraft = editDraft;
      if (overlayState.view != null && !overlayState.view.disposed) {
        overlayState.view.setEditDraft(editDraft, this._editContext);
      }
      this.projectView(overlayState);
    } else {
      if (this._editContext != null && !this._editContext.published) {
        this.synchronizeDraftView();
        if (this._draftView != null && !this._draftView.disposed) {
          this._draftView.setEditDraft(editDraft, this._editContext);
        }
        this.projectDraftView();
      }
    }
  }
  updateDraggedWindowPosition(overlayInstanceId, windowPosition, windowWidth, windowHeight) {
    if (
      !this._editing ||
      (overlayInstanceId | 0) !== this._editOverlayInstanceId ||
      this._host == null ||
      this._host.roomSession == null
    )
      return;
    let roomViewRect = this._host.getRoomViewRect();
    if (roomViewRect == null) return;
    let screenAnchor = VariableLeaderboardLocationProjector.getScreenAnchor(
      windowPosition,
      windowWidth | 0,
      windowHeight | 0,
    );
    let location = VariableLeaderboardLocationProjector.unproject(
      this._roomEngine,
      this._host.roomSession.roomId,
      screenAnchor,
      roomViewRect.width,
      roomViewRect.height,
      this._host.getFirstCanvasId(),
    );
    if (location != null) {
      this.updateDraggedLocation(location);
    }
  }
  updateDraggedLocation(variableLeaderboardLocationData) {
    if (!this._editing || this._editDraft == null || variableLeaderboardLocationData == null) return;
    this._editDraft.setLocation(variableLeaderboardLocationData);
    let overlayState = this._overlays[String(this._editOverlayInstanceId)];
    if (overlayState != null) {
      overlayState.editDraft = this._editDraft;
      this.projectView(overlayState);
    } else {
      if (this._draftView != null && !this._draftView.disposed) {
        this.projectDraftView();
      }
    }
    this._editLocationCallback(variableLeaderboardLocationData);
  }
  endLocationEdit() {
    if (!this._editing) return;
    let overlayState = this._overlays[String(this._editOverlayInstanceId)];
    if (overlayState != null) {
      overlayState.editDraft = null;
      if (overlayState.view != null && !overlayState.view.disposed) {
        overlayState.view.clearEditDraft();
      }
      this.projectView(overlayState);
    }
    this.removeDraftView();
    this.clearEditState();
    this.applyLocationEditVisuals();
  }
  clearEditState() {
    this._editing = false;
    this._editContext = null;
    this._editDraft = null;
    this._editOverlayInstanceId = 0;
    this._editLocationCallback = null;
  }
  clearRoomState() {
    this.removeDraftView();
    this.detachHost();
    for (let overlayInstanceId of this._overlayOrder) {
      let overlayState = this._overlays[String(overlayInstanceId)];
      if (overlayState != null) {
        overlayState.editDraft = null;
        overlayState.disposeView();
      }
    }
    this._overlays = {};
    this._overlayOrder = [];
    this._relativeTimeRefreshElapsedMs = 0;
    this._snapshotReceived = this._hasActiveRoom = false;
    this._activeRoomId = 0;
    this.clearEditState();
  }
  removeStateView(variableLeaderboardOverlayState) {
    if (variableLeaderboardOverlayState.view != null && variableLeaderboardOverlayState.viewAttached) {
      this.detachFromBackgroundLayer(variableLeaderboardOverlayState.view.window);
    }
    variableLeaderboardOverlayState.disposeView();
  }
  removeDraftView() {
    if (this._draftView != null) {
      if (this._draftViewAttached) {
        this.detachFromBackgroundLayer(this._draftView.window);
      }
      this._draftView.dispose();
      this._draftView = null;
    }
    this._draftViewAttached = false;
  }
  static resolveSelection(variableLeaderboardDescriptorData, selectedVariableId) {
    if (variableLeaderboardDescriptorData.choices.length === 0) return null;
    for (let choice of variableLeaderboardDescriptorData.choices)
      if (choice.variableId === selectedVariableId) return selectedVariableId;
    return variableLeaderboardDescriptorData.defaultVariableId;
  }
  static isDescriptorStructurallyValid(variableLeaderboardDescriptorData) {
    if (
      variableLeaderboardDescriptorData == null ||
      variableLeaderboardDescriptorData.columns.length < 1 ||
      variableLeaderboardDescriptorData.columns.length > 4 ||
      variableLeaderboardDescriptorData.columns[0].type !== VariableLeaderboardColumnType.USERNAME ||
      variableLeaderboardDescriptorData.choices.length > this.MAX_CHOICES ||
      variableLeaderboardDescriptorData.pageSizeOption < 0 ||
      variableLeaderboardDescriptorData.pageSizeOption >= VariableLeaderboardDescriptorData.PAGE_SIZE_OPTIONS.length
    )
      return false;
    let variableIds = new Set();
    for (let column of variableLeaderboardDescriptorData.columns)
      if (!VariableLeaderboardColumnData.isValidWidth(column.width)) return false;
    for (let choice of variableLeaderboardDescriptorData.choices) {
      if (choice.variableId == null || choice.variableId.length === 0 || variableIds.has(choice.variableId))
        return false;
      variableIds.add(choice.variableId);
    }
    return variableLeaderboardDescriptorData.choices.length === 0
      ? variableLeaderboardDescriptorData.defaultVariableId === this.NULL_VARIABLE_ID
      : variableLeaderboardDescriptorData.defaultVariableId != null &&
          variableIds.has(variableLeaderboardDescriptorData.defaultVariableId);
  }
  static rowsEqual(row, otherRow) {
    return row === otherRow
      ? true
      : row != null &&
          otherRow != null &&
          row.rank === otherRow.rank &&
          row.userId === otherRow.userId &&
          row.username === otherRow.username &&
          row.figure === otherRow.figure &&
          row.rawValue === otherRow.rawValue &&
          row.creationTime === otherRow.creationTime &&
          row.lastUpdateTime === otherRow.lastUpdateTime &&
          row.levelAvailable === otherRow.levelAvailable &&
          row.level === otherRow.level &&
          row.textConnectionAvailable === otherRow.textConnectionAvailable &&
          row.textConnection === otherRow.textConnection;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.clearRoomState();
      if (this._updateReceiverRegistered) {
        this._context.removeUpdateReceiver(this);
        this._updateReceiverRegistered = false;
      }
      for (let messageEvent of this._messageEvents) this._communication.removeHabboConnectionMessageEvent(messageEvent);
      this._messageEvents = this._roomEvents = this._context = this._communication = this._roomEngine = null;
      this._avatarRenderManager = this._groupsManager = null;
    }
  }
};
