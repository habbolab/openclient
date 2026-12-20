var SectionPreset = class extends WiredUIPreset {
  static {
    __name(this, "SectionPreset");
  }
  _container;
  _contentList;
  _headerContainer;
  _headerOptionsRightList;
  _headerLeft;
  _expectedWidth = 0;
  _splitter;
  _title;
  _headerOptionsRight;
  _child;
  _headerOptionLeft = null;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, child, r = null) {
    if (r == null) {
      r = SectionParam.DEFAULT;
    }
    this._container = this._presetManager.createLayout("vertical_list_view");
    this._contentList = this._presetManager.createLayout("vertical_list_view");
    this._container.spacing = this._presetWiredStyle.sectionSpacing;
    this._contentList.spacing = this._presetWiredStyle.sectionSpacing;
    this._contentList.x = this._presetWiredStyle.sectionLeftRightMargin;
    this._headerOptionsRight = [];
    this._headerContainer = this._presetManager.createLayout("container_view");
    this._headerLeft = this._presetManager.createLayout("horizontal_list_view");
    this._headerLeft.spacing = this._presetWiredStyle.genericHorizontalSpacing;
    this._headerOptionsRightList = this._presetManager.createLayout("horizontal_list_view");
    this._headerOptionsRightList.spacing = this._presetWiredStyle.genericHorizontalSpacing;
    this._splitter = this._presetManager.createSplitter();
    this._child = child;
    this._headerOptionLeft = r.headerOptionLeft;
    let textParam = new TextParam(
      this._headerOptionLeft == null ? TextParam.MODE_MULTILINE : TextParam.MODE_STRETCH,
      true,
    );
    textParam.textColor = r.titleTextColor;
    this._title = this._presetManager.createText(e, textParam);
    if (r.titleYOffset > 0) {
      this._title.window.y = r.titleYOffset;
    }
    this._headerLeft.addListItem(this._title.window);
    if (this._headerOptionLeft != null) {
      this._headerLeft.addListItem(this._headerOptionLeft.window);
    }
    this._headerContainer.addChild(this._headerLeft);
    this._headerContainer.addChild(this._headerOptionsRightList);
    this._container.addListItem(this._splitter.window);
    this._contentList.addListItem(this._headerContainer);
    if (r.expandMode !== SectionParam.EXPAND_MODE_COLLAPSED) {
      this._contentList.addListItem(this._child.window);
    }
    this._container.addListItem(this._contentList);
    for (let s of r.miscHeaderOptions) this.addHeaderOption(s);
    if (r.sourceTypeSelectorParam != null) {
      let sourceTypeSelector = this._presetManager.createSourceTypeSelector(r.sourceTypeSelectorParam);
      this.addHeaderOption(sourceTypeSelector);
    }
    if (r.expandMode !== SectionParam.EXPAND_MODE_NONE) {
      let collapseExpandSectionButton = this._presetManager.createCollapseExpandSectionButton(
        this.onExpandCollapseClicked,
        r.expandMode === SectionParam.EXPAND_MODE_EXPANDED,
      );
      this.addHeaderOption(collapseExpandSectionButton);
    }
  }
  addHeaderOption(wiredUIPreset) {
    this._headerOptionsRightList.addListItem(wiredUIPreset.window);
    this._headerOptionsRight.push(wiredUIPreset);
  }
  onExpandCollapseClicked = __name((e) => {
    if (e) {
      this._contentList.addListItem(this._child.window);
    } else {
      this._contentList.removeListItem(this._child.window);
    }
  }, "onExpandCollapseClicked");
  getSourceTypeSelector() {
    for (let e of this._headerOptionsRight) if (e instanceof SourceTypeSelectorPreset) return e;
    return null;
  }
  refreshAlignments() {
    this.resizeToWidth(this._expectedWidth);
  }
  resizeToWidth(expectedWidth) {
    if (this.disposed || this._container == null) return;
    super.resizeToWidth(expectedWidth);
    this._expectedWidth = expectedWidth;
    let t = expectedWidth - 2 * this._presetWiredStyle.sectionLeftRightMargin;
    this._contentList.width = t;
    this._splitter.resizeToWidth(expectedWidth);
    this._child.resizeToWidth(t);
    let r = 0;
    for (let s of this._headerOptionsRight) {
      s.resizeToWidth(s.staticWidth);
      if (s.window.bottom > r) {
        r = s.window.bottom;
      }
    }
    this._headerOptionsRightList.x = t - this._headerOptionsRightList.width;
    this._headerOptionsRightList.height = r;
    let a = this._title.window.height;
    if (this._headerOptionLeft != null) {
      if (this._headerOptionLeft.hasStaticWidth())
        this._headerOptionLeft.resizeToWidth(this._headerOptionLeft.staticWidth);
      else {
        let s =
          t -
          this._title.staticWidth -
          this._headerOptionsRightList.width -
          this._presetWiredStyle.genericHorizontalSpacing;
        if (this._headerOptionsRightList.numListItems > 0) {
          s -= this._presetWiredStyle.genericHorizontalSpacing;
        }
        this._headerOptionLeft.resizeToWidth(s);
      }
      this._title.resizeToWidth(this._title.staticWidth);
      if (this._headerOptionLeft.window.height > a) {
        a = this._headerOptionLeft.window.height;
      }
    } else {
      this._title.resizeToWidth(
        t - this._headerOptionsRightList.width - this._presetWiredStyle.genericHorizontalSpacing,
      );
      a = this._title.window.height;
    }
    this._headerLeft.height = a;
    this._headerContainer.width = t;
    this._headerContainer.height = Math.max(r, a);
    this._container.width = expectedWidth;
  }
  set titleText(e) {
    this._title.text = e;
  }
  get titleText() {
    return this._title.text;
  }
  get window() {
    return this._container;
  }
  get childPresets() {
    let e = [this._splitter, this._title, this._child];
    if (this._headerOptionLeft != null) {
      e.push(this._headerOptionLeft);
    }
    return e.concat(this._headerOptionsRight);
  }
  set splitterVisible(e) {
    this._splitter.visible = e;
  }
  set headerVisible(e) {
    this._headerContainer.visible = !!e;
    this._contentList.arrangeListItems();
    this._container.arrangeListItems();
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._contentList = null;
      this._headerContainer = null;
      this._headerOptionsRightList = null;
      this._splitter = null;
      this._title = null;
      this._child = null;
      this._headerLeft = null;
      this._headerOptionLeft = null;
    }
  }
};
