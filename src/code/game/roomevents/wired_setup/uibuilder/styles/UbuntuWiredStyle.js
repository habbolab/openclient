var UbuntuWiredStyle = class UbuntuWiredStyle extends WiredStyle {
  static {
    __name(this, "UbuntuWiredStyle");
  }
  static NAME = "ubuntu";
  _styleTemplate;
  constructor(userDefinedRoomEvents) {
    super(userDefinedRoomEvents);
    this._styleTemplate = userDefinedRoomEvents.getXmlWindow("wired_style_ubuntu");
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
    return -1;
  }
  get radioButtonYOffset() {
    return -1;
  }
  get namedTextYOffset() {
    return 2;
  }
  get genericHorizontalSpacing() {
    return 5;
  }
  get genericVerticalSpacing() {
    return 5;
  }
  get sectionSpacing() {
    return 7;
  }
  get sectionLeftRightMargin() {
    return 7;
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
  get frameColor() {
    return 4296112;
  }
  get backgroundColor() {
    return 15329761;
  }
  get advancedBackgroundColor() {
    return 14277073;
  }
  get invalidInputBackgroundColor() {
    return 16762569;
  }
  get surroundingBorderStyleId() {
    return 0;
  }
  get warningTextColor() {
    return 11820806;
  }
  get yellowTextColor() {
    return 8685354;
  }
  get softTextColor() {
    return 6710886;
  }
  get redTextColor() {
    return 16069173;
  }
  get containerButtonPaddingLeft() {
    return 10;
  }
  get containerButtonPaddingTop() {
    return 5;
  }
  get paddedSectionTop() {
    return 10;
  }
  get paddedSectionLeft() {
    return 5;
  }
  get name() {
    return UbuntuWiredStyle.NAME;
  }
};
