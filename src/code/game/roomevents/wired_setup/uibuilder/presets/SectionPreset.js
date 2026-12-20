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
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(title, child, sectionParam = null) {
    if (sectionParam == null) {
      sectionParam = SectionParam.DEFAULT;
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
    this._headerOptionLeft = sectionParam.headerOptionLeft;
    let textParam = new TextParam(
      this._headerOptionLeft == null ? TextParam.MODE_MULTILINE : TextParam.MODE_STRETCH,
      true,
    );
    textParam.textColor = sectionParam.titleTextColor;
    this._title = this._presetManager.createText(title, textParam);
    if (sectionParam.titleYOffset > 0) {
      this._title.window.y = sectionParam.titleYOffset;
    }
    this._headerLeft.addListItem(this._title.window);
    if (this._headerOptionLeft != null) {
      this._headerLeft.addListItem(this._headerOptionLeft.window);
    }
    this._headerContainer.addChild(this._headerLeft);
    this._headerContainer.addChild(this._headerOptionsRightList);
    this._container.addListItem(this._splitter.window);
    this._contentList.addListItem(this._headerContainer);
    if (sectionParam.expandMode !== SectionParam.EXPAND_MODE_COLLAPSED) {
      this._contentList.addListItem(this._child.window);
    }
    this._container.addListItem(this._contentList);
    for (let headerOption of sectionParam.miscHeaderOptions) this.addHeaderOption(headerOption);
    if (sectionParam.sourceTypeSelectorParam != null) {
      let sourceTypeSelector = this._presetManager.createSourceTypeSelector(sectionParam.sourceTypeSelectorParam);
      this.addHeaderOption(sourceTypeSelector);
    }
    if (sectionParam.expandMode !== SectionParam.EXPAND_MODE_NONE) {
      let collapseExpandSectionButton = this._presetManager.createCollapseExpandSectionButton(
        this.onExpandCollapseClicked,
        sectionParam.expandMode === SectionParam.EXPAND_MODE_EXPANDED,
      );
      this.addHeaderOption(collapseExpandSectionButton);
    }
  }
  addHeaderOption(wiredUIPreset) {
    this._headerOptionsRightList.addListItem(wiredUIPreset.window);
    this._headerOptionsRight.push(wiredUIPreset);
  }
  onExpandCollapseClicked = __name((expanded) => {
    if (expanded) {
      this._contentList.addListItem(this._child.window);
    } else {
      this._contentList.removeListItem(this._child.window);
    }
  }, "onExpandCollapseClicked");
  getSourceTypeSelector() {
    for (let headerOption of this._headerOptionsRight)
      if (headerOption instanceof SourceTypeSelectorPreset) return headerOption;
    return null;
  }
  refreshAlignments() {
    this.resizeToWidth(this._expectedWidth);
  }
  resizeToWidth(expectedWidth) {
    if (this.disposed || this._container == null) return;
    super.resizeToWidth(expectedWidth);
    this._expectedWidth = expectedWidth;
    let contentWidth = expectedWidth - 2 * this._presetWiredStyle.sectionLeftRightMargin;
    this._contentList.width = contentWidth;
    this._splitter.resizeToWidth(expectedWidth);
    this._child.resizeToWidth(contentWidth);
    let headerRightHeight = 0;
    for (let headerOption of this._headerOptionsRight) {
      headerOption.resizeToWidth(headerOption.staticWidth);
      if (headerOption.window.bottom > headerRightHeight) {
        headerRightHeight = headerOption.window.bottom;
      }
    }
    this._headerOptionsRightList.x = contentWidth - this._headerOptionsRightList.width;
    this._headerOptionsRightList.height = headerRightHeight;
    let headerLeftHeight = this._title.window.height;
    if (this._headerOptionLeft != null) {
      if (this._headerOptionLeft.hasStaticWidth())
        this._headerOptionLeft.resizeToWidth(this._headerOptionLeft.staticWidth);
      else {
        let leftHeaderWidth =
          contentWidth -
          this._title.staticWidth -
          this._headerOptionsRightList.width -
          this._presetWiredStyle.genericHorizontalSpacing;
        if (this._headerOptionsRightList.numListItems > 0) {
          leftHeaderWidth -= this._presetWiredStyle.genericHorizontalSpacing;
        }
        this._headerOptionLeft.resizeToWidth(leftHeaderWidth);
      }
      this._title.resizeToWidth(this._title.staticWidth);
      if (this._headerOptionLeft.window.height > headerLeftHeight) {
        headerLeftHeight = this._headerOptionLeft.window.height;
      }
    } else {
      this._title.resizeToWidth(
        contentWidth - this._headerOptionsRightList.width - this._presetWiredStyle.genericHorizontalSpacing,
      );
      headerLeftHeight = this._title.window.height;
    }
    this._headerLeft.height = headerLeftHeight;
    this._headerContainer.width = contentWidth;
    this._headerContainer.height = Math.max(headerRightHeight, headerLeftHeight);
    this._container.width = expectedWidth;
  }
  set titleText(text) {
    this._title.text = text;
  }
  get titleText() {
    return this._title.text;
  }
  get window() {
    return this._container;
  }
  get childPresets() {
    let presets = [this._splitter, this._title, this._child];
    if (this._headerOptionLeft != null) {
      presets.push(this._headerOptionLeft);
    }
    return presets.concat(this._headerOptionsRight);
  }
  set splitterVisible(visible) {
    this._splitter.visible = visible;
  }
  set headerVisible(visible) {
    this._headerContainer.visible = !!visible;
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
