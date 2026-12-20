var VariableLeaderboardView = class VariableLeaderboardView {
  constructor(roomEvents, controller, overlayInstanceId) {
    this._roomEvents = roomEvents;
    this._controller = controller;
    this._overlayInstanceId = overlayInstanceId;
    this._overlayInstanceId |= 0;
    this._window = roomEvents.getXmlWindow("variable_leaderboard_panel");
    this._windowExtraWidth = this._window.width - this.rowsList.width;
    this._windowExtraHeight = this._window.height - this.rowsList.height;
    this._headerTemplate = this.headersContainer.removeChild(this.headerTemplate);
    this._rowTemplate = this.rowsList.removeListItemAt(0);
    this._choiceTemplate = this.choiceList.removeListItemAt(0);
    for (let i = 0; i < VariableLeaderboardView.MAX_COLUMN_COUNT; i++) {
      let variableLeaderboardColumnHeaderView = new VariableLeaderboardColumnHeaderView(this._headerTemplate);
      this._headerViews.push(variableLeaderboardColumnHeaderView);
      this.headersContainer.addChild(variableLeaderboardColumnHeaderView.window);
      variableLeaderboardColumnHeaderView.hide();
    }
    for (let i = 0; i < VariableLeaderboardPagingState.MAX_CLIENT_PAGE_SIZE; i++) {
      let variableLeaderboardRowView = new VariableLeaderboardRowView(
        this._rowTemplate,
        roomEvents.localization,
        i % 2 === 1,
      );
      this._rowViews.push(variableLeaderboardRowView);
      this.rowsList.addListItem(variableLeaderboardRowView.window);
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
  setDependencies(avatarRenderManager, groupsManager) {
    for (let rowView of this._rowViews) rowView.setDependencies(avatarRenderManager, groupsManager);
  }
  setDescriptor(descriptor, selectedVariableId) {
    let choicesChanged = !this.hasSameChoiceStructure(descriptor.choices);
    let locationEditActive = this._locationEditActive;
    let locationEditFaded = this._locationEditFaded;
    if (choicesChanged && (locationEditActive || locationEditFaded)) {
      this.setLocationEditState(false, false);
    }
    this._descriptor = descriptor;
    this._selectedVariableId = selectedVariableId;
    if (choicesChanged) {
      this.rebuildChoices();
    }
    this.applyPresentation();
    if (choicesChanged && (locationEditActive || locationEditFaded)) {
      this.setLocationEditState(locationEditActive, locationEditFaded);
    }
  }
  setSelection(selectedVariableId) {
    this._selectedVariableId = selectedVariableId;
    this.hideChoiceDropdown();
    this.refreshChoiceRows();
    this.updateTitle();
  }
  setEditDraft(editDraft, editContext) {
    this._editDraft = editDraft;
    this._editContext = editContext;
    this.applyPresentation();
  }
  clearEditDraft() {
    this._editDraft = null;
    this._editContext = null;
    this.applyPresentation();
  }
  setLocationEditState(locationEditActive, locationEditFaded) {
    locationEditActive = !!locationEditActive;
    locationEditFaded = !!locationEditFaded;
    !(this._locationEditActive === locationEditActive && this._locationEditFaded === locationEditFaded) &&
      ((this._locationEditActive = locationEditActive),
      (this._locationEditFaded = locationEditFaded),
      !(this._window == null || this._window.disposed) &&
        ((this._window.blend = locationEditFaded ? 0.35 : 1), (this._scaledWindow.draggable = locationEditActive)));
  }
  applyPresentation() {
    if (this._descriptor == null) return;
    this.descriptionText.text = this._editDraft == null ? this._descriptor.description : this._editDraft.description;
    this.descriptionText.visible = this.descriptionText.text.length > 0;
    let columnTypes = [];
    let labels = [];
    let widths = [];
    let sortMode = this._editDraft == null ? this._descriptor.sortMode : this._editDraft.sortMode;
    for (let column of this._editDraft == null ? this._descriptor.columns : this._editDraft.columns) {
      columnTypes.push(column.type);
      labels.push(column.label);
      widths.push(column.pixelWidth);
    }
    let totalWidth = VariableLeaderboardView.RANK_GUTTER_WIDTH;
    for (let columnWidth of widths) totalWidth += columnWidth;
    this._window.width = Math.max(VariableLeaderboardView.MIN_WINDOW_WIDTH, totalWidth + this._windowExtraWidth);
    let entriesPerPage = this._editDraft == null ? this._descriptor.entriesPerPage : this._editDraft.entriesPerPage;
    this.rowsList.height = entriesPerPage * this._rowTemplate.height;
    this._window.height = this.rowsList.height + this._windowExtraHeight;
    let columnX = VariableLeaderboardView.RANK_GUTTER_WIDTH;
    for (let i = 0; i < this._headerViews.length; i++) {
      if (i >= columnTypes.length) {
        this._headerViews[i].hide();
        continue;
      }
      this._headerViews[i].setColumn(columnTypes[i], labels[i], sortMode, columnX, widths[i]);
      columnX += widths[i];
    }
    for (let rowView of this._rowViews) rowView.configureColumns(columnTypes, widths, this.rowsList.width);
    this.refreshChoiceRows();
    this.updateTitle();
  }
  hasSameChoiceStructure(choices) {
    if (this._choiceRowViews.length !== choices.length) return false;
    for (let i = 0; i < choices.length; i++)
      if (this._choiceRowViews[i].variableId !== choices[i].variableId) return false;
    return true;
  }
  rebuildChoices() {
    this.clearChoiceViews();
    for (let choice of this._descriptor.choices) {
      let variableLeaderboardChoiceRowView = new VariableLeaderboardChoiceRowView(
        this._choiceTemplate,
        choice.variableId,
        this.effectiveChoiceName(choice),
        (event) => this.onChoiceSelected(event),
      );
      this._choiceRowViews.push(variableLeaderboardChoiceRowView);
      this.choiceList.addListItem(variableLeaderboardChoiceRowView.window);
    }
    this.choiceList.height = this._choiceRowViews.length * this._choiceTemplate.height;
    this.choiceDropdown.height = this.choiceList.height + 4;
  }
  refreshChoiceRows() {
    if (this._descriptor == null) return;
    let choices = this._descriptor.choices;
    for (let i = 0; i < this._choiceRowViews.length; i++) {
      this._choiceRowViews[i].displayName = this.effectiveChoiceName(choices[i]);
      this._choiceRowViews[i].selected = choices[i].variableId === this._selectedVariableId;
    }
  }
  effectiveChoiceName(variableLeaderboardChoiceData) {
    if (this._editDraft != null) {
      let displayOverride = this._editDraft.displayOverrideFor(variableLeaderboardChoiceData.variableId);
      if (displayOverride != null) return displayOverride;
      let technicalName = this.editTechnicalName(variableLeaderboardChoiceData.variableId);
      if (technicalName != null) return VariableLeaderboardDisplayNameFormatter.suggest(technicalName);
    }
    return variableLeaderboardChoiceData.displayName;
  }
  editTechnicalName(variableId) {
    if (this._editContext == null) return null;
    for (let choice of this._editContext.choices) if (choice.variableId === variableId) return choice.technicalName;
    return null;
  }
  updateTitle() {
    if (this._descriptor == null) return;
    let choices = this._descriptor.choices;
    let hasMultipleChoices = choices.length > 1;
    let title = this._editDraft == null ? this._descriptor.title : this._editDraft.title;
    if (hasMultipleChoices) {
      for (let choice of choices)
        if (choice.variableId === this._selectedVariableId) {
          title += ": " + this.effectiveChoiceName(choice);
          break;
        }
    }
    this.titleText.text = title;
    this.choiceToggle.visible = hasMultipleChoices;
    if (!hasMultipleChoices) {
      this.hideChoiceDropdown();
    }
  }
  onToggleChoices = __name((...args) => {
    this.choiceDropdown.visible = !this.choiceDropdown.visible;
  }, "onToggleChoices");
  onChoiceSelected(event) {
    this._controller.selectVariable(this._overlayInstanceId, event);
    this.hideChoiceDropdown();
  }
  hideChoiceDropdown() {
    this.choiceDropdown.visible = false;
  }
  clearChoiceViews() {
    let choiceList = this._window != null && !this._window.disposed ? this.choiceList : null;
    for (let choiceRowView of this._choiceRowViews) {
      let window = choiceRowView.window;
      if (choiceList != null && window != null && !window.disposed && window.parent === choiceList) {
        choiceList.removeListItem(window);
      }
      choiceRowView.dispose();
    }
    this._choiceRowViews = [];
  }
  setRowAt(index, variableLeaderboardRowData, currentTime) {
    this._rowViews[index | 0].setData(variableLeaderboardRowData, currentTime);
  }
  clearRowAt(index) {
    this._rowViews[index | 0].clear();
  }
  setBodyState(bodyState) {
    let available = bodyState === VariableLeaderboardController.BODY_AVAILABLE;
    switch (((this.rowsList.visible = available), (this.bodyStateText.visible = !available), bodyState)) {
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
  setPager(pageNumber, pageCount, previousEnabled, nextEnabled) {
    this.pageText.text = this._roomEvents.localization.getLocalizationWithParams(
      "wiredfurni.variable_leaderboard.page",
      "Page %page% / %pages%",
      "page",
      String(pageNumber | 0),
      "pages",
      String(pageCount | 0),
    );
    if (previousEnabled) {
      this.previousButton.enable();
    } else {
      this.previousButton.disable();
    }
    if (nextEnabled) {
      this.nextButton.enable();
    } else {
      this.nextButton.disable();
    }
  }
  onPreviousPage = __name((...args) => {
    this._controller.showPreviousPage(this._overlayInstanceId);
  }, "onPreviousPage");
  onNextPage = __name((...args) => {
    this._controller.showNextPage(this._overlayInstanceId);
  }, "onNextPage");
  setAnchor(anchor, scale) {
    this._applyingAnchor = true;
    try {
      this._scaledWindow.scale = scale;
      let windowPosition = VariableLeaderboardLocationProjector.getWindowPosition(
        anchor,
        this.window.width,
        this.window.height,
      );
      this.window.x = Math.round(windowPosition.x);
      this.window.y = Math.round(windowPosition.y);
    } finally {
      this._applyingAnchor = false;
    }
  }
  onWindowRelocated = __name((...args) => {
    if (this._locationEditActive && this._scaledWindow.dragging && !this._applyingAnchor) {
      this._controller.updateDraggedWindowPosition(
        this._overlayInstanceId,
        new FlashPoint(this.window.x, this.window.y),
        this.window.width,
        this.window.height,
      );
    }
  }, "onWindowRelocated");
  refreshRelativeTimes(currentTime) {
    for (let rowView of this._rowViews) rowView.refreshRelativeTimes(currentTime);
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
        let previousButton = this.previousButton;
        let nextButton = this.nextButton;
        let choiceToggle = this.choiceToggle;
        previousButton?.removeEventListener(WindowMouseEvent.CLICK, this.onPreviousPage);
        nextButton?.removeEventListener(WindowMouseEvent.CLICK, this.onNextPage);
        choiceToggle?.removeEventListener(WindowMouseEvent.CLICK, this.onToggleChoices);
      }
      this.clearChoiceViews();
      for (let rowView of this._rowViews) rowView.dispose();
      for (let headerView of this._headerViews) headerView.dispose();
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
