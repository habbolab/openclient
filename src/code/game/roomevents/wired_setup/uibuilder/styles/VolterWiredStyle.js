var VolterWiredStyle = class VolterWiredStyle extends WiredStyle {
  static {
    __name(this, "VolterWiredStyle");
  }
  static NAME = "volter";
  _styleTemplate;
  constructor(userDefinedRoomEvents) {
    super(userDefinedRoomEvents);
    this._styleTemplate = userDefinedRoomEvents.getXmlWindow("wired_style_volter");
  }
  get styleTemplate() {
    return this._styleTemplate;
  }
  get radioButtonSpacing() {
    return 6;
  }
  get checkboxSpacing() {
    return 2;
  }
  get checkboxYOffset() {
    return 0;
  }
  get namedInputOffset() {
    return 0;
  }
  get namedDropdownOffset() {
    return 0;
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
    return 4;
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
    return 9;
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
    return 4280492835;
  }
  get frameColor() {
    return 4013373;
  }
  get backgroundColor() {
    return this.frameColor;
  }
  get advancedBackgroundColor() {
    return 3158064;
  }
  get invalidInputBackgroundColor() {
    return 16762569;
  }
  get surroundingBorderStyleId() {
    return 0;
  }
  get warningTextColor() {
    return 16757606;
  }
  get yellowTextColor() {
    return 16777130;
  }
  get softTextColor() {
    return 13619151;
  }
  get redTextColor() {
    return 15573410;
  }
  get name() {
    return VolterWiredStyle.NAME;
  }
  get isVolter() {
    return true;
  }
};
