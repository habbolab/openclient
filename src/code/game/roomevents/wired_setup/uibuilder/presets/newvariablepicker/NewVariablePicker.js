var NewVariablePicker = class NewVariablePicker {
  constructor(roomEvents, container, variableFilter = null, onChangeVariable = null, wiredStyle = null) {
    this._roomEvents = roomEvents;
    this._container = container;
    this._variableFilter = variableFilter;
    this._onChangeVariable = onChangeVariable;
    this._inputFieldRegion = this._container.findChildByName("input_field_region");
    this._expandedWindowWrapper = this._container.findChildByName("expanded_view_wrapper");
    this._expandedDesktop = this._expandedWindowWrapper.desktop;
    this._expandedDesktop.addChild(this._expandedWindowWrapper);
    this._expandedWindowWrapper.visible = false;
    this.setWiredStyle(wiredStyle);
    this.inputFieldRegion.addEventListener(WindowMouseEvent.CLICK, this.onTextRegionClick);
    this.inputField.addEventListener(WindowMouseEvent.CLICK, this.onTextRegionClick);
    this.cancelSearchButton.addEventListener(WindowMouseEvent.CLICK, this.onCancelSearch);
    this.inputField.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onChangeQuery);
    this.inputField.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onKeyUp);
    this.inputPlaceholderText.visible = true;
    this.expandedWindowWrapper.setParamFlag(HabboWindowParam.USE_PARENT_GRAPHIC_CONTEXT, false);
    this.expandedWindowWrapper.addEventListener(WindowEvent.WINDOW_EVENT_DEACTIVATED, this.onDeactivate);
    this.expandedWindowWrapper.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onExpandedKeyUp);
    this.collapseView(true);
  }
  static {
    __name(this, "NewVariablePicker");
  }
  static UNSPECIFIED_TYPE = 2147483647;
  _disposed = false;
  _expandedWindowWrapper;
  _inputFieldRegion;
  _isExpanded = false;
  _expandedDesktop = null;
  _externalPopupAnchor = null;
  _externalPopupContent = null;
  _collapseOnSelect = true;
  _deferredDeactivateTimer = null;
  _showFilteredVariables = true;
  _allVariables = null;
  _filteredVariables = [];
  _selected = null;
  _variableTarget = 0;
  _selectedByTarget = new Map();
  _initialVariableId = null;
  _queryChanged = false;
  _expandedView = null;
  configureExternalPopup(externalPopupAnchor, externalPopupContent = null, collapseOnSelect = true) {
    this.detachExternalPopup();
    this._externalPopupAnchor = externalPopupAnchor;
    this._externalPopupContent = externalPopupContent;
    this._collapseOnSelect = collapseOnSelect;
    for (let a of [WindowMouseEvent.DOWN, WindowMouseEvent.CLICK, WindowEvent.WINDOW_EVENT_CHILD_ACTIVATED]) {
      externalPopupAnchor.addEventListener(a, this.cancelDeferredDeactivate);
      this.expandedWindowWrapper.addEventListener(a, this.cancelDeferredDeactivate);
    }
    if (externalPopupContent != null) {
      this.mainContainer.addListItemAt(externalPopupContent, 0);
    }
  }
  detachExternalPopup() {
    this.cancelDeferredDeactivate();
    if (this._externalPopupAnchor != null)
      for (let e of [WindowMouseEvent.DOWN, WindowMouseEvent.CLICK, WindowEvent.WINDOW_EVENT_CHILD_ACTIVATED]) {
        this._externalPopupAnchor.removeEventListener(e, this.cancelDeferredDeactivate);
        this.expandedWindowWrapper.removeEventListener(e, this.cancelDeferredDeactivate);
      }
    if (this._externalPopupContent != null && this.mainContainer.getListItemIndex(this._externalPopupContent) !== -1) {
      this.mainContainer.removeListItem(this._externalPopupContent);
    }
    this._externalPopupAnchor = null;
    this._externalPopupContent = null;
    this._collapseOnSelect = true;
  }
  toggleExpanded() {
    this.cancelDeferredDeactivate();
    if (this._isExpanded) {
      this.hideExpanded();
    } else {
      this.expandView();
    }
  }
  hideExpanded() {
    this.cancelDeferredDeactivate();
    this.collapseView();
  }
  get isExpanded() {
    return this._isExpanded;
  }
  get disposed() {
    return this._disposed;
  }
  get expandedView() {
    return this._expandedView;
  }
  get showFilteredVariables() {
    return this._showFilteredVariables;
  }
  get variableFilter() {
    return this._variableFilter;
  }
  get roomEvents() {
    return this._roomEvents;
  }
  get variableTarget() {
    return this._variableTarget;
  }
  get filteredVariables() {
    return this._filteredVariables;
  }
  get selected() {
    this.updateSelected();
    return this._selected;
  }
  get window() {
    return this._container;
  }
  get inputField() {
    return this._inputFieldRegion.findChildByName("input_field");
  }
  set width(e) {
    this._container.width = e;
  }
  init(allVariables, initialVariableId, variableTarget) {
    variableTarget |= 0;
    this._allVariables = allVariables;
    this._variableTarget = variableTarget;
    this._initialVariableId = initialVariableId;
    this._queryChanged = false;
    this._selectedByTarget = new Map();
    this._filteredVariables = this.filteredAllVariables;
    this.select(this.findVariableById(initialVariableId), true);
    if (this._expandedView != null) {
      this._expandedView.selectTab(this._expandedView.tabById(this.determineInitialTab()));
    }
  }
  set variableTarget(variableTarget) {
    variableTarget |= 0;
    if (variableTarget !== this._variableTarget) {
      if (this._externalPopupAnchor == null) {
        this.collapseView();
      }
      this.updateSelected();
      this._variableTarget = variableTarget;
      this._filteredVariables = this.filteredAllVariables;
      if (this._selectedByTarget.has(variableTarget)) {
        this.select(this._selectedByTarget.get(variableTarget) ?? null);
      } else {
        this.select(null);
      }
      if (this._isExpanded && this._expandedView?.selectedTab != null) {
        this._expandedView.selectTab(this._expandedView.selectedTab, true);
      }
    }
  }
  filteredVariableById(e) {
    for (let t of this._filteredVariables) if (t.variableId === e) return t;
    return null;
  }
  select(selected, t = false) {
    if (this._externalPopupAnchor == null || this._collapseOnSelect) {
      this.collapseView();
    }
    this._selectedByTarget.set(this._variableTarget, selected);
    this._selected = selected;
    this.inputField.text = selected == null ? "" : selected.variableName;
    this.updatePlaceholder();
    if (!t && this._onChangeVariable != null) {
      this._onChangeVariable(selected);
    }
    this._queryChanged = false;
  }
  finalize() {
    this.updateSelected();
    if (this._selected != null) {
      this._roomEvents.variablePickerHelper.addToHistory(this._selected);
    }
  }
  dispose() {
    if (!this._disposed) {
      this.detachExternalPopup();
      this.inputFieldRegion.removeEventListener(WindowMouseEvent.CLICK, this.onTextRegionClick);
      this.inputField.removeEventListener(WindowMouseEvent.CLICK, this.onTextRegionClick);
      this.cancelSearchButton.removeEventListener(WindowMouseEvent.CLICK, this.onCancelSearch);
      this.inputField.removeEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onChangeQuery);
      this.inputField.removeEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onKeyUp);
      this.expandedWindowWrapper.removeEventListener(WindowEvent.WINDOW_EVENT_DEACTIVATED, this.onDeactivate);
      this.expandedWindowWrapper.removeEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onExpandedKeyUp);
      if (this._expandedView != null) {
        this._expandedView.dispose();
        this._expandedView = null;
      }
      if (this._expandedWindowWrapper.parent === this._expandedDesktop) {
        this._expandedDesktop.removeChild(this._expandedWindowWrapper);
      }
      this._expandedWindowWrapper.dispose();
      this._container.dispose();
      this._container = null;
      this._expandedWindowWrapper = null;
      this._expandedDesktop = null;
      this._inputFieldRegion = null;
      this._allVariables = null;
      this._filteredVariables = null;
      this._selected = null;
      this._selectedByTarget = null;
      this._variableFilter = null;
      this._onChangeVariable = null;
      this._roomEvents = null;
      this._disposed = true;
    }
  }
  setWiredStyle(wiredStyle) {
    if (wiredStyle != null && wiredStyle.name === IlluminaWiredStyle.NAME) {
      this.collapsedView.style = 105;
      this._expandedWindowWrapper.findChildByName("expanded_view").style = 105;
    }
  }
  findVariableById(e) {
    for (let t of this._filteredVariables) if (t.variableId === e) return t;
    return null;
  }
  get filteredAllVariables() {
    if (this._allVariables == null || this._allVariables.variables == null) return [];
    let e = [];
    for (let t of this._allVariables.variables)
      if (
        (this._variableFilter == null || this._showFilteredVariables || this._variableFilter(t)) &&
        t.variableName !== "" &&
        (t.variableTarget === this._variableTarget || this._variableTarget === NewVariablePicker.UNSPECIFIED_TYPE)
      ) {
        if (t.isInvisible && this._initialVariableId !== t.variableId) continue;
        e.push(t);
      }
    return e;
  }
  updateSelected() {
    if (!this._queryChanged) {
      if (this._selected != null && this._selected.variableName === this.inputField.text) return;
      if (this.inputField.text === "" && this._selected != null) {
        this.select(null);
      }
      return;
    }
    let e = this.filteredVariableByDisplayName(this.inputField.text);
    if (e != null && this._selected !== e) {
      this.select(e);
    }
    if (this.inputField.text === "" && this._selected != null) {
      this.select(null);
    }
  }
  collapseView(e = false) {
    if (!(!this._isExpanded && !e)) {
      this._isExpanded = false;
      this.collapsedView.visible = true;
      this.expandedWindowWrapper.visible = false;
      this.expandedWindowWrapper.deactivate();
      this.moveInputField(this.searchWrapperCollapsed);
      if (this._expandedView != null) {
        this._expandedView.onHide();
      }
    }
  }
  expandView() {
    if (this._isExpanded) return;
    this._isExpanded = true;
    this.collapsedView.visible = false;
    let flashPoint = new FlashPoint();
    if (this._externalPopupAnchor != null) {
      this._container.width = this._externalPopupAnchor.width;
      this.expandedViewBorder.width = this._externalPopupAnchor.width;
      this._externalPopupAnchor.getGlobalPosition(flashPoint);
      flashPoint.y += this._externalPopupAnchor.height;
    } else {
      this._container.getGlobalPosition(flashPoint);
      flashPoint.y -= this.searchWrapperExpanded.y;
    }
    this.expandedWindowWrapper.setGlobalPosition(flashPoint);
    this.expandedWindowWrapper.visible = true;
    this.expandedWindowWrapper.activate();
    this.moveInputField(this.searchWrapperExpanded);
    this.inputField.focus();
    this.showExpand();
    this._queryChanged = false;
  }
  showExpand() {
    if (this._expandedView != null) {
      this._expandedView.onVisible();
      return;
    }
    this._expandedView = new ExpandedVariablePickerView(this, this.expandedWindowWrapper);
    this._expandedView.selectTab(this._expandedView.tabById(this.determineInitialTab()));
  }
  determineInitialTab() {
    return this._selected == null
      ? TabButtonConfigs.USER_CREATED_TAB_ID
      : this._selected.variableType === WiredVariableType.DYNAMIC
        ? TabButtonConfigs.DYNAMIC_TAB_ID
        : this._selected.variableType === WiredVariableType.INTERNAL
          ? TabButtonConfigs.INTERNAL_TAB_ID
          : TabButtonConfigs.USER_CREATED_TAB_ID;
  }
  moveInputField(e) {
    this.inputFieldRegion.parent.removeChild(this.inputFieldRegion);
    e.addChild(this.inputFieldRegion);
    this.inputFieldRegion.width = e.width;
    this.inputFieldRegion.height = e.height;
  }
  filteredVariableByDisplayName(e) {
    for (let t of this._filteredVariables) {
      if (this._variableFilter != null && !this._variableFilter(t)) continue;
      if (t.variableName.toLowerCase() === e.toLowerCase()) return t;
      let variableName = t.variableName;
      if (e.toLowerCase() === variableName.toLowerCase()) return t;
    }
    return null;
  }
  updatePlaceholder() {
    this.cancelSearchButton.visible = this.inputField.text.length > 0;
    this.inputPlaceholderText.visible = this.inputField.text.length === 0;
  }
  onDeactivate = __name((e) => {
    if (this._isExpanded) {
      if (this._externalPopupAnchor != null) {
        this.cancelDeferredDeactivate();
        this._deferredDeactivateTimer = setTimeout(this.onDeferredDeactivate, 0);
        return;
      }
      this.completeDeactivation();
    }
  }, "onDeactivate");
  onDeferredDeactivate = __name(() => {
    this._deferredDeactivateTimer = null;
    this.completeDeactivation();
  }, "onDeferredDeactivate");
  cancelDeferredDeactivate = __name((...e) => {
    if (this._deferredDeactivateTimer != null) {
      clearTimeout(this._deferredDeactivateTimer);
      this._deferredDeactivateTimer = null;
    }
  }, "cancelDeferredDeactivate");
  completeDeactivation() {
    if (this._queryChanged) {
      let e = this.filteredVariableByDisplayName(this.inputField.text);
      if (e != null) {
        this.select(e);
      } else {
        this.select(this._selected);
      }
      this._queryChanged = false;
    }
    this.collapseView();
  }
  onKeyUp = __name((e) => {
    if (e.keyCode === 27) this.hideExpanded();
    else if (e.keyCode === 13) {
      let t = this.filteredVariableByDisplayName(this.inputField.text);
      if (t != null) {
        this.select(t);
        return;
      }
      if (this.inputField.text === "") {
        this.select(null);
        return;
      }
      if (this._expandedView != null && this._isExpanded) {
        let selectedTab = this._expandedView.selectedTab;
        if (selectedTab != null && selectedTab.tabConfig.tabId === TabButtonConfigs.SEARCH_TAB_ID) {
          let activeItemsView = this._expandedView.activeItemsView;
          if (activeItemsView != null && activeItemsView.childNodes.length >= 1) {
            let variableNode = activeItemsView.childNodes[0].variableNode;
            if (variableNode.variable != null && variableNode.canBeSelected(this)) {
              this.select(variableNode.variable);
            }
          } else this.select(null);
        }
      }
    }
  }, "onKeyUp");
  onExpandedKeyUp = __name((e) => {
    if (e.keyCode === 27 && this._isExpanded) {
      this.hideExpanded();
    }
  }, "onExpandedKeyUp");
  onChangeQuery = __name((e) => {
    if (this._isExpanded && this._expandedView != null) {
      this._expandedView.selectTab(this._expandedView.tabById(TabButtonConfigs.SEARCH_TAB_ID), true);
    }
    this.updatePlaceholder();
    this._queryChanged = true;
  }, "onChangeQuery");
  onTextRegionClick = __name((e) => {
    this.inputField.focus();
    this.expandView();
  }, "onTextRegionClick");
  onCancelSearch = __name((e) => {
    this.inputField.text = "";
    this.select(null);
    this.updatePlaceholder();
    this.inputField.focus();
    this.expandView();
  }, "onCancelSearch");
  get collapsedView() {
    return this._container.findChildByName("collapsed_view");
  }
  get expandedWindowWrapper() {
    return this._expandedWindowWrapper;
  }
  get inputFieldRegion() {
    return this._inputFieldRegion;
  }
  get inputPlaceholderText() {
    return this._inputFieldRegion.findChildByName("input_placeholder_text");
  }
  get searchWrapperCollapsed() {
    return this._container.findChildByName("search_wrapper_collapsed");
  }
  get searchWrapperExpanded() {
    return this._expandedWindowWrapper.findChildByName("search_wrapper_expanded");
  }
  set expandedBackgroundColor(e) {
    this.mainContainer.background = true;
    this.mainContainer.color = (4278190080 | e) >>> 0;
  }
  get mainContainer() {
    return this._expandedWindowWrapper.findChildByName("main_cont");
  }
  get expandedViewBorder() {
    return this._expandedWindowWrapper.findChildByName("expanded_view");
  }
  get cancelSearchButton() {
    return this._expandedWindowWrapper.findChildByName("cancel_search");
  }
};
