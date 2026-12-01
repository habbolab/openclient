var VariableLeaderboardController = class VariableLeaderboardController {
  constructor(e, t, r = null, a = null) {
    this._roomEvents = e;
    this._context = t;
    this._avatarRenderManager = r;
    this._groupsManager = a;
    this._communication = e.communication;
    this._roomEngine = e.roomEngine;
    this._messageEvents = [
      new VariableLeaderboardSnapshotMessageEvent((s) => this.onSnapshot(s)),
      new VariableLeaderboardChunkUpdateMessageEvent((s) => this.onChunkUpdate(s)),
      new RoomEntryInfoMessageEvent((s) => this.onRoomEntryInfo(s)),
      new CloseConnectionMessageEvent((s) => this.onRoomConnectionClosed(s)),
    ];
    for (let s of this._messageEvents) this._communication.addHabboConnectionMessageEvent(s);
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
  roomDisposed(e) {
    if (this._hasActiveRoom && (e | 0) === this._activeRoomId) {
      this.clearRoomState();
    }
  }
  onRoomConnectionClosed(e) {
    this.clearRoomState();
  }
  onRoomEntryInfo(e) {
    let t = e.getParser().guestRoomId;
    if (t !== 0) {
      if (this._hasActiveRoom && this._activeRoomId === t) {
        this.tryBindHost();
        return;
      }
      this.clearRoomState();
      this._hasActiveRoom = true;
      this._activeRoomId = t;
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
  onSnapshot(e) {
    if (!this._hasActiveRoom) return;
    let t = e.getParser();
    if (!t.valid) return;
    let r = this._snapshotReceived;
    this._snapshotReceived = true;
    let a = new Set();
    let s = false;
    for (let d of t.descriptors) {
      a.add(String(d.overlayInstanceId));
      s = this.applyDescriptor(d) || s;
    }
    let o = this._overlayOrder.concat();
    for (let d of o)
      if (!a.has(String(d))) {
        s = this.applyRemoval(d) || s;
      }
    if (s || !r) {
      this.synchronizeViews();
    }
  }
  applyDescriptor(e) {
    if (!VariableLeaderboardController.isDescriptorStructurallyValid(e)) return false;
    let t = String(e.overlayInstanceId);
    let r = this._overlays[t];
    if (r != null && e.queryRevision < r.descriptor.queryRevision) return false;
    if (r == null) {
      if (this._overlayOrder.length >= VariableLeaderboardController.MAX_OVERLAYS) return false;
      r = new VariableLeaderboardOverlayState(e);
      r.resetQueryScope(VariableLeaderboardController.resolveSelection(e, null));
      if (
        this._editing &&
        this._editContext != null &&
        this._editContext.published &&
        e.overlayInstanceId === this._editOverlayInstanceId
      ) {
        r.editDraft = this._editDraft;
      }
      this._overlays[t] = r;
      this._overlayOrder.push(e.overlayInstanceId);
      if (this._host != null) {
        this.bootstrapSubscription(r);
      }
    } else {
      let a = r.descriptor.queryRevision;
      let s = r.selectedVariableId;
      r.applyDescriptor(e);
      let o = VariableLeaderboardController.resolveSelection(e, s);
      if (e.queryRevision !== a || o !== s) {
        r.resetQueryScope(o);
        if (this._host != null) {
          this.bootstrapSubscription(r);
        }
      }
      this.refreshView(r);
      this.projectView(r);
    }
    return true;
  }
  applyRemoval(e) {
    let t = String(e | 0);
    let r = this._overlays[t];
    if (r == null) return false;
    if (this._editing && this._editOverlayInstanceId === e) {
      this.endLocationEdit();
    }
    this.removeStateView(r);
    delete this._overlays[t];
    let a = this._overlayOrder.indexOf(e);
    if (a >= 0) {
      this._overlayOrder.splice(a, 1);
    }
    return true;
  }
  onChunkUpdate(e) {
    if (!this._hasActiveRoom || !this._snapshotReceived) return;
    let t = e.getParser();
    if (!t.valid) return;
    let r = this._overlays[String(t.overlayInstanceId)];
    if (
      r == null ||
      t.queryRevision !== r.descriptor.queryRevision ||
      t.selectedVariableId !== r.selectedVariableId ||
      !r.hasRequestedChunk(t.chunkIndex)
    )
      return;
    let a = r.getChunk(t.chunkIndex);
    if (!(a == null || t.rows.length > VariableLeaderboardPagingState.SERVER_CHUNK_SIZE)) {
      a.applyRows(t.rows);
      r.paging.applyExactTotal(t.totalCount);
      this.reconcileSubscription(r);
      this.refreshView(r);
    }
  }
  selectVariable(e, t) {
    let r = this._overlays[String(e | 0)];
    return r == null || t == null || t === r.selectedVariableId || !r.offers(t)
      ? false
      : (r.resetQueryScope(t), this.bootstrapSubscription(r), this.refreshView(r), true);
  }
  showPreviousPage(e) {
    return this.movePage(e, -1);
  }
  showNextPage(e) {
    return this.movePage(e, 1);
  }
  movePage(e, t) {
    let r = this._overlays[String(e | 0)];
    return r == null || !r.paging.moveTo(r.paging.clientPage + (t | 0))
      ? false
      : (this.reconcileSubscription(r), this.refreshView(r), true);
  }
  bootstrapSubscription(e) {
    if (e.selectedVariableId == null) {
      e.clearSubscription();
      this.refreshView(e);
      return;
    }
    this.reconcileSubscription(e);
  }
  reconcileSubscription(e) {
    if (!this._hasActiveRoom || !this._snapshotReceived || e.selectedVariableId == null) return;
    let t = e.paging.desiredChunkIndices();
    if (e.replaceSubscription(t)) {
      this._roomEvents.send(
        new VariableLeaderboardReplaceSubscriptionMessageComposer(
          e.overlayInstanceId,
          e.descriptor.queryRevision,
          e.selectedVariableId,
          e.paging.subscribedChunkIndices,
        ),
      );
    }
  }
  updateViewDependencies(e, t) {
    if (!(this._disposed || (this._avatarRenderManager === e && this._groupsManager === t))) {
      this._avatarRenderManager = e;
      this._groupsManager = t;
      for (let r of this._overlayOrder) {
        let a = this._overlays[String(r)];
        if (a != null && a.view != null && !a.view.disposed) {
          a.view.setDependencies(e, t);
        }
      }
      if (this._draftView != null && !this._draftView.disposed) {
        this._draftView.setDependencies(e, t);
      }
    }
  }
  synchronizeViews() {
    if (!(this._host == null || this._variableLeaderboardControllerHostContainer == null)) {
      for (let e of this._overlayOrder) {
        let t = this._overlays[String(e)];
        if (t != null) {
          if (t.view != null && t.view.disposed) {
            t.view = null;
          }
          if (t.view == null) {
            let r = new VariableLeaderboardView(this._roomEvents, this, e);
            r.setDependencies(this._avatarRenderManager, this._groupsManager);
            t.view = r;
          }
          if (!(t.view == null || t.view.window == null)) {
            if (!t.viewAttached) {
              t.viewAttached = this.attachToBackgroundLayer(t.view.window);
            }
            if (t.viewAttached) {
              this.refreshView(t);
              this.projectView(t);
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
    let e = VariableLeaderboardController.createDraftDescriptor(this._editDraft, this._editContext);
    let t = e.choices.length === 0 ? null : e.defaultVariableId;
    this._draftView.setDescriptor(e, t);
    this._draftView.setEditDraft(this._editDraft, this._editContext);
    this._draftView.setBodyState(VariableLeaderboardController.BODY_NO_ENTRIES);
    this._draftView.setPager(1, 1, false, false);
  }
  static createDraftDescriptor(e, t) {
    let r = e.columns.map((d) => new VariableLeaderboardColumnData(d.type, d.label, d.width));
    let a = t.choices.map(
      (d) =>
        new VariableLeaderboardChoiceData(
          d.variableId,
          e.displayOverrideFor(d.variableId) ?? VariableLeaderboardDisplayNameFormatter.suggest(d.technicalName),
        ),
    );
    let s = e.location;
    let o = a.length === 0 ? this.NULL_VARIABLE_ID : a[0].variableId;
    return new VariableLeaderboardDescriptorData(
      0,
      0,
      e.title,
      e.description,
      new VariableLeaderboardLocationData(s.tileX, s.tileY, s.offsetX, s.altitude),
      e.sortMode,
      r,
      a,
      o,
      e.pageSizeOption,
    );
  }
  applyLocationEditVisuals() {
    for (let e of this._overlayOrder) {
      let t = this._overlays[String(e)];
      if (t == null || t.view == null || t.view.disposed) continue;
      let r =
        this._editing && this._editContext != null && this._editContext.published && e === this._editOverlayInstanceId;
      t.view.setLocationEditState(r, this._editing && !r);
    }
    if (this._draftView != null && !this._draftView.disposed) {
      this._draftView.setLocationEditState(
        this._editing && this._editContext != null && !this._editContext.published,
        false,
      );
    }
  }
  refreshView(e) {
    let t = e.view;
    if (t == null || t.disposed || !e.viewAttached) return;
    let r = e.editDraft == null ? e.descriptor.entriesPerPage : e.editDraft.entriesPerPage;
    if (e.paging.entriesPerPage !== r) {
      e.paging.entriesPerPage = r;
      e.invalidateVisibleRendering();
      this.reconcileSubscription(e);
    }
    if (e.descriptorDirty) {
      t.setDescriptor(e.descriptor, e.selectedVariableId);
      e.markDescriptorRendered();
      if (e.editDraft != null) {
        t.setEditDraft(e.editDraft, this._editContext);
      }
    }
    if (!e.renderedSelectionSet || e.renderedSelection !== e.selectedVariableId) {
      t.setSelection(e.selectedVariableId);
      e.markRenderedSelection(e.selectedVariableId);
    }
    let a = this.getBodyState(e);
    if (e.renderedBodyState !== a) {
      t.setBodyState(a);
      e.renderedBodyState = a;
    }
    let s = e.paging.totalKnown && e.paging.totalCount > 0 && e.paging.clientPage > 0;
    let o = e.paging.totalKnown && e.paging.totalCount > 0 && e.paging.clientPage + 1 < e.paging.pageCount;
    let d = e.paging.clientPage + 1;
    if (
      e.renderedPageNumber !== d ||
      e.renderedPageCount !== e.paging.pageCount ||
      e.renderedPreviousEnabled !== s ||
      e.renderedNextEnabled !== o
    ) {
      t.setPager(d, e.paging.pageCount, s, o);
      e.markRenderedPager(d, e.paging.pageCount, s, o);
    }
    let c = Date.now();
    for (let f = 0; f < VariableLeaderboardPagingState.MAX_CLIENT_PAGE_SIZE; f++) {
      let l = null;
      let b = e.paging.firstRowIndex + f;
      if (a === VariableLeaderboardController.BODY_AVAILABLE && f < r && b < e.paging.totalCount) {
        l = e
          .getChunk(Math.floor(b / VariableLeaderboardPagingState.SERVER_CHUNK_SIZE))
          .rowAt(b % VariableLeaderboardPagingState.SERVER_CHUNK_SIZE);
      }
      if (!e.renderedRowsInitialized || !VariableLeaderboardController.rowsEqual(l, e.renderedRowAt(f))) {
        if (l == null) {
          t.clearRowAt(f);
        } else {
          t.setRowAt(f, l, c);
        }
        e.setRenderedRowAt(f, l);
      }
    }
    e.markRenderedRowsInitialized();
  }
  getBodyState(e) {
    if (e.selectedVariableId == null || (e.paging.totalKnown && e.paging.totalCount === 0))
      return VariableLeaderboardController.BODY_NO_ENTRIES;
    for (let t = e.paging.currentChunkIndex; t <= e.paging.lastChunkIndex; t++) {
      let r = e.getChunk(t);
      if (r == null || !r.hasSuccessfulPayload) return VariableLeaderboardController.BODY_LOADING;
    }
    return VariableLeaderboardController.BODY_AVAILABLE;
  }
  projectView(e) {
    if (this._host == null || e.view == null || e.view.disposed || !e.viewAttached) return;
    let t = this._host.getRoomViewRect();
    if (t == null || this._host.roomSession == null) return;
    let r = VariableLeaderboardLocationProjector.project(
      this._roomEngine,
      this._host.roomSession.roomId,
      this.effectiveLocation(e),
      t.width,
      t.height,
      this._host.getFirstCanvasId(),
    );
    if (r != null) {
      e.view.setAnchor(
        r,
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
    let e = this._host.getRoomViewRect();
    if (e == null || this._host.roomSession == null) return;
    let t = VariableLeaderboardLocationProjector.project(
      this._roomEngine,
      this._host.roomSession.roomId,
      this._editDraft.location,
      e.width,
      e.height,
      this._host.getFirstCanvasId(),
    );
    if (t != null) {
      this._draftView.setAnchor(
        t,
        VariableLeaderboardLocationProjector.getScale(
          this._roomEngine,
          this._host.roomSession.roomId,
          this._host.getFirstCanvasId(),
        ),
      );
    }
  }
  effectiveLocation(e) {
    return e.editDraft != null ? e.editDraft.location : e.descriptor.location;
  }
  tryBindHost() {
    if (!this._hasActiveRoom || this._roomEvents.roomUI == null) return;
    let e = this._roomEvents.roomUI.desktop;
    if (e == null || e.roomSession == null || e.roomSession.roomId !== this._activeRoomId || e.getFirstCanvasId() === 0)
      return;
    let t = e.getWidget(RoomWidgetEnum.HIGH_SCORE_DISPLAY);
    let r = t == null ? null : t.mainWindow;
    let a = r != null && typeof r.addChild == "function" ? r : null;
    if (!(a == null || a.disposed || (this._host === e && this._variableLeaderboardControllerHostContainer === a))) {
      this.detachHost();
      this._host = e;
      this._variableLeaderboardControllerHostContainer = a;
      this.bootstrapMissingSubscriptions();
      this.synchronizeViews();
    }
  }
  bootstrapMissingSubscriptions() {
    for (let e of this._overlayOrder) {
      let t = this._overlays[String(e)];
      if (t != null && t.selectedVariableId != null && t.subscribedVariableId == null) {
        this.bootstrapSubscription(t);
      }
    }
  }
  detachHost() {
    if (!(this._host == null && this._variableLeaderboardControllerHostContainer == null)) {
      for (let e of this._overlayOrder) {
        let t = this._overlays[String(e)];
        if (t != null && t.view != null && t.viewAttached) {
          this.detachFromBackgroundLayer(t.view.window);
          t.viewAttached = false;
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
  attachToBackgroundLayer(e) {
    return e == null ||
      this._variableLeaderboardControllerHostContainer == null ||
      this._variableLeaderboardControllerHostContainer.disposed
      ? false
      : (e.parent !== this._variableLeaderboardControllerHostContainer &&
          this._variableLeaderboardControllerHostContainer.addChild(e),
        true);
  }
  detachFromBackgroundLayer(e) {
    if (
      e != null &&
      this._variableLeaderboardControllerHostContainer != null &&
      !this._variableLeaderboardControllerHostContainer.disposed &&
      e.parent === this._variableLeaderboardControllerHostContainer
    ) {
      this._variableLeaderboardControllerHostContainer.removeChild(e);
    }
  }
  ensureContextReceiver() {
    if (!this._disposed && !this._updateReceiverRegistered) {
      this._context.registerUpdateReceiver(this, 1);
      this._updateReceiverRegistered = true;
    }
  }
  update(e) {
    if (this._disposed) return;
    let t = false;
    if (this._host == null) {
      this.tryBindHost();
      t = this._host != null;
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
    if (!t) {
      this.synchronizeViews();
    }
    this._relativeTimeRefreshElapsedMs += e >>> 0;
    if (this._relativeTimeRefreshElapsedMs >= VariableLeaderboardController.RELATIVE_TIME_REFRESH_INTERVAL_MS) {
      this._relativeTimeRefreshElapsedMs = 0;
      let r = Date.now();
      for (let a of this._overlayOrder) {
        let s = this._overlays[String(a)];
        if (s != null && s.view != null && !s.view.disposed && s.viewAttached) {
          s.view.refreshRelativeTimes(r);
        }
      }
    }
  }
  beginLocationEdit(e, t, r) {
    if (!this._hasActiveRoom || e == null || t == null || r == null) return false;
    if (this._editing) {
      this.endLocationEdit();
    }
    this._editing = true;
    this._editContext = e;
    this._editDraft = t;
    this._editOverlayInstanceId = e.published ? e.overlayInstanceId : 0;
    this._editLocationCallback = r;
    let a = this._overlays[String(this._editOverlayInstanceId)];
    if (a != null) {
      a.editDraft = t;
      if (a.view != null && !a.view.disposed) {
        a.view.setEditDraft(t, e);
      }
    }
    this.synchronizeViews();
    this.applyLocationEditVisuals();
    if (a != null) {
      this.projectView(a);
    } else {
      this.projectDraftView();
    }
    return true;
  }
  updateEditDraft(e) {
    if (!this._editing || e == null) return;
    this._editDraft = e;
    let t = this._overlays[String(this._editOverlayInstanceId)];
    if (t != null) {
      t.editDraft = e;
      if (t.view != null && !t.view.disposed) {
        t.view.setEditDraft(e, this._editContext);
      }
      this.projectView(t);
    } else {
      if (this._editContext != null && !this._editContext.published) {
        this.synchronizeDraftView();
        if (this._draftView != null && !this._draftView.disposed) {
          this._draftView.setEditDraft(e, this._editContext);
        }
        this.projectDraftView();
      }
    }
  }
  updateDraggedWindowPosition(e, t, r, a) {
    if (
      !this._editing ||
      (e | 0) !== this._editOverlayInstanceId ||
      this._host == null ||
      this._host.roomSession == null
    )
      return;
    let s = this._host.getRoomViewRect();
    if (s == null) return;
    let o = VariableLeaderboardLocationProjector.getScreenAnchor(t, r | 0, a | 0);
    let d = VariableLeaderboardLocationProjector.unproject(
      this._roomEngine,
      this._host.roomSession.roomId,
      o,
      s.width,
      s.height,
      this._host.getFirstCanvasId(),
    );
    if (d != null) {
      this.updateDraggedLocation(d);
    }
  }
  updateDraggedLocation(e) {
    if (!this._editing || this._editDraft == null || e == null) return;
    this._editDraft.setLocation(e);
    let t = this._overlays[String(this._editOverlayInstanceId)];
    if (t != null) {
      t.editDraft = this._editDraft;
      this.projectView(t);
    } else {
      if (this._draftView != null && !this._draftView.disposed) {
        this.projectDraftView();
      }
    }
    this._editLocationCallback(e);
  }
  endLocationEdit() {
    if (!this._editing) return;
    let e = this._overlays[String(this._editOverlayInstanceId)];
    if (e != null) {
      e.editDraft = null;
      if (e.view != null && !e.view.disposed) {
        e.view.clearEditDraft();
      }
      this.projectView(e);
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
    for (let e of this._overlayOrder) {
      let t = this._overlays[String(e)];
      if (t != null) {
        t.editDraft = null;
        t.disposeView();
      }
    }
    this._overlays = {};
    this._overlayOrder = [];
    this._relativeTimeRefreshElapsedMs = 0;
    this._snapshotReceived = this._hasActiveRoom = false;
    this._activeRoomId = 0;
    this.clearEditState();
  }
  removeStateView(e) {
    if (e.view != null && e.viewAttached) {
      this.detachFromBackgroundLayer(e.view.window);
    }
    e.disposeView();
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
  static resolveSelection(e, t) {
    if (e.choices.length === 0) return null;
    for (let r of e.choices) if (r.variableId === t) return t;
    return e.defaultVariableId;
  }
  static isDescriptorStructurallyValid(e) {
    if (
      e == null ||
      e.columns.length < 1 ||
      e.columns.length > 4 ||
      e.columns[0].type !== VariableLeaderboardColumnType.USERNAME ||
      e.choices.length > this.MAX_CHOICES ||
      e.pageSizeOption < 0 ||
      e.pageSizeOption >= VariableLeaderboardDescriptorData.PAGE_SIZE_OPTIONS.length
    )
      return false;
    let t = new Set();
    for (let r of e.columns) if (!VariableLeaderboardColumnData.isValidWidth(r.width)) return false;
    for (let r of e.choices) {
      if (r.variableId == null || r.variableId.length === 0 || t.has(r.variableId)) return false;
      t.add(r.variableId);
    }
    return e.choices.length === 0
      ? e.defaultVariableId === this.NULL_VARIABLE_ID
      : e.defaultVariableId != null && t.has(e.defaultVariableId);
  }
  static rowsEqual(e, t) {
    return e === t
      ? true
      : e != null &&
          t != null &&
          e.rank === t.rank &&
          e.userId === t.userId &&
          e.username === t.username &&
          e.figure === t.figure &&
          e.rawValue === t.rawValue &&
          e.creationTime === t.creationTime &&
          e.lastUpdateTime === t.lastUpdateTime &&
          e.levelAvailable === t.levelAvailable &&
          e.level === t.level &&
          e.textConnectionAvailable === t.textConnectionAvailable &&
          e.textConnection === t.textConnection;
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
      for (let e of this._messageEvents) this._communication.removeHabboConnectionMessageEvent(e);
      this._messageEvents = this._roomEvents = this._context = this._communication = this._roomEngine = null;
      this._avatarRenderManager = this._groupsManager = null;
    }
  }
};
