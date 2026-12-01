var WiredMenuOverviewTab = class WiredMenuOverviewTab extends WiredMenuDefaultTab {
  static {
    __name(this, "WiredMenuOverviewTab");
  }
  static POLL_MS = 500;
  static MAX_HIGHLIGHTS = 1e3;
  static MAX_HIGHLIGHTS_WITH_VALUE = 400;
  static MAX_TEXT_CONNECTIONS = 400;
  static LIST_COLUMN_NAME = "variable";
  static PROPERTIES_COLUMN_PROPERTY = "property";
  static PROPERTIES_COLUMN_VALUE = "value";
  static TEXTS_COLUMN_VALUE = "value";
  static TEXTS_COLUMN_TEXT = "text";
  _variableListTableView;
  _propertiesTableView;
  _textsTableView;
  _typePicker;
  _highlighter;
  _highlightEnabled = false;
  _lastDataRequestTime = 0;
  _lastHoldersRequestTime = 0;
  _allVariables = null;
  _pendingFocusVariable = null;
  _jumpToVariable = null;
  constructor(e, t) {
    super(e, t);
    this._highlighter = new VariableHoldersHighlighter(e.roomEvents);
    this._variableListTableView = new TableView(e.windowManager, this.variableListContainer);
    this._propertiesTableView = new TableView(e.windowManager, this.propertiesTableContainer);
    this._textsTableView = new TableView(e.windowManager, this.textsTableContainer);
    this._typePicker = new VariableTypePicker(this.typePickerContainer, this.onSelectVariableType);
    this.createVariableList();
    this.createPropertiesTable();
    this.createTextTable();
    this.addMessageEvent(new WiredAllVariableHoldersEvent((r) => this.onAllVariableHolders(r)));
    this.highlightHoldersButton.addEventListener(WindowMouseEvent.CLICK, this.onHighlightClick);
    this.manageButton.addEventListener(WindowMouseEvent.CLICK, this.onManageClick);
    this.deleteButton.addEventListener(WindowMouseEvent.CLICK, this.onDeleteClick);
  }
  startViewing() {
    super.startViewing();
    this.clearData();
    this.updateLoadingState();
    this.requestData();
  }
  isDataReady() {
    return this._allVariables != null;
  }
  initializeInterface() {
    if (this._pendingFocusVariable != null) {
      this.findFocusVariable(this._pendingFocusVariable);
      this._pendingFocusVariable = null;
    }
    this.updateVariableListUI();
    this.updatePropertiesTableUI();
    this.updateTextTableUI();
    this.updateButtonsUI();
  }
  update(e) {
    if (!this.isViewing) return;
    this._typePicker.update(e);
    let t = getTimer();
    if (this._lastDataRequestTime < t - WiredMenuOverviewTab.POLL_MS) {
      this.requestData();
    }
    if (
      this.canHighlightCurrentVariable &&
      this._highlightEnabled &&
      this._lastHoldersRequestTime < t - WiredMenuOverviewTab.POLL_MS
    ) {
      this.requestHolders();
    }
    this._highlighter.update(e);
  }
  stopViewing() {
    super.stopViewing();
    if (this._highlightEnabled) {
      this._highlighter.clear();
    }
  }
  jumpToVariableByName(e) {
    if (this.isDataReady()) {
      this.findFocusVariable(e);
      this.initializeInterface();
    } else {
      this._pendingFocusVariable = e;
    }
  }
  dispose() {
    if (!this.disposed) {
      this.highlightHoldersButton.removeEventListener(WindowMouseEvent.CLICK, this.onHighlightClick);
      this.manageButton.removeEventListener(WindowMouseEvent.CLICK, this.onManageClick);
      this.deleteButton?.removeEventListener(WindowMouseEvent.CLICK, this.onDeleteClick);
      this.controller.variablesSynchronizer.removeListener(this.onAllVariables);
      this._typePicker.dispose();
      this._variableListTableView.dispose();
      this._propertiesTableView.dispose();
      this._textsTableView.dispose();
      this._allVariables = null;
      this._highlighter.dispose();
      super.dispose();
    }
  }
  createVariableList() {
    this._variableListTableView.initialize(
      [new TableColumn(WiredMenuOverviewTab.LIST_COLUMN_NAME, "", 1, TextFieldAutoSize.LEFT)],
      false,
    );
    this._variableListTableView.onRowSelectedCallback = this.onSelectVariable;
  }
  createPropertiesTable() {
    this._propertiesTableView.initialize([
      new TableColumn(
        WiredMenuOverviewTab.PROPERTIES_COLUMN_PROPERTY,
        this.loc("wiredmenu.variable_overview.properties.column.property"),
        0.52,
        TextFieldAutoSize.LEFT,
      ),
      new TableColumn(
        WiredMenuOverviewTab.PROPERTIES_COLUMN_VALUE,
        this.loc("wiredmenu.variable_overview.properties.column.value"),
        0.48,
        TextFieldAutoSize.LEFT,
      ),
    ]);
  }
  createTextTable() {
    this._textsTableView.initialize([
      new TableColumn(
        WiredMenuOverviewTab.TEXTS_COLUMN_VALUE,
        this.loc("wiredmenu.variable_overview.text.column.value"),
        0.2,
        TextFieldAutoSize.LEFT,
      ),
      new TableColumn(
        WiredMenuOverviewTab.TEXTS_COLUMN_TEXT,
        this.loc("wiredmenu.variable_overview.text.column.text"),
        0.8,
        TextFieldAutoSize.RIGHT,
      ),
    ]);
  }
  clearData() {
    this._allVariables = null;
  }
  requestData() {
    this._lastDataRequestTime = getTimer();
    this.controller.variablesSynchronizer.getAllVariables(this.onAllVariables);
  }
  requestHolders() {
    this._lastHoldersRequestTime = getTimer();
    this.controller.send(new WiredGetAllVariableHoldersMessageComposer(this.selectedVariableId));
  }
  onAllVariables = __name((e) => {
    this._allVariables = e;
    if (this.isLoading) {
      this.updateLoadingState();
    } else {
      this.initializeInterface();
    }
  }, "onAllVariables");
  onAllVariableHolders(e) {
    if (!this._highlightEnabled || !this.isViewing) return;
    let t = e.getParser().variableInfoAndHolders;
    if (t == null) return;
    let r = t.holders;
    let a = t.variable;
    if (a.variableId !== this.selectedVariableId) return;
    if (
      (!a.hasValue && r.length > WiredMenuOverviewTab.MAX_HIGHLIGHTS) ||
      (a.hasValue && r.length > WiredMenuOverviewTab.MAX_HIGHLIGHTS_WITH_VALUE)
    ) {
      this.controller.roomEvents.notifications.addItem(
        this.loc("wiredmenu.variable_overview.highlight.error.too_many"),
        NotificationType.INFO,
        "icon_wired_notification_png",
      );
      this.stopHighlight();
      return;
    }
    let s = new Set();
    let o = new Set();
    for (let d of r) this.highlightHolder(a, d, s, o);
    this._highlighter.removeRemovedHolders(s, o);
  }
  highlightHolder(e, t, r, a) {
    let s = t.objectId;
    let o = e.hasValue ? t.value : Number.NaN;
    if (e.variableTarget === WiredVariableTarget.FURNI) {
      this._highlighter.highlightObject(s, RoomEventsUtil.variableValueWithString(e, o));
      r.add(s);
    } else {
      if (e.variableTarget === WiredVariableTarget.USER) {
        this._highlighter.highlightUser(s, RoomEventsUtil.variableValueWithString(e, o));
        a.add(s);
      }
    }
  }
  get selectedVariableId() {
    let e = this.selectedVariable;
    return e == null ? WiredVariable.NO_VARIABLE_ID : e.variableId;
  }
  get selectedVariable() {
    return this._variableListTableView.selected == null ? null : this._variableListTableView.selected.variable;
  }
  updateVariableListUI() {
    let e = this._variableListTableView.selected;
    let t = [];
    let r = null;
    for (let a of this._allVariables ?? []) {
      if (a.isInvisible || a.variableTarget !== this._typePicker.selectedType) continue;
      let s = new VariableTableObject(a, this.controller.roomEvents);
      if (a === this._jumpToVariable) {
        r = s;
      }
      t.push(s);
    }
    this._variableListTableView.setObjects(t);
    if (r != null) {
      this._variableListTableView.trySelect(r);
    } else {
      if (e == null && t.length > 0) {
        this._variableListTableView.trySelect(t[0] ?? null);
      } else {
        if (e != null && this._variableListTableView.selected == null) {
          this._variableListTableView.trySelect(t[0] ?? null);
        }
      }
    }
    this._jumpToVariable = null;
  }
  updateButtonsUI() {
    RoomEventsUtil.disableSection(this.highlightHoldersButton, !this.canHighlightCurrentVariable);
    RoomEventsUtil.disableSection(this.manageButton, !this.canManageCurrentVariable);
    RoomEventsUtil.disableSection(this.deleteButton, !this.canDeleteCurrentVariable);
  }
  onSelectVariable = __name((e) => {
    this._textsTableView.resetScrollingNextUpdate();
    this.updatePropertiesTableUI();
    this.updateTextTableUI();
    if (this._highlightEnabled) {
      this._highlighter.clear();
      if (this.canHighlightCurrentVariable) {
        this.requestHolders();
      }
    }
    this.updateButtonsUI();
  }, "onSelectVariable");
  get canHighlightCurrentVariable() {
    let e = this.getSelectedVariable();
    return (
      e != null &&
      !e.requiresExecutionContext &&
      e.variableType !== WiredVariableType.INTERNAL &&
      (e.variableTarget === WiredVariableTarget.USER || e.variableTarget === WiredVariableTarget.FURNI)
    );
  }
  get canManageCurrentVariable() {
    let e = this.getSelectedVariable();
    return e != null && !e.requiresExecutionContext && e.variableTarget === WiredVariableTarget.USER && e.isPersisted;
  }
  get canDeleteCurrentVariable() {
    if (!this.controller.hasWritePermission) return false;
    let e = this.getSelectedVariable();
    return (
      e != null &&
      e.canCreateAndDelete &&
      e.isPersisted &&
      (e.variableTarget === WiredVariableTarget.FURNI || e.variableTarget === WiredVariableTarget.USER) &&
      e.variableType === WiredVariableType.VARIABLE_TYPE_CUSTOM
    );
  }
  onHighlightClick = __name((e) => {
    if (this._highlightEnabled) {
      this.stopHighlight();
    } else {
      this.startHighlight();
    }
  }, "onHighlightClick");
  onManageClick = __name((e) => {
    let t = this.getSelectedVariable();
    if (!(t == null || !this.canManageCurrentVariable)) {
      this.controller.send(
        new WiredGetVariableOwnersPageComposer(t.variableId, 1, VariableManagementConfig.PAGE_SIZE, 0, -1),
      );
    }
  }, "onManageClick");
  onDeleteClick = __name((e) => {
    if (!this.canDeleteCurrentVariable) return;
    let t = this.controller.windowManager.confirm(
      "${wiredmenu.variable_overview.delete_all.title}",
      "${wiredmenu.variable_overview.delete_all.desc}",
      0,
      this.onDeleteConfirmed,
    );
    if (t != null) {
      t.titleBarColor = 13909337;
    }
  }, "onDeleteClick");
  onDeleteConfirmed = __name((e, t) => {
    e.dispose();
    !(t.type !== WindowEvent.WINDOW_EVENT_OK || !this.canDeleteCurrentVariable) &&
      (this.stopHighlight(),
      this.controller.send(new WiredDeleteAllVariableHoldersMessageComposer(this.getSelectedVariable().variableId)));
  }, "onDeleteConfirmed");
  startHighlight() {
    this._highlightEnabled = true;
    this.highlightHoldersButton.caption = this.loc("wiredmenu.variable_overview.unhighlight_holders");
    this.requestHolders();
  }
  stopHighlight() {
    this._highlightEnabled = false;
    this.highlightHoldersButton.caption = this.loc("wiredmenu.variable_overview.highlight_holders");
    this._highlighter.clear();
  }
  onSelectVariableType = __name((e) => {
    this._variableListTableView.resetScrollingNextUpdate();
    this.initializeInterface();
  }, "onSelectVariableType");
  updatePropertiesTableUI() {
    let e = this.getSelectedVariable();
    if (e == null) {
      this._propertiesTableView.clear();
      return;
    }
    let t = [
      new PropertyTableObject("name", e.variableName, this.localization, true),
      new PropertyTableObject("type", this.getTypeString(e), this.localization),
      new PropertyTableObject("target", this.getTargetString(e), this.localization),
      new PropertyTableObject("availability", this.getAvailabilityString(e), this.localization),
      new PropertyTableObject("has_value", e.hasValue, this.localization),
      new PropertyTableObject("can_write_to", e.canWriteValue, this.localization),
      new PropertyTableObject("can_create_delete", e.canCreateAndDelete, this.localization),
      new PropertyTableObject("can_intercept", e.canInterceptChanges, this.localization),
      new PropertyTableObject("is_always_available", e.alwaysAvailable, this.localization),
      new PropertyTableObject("can_read_creation_time", e.canReadCreationTime, this.localization),
      new PropertyTableObject("can_read_last_update_time", e.canReadLastUpdateTime, this.localization),
      new PropertyTableObject("is_text_connected", e.hasTextConnector, this.localization),
    ];
    this._propertiesTableView.setObjects(t);
  }
  getTypeString(e) {
    return this.loc(`wiredfurni.params.variables.idtype.${e.variableType}`);
  }
  getTargetString(e) {
    switch (e.variableTarget) {
      case WiredVariableTarget.FURNI:
        return this.loc("wiredfurni.params.sourcetype.furni");
      case WiredVariableTarget.USER:
        return this.loc("wiredfurni.params.sourcetype.users");
      case VariableExtraSourceTypes.GLOBAL_SOURCE:
        return this.loc("wiredfurni.params.sourcetype.global");
      case VariableExtraSourceTypes.CONTEXT_SOURCE:
        return this.loc("wiredfurni.params.sourcetype.context");
      default:
        return "";
    }
  }
  getAvailabilityString(e) {
    return this.localization.getLocalization(
      `wiredfurni.params.variables.availability.${e.availabilityType}`,
      this.loc("wiredfurni.params.variables.availability.misc"),
    );
  }
  updateTextTableUI() {
    let e = this.getSelectedVariable();
    if (e == null || !e.hasTextConnector) {
      this._textsTableView.clear();
      RoomEventsUtil.disableSection(this.textsTableContainer);
      return;
    }
    if (!this.textsTableContainer.isEnabled()) {
      RoomEventsUtil.disableSection(this.textsTableContainer, false);
    }
    let r = e.textConnector;
    let a = r
      .getKeys()
      .slice()
      .sort((o, d) => o - d);
    let s = [];
    if (a.length <= WiredMenuOverviewTab.MAX_TEXT_CONNECTIONS)
      for (let o of a) s.push(new TextTableObject(String(o), r.getValue(o)));
    if (e.hasTextConnectorFallback) {
      s.push(new TextTableObject("_", e.textConnectorFallback));
    }
    this._textsTableView.setObjects(s);
  }
  getSelectedVariable() {
    let e = this._variableListTableView.selected;
    return e == null ? null : e.variable;
  }
  findFocusVariable(e) {
    let t = this.getVariableByNameOrPrefix(e);
    if (t != null) {
      this._typePicker.selectedType = t.variableTarget;
      this._jumpToVariable = t;
    }
  }
  getVariableByNameOrPrefix(e) {
    let t = null;
    for (let r of this._allVariables ?? [])
      if (!r.isInvisible) {
        if (r.variableName === e) return r;
        if (t == null && r.variableName.indexOf(`${e}.`) === 0) {
          t = r;
        }
      }
    return t;
  }
  get variableListContainer() {
    return this.container.findChildByName("variable_list_container");
  }
  get propertiesTableContainer() {
    return this.container.findChildByName("variable_properties_table_container");
  }
  get textsTableContainer() {
    return this.container.findChildByName("variable_texts_table_container");
  }
  get highlightHoldersButton() {
    return this.container.findChildByName("highlight_holders_button");
  }
  get manageButton() {
    return this.container.findChildByName("manage_button");
  }
  get deleteButton() {
    return this.container.findChildByName("delete_button");
  }
  get typePickerContainer() {
    return this.container.findChildByName("type_picker_container");
  }
};
