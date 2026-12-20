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
  _menuPreset = null;
  onClosed = null;
  _holderKey = null;
  _code = -1;
  _leftRightMargin = 0;
  _topBottomMargin = 0;
  _ignoreEvents = false;
  _rfdc16e3fde3751 = null;
  _scrollParams = null;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, onClosed, holderKey, code, s = false, o = false, scrollParams = null) {
    this.onClosed = onClosed;
    this._holderKey = holderKey;
    this._code = code;
    this._scrollParams = scrollParams;
    this._frame = this._presetWiredStyle.createFrame();
    this._leftRightMargin = this._frame.width - this._frame.margins.right + this._frame.margins.left;
    this._topBottomMargin = this._frame.height - this._frame.margins.bottom + this._frame.margins.top;
    this.createListView(e);
    this._listViewPreset.window.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onContentsResized);
    this._frame.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onCloseClicked);
    this._frame.content.addChild(this._listViewPreset.window);
    this._frame.color = this._presetWiredStyle.frameColor;
    if (s) {
      this._frame.setParamFlag(WindowParam.WINDOW_PARAM_MOUSE_SCALING_TARGET, true);
      this._frame.addEventListener(WindowEvent.WINDOW_EVENT_PARENT_ADDED, this.onFrameResized);
      this._frame.addEventListener(WindowEvent.WINDOW_EVENT_PARENT_REMOVED, this.onFrameResized);
      this._r8833e4068d3942(this._frame.parent);
    }
    if (this._frame.menuButton != null && o) {
      this._frame.menuButtonVisible = true;
      this._frame.menuButton.addEventListener(WindowMouseEvent.CLICK, this.onMenuButtonClick);
      this.createMenuPreset();
    }
  }
  createListView(e) {
    let sectionSpacing = this._presetWiredStyle.sectionSpacing;
    let r = [];
    let a = null;
    let s = null;
    let o = e;
    if (this._scrollParams != null && this._scrollParams.stickyHeader && o.length > 0 && o[0] instanceof HeaderPreset) {
      a = o[0];
      this._headerPreset = a;
      o = e.slice(1);
    }
    if (
      this._scrollParams != null &&
      this._scrollParams.stickyFooter &&
      o.length > 0 &&
      o[o.length - 1] instanceof FooterPreset
    ) {
      s = o[o.length - 1];
      o = o.slice(0, o.length - 1);
    }
    for (let i = 0; i < o.length; i += 1) {
      let c = o[i];
      if (c instanceof HeaderPreset) {
        this._headerPreset = c;
      }
      r.push(c);
      if (i < o.length - 1) {
        let spacer = this._presetManager.createSpacer(sectionSpacing);
        c.blendSpacer = spacer;
        r.push(spacer);
      }
    }
    if (this._scrollParams != null) {
      if (a != null || s != null) {
        let d = 0;
        if (a != null) {
          d += a.window.height + sectionSpacing;
          r.unshift(this._presetManager.createSpacer(sectionSpacing));
        }
        if (s != null) {
          d += s.window.height + sectionSpacing;
          let spacer = this._presetManager.createSpacer(sectionSpacing);
          if (o.length > 0) {
            o[o.length - 1].blendSpacer = spacer;
          }
          r.push(spacer);
        }
        let c = Math.max(0, this._scrollParams.minHeight - d);
        let f = Math.max(c, this._scrollParams.maxHeight - d);
        let listScrollParams = new ListScrollParams(this._scrollParams.alwaysShowScrollbar, c, f, false, false);
        let scrollList = this._presetManager.createScrollList(r, listScrollParams);
        scrollList.spacing = 0;
        let _ = [];
        if (a != null) {
          _.push(a);
        }
        _.push(scrollList);
        if (s != null) {
          _.push(s);
        }
        this._listViewPreset = this._presetManager.createSimpleListView(true, _);
        this._listViewPreset.spacing = 0;
        return;
      }
      this._listViewPreset = this._presetManager.createScrollList(r, this._scrollParams);
    } else this._listViewPreset = this._presetManager.createSimpleListView(true, r);
    this._listViewPreset.spacing = 0;
  }
  set title(e) {
    this._frame.caption = e;
  }
  onMenuButtonClick = __name((e) => {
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
    let e = [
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
      e.push(MenuPreset.SPACER);
      e.push(new MenuItem("Erase from existence", this.onEraseClick));
    }
    this._menuPreset = this._presetManager.createMenuPreset(e, this._frame.menuButton);
  }
  onFrameResized = __name(() => {
    if (!this.disposed) {
      this._r8833e4068d3942(this._frame.parent);
    }
  }, "onFrameResized");
  _r8833e4068d3942(rfdc16e3fde3751) {
    if (this._rfdc16e3fde3751 !== rfdc16e3fde3751) {
      this._rfdc16e3fde3751?.removeEventListener(WindowEvent.WINDOW_EVENT_CHILD_RESIZED, this._r871cf73160dc00);
      this._rfdc16e3fde3751 = rfdc16e3fde3751;
      rfdc16e3fde3751?.addEventListener(WindowEvent.WINDOW_EVENT_CHILD_RESIZED, this._r871cf73160dc00);
    }
  }
  _r871cf73160dc00 = __name((e) => {
    if (!this._ignoreEvents && e instanceof WindowEvent && e.related === this._frame) {
      this.resizeToWidth(this._frame.width);
    }
  }, "_r871cf73160dc00");
  onContentsResized = __name((e) => {
    if (!this._ignoreEvents) {
      this.fixHeight();
    }
  }, "onContentsResized");
  onCloseClicked = __name((e) => {
    this.onClosed?.();
  }, "onCloseClicked");
  get isCopyingIntoMode() {
    return this._menuPreset != null && this._menuPreset.getSelected(FramePreset.MENU_COPY_INTO);
  }
  get window() {
    return this._frame;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._ignoreEvents = true;
    this._frame.width = e;
    this._listViewPreset.resizeToWidth(this._frame.width - this._leftRightMargin);
    this._ignoreEvents = false;
    this.fixHeight();
  }
  get headerFrameBackground() {
    return this._frame.findChildByTag("wired_header_bg");
  }
  fixHeight() {
    this._ignoreEvents = true;
    let e = this._listViewPreset.window.height + this._topBottomMargin;
    this._frame.limits.minHeight = e;
    this._frame.limits.maxHeight = e;
    this._frame.height = e;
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
      this._r8833e4068d3942(null);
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
