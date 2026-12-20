var WiredStyle = class {
  constructor(roomEvents) {
    this._roomEvents = roomEvents;
  }
  static {
    __name(this, "WiredStyle");
  }
  get styleTemplate() {
    return null;
  }
  get radioButtonSpacing() {
    return 0;
  }
  get checkboxSpacing() {
    return 0;
  }
  get checkboxYOffset() {
    return 0;
  }
  get radioButtonYOffset() {
    return 0;
  }
  get namedTextYOffset() {
    return 0;
  }
  get namedInputOffset() {
    return 0;
  }
  get namedDropdownOffset() {
    return 0;
  }
  get genericHorizontalSpacing() {
    return 0;
  }
  get genericVerticalSpacing() {
    return 0;
  }
  get sectionSpacing() {
    return 0;
  }
  get sectionLeftRightMargin() {
    return 0;
  }
  get headerMargin() {
    return 0;
  }
  get headerBottomMarginWithLink() {
    return 0;
  }
  get headerNameFontSize() {
    return 0;
  }
  get frameColor() {
    return 0;
  }
  get backgroundColor() {
    return 0;
  }
  get advancedBackgroundColor() {
    return 0;
  }
  get invalidInputBackgroundColor() {
    return 0;
  }
  get surroundingBorderStyleId() {
    return 0;
  }
  get yellowTextColor() {
    return 0;
  }
  get softTextColor() {
    return 0;
  }
  get redTextColor() {
    return 0;
  }
  get warningTextColor() {
    return 0;
  }
  get minimumOptionHeight() {
    return 0;
  }
  get minimumOptionSpacing() {
    return 0;
  }
  get optionExtraUnderSpacing() {
    return 0;
  }
  get optionExtraUnderLeftMargin() {
    return 0;
  }
  get LRContainerMargin() {
    return 0;
  }
  get LRContainerSpacing() {
    return 0;
  }
  get LRContainerTopBottomPadding() {
    return 0;
  }
  get inputSourceListMinHeight() {
    return 0;
  }
  get buttonRowSpacing() {
    return 0;
  }
  get menuRightOffset() {
    return 0;
  }
  get verticalSplitterColor() {
    return 0;
  }
  get name() {
    return "";
  }
  get isVolter() {
    return false;
  }
  get useInnerBorder() {
    return false;
  }
  get containerButtonPaddingTop() {
    return 0;
  }
  get containerButtonPaddingLeft() {
    return 0;
  }
  get paddedSectionTop() {
    return 0;
  }
  get paddedSectionLeft() {
    return 0;
  }
  createSplitterView() {
    return this.recreateElement("ruler_view");
  }
  createSplitterVerticalView() {
    return this.recreateElement("ruler_view_vertical");
  }
  createTextView(bold = true) {
    return this.recreateElement(bold ? "text_bold_view" : "text_view");
  }
  createHtmlView() {
    return this.recreateElement("text_html");
  }
  createTextInputView() {
    return this.recreateElement("input_template");
  }
  createCheckboxView() {
    return this.recreateElement("checkbox_view");
  }
  createRadioButtonView() {
    return this.recreateElement("radiobutton_view");
  }
  createExpandCollapseSectionRegion() {
    return this.recreateElement("expand_collapse_region");
  }
  createSourceTypeSelector() {
    return this.recreateElement("sourcetype_selector_view");
  }
  createDropdown() {
    return this.recreateElement("dropdown_view");
  }
  createSlider() {
    return this.recreateElement("slider");
  }
  createButton() {
    return this.recreateElement("button");
  }
  createAssetButton() {
    return this.recreateElement("asset_button");
  }
  createIconButton(iconName) {
    return this.recreateElement(`iconbutton_${iconName}`);
  }
  createMiniButton() {
    return this.recreateElement("mini_button_view");
  }
  createFrame() {
    return this.recreateElement("frame");
  }
  createQuickMenu() {
    return this.recreateElement("quick_menu");
  }
  createInnerBorder() {
    return this.recreateElement("inner_border");
  }
  createBorder() {
    return this.recreateElement("border");
  }
  createSurroundingBorder() {
    let border = this.createBorder();
    if (this.surroundingBorderStyleId > 0) {
      border.style = this.surroundingBorderStyleId;
    }
    return border;
  }
  createContainerButton() {
    return this.recreateElement("container_button");
  }
  createTradeRequirementRule() {
    return this.recreateElement("requirement_rule");
  }
  createProductIconPreviewer() {
    return this.recreateElement("product_icon_previewer");
  }
  createMessageEditorToolbar() {
    throw new Error(`Message editor is not supported for wired style ${this.name}`);
  }
  createMessageEditorPalette() {
    throw new Error(`Message editor is not supported for wired style ${this.name}`);
  }
  createMessageEditorPreview() {
    throw new Error(`Message editor is not supported for wired style ${this.name}`);
  }
  recreateElement(name) {
    let element = this.styleTemplate.findChildByName(name).clone();
    element.visible = true;
    return element;
  }
};
