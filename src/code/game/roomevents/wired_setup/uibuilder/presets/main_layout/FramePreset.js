var FramePreset = class FramePreset extends WiredUIPreset {
  static {
    __name(this, "FramePreset");
  }
  static MENU_COPY = 0;
  static MENU_PASTE = 1;
  static MENU_COPY_INTO = 2;
  static MENU_CLEAR_PICKS = 3;
  static MENU_RESET = 4;
  static MENU_OPEN_CREATOR_TOOLS = 5;
  static MENU_SAVE = 6;
  static MENU_CLOSE = 7;
  static UPDATE_MODE_SAVE = 1;
  _frame;
  _headerPreset = null;
  _listViewPreset = null;
  _scrollList = null;
  _holidayAnimation = null;
  _menuPreset = null;
  onClosed = null;
  _holderKey = null;
  _code = -1;
  _leftRightMargin = 0;
  _topBottomMargin = 0;
  _ignoreEvents = false;
  _fixHeightPending = false;
  _observedParent = null;
  _scrollParams = null;
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(
    presets,
    onClosed,
    holderKey,
    code,
    mouseScalingTarget = false,
    menuEnabled = false,
    scrollParams = null,
  ) {
    this.onClosed = onClosed;
    this._holderKey = holderKey;
    this._code = code;
    this._scrollParams = scrollParams;
    this._frame = this._presetWiredStyle.createFrame();
    this._leftRightMargin = this._frame.width - this._frame.margins.right + this._frame.margins.left;
    this._topBottomMargin = this._frame.height - this._frame.margins.bottom + this._frame.margins.top;
    this.createListView(presets);
    this._listViewPreset.window.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onContentsResized);
    this._frame.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onCloseClicked);
    this._frame.content.addChild(this._listViewPreset.window);
    this._frame.color = this._presetWiredStyle.frameColor;
    if (
      this._presetWiredStyle.name === IlluminaWiredStyle.NAME_HOLIDAYS &&
      this._headerPreset instanceof TwoLineHeaderPreset
    ) {
      this._holidayAnimation = new HolidayHeaderAnimation(
        this._frame,
        this.headerFrameBackground,
        this._headerPreset,
        this._presetManager.createBitmapViewPreset(),
        this._roomEvents,
      );
    }
    if (this._scrollList) {
      this._frame.keepFullHeightVisible = true;
      this._frame.addEventListener(WindowEvent.WINDOW_EVENT_PARENT_ADDED, this.onParentAdded);
      this._frame.addEventListener(WindowEvent.WINDOW_EVENT_PARENT_RESIZED, this.onContentsResized);
    }
    if (mouseScalingTarget) {
      this._frame.setParamFlag(WindowParam.WINDOW_PARAM_MOUSE_SCALING_TARGET, true);
      this._frame.addEventListener(WindowEvent.WINDOW_EVENT_PARENT_ADDED, this.onFrameResized);
      this._frame.addEventListener(WindowEvent.WINDOW_EVENT_PARENT_REMOVED, this.onFrameResized);
      this.observeParent(this._frame.parent);
    }
    if (this._frame.menuButton != null && menuEnabled) {
      this._frame.menuButtonVisible = true;
      this._frame.menuButton.addEventListener(WindowMouseEvent.CLICK, this.onMenuButtonClick);
      this.createMenuPreset();
    }
  }
  createContentList(items, fixedHeight = 0) {
    let scrollParams = this._scrollParams;
    if (!scrollParams) return this._presetManager.createSimpleListView(true, items);
    if (scrollParams === ListScrollParams.STICKY) {
      this._scrollList = this._presetManager.createScrollList(items, scrollParams);
      return this._scrollList;
    }
    let minHeight = Math.max(0, scrollParams.minHeight - fixedHeight);
    let maxHeight = Math.max(minHeight, scrollParams.maxHeight - fixedHeight);
    return this._presetManager.createScrollList(
      items,
      new ListScrollParams(scrollParams.alwaysShowScrollbar, minHeight, maxHeight),
    );
  }
  createListView(presets) {
    let sectionSpacing = this._presetWiredStyle.sectionSpacing;
    let listItems = [];
    let headerPreset = null;
    let footerPreset = null;
    let bodyPresets = presets;
    if (
      this._scrollParams != null &&
      this._scrollParams.stickyHeader &&
      bodyPresets.length > 0 &&
      bodyPresets[0] instanceof HeaderPreset
    ) {
      headerPreset = bodyPresets[0];
      this._headerPreset = headerPreset;
      bodyPresets = presets.slice(1);
    }
    if (
      this._scrollParams != null &&
      this._scrollParams.stickyFooter &&
      bodyPresets.length > 0 &&
      bodyPresets[bodyPresets.length - 1] instanceof FooterPreset
    ) {
      footerPreset = bodyPresets[bodyPresets.length - 1];
      bodyPresets = bodyPresets.slice(0, bodyPresets.length - 1);
    }
    for (let i = 0; i < bodyPresets.length; i += 1) {
      let bodyPreset = bodyPresets[i];
      if (bodyPreset instanceof HeaderPreset) {
        this._headerPreset = bodyPreset;
      }
      listItems.push(bodyPreset);
      if (i < bodyPresets.length - 1) {
        let spacer = this._presetManager.createSpacer(sectionSpacing);
        bodyPreset.blendSpacer = spacer;
        listItems.push(spacer);
      }
    }
    if (!headerPreset && !footerPreset) {
      this._listViewPreset = this.createContentList(listItems);
      this._listViewPreset.spacing = 0;
      return;
    }
    let frameItems = [];
    let fixedHeight = 0;
    if (headerPreset) {
      fixedHeight += headerPreset.window.height + sectionSpacing;
      frameItems.push(headerPreset, this._presetManager.createSpacer(sectionSpacing));
    }
    if (footerPreset) {
      fixedHeight += footerPreset.window.height + sectionSpacing;
      let spacer = this._presetManager.createSpacer(sectionSpacing);
      if (bodyPresets.length > 0) {
        bodyPresets[bodyPresets.length - 1].blendSpacer = spacer;
      }
      listItems.push(spacer);
    }
    let contentList = this.createContentList(listItems, fixedHeight);
    contentList.spacing = 0;
    frameItems.push(contentList);
    if (footerPreset) {
      frameItems.push(footerPreset);
    }
    this._listViewPreset = this._presetManager.createSimpleListView(true, frameItems);
    this._listViewPreset.spacing = 0;
  }
  set title(title) {
    this._frame.caption = title;
  }
  onMenuButtonClick = __name((event) => {
    this._menuPreset?.requestOpen();
  }, "onMenuButtonClick");
  refreshForNewTriggerable() {
    if (this._menuPreset != null) {
      this._menuPreset.setSelected(FramePreset.MENU_COPY_INTO, false);
      this.updateButtonDisabledStates();
    }
  }
  updateButtonDisabledStates() {
    if (this._menuPreset == null) return;
    let wiredCtrl = this._roomEvents.wiredCtrl;
    let hasWritePermission = this._roomEvents.wiredMenu.hasWritePermission;
    this._menuPreset.setDisabled(FramePreset.MENU_COPY, !hasWritePermission);
    this._menuPreset.setDisabled(
      FramePreset.MENU_PASTE,
      !hasWritePermission || !wiredCtrl.hasCurrentElementInClipboard(),
    );
    this._menuPreset.setDisabled(FramePreset.MENU_COPY_INTO, !hasWritePermission);
    this._menuPreset.setDisabled(
      FramePreset.MENU_CLEAR_PICKS,
      !hasWritePermission || wiredCtrl.getStuffIds().length + wiredCtrl.getStuffIds2().length === 0,
    );
    this._menuPreset.setDisabled(FramePreset.MENU_RESET, !hasWritePermission);
    this._menuPreset.setDisabled(FramePreset.MENU_OPEN_CREATOR_TOOLS, false);
    this._menuPreset.setDisabled(FramePreset.MENU_SAVE, !hasWritePermission);
    this._menuPreset.setDisabled(FramePreset.MENU_CLOSE, false);
  }
  createMenuPreset() {
    let menuItems = [
      new MenuItem(
        "${wiredfurni.params.menu.copy}",
        this.onCopyConfigMenuClick,
        "${wiredfurni.params.menu.copy_paste.tooltip}",
      ),
      new MenuItem(
        "${wiredfurni.params.menu.paste}",
        this.onPasteConfigMenuClick,
        "${wiredfurni.params.menu.copy_paste.tooltip}",
      ),
      new MenuItem("${wiredfurni.params.menu.paste_into}", null, "${wiredfurni.params.menu.paste_into.tooltip}", true),
      MenuPreset.SPACER,
      new MenuItem("${wiredfurni.params.menu.clear_picks}", this.onClearPicksMenuClick),
      new MenuItem("${wiredfurni.params.menu.reset}", this.onResetMenuClick),
      MenuPreset.SPACER,
      new MenuItem("${wiredfurni.params.menu.open_menu}", this.onOpenMenuMenuClick),
      MenuPreset.SPACER,
      new MenuItem("${wiredfurni.params.menu.save}", this.onSaveMenuClick, "${wiredfurni.params.menu.save.tooltip}"),
      new MenuItem("${wiredfurni.params.menu.close}", this.onCloseMenuClick),
    ];
    if (this._holderKey === "action" && this._code === ActionTypeCodes.RESET) {
      menuItems.push(MenuPreset.SPACER);
      menuItems.push(new MenuItem("Erase from existence", this.onEraseClick));
    }
    this._menuPreset = this._presetManager.createMenuPreset(menuItems, this._frame.menuButton);
  }
  onFrameResized = __name(() => {
    if (!this.disposed) {
      this.observeParent(this._frame.parent);
    }
  }, "onFrameResized");
  observeParent(observedParent) {
    if (this._observedParent !== observedParent) {
      this._observedParent?.removeEventListener(
        WindowEvent.WINDOW_EVENT_CHILD_RESIZED,
        this.onObservedParentChildResized,
      );
      this._observedParent = observedParent;
      observedParent?.addEventListener(WindowEvent.WINDOW_EVENT_CHILD_RESIZED, this.onObservedParentChildResized);
    }
  }
  onObservedParentChildResized = __name((event) => {
    if (!this._ignoreEvents && event instanceof WindowEvent && event.related === this._frame) {
      this.resizeToWidth(this._frame.width);
    }
  }, "onObservedParentChildResized");
  onParentAdded = __name(() => {
    this.fixHeight();
    this._scrollList.scrollToTop();
  }, "onParentAdded");
  onContentsResized = __name(() => {
    if (!(this._ignoreEvents || this._fixHeightPending)) {
      if (!this._scrollList) {
        this.fixHeight();
        return;
      }
      this._fixHeightPending = true;
      queueMicrotask(() => {
        this._fixHeightPending = false;
        if (!this.disposed) {
          this.fixHeight();
        }
      });
    }
  }, "onContentsResized");
  onCloseClicked = __name((event) => {
    this.onClosed?.();
  }, "onCloseClicked");
  get isCopyingIntoMode() {
    return this._menuPreset != null && this._menuPreset.getSelected(FramePreset.MENU_COPY_INTO);
  }
  get window() {
    return this._frame;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._ignoreEvents = true;
    this._frame.width = width;
    this._listViewPreset.resizeToWidth(this._frame.width - this._leftRightMargin);
    this._ignoreEvents = false;
    this.fixHeight();
  }
  get headerFrameBackground() {
    return this._frame.findChildByTag("wired_header_bg");
  }
  fixHeight() {
    this._ignoreEvents = true;
    if (this._scrollList) {
      let chromeHeight = this._topBottomMargin + this._listViewPreset.window.height - this._scrollList.window.height;
      this._scrollList.maxHeight = Math.max(0, this._frame.desktop.height - chromeHeight);
    }
    let height = this._listViewPreset.window.height + this._topBottomMargin;
    this._frame.limits.minHeight = height;
    this._frame.limits.maxHeight = height;
    this._frame.height = height;
    this._ignoreEvents = false;
    let headerFrameBackground = this.headerFrameBackground;
    if (headerFrameBackground != null && this._headerPreset != null) {
      headerFrameBackground.height =
        this._headerPreset.window.height + this._frame.margins.top + this._presetWiredStyle.sectionSpacing;
    }
  }
  get childPresets() {
    return this._menuPreset == null ? [this._listViewPreset] : [this._listViewPreset, this._menuPreset];
  }
  dispose() {
    if (!this.disposed) {
      this._holidayAnimation?.dispose();
      this._holidayAnimation = null;
      this.observeParent(null);
      this._frame.removeEventListener(WindowEvent.WINDOW_EVENT_PARENT_ADDED, this.onParentAdded);
      this._frame.removeEventListener(WindowEvent.WINDOW_EVENT_PARENT_RESIZED, this.onContentsResized);
      this._scrollList = null;
      this._listViewPreset.window.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onContentsResized);
      this._frame.removeEventListener(WindowEvent.WINDOW_EVENT_PARENT_ADDED, this.onFrameResized);
      this._frame.removeEventListener(WindowEvent.WINDOW_EVENT_PARENT_REMOVED, this.onFrameResized);
      super.dispose();
      this._frame.dispose();
      this._frame = null;
      this._listViewPreset = null;
      this._menuPreset = null;
      this.onClosed = null;
      this._holderKey = null;
      this._headerPreset = null;
    }
  }
  onCopyConfigMenuClick = __name(() => {
    this._roomEvents.wiredCtrl.createClipboardCopy();
  }, "onCopyConfigMenuClick");
  onPasteConfigMenuClick = __name(() => {
    this._roomEvents.wiredCtrl.pasteFromClipboard();
  }, "onPasteConfigMenuClick");
  onClearPicksMenuClick = __name(() => {
    this._roomEvents.wiredCtrl.clearStuffPicks();
  }, "onClearPicksMenuClick");
  onResetMenuClick = __name(() => {
    this._roomEvents.wiredCtrl.resetToDefault();
  }, "onResetMenuClick");
  onOpenMenuMenuClick = __name(() => {
    this._roomEvents.createLinkEvent("wiredmenu/open");
  }, "onOpenMenuMenuClick");
  onSaveMenuClick = __name(() => {
    this._roomEvents.wiredCtrl.update(FramePreset.UPDATE_MODE_SAVE);
  }, "onSaveMenuClick");
  onCloseMenuClick = __name(() => {
    this._roomEvents.wiredCtrl.close();
  }, "onCloseMenuClick");
  onEraseClick = __name(() => {
    this._roomEvents.send(new ProgressTreasureHuntMessageComposer("wf15", `${this._holderKey ?? ""}${this._code}`));
    this._roomEvents.wiredCtrl.close();
  }, "onEraseClick");
};
