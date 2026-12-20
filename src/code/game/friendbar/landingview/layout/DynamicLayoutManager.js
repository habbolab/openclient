var DynamicLayoutManager = class DynamicLayoutManager {
  constructor(layout, commonWidgetSettings) {
    this._layout = layout;
    this._commonWidgetSettings = commonWidgetSettings;
    this._window = this._layout.landingView.getXmlWindow("dynamic_widget_grid");
    let placeholder = this._layout.window?.findChildByName(DynamicLayoutManager.PLACEHOLDER_NAME);
    let parent = placeholder?.parent;
    if (parent != null && placeholder != null) {
      parent.addChildAt(this._window, parent.getChildIndex(placeholder));
      parent.removeChild(placeholder);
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
    for (let i = 0; i < 6; i++) {
      let slot = this._window.findChildByName(`widget_slot_${i + 1}`);
      this._slots[i] = slot;
      slot?.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.contractCenterContainer);
    }
    let dynamicLayoutLeftPaneWidth = this._layout.landingView.dynamicLayoutLeftPaneWidth;
    let dynamicLayoutRightPaneWidth = this._layout.landingView.dynamicLayoutRightPaneWidth;
    this._widgetSlotsCenterLeft.width = dynamicLayoutLeftPaneWidth;
    this._widgetSlotsCenterLeft.limits.maxWidth = dynamicLayoutLeftPaneWidth;
    this._widgetSlot4Root.width = dynamicLayoutLeftPaneWidth;
    this._widgetSlotsCenterRight.width = dynamicLayoutRightPaneWidth;
    this._widgetSlotsRight.width = dynamicLayoutRightPaneWidth;
    this._widgetSlotsRight.limits.maxWidth = dynamicLayoutRightPaneWidth;
    this._widgetSlot5Root.width = dynamicLayoutRightPaneWidth;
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
      for (let i = 0; i < this._slots.length; i++) {
        this._slots[i]?.dispose();
        this._slots[i] = null;
      }
      this._window.dispose();
      this._layout = null;
    }
  }
  getDynamicSlotContainer(slotIndex) {
    return this._slots[slotIndex] ?? null;
  }
  enableSeparator(slotNumber, titleKey) {
    let slotRoot = slotNumber === 4 ? this._widgetSlot4Root : slotNumber === 5 ? this._widgetSlot5Root : null;
    if (slotRoot == null || this._separatorTemplate == null) return;
    if (slotRoot.numListItems < 2) {
      slotRoot.addListItemAt(this._separatorTemplate.clone(), 0);
    }
    let separatorTitle = slotRoot.getListItemAt(0)?.getListItemByName("separator_title");
    if (separatorTitle != null) {
      separatorTitle.caption = "${" + titleKey + "}";
      if (this._commonWidgetSettings?.isTextColorSet) {
        separatorTitle.textColor = this._commonWidgetSettings.textColor;
      }
      if (this._commonWidgetSettings?.isEtchingColorSet) {
        separatorTitle.etchingColor = this._commonWidgetSettings.etchingColor;
      }
      if (this._commonWidgetSettings?.isEtchingPositionSet) {
        separatorTitle.etchingPosition = this._commonWidgetSettings.etchingPosition;
      }
    }
  }
  resizeTo(width, height) {
    this._widgetlistFromtop.height = Math.min(height, this.topItemListInitialHeight);
    this._widgetlistFromtop.height = Math.max(
      DynamicLayoutManager.ABSOLUTE_MINIMUM_HEIGHT,
      this._widgetlistFromtop.height,
    );
    this._widgetlistFromtop.width = Math.min(width, this.topItemListInitialWidth);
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
  set ignoreBottomRightSlot(ignoreBottomRightSlot) {
    this._ignoreBottomRightSlot = ignoreBottomRightSlot;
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
      for (let slot of this._slots) slot?.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.updateLayout);
    this._initialized = true;
    this._resizeSourceWindow = null;
  }
  updateLayout = __name((windowEvent) => {
    if (this._resizeSourceWindow == null) {
      this._resizeSourceWindow = windowEvent.window;
      this.applyVerticalSize();
    }
  }, "updateLayout");
  clearEmptySlotsForSpace() {
    if (!this.isSlotOccupied(0) && this._slots[0] != null) {
      this._slots[0].height = 0;
    }
    for (let i = 1; i <= 4; i++) {
      let slot = this._slots[i];
      if (!this.isSlotOccupied(i) && slot != null) {
        slot.height = 1;
      }
    }
  }
  alignBottomWidgetRow() {
    if ((this.isSlotOccupied(3) || this.isSlotOccupied(4)) && this._layout != null) {
      let rowHeight = Math.max(this._slots[3]?.height ?? 0, this._slots[4]?.height ?? 0);
      if (this._slots[3] != null) {
        this._slots[3].height = rowHeight;
        if (this.isSlotOccupied(3)) {
          this._slots[3].getChildAt(0).y = 0;
          this._slots[3].width = this._layout.landingView.dynamicLayoutLeftPaneWidth;
        }
      }
      if (this._slots[4] != null) {
        this._slots[4].height = rowHeight;
        if (this.isSlotOccupied(4)) {
          this._slots[4].getChildAt(0).y = 0;
          this._slots[4].width = this._layout.landingView.dynamicLayoutRightPaneWidth;
        }
      }
    }
  }
  alignTopWidgetRow() {
    let rowHeight = 0;
    if ((this.isSlotOccupied(1) || this.isSlotOccupied(2)) && this._layout != null) {
      if (!this._ignoreBottomRightSlot) {
        rowHeight = Math.max(this._slots[1]?.height ?? 0, this._slots[2]?.height ?? 0);
        if (this._slots[1] != null) {
          this._slots[1].height = rowHeight;
        }
        if (this._slots[2] != null) {
          this._slots[2].height = rowHeight;
        }
      }
      if (this.isSlotOccupied(1) && this._slots[1] != null) {
        let slotContent = this._slots[1].getChildAt(0);
        if (slotContent != null) {
          slotContent.y = 0;
          this._slots[1].width = this._layout.landingView.dynamicLayoutLeftPaneWidth;
        }
      }
      if (this.isSlotOccupied(2) && this._slots[2] != null) {
        let slotContent = this._slots[2].getChildAt(0);
        if (slotContent != null) {
          slotContent.y = 0;
          this._slots[2].width = this._layout.landingView.dynamicLayoutRightPaneWidth;
        }
      }
    }
    return rowHeight;
  }
  setHorizontalSpacing() {
    let widthReduction = this._topItemListInitialWidth - this._widgetlistFromtop.width;
    if (widthReduction > this._centerMaxSpacing - this._centerMinSpacing) {
      this._center.spacing = this._centerMinSpacing;
    } else {
      this._center.spacing = Math.min(this._centerMaxSpacing, this._centerMaxSpacing - widthReduction);
    }
  }
  setVerticalSpacing(contentOverflow) {
    let centerSlotsSpacingRange = this._centerSlotsMaxSpacing - this._centerSlotsMinSpacing;
    let topListSpacingRange = this._topListMaxSpacing - this._topListMinSpacing;
    let totalOverflow = contentOverflow + this._centerSlotsMinSpacing + this._topListMinSpacing;
    if (totalOverflow <= 0) {
      this._widgetlistFromtop.spacing = this._topListMinSpacing;
      this._widgetSlotsCenterLeft.spacing = this._centerSlotsMaxSpacing;
      this._widgetSlotsCenterRight.spacing = this._centerSlotsMaxSpacing;
    } else {
      if (totalOverflow < centerSlotsSpacingRange) {
        this._widgetlistFromtop.spacing = this._topListMinSpacing;
        this._widgetSlotsCenterLeft.spacing = this._centerSlotsMaxSpacing - totalOverflow;
        this._widgetSlotsCenterRight.spacing = this._centerSlotsMaxSpacing - totalOverflow;
      } else {
        if (totalOverflow < centerSlotsSpacingRange + topListSpacingRange) {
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
    let contentHeight = 0;
    for (let i = 0; i < this._widgetlistFromtop.numListItems; i++) {
      contentHeight += this._widgetlistFromtop.getListItemAt(i)?.height ?? 0;
      if (i > 0) {
        contentHeight += this._widgetlistFromtop.spacing;
      }
    }
    return contentHeight;
  }
  contractCenterContainer = __name((windowEvent) => {
    if (windowEvent == null || this._initialized) {
      this._widgetSlotsCenterLeft.invalidate();
      this._widgetSlotsCenterRight.invalidate();
      let maxHeight = Math.max(this._widgetSlotsCenterLeft.height, this._widgetSlotsCenterRight.height);
      this._center.height = maxHeight;
      this._centerSlotsContainer.height = maxHeight;
    }
  }, "contractCenterContainer");
  isSlotOccupied(slotIndex) {
    return (this._slots[slotIndex]?.numChildren ?? 0) > 0;
  }
};
