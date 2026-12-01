var VariableLeaderboardView = class VariableLeaderboardView {
  constructor(e, t, r) {
    this._roomEvents = e;
    this._controller = t;
    this._overlayInstanceId = r;
    this._overlayInstanceId |= 0;
    this._window = e.getXmlWindow("variable_leaderboard_panel");
    this._windowExtraWidth = this._window.width - this.rowsList.width;
    this._windowExtraHeight = this._window.height - this.rowsList.height;
    this._headerTemplate = this.headersContainer.removeChild(this.headerTemplate);
    this._rowTemplate = this.rowsList.removeListItemAt(0);
    this._choiceTemplate = this.choiceList.removeListItemAt(0);
    for (let a = 0; a < VariableLeaderboardView.MAX_COLUMN_COUNT; a++) {
      let s = new VariableLeaderboardColumnHeaderView(this._headerTemplate);
      this._headerViews.push(s);
      this.headersContainer.addChild(s.window);
      s.hide();
    }
    for (let a = 0; a < VariableLeaderboardPagingState.MAX_CLIENT_PAGE_SIZE; a++) {
      let s = new VariableLeaderboardRowView(this._rowTemplate, e.localization, a % 2 === 1);
      this._rowViews.push(s);
      this.rowsList.addListItem(s.window);
    }
    this.previousButton.addEventListener(WindowMouseEvent.CLICK, this.onPreviousPage);
    this.nextButton.addEventListener(WindowMouseEvent.CLICK, this.onNextPage);
    this.choiceToggle.addEventListener(WindowMouseEvent.CLICK, this.onToggleChoices);
    this.hideChoiceDropdown();
    this.setPager(1, 1, false, false);
    this.setBodyState(VariableLeaderboardController.BODY_LOADING);
    this._scaledWindow = new ScaledWindow(this._window);
    this._scaledWindow.window.addEventListener(WindowEvent.WINDOW_EVENT_RELOCATED, this.onWindowRelocated);
  }
  static {
    __name(this, "VariableLeaderboardView");
  }
  static MAX_COLUMN_COUNT = 4;
  static MIN_WINDOW_WIDTH = 250;
  static RANK_GUTTER_WIDTH = 38;
  _window;
  _scaledWindow;
  _descriptor = null;
  _editDraft = null;
  _editContext = null;
  _selectedVariableId = null;
  _windowExtraWidth;
  _windowExtraHeight;
  _headerTemplate;
  _rowTemplate;
  _choiceTemplate;
  _headerViews = [];
  _rowViews = [];
  _choiceRowViews = [];
  _locationEditActive = false;
  _locationEditFaded = false;
  _applyingAnchor = false;
  _disposed = false;
  setDependencies(e, t) {
    for (let r of this._rowViews) r.setDependencies(e, t);
  }
  setDescriptor(e, t) {
    let r = !this.hasSameChoiceStructure(e.choices);
    let a = this._locationEditActive;
    let s = this._locationEditFaded;
    if (r && (a || s)) {
      this.setLocationEditState(false, false);
    }
    this._descriptor = e;
    this._selectedVariableId = t;
    if (r) {
      this.rebuildChoices();
    }
    this.applyPresentation();
    if (r && (a || s)) {
      this.setLocationEditState(a, s);
    }
  }
  setSelection(e) {
    this._selectedVariableId = e;
    this.hideChoiceDropdown();
    this.refreshChoiceRows();
    this.updateTitle();
  }
  setEditDraft(e, t) {
    this._editDraft = e;
    this._editContext = t;
    this.applyPresentation();
  }
  clearEditDraft() {
    this._editDraft = null;
    this._editContext = null;
    this.applyPresentation();
  }
  setLocationEditState(e, t) {
    e = !!e;
    t = !!t;
    !(this._locationEditActive === e && this._locationEditFaded === t) &&
      ((this._locationEditActive = e),
      (this._locationEditFaded = t),
      !(this._window == null || this._window.disposed) &&
        ((this._window.blend = t ? 0.35 : 1), (this._scaledWindow.draggable = e)));
  }
  applyPresentation() {
    if (this._descriptor == null) return;
    this.descriptionText.text = this._editDraft == null ? this._descriptor.description : this._editDraft.description;
    this.descriptionText.visible = this.descriptionText.text.length > 0;
    let e = [];
    let t = [];
    let r = [];
    let a = this._editDraft == null ? this._descriptor.sortMode : this._editDraft.sortMode;
    for (let c of this._editDraft == null ? this._descriptor.columns : this._editDraft.columns) {
      e.push(c.type);
      t.push(c.label);
      r.push(c.pixelWidth);
    }
    let s = VariableLeaderboardView.RANK_GUTTER_WIDTH;
    for (let c of r) s += c;
    this._window.width = Math.max(VariableLeaderboardView.MIN_WINDOW_WIDTH, s + this._windowExtraWidth);
    let o = this._editDraft == null ? this._descriptor.entriesPerPage : this._editDraft.entriesPerPage;
    this.rowsList.height = o * this._rowTemplate.height;
    this._window.height = this.rowsList.height + this._windowExtraHeight;
    let d = VariableLeaderboardView.RANK_GUTTER_WIDTH;
    for (let c = 0; c < this._headerViews.length; c++) {
      if (c >= e.length) {
        this._headerViews[c].hide();
        continue;
      }
      this._headerViews[c].setColumn(e[c], t[c], a, d, r[c]);
      d += r[c];
    }
    for (let c of this._rowViews) c.configureColumns(e, r, this.rowsList.width);
    this.refreshChoiceRows();
    this.updateTitle();
  }
  hasSameChoiceStructure(e) {
    if (this._choiceRowViews.length !== e.length) return false;
    for (let t = 0; t < e.length; t++) if (this._choiceRowViews[t].variableId !== e[t].variableId) return false;
    return true;
  }
  rebuildChoices() {
    this.clearChoiceViews();
    for (let e of this._descriptor.choices) {
      let t = new VariableLeaderboardChoiceRowView(
        this._choiceTemplate,
        e.variableId,
        this.effectiveChoiceName(e),
        (r) => this.onChoiceSelected(r),
      );
      this._choiceRowViews.push(t);
      this.choiceList.addListItem(t.window);
    }
    this.choiceList.height = this._choiceRowViews.length * this._choiceTemplate.height;
    this.choiceDropdown.height = this.choiceList.height + 4;
  }
  refreshChoiceRows() {
    if (this._descriptor == null) return;
    let e = this._descriptor.choices;
    for (let t = 0; t < this._choiceRowViews.length; t++) {
      this._choiceRowViews[t].displayName = this.effectiveChoiceName(e[t]);
      this._choiceRowViews[t].selected = e[t].variableId === this._selectedVariableId;
    }
  }
  effectiveChoiceName(e) {
    if (this._editDraft != null) {
      let t = this._editDraft.displayOverrideFor(e.variableId);
      if (t != null) return t;
      let r = this.editTechnicalName(e.variableId);
      if (r != null) return VariableLeaderboardDisplayNameFormatter.suggest(r);
    }
    return e.displayName;
  }
  editTechnicalName(e) {
    if (this._editContext == null) return null;
    for (let t of this._editContext.choices) if (t.variableId === e) return t.technicalName;
    return null;
  }
  updateTitle() {
    if (this._descriptor == null) return;
    let e = this._descriptor.choices;
    let t = e.length > 1;
    let r = this._editDraft == null ? this._descriptor.title : this._editDraft.title;
    if (t) {
      for (let a of e)
        if (a.variableId === this._selectedVariableId) {
          r += ": " + this.effectiveChoiceName(a);
          break;
        }
    }
    this.titleText.text = r;
    this.choiceToggle.visible = t;
    if (!t) {
      this.hideChoiceDropdown();
    }
  }
  onToggleChoices = __name((...e) => {
    this.choiceDropdown.visible = !this.choiceDropdown.visible;
  }, "onToggleChoices");
  onChoiceSelected(e) {
    this._controller.selectVariable(this._overlayInstanceId, e);
    this.hideChoiceDropdown();
  }
  hideChoiceDropdown() {
    this.choiceDropdown.visible = false;
  }
  clearChoiceViews() {
    let e = this._window != null && !this._window.disposed ? this.choiceList : null;
    for (let t of this._choiceRowViews) {
      let r = t.window;
      if (e != null && r != null && !r.disposed && r.parent === e) {
        e.removeListItem(r);
      }
      t.dispose();
    }
    this._choiceRowViews = [];
  }
  setRowAt(e, t, r) {
    this._rowViews[e | 0].setData(t, r);
  }
  clearRowAt(e) {
    this._rowViews[e | 0].clear();
  }
  setBodyState(e) {
    let t = e === VariableLeaderboardController.BODY_AVAILABLE;
    switch (((this.rowsList.visible = t), (this.bodyStateText.visible = !t), e)) {
      case VariableLeaderboardController.BODY_LOADING:
        this.bodyStateText.text = "${wiredfurni.variable_leaderboard.loading}";
        break;
      case VariableLeaderboardController.BODY_NO_ENTRIES:
        this.bodyStateText.text = "${wiredfurni.variable_leaderboard.no_entries}";
        break;
      default:
        this.bodyStateText.text = "";
    }
  }
  setPager(e, t, r, a) {
    this.pageText.text = this._roomEvents.localization.getLocalizationWithParams(
      "wiredfurni.variable_leaderboard.page",
      "Page %page% / %pages%",
      "page",
      String(e | 0),
      "pages",
      String(t | 0),
    );
    if (r) {
      this.previousButton.enable();
    } else {
      this.previousButton.disable();
    }
    if (a) {
      this.nextButton.enable();
    } else {
      this.nextButton.disable();
    }
  }
  onPreviousPage = __name((...e) => {
    this._controller.showPreviousPage(this._overlayInstanceId);
  }, "onPreviousPage");
  onNextPage = __name((...e) => {
    this._controller.showNextPage(this._overlayInstanceId);
  }, "onNextPage");
  setAnchor(e, t) {
    this._applyingAnchor = true;
    try {
      this._scaledWindow.scale = t;
      let r = VariableLeaderboardLocationProjector.getWindowPosition(e, this.window.width, this.window.height);
      this.window.x = Math.round(r.x);
      this.window.y = Math.round(r.y);
    } finally {
      this._applyingAnchor = false;
    }
  }
  onWindowRelocated = __name((...e) => {
    if (this._locationEditActive && this._scaledWindow.dragging && !this._applyingAnchor) {
      this._controller.updateDraggedWindowPosition(
        this._overlayInstanceId,
        new FlashPoint(this.window.x, this.window.y),
        this.window.width,
        this.window.height,
      );
    }
  }, "onWindowRelocated");
  refreshRelativeTimes(e) {
    for (let t of this._rowViews) t.refreshRelativeTimes(e);
  }
  get overlayInstanceId() {
    return this._overlayInstanceId;
  }
  get window() {
    return this._scaledWindow.window;
  }
  dispose() {
    if (!this._disposed) {
      if (this._window != null && !this._window.disposed) {
        this.setLocationEditState(false, false);
        let e = this.previousButton;
        let t = this.nextButton;
        let r = this.choiceToggle;
        e?.removeEventListener(WindowMouseEvent.CLICK, this.onPreviousPage);
        t?.removeEventListener(WindowMouseEvent.CLICK, this.onNextPage);
        r?.removeEventListener(WindowMouseEvent.CLICK, this.onToggleChoices);
      }
      this.clearChoiceViews();
      for (let e of this._rowViews) e.dispose();
      for (let e of this._headerViews) e.dispose();
      if (this._headerTemplate != null && !this._headerTemplate.disposed) {
        this._headerTemplate.dispose();
      }
      if (this._rowTemplate != null && !this._rowTemplate.disposed) {
        this._rowTemplate.dispose();
      }
      if (this._choiceTemplate != null && !this._choiceTemplate.disposed) {
        this._choiceTemplate.dispose();
      }
      this._scaledWindow.window.removeEventListener(WindowEvent.WINDOW_EVENT_RELOCATED, this.onWindowRelocated);
      this._scaledWindow.dispose();
      this._scaledWindow =
        this._roomEvents =
        this._controller =
        this._window =
        this._headerTemplate =
        this._rowTemplate =
        this._choiceTemplate =
        this._headerViews =
        this._rowViews =
        this._choiceRowViews =
          null;
      this._descriptor = this._editDraft = this._editContext = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get titleText() {
    return this._window.findChildByName("title_text");
  }
  get descriptionText() {
    return this._window.findChildByName("description_text");
  }
  get choiceToggle() {
    return this._window.findChildByName("choice_toggle");
  }
  get headersContainer() {
    return this._window.findChildByName("headers_container");
  }
  get headerTemplate() {
    return this.headersContainer.findChildByName("header_template");
  }
  get rowsList() {
    return this._window.findChildByName("rows_list");
  }
  get bodyStateText() {
    return this._window.findChildByName("body_state_text");
  }
  get choiceDropdown() {
    return this._window.findChildByName("choice_dropdown");
  }
  get choiceList() {
    return this._window.findChildByName("choice_list");
  }
  get previousButton() {
    return this._window.findChildByName("previous_button");
  }
  get nextButton() {
    return this._window.findChildByName("next_button");
  }
  get pageText() {
    return this._window.findChildByName("page_text");
  }
};
