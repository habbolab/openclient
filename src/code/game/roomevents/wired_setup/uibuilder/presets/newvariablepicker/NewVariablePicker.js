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
    this.palette = IlluminaWiredStyle.palette(wiredStyle?.name);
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
  palette;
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
    for (let eventType of [WindowMouseEvent.DOWN, WindowMouseEvent.CLICK, WindowEvent.WINDOW_EVENT_CHILD_ACTIVATED]) {
      externalPopupAnchor.addEventListener(eventType, this.cancelDeferredDeactivate);
      this.expandedWindowWrapper.addEventListener(eventType, this.cancelDeferredDeactivate);
    }
    if (externalPopupContent != null) {
      this.mainContainer.addListItemAt(externalPopupContent, 0);
    }
  }
  detachExternalPopup() {
    this.cancelDeferredDeactivate();
    if (this._externalPopupAnchor != null)
      for (let eventType of [WindowMouseEvent.DOWN, WindowMouseEvent.CLICK, WindowEvent.WINDOW_EVENT_CHILD_ACTIVATED]) {
        this._externalPopupAnchor.removeEventListener(eventType, this.cancelDeferredDeactivate);
        this.expandedWindowWrapper.removeEventListener(eventType, this.cancelDeferredDeactivate);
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
  set width(width) {
    this._container.width = width;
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
  filteredVariableById(variableId) {
    for (let variable of this._filteredVariables) if (variable.variableId === variableId) return variable;
    return null;
  }
  select(selected, silent = false) {
    if (this._externalPopupAnchor == null || this._collapseOnSelect) {
      this.collapseView();
    }
    this._selectedByTarget.set(this._variableTarget, selected);
    this._selected = selected;
    this.inputField.text = selected == null ? "" : selected.variableName;
    this.updatePlaceholder();
    if (!silent && this._onChangeVariable != null) {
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
    if (wiredStyle == null) return;
    let palette = this.palette;
    if (wiredStyle.name === IlluminaWiredStyle.NAME || palette) {
      this.collapsedView.style = (palette?.style ?? 100) + 5;
      this.expandedViewBorder.style = this.collapsedView.style;
    }
    if (palette) {
      this.collapsedView.background = false;
      this.collapsedView.color = palette.field;
      this.expandedViewBorder.color = palette.field;
      this.collapsedView.findChildByName("down_icon").color = palette.arrow;
      this.inputField.textColor = palette.ink;
      this.inputPlaceholderText.textColor = palette.muted;
      this._expandedWindowWrapper.findChildByName("splitter").color = palette.line;
      this._expandedWindowWrapper.findChildByName("empty_label").textColor = palette.ink;
      this.cancelSearchButton.findChildByName("cancel_search_icon").assetUri =
        palette.prefix + "var_picker_cancel_search";
    }
  }
  findVariableById(variableId) {
    for (let variable of this._filteredVariables) if (variable.variableId === variableId) return variable;
    return null;
  }
  get filteredAllVariables() {
    if (this._allVariables == null || this._allVariables.variables == null) return [];
    let variables = [];
    for (let variable of this._allVariables.variables)
      if (
        (this._variableFilter == null || this._showFilteredVariables || this._variableFilter(variable)) &&
        variable.variableName !== "" &&
        (variable.variableTarget === this._variableTarget ||
          this._variableTarget === NewVariablePicker.UNSPECIFIED_TYPE)
      ) {
        if (variable.isInvisible && this._initialVariableId !== variable.variableId) continue;
        variables.push(variable);
      }
    return variables;
  }
  updateSelected() {
    if (!this._queryChanged) {
      if (this._selected != null && this._selected.variableName === this.inputField.text) return;
      if (this.inputField.text === "" && this._selected != null) {
        this.select(null);
      }
      return;
    }
    let variable = this.filteredVariableByDisplayName(this.inputField.text);
    if (variable != null && this._selected !== variable) {
      this.select(variable);
    }
    if (this.inputField.text === "" && this._selected != null) {
      this.select(null);
    }
  }
  collapseView(force = false) {
    if (!(!this._isExpanded && !force)) {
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
  moveInputField(wrapper) {
    this.inputFieldRegion.parent.removeChild(this.inputFieldRegion);
    wrapper.addChild(this.inputFieldRegion);
    this.inputFieldRegion.width = wrapper.width;
    this.inputFieldRegion.height = wrapper.height;
  }
  filteredVariableByDisplayName(displayName) {
    for (let variable of this._filteredVariables) {
      if (this._variableFilter != null && !this._variableFilter(variable)) continue;
      if (variable.variableName.toLowerCase() === displayName.toLowerCase()) return variable;
      let variableName = variable.variableName;
      if (displayName.toLowerCase() === variableName.toLowerCase()) return variable;
    }
    return null;
  }
  updatePlaceholder() {
    this.cancelSearchButton.visible = this.inputField.text.length > 0;
    this.inputPlaceholderText.visible = this.inputField.text.length === 0;
  }
  onDeactivate = __name((event) => {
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
  cancelDeferredDeactivate = __name((...args) => {
    if (this._deferredDeactivateTimer != null) {
      clearTimeout(this._deferredDeactivateTimer);
      this._deferredDeactivateTimer = null;
    }
  }, "cancelDeferredDeactivate");
  completeDeactivation() {
    if (this._queryChanged) {
      let variable = this.filteredVariableByDisplayName(this.inputField.text);
      if (variable != null) {
        this.select(variable);
      } else {
        this.select(this._selected);
      }
      this._queryChanged = false;
    }
    this.collapseView();
  }
  onKeyUp = __name((event) => {
    if (event.keyCode === 27) this.hideExpanded();
    else if (event.keyCode === 13) {
      let variable = this.filteredVariableByDisplayName(this.inputField.text);
      if (variable != null) {
        this.select(variable);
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
  onExpandedKeyUp = __name((event) => {
    if (event.keyCode === 27 && this._isExpanded) {
      this.hideExpanded();
    }
  }, "onExpandedKeyUp");
  onChangeQuery = __name((event) => {
    if (this._isExpanded && this._expandedView != null) {
      this._expandedView.selectTab(this._expandedView.tabById(TabButtonConfigs.SEARCH_TAB_ID), true);
    }
    this.updatePlaceholder();
    this._queryChanged = true;
  }, "onChangeQuery");
  onTextRegionClick = __name((event) => {
    this.inputField.focus();
    this.expandView();
  }, "onTextRegionClick");
  onCancelSearch = __name((event) => {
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
  set expandedBackgroundColor(color) {
    this.mainContainer.background = true;
    this.mainContainer.color = (4278190080 | color) >>> 0;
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
