var BlankStyle = class {
  static {
    __name(this, "BlankStyle");
  }
  getNewBackgroundSprite(tintColor = 16777215) {
    let flashSprite = new FlashSprite();
    flashSprite.graphics.clear();
    flashSprite.graphics.beginFill(0, 0);
    flashSprite.graphics.drawRect(
      0,
      0,
      20,
      ChatFlowStage.MOVE_UP_AMOUNT_PIXELS + ChatBubbleSimulationEntity.VISUALIZATION_OVERLAP_VERTICAL,
    );
    flashSprite.graphics.endFill();
    return flashSprite;
  }
  get textFormat() {
    return new FlashTextFormat();
  }
  get styleSheet() {
    return null;
  }
  get pointer() {
    return new BitmapData(1, 10, true, 0);
  }
  get pointerOffsetToBubbleBottom() {
    return ChatFlowStage.MOVE_UP_AMOUNT_PIXELS;
  }
  getPointerLeftMargin(margin) {
    return margin;
  }
  getPointerRightMargin(margin) {
    return margin;
  }
  get faceOffset() {
    return null;
  }
  getEmblem(isMultiline = false) {
    return null;
  }
  getEmblemOffset(isMultiline = false) {
    return null;
  }
  get isAnonymous() {
    return true;
  }
  get isSystemStyle() {
    return true;
  }
  get textFieldMargins() {
    return new FlashRectangle(0, 0, 0, 0);
  }
  get overlap() {
    return new FlashRectangle(0, 0, 0, 0);
  }
  get allowHTML() {
    return false;
  }
  get isNotification() {
    return false;
  }
  get selectorPreview() {
    return null;
  }
  get purchasable() {
    return false;
  }
  get isHcOnly() {
    return false;
  }
  get isAmbassadorOnly() {
    return false;
  }
  get isStaffOverrideable() {
    return false;
  }
};
