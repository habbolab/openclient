var DynamicLayoutManager = class DynamicLayoutManager {
  constructor(e, t) {
    this._layout = e;
    this._commonWidgetSettings = t;
    this._window = this._layout.landingView.getXmlWindow("dynamic_widget_grid");
    let r = this._layout.window?.findChildByName(DynamicLayoutManager.PLACEHOLDER_NAME);
    let a = r?.parent;
    if (a != null && r != null) {
      a.addChildAt(this._window, a.getChildIndex(r));
      a.removeChild(r);
    }
    this._widgetlistFromtop = this._window.findChildByName("widgetlist_fromtop");
    this._centerSlotsContainer = this._window.findChildByName("center_slots_container");
    this._center = this._window.findChildByName("widget_slots_center_scrollable");
    this._widgetSlotsCenterLeft = this._window.findChildByName("widget_slots_center_left");
    this._widgetSlotsCenterRight = this._window.findChildByName("widget_slots_center_right");
    this._widgetSlotsRight = this._window.findChildByName("widget_slots_right");
    this._widgetSlot4Root = this._window.findChildByName("widget_slot_4_root");
    this._widgetSlot5Root = this._window.findChildByName("widget_slot_5_root");
    this._separatorTemplate = this._layout.landingView.getXmlWindow("dynamic_widget_grid_separator");
    for (let d = 0; d < 6; d++) {
      let c = this._window.findChildByName(`widget_slot_${d + 1}`);
      this._slots[d] = c;
      c?.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.contractCenterContainer);
    }
    let s = this._layout.landingView.dynamicLayoutLeftPaneWidth;
    let o = this._layout.landingView.dynamicLayoutRightPaneWidth;
    this._widgetSlotsCenterLeft.width = s;
    this._widgetSlotsCenterLeft.limits.maxWidth = s;
    this._widgetSlot4Root.width = s;
    this._widgetSlotsCenterRight.width = o;
    this._widgetSlotsRight.width = o;
    this._widgetSlotsRight.limits.maxWidth = o;
    this._widgetSlot5Root.width = o;
    this._center.arrangeListItems();
  }
  static {
    __name(this, "DynamicLayoutManager");
  }
  static PLACEHOLDER_NAME = "placeholder_dynamic_widget_slots";
  static CONTENT_AREA_START_X = 230;
  static ABSOLUTE_MINIMUM_HEIGHT = 360;
  _slots = new Array(6).fill(null);
  _window;
  _widgetlistFromtop;
  _center;
  _widgetSlotsCenterLeft;
  _centerSlotsContainer;
  _widgetSlotsCenterRight;
  _widgetSlotsRight;
  _widgetSlot4Root;
  _widgetSlot5Root;
  _separatorTemplate;
  _ignoreBottomRightSlot = false;
  _centerSlotsMinSpacing = 10;
  _centerSlotsMaxSpacing = 50;
  _topListMinSpacing = 10;
  _topListMaxSpacing = 80;
  _centerMinSpacing = 10;
  _centerMaxSpacing = 60;
  _topItemListInitialHeight = -1;
  _topItemListInitialWidth = -1;
  _initialized = false;
  _resizeSourceWindow = null;
  get disposed() {
    return this._layout == null;
  }
  dispose() {
    if (!this.disposed) {
      for (let e = 0; e < this._slots.length; e++) {
        this._slots[e]?.dispose();
        this._slots[e] = null;
      }
      this._window.dispose();
      this._layout = null;
    }
  }
  getDynamicSlotContainer(e) {
    return this._slots[e] ?? null;
  }
  enableSeparator(e, t) {
    let r = e === 4 ? this._widgetSlot4Root : e === 5 ? this._widgetSlot5Root : null;
    if (r == null || this._separatorTemplate == null) return;
    if (r.numListItems < 2) {
      r.addListItemAt(this._separatorTemplate.clone(), 0);
    }
    let a = r.getListItemAt(0)?.getListItemByName("separator_title");
    if (a != null) {
      a.caption = "${" + t + "}";
      if (this._commonWidgetSettings?.isTextColorSet) {
        a.textColor = this._commonWidgetSettings.textColor;
      }
      if (this._commonWidgetSettings?.isEtchingColorSet) {
        a.etchingColor = this._commonWidgetSettings.etchingColor;
      }
      if (this._commonWidgetSettings?.isEtchingPositionSet) {
        a.etchingPosition = this._commonWidgetSettings.etchingPosition;
      }
    }
  }
  resizeTo(e, t) {
    this._widgetlistFromtop.height = Math.min(t, this.topItemListInitialHeight);
    this._widgetlistFromtop.height = Math.max(
      DynamicLayoutManager.ABSOLUTE_MINIMUM_HEIGHT,
      this._widgetlistFromtop.height,
    );
    this._widgetlistFromtop.width = Math.min(e, this.topItemListInitialWidth);
    this.applyVerticalSize();
  }
  get topItemListInitialHeight() {
    if (this._topItemListInitialHeight === -1) {
      this._topItemListInitialHeight = this._widgetlistFromtop.height;
    }
    return this._topItemListInitialHeight;
  }
  get topItemListInitialWidth() {
    if (this._topItemListInitialWidth === -1) {
      this._topItemListInitialWidth = this._widgetlistFromtop.width;
    }
    return this._topItemListInitialWidth;
  }
  set ignoreBottomRightSlot(e) {
    this._ignoreBottomRightSlot = e;
  }
  applyVerticalSize() {
    this.clearEmptySlotsForSpace();
    this.alignTopWidgetRow();
    this.alignBottomWidgetRow();
    this.resetToMaximumSpacing();
    this.setVerticalSpacing(this.topItemListContentHeight - this._widgetlistFromtop.height);
    this.contractCenterContainer();
    this.setHorizontalSpacing();
    if (!this._initialized)
      for (let e of this._slots) e?.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.updateLayout);
    this._initialized = true;
    this._resizeSourceWindow = null;
  }
  updateLayout = __name((e) => {
    if (this._resizeSourceWindow == null) {
      this._resizeSourceWindow = e.window;
      this.applyVerticalSize();
    }
  }, "updateLayout");
  clearEmptySlotsForSpace() {
    if (!this.isSlotOccupied(0) && this._slots[0] != null) {
      this._slots[0].height = 0;
    }
    for (let e = 1; e <= 4; e++) {
      let t = this._slots[e];
      if (!this.isSlotOccupied(e) && t != null) {
        t.height = 1;
      }
    }
  }
  alignBottomWidgetRow() {
    if ((this.isSlotOccupied(3) || this.isSlotOccupied(4)) && this._layout != null) {
      let e = Math.max(this._slots[3]?.height ?? 0, this._slots[4]?.height ?? 0);
      if (this._slots[3] != null) {
        this._slots[3].height = e;
        if (this.isSlotOccupied(3)) {
          this._slots[3].getChildAt(0).y = 0;
          this._slots[3].width = this._layout.landingView.dynamicLayoutLeftPaneWidth;
        }
      }
      if (this._slots[4] != null) {
        this._slots[4].height = e;
        if (this.isSlotOccupied(4)) {
          this._slots[4].getChildAt(0).y = 0;
          this._slots[4].width = this._layout.landingView.dynamicLayoutRightPaneWidth;
        }
      }
    }
  }
  alignTopWidgetRow() {
    let e = 0;
    if ((this.isSlotOccupied(1) || this.isSlotOccupied(2)) && this._layout != null) {
      if (!this._ignoreBottomRightSlot) {
        e = Math.max(this._slots[1]?.height ?? 0, this._slots[2]?.height ?? 0);
        if (this._slots[1] != null) {
          this._slots[1].height = e;
        }
        if (this._slots[2] != null) {
          this._slots[2].height = e;
        }
      }
      if (this.isSlotOccupied(1) && this._slots[1] != null) {
        let t = this._slots[1].getChildAt(0);
        if (t != null) {
          t.y = 0;
          this._slots[1].width = this._layout.landingView.dynamicLayoutLeftPaneWidth;
        }
      }
      if (this.isSlotOccupied(2) && this._slots[2] != null) {
        let t = this._slots[2].getChildAt(0);
        if (t != null) {
          t.y = 0;
          this._slots[2].width = this._layout.landingView.dynamicLayoutRightPaneWidth;
        }
      }
    }
    return e;
  }
  setHorizontalSpacing() {
    let e = this._topItemListInitialWidth - this._widgetlistFromtop.width;
    if (e > this._centerMaxSpacing - this._centerMinSpacing) {
      this._center.spacing = this._centerMinSpacing;
    } else {
      this._center.spacing = Math.min(this._centerMaxSpacing, this._centerMaxSpacing - e);
    }
  }
  setVerticalSpacing(e) {
    let t = this._centerSlotsMaxSpacing - this._centerSlotsMinSpacing;
    let r = this._topListMaxSpacing - this._topListMinSpacing;
    let a = e + this._centerSlotsMinSpacing + this._topListMinSpacing;
    if (a <= 0) {
      this._widgetlistFromtop.spacing = this._topListMinSpacing;
      this._widgetSlotsCenterLeft.spacing = this._centerSlotsMaxSpacing;
      this._widgetSlotsCenterRight.spacing = this._centerSlotsMaxSpacing;
    } else {
      if (a < t) {
        this._widgetlistFromtop.spacing = this._topListMinSpacing;
        this._widgetSlotsCenterLeft.spacing = this._centerSlotsMaxSpacing - a;
        this._widgetSlotsCenterRight.spacing = this._centerSlotsMaxSpacing - a;
      } else {
        if (a < t + r) {
          this._widgetlistFromtop.spacing = this._topListMinSpacing;
          this._widgetSlotsCenterLeft.spacing = this._centerSlotsMinSpacing;
          this._widgetSlotsCenterRight.spacing = this._centerSlotsMinSpacing;
        } else {
          this._widgetlistFromtop.spacing = this._topListMinSpacing;
          this._widgetSlotsCenterLeft.spacing = this._centerSlotsMinSpacing;
          this._widgetSlotsCenterRight.spacing = this._centerSlotsMinSpacing;
        }
      }
    }
  }
  resetToMaximumSpacing() {
    this._center.spacing = this._centerMaxSpacing;
    this._widgetSlotsCenterLeft.spacing = this._centerSlotsMaxSpacing;
    this._widgetSlotsCenterRight.spacing = this._centerSlotsMaxSpacing;
    this._widgetlistFromtop.spacing = this._topListMaxSpacing;
    this._widgetSlotsCenterLeft.invalidate();
    this._widgetSlotsCenterRight.invalidate();
    this._center.invalidate();
    this._widgetlistFromtop.invalidate();
    this._centerSlotsContainer.invalidate();
  }
  get topItemListContentHeight() {
    let e = 0;
    for (let t = 0; t < this._widgetlistFromtop.numListItems; t++) {
      e += this._widgetlistFromtop.getListItemAt(t)?.height ?? 0;
      if (t > 0) {
        e += this._widgetlistFromtop.spacing;
      }
    }
    return e;
  }
  contractCenterContainer = __name((e) => {
    if (e == null || this._initialized) {
      this._widgetSlotsCenterLeft.invalidate();
      this._widgetSlotsCenterRight.invalidate();
      let t = Math.max(this._widgetSlotsCenterLeft.height, this._widgetSlotsCenterRight.height);
      this._center.height = t;
      this._centerSlotsContainer.height = t;
    }
  }, "contractCenterContainer");
  isSlotOccupied(e) {
    return (this._slots[e]?.numChildren ?? 0) > 0;
  }
};
