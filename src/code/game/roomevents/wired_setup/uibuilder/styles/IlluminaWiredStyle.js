var IlluminaWiredStyle = class IlluminaWiredStyle extends WiredStyle {
  static {
    __name(this, "IlluminaWiredStyle");
  }
  static NAME = "illumina";
  _styleTemplate;
  constructor(userDefinedRoomEvents) {
    super(userDefinedRoomEvents);
    this._styleTemplate = userDefinedRoomEvents.getXmlWindow("wired_style_illumina");
  }
  get styleTemplate() {
    return this._styleTemplate;
  }
  get radioButtonSpacing() {
    return 3;
  }
  get checkboxSpacing() {
    return 3;
  }
  get checkboxYOffset() {
    return 2;
  }
  get namedInputOffset() {
    return 2;
  }
  get namedDropdownOffset() {
    return 2;
  }
  get radioButtonYOffset() {
    return 0;
  }
  get namedTextYOffset() {
    return 0;
  }
  get genericHorizontalSpacing() {
    return 5;
  }
  get genericVerticalSpacing() {
    return 5;
  }
  get sectionSpacing() {
    return 5;
  }
  get sectionLeftRightMargin() {
    return 5;
  }
  get headerMargin() {
    return 5;
  }
  get headerBottomMarginWithLink() {
    return 1;
  }
  get headerNameFontSize() {
    return 12;
  }
  get minimumOptionHeight() {
    return 20;
  }
  get minimumOptionSpacing() {
    return 4;
  }
  get optionExtraUnderSpacing() {
    return 3;
  }
  get optionExtraUnderLeftMargin() {
    return 25;
  }
  get LRContainerMargin() {
    return 9;
  }
  get LRContainerSpacing() {
    return 6;
  }
  get LRContainerTopBottomPadding() {
    return 4;
  }
  get inputSourceListMinHeight() {
    return 26;
  }
  get buttonRowSpacing() {
    return 12;
  }
  get menuRightOffset() {
    return 12;
  }
  get verticalSplitterColor() {
    return 4289374890;
  }
  get frameColor() {
    return 14869218;
  }
  get backgroundColor() {
    return this.frameColor;
  }
  get advancedBackgroundColor() {
    return 13421772;
  }
  get invalidInputBackgroundColor() {
    return 16762569;
  }
  get surroundingBorderStyleId() {
    return 102;
  }
  get warningTextColor() {
    return 11820806;
  }
  get yellowTextColor() {
    return 7501076;
  }
  get softTextColor() {
    return 4473924;
  }
  get redTextColor() {
    return 15544371;
  }
  createMessageEditorToolbar() {
    return this.recreateElement("message_editor_toolbar");
  }
  createMessageEditorPalette() {
    return this.recreateElement("message_editor_palette");
  }
  createMessageEditorPreview() {
    return this.recreateElement("message_editor_preview");
  }
  get name() {
    return IlluminaWiredStyle.NAME;
  }
};
