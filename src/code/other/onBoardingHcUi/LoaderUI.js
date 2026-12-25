var LoaderUI = class LoaderUI {
  static {
    __name(this, "LoaderUI");
  }
  static ubuntu_regular = null;
  static ubuntu_bold = null;
  static ubuntu_italic = null;
  static ubuntu_bold_italic = null;
  static STYLE_ILLUMINA = 1;
  static STYLE_HITCH = 2;
  static ANCHOR_LEFT = "l";
  static ANCHOR_CENTRE = "c";
  static ANCHOR_RIGHT = "r";
  static ANCHOR_TOP = "t";
  static ANCHOR_MIDDLE = "m";
  static ANCHOR_BOTTOM = "b";
  static HITCH_TEXT_BODY_COLOUR = 8309486;
  static HITCH_TEXT_HIGHLIGHT_COLOUR = 16777215;
  static ETCHING_FILTER = new FlashDropShadowFilter(1, 90, 13751296, 1, 1, 1);
  static NEGATIVE_ETCHING_FILTER = new FlashDropShadowFilter(1, 270, 0, 0.7, 1, 1);
  static createTextField(
    text,
    size,
    colour,
    bold = false,
    multiline = false,
    input = false,
    italic = false,
    align = "left",
    kerning = false,
    underline = false,
  ) {
    let flashTextFormat = new FlashTextFormat("Ubuntu", size, colour, bold, italic, underline);
    let localizedTextField = new LocalizedTextField();
    flashTextFormat.align = align;
    flashTextFormat.kerning = kerning;
    localizedTextField.embedFonts = true;
    localizedTextField.antiAliasType = AntiAliasType.ADVANCED;
    localizedTextField.defaultTextFormat = flashTextFormat;
    localizedTextField.multiline = multiline;
    localizedTextField.wordWrap = multiline;
    localizedTextField.type = input ? TextFieldType.INPUT : TextFieldType.DYNAMIC;
    localizedTextField.selectable = input;
    localizedTextField.htmlText = text;
    localizedTextField.autoSize = TextFieldAutoSize.LEFT;
    localizedTextField.width = localizedTextField.textWidth;
    localizedTextField.height = localizedTextField.textHeight;
    return localizedTextField;
  }
  static addEtching(displayObject, negative = false) {
    displayObject.filters = [negative ? LoaderUI.NEGATIVE_ETCHING_FILTER.clone() : LoaderUI.ETCHING_FILTER.clone()];
  }
  static lineUpHorizontally(displayObject, ...elements) {
    for (let i = 0; i < Math.floor(elements.length / 2); i++) {
      let gap = Number(elements[i * 2] ?? 0);
      let element = elements[i * 2 + 1];
      element.x = displayObject.x + displayObject.width + gap;
      displayObject = element;
    }
  }
  static lineUpHorizontallyRevers(displayObject, ...elements) {
    for (let i = 0; i < Math.floor(elements.length / 2); i++) {
      let gap = Number(elements[i * 2] ?? 0);
      let element = elements[i * 2 + 1];
      element.x = displayObject.x - gap - element.width;
      displayObject = element;
    }
  }
  static lineUpVerticallyRevers(displayObject, ...elements) {
    for (let i = 0; i < Math.floor(elements.length / 2); i++) {
      let gap = Number(elements[i * 2] ?? 0);
      let element = elements[i * 2 + 1];
      element.y = displayObject.y - gap - element.height;
      displayObject = element;
    }
  }
  static lineUpVertically(displayObject, ...elements) {
    for (let i = 0; i < Math.floor(elements.length / 2); i++) {
      let gap = Number(elements[i * 2] ?? 0);
      let element = elements[i * 2 + 1];
      element.y = displayObject.y + displayObject.height + gap;
      displayObject = element;
    }
  }
  static lineUpElementsVertically(elements, gap) {
    if (elements == null || elements.length < 2) return;
    let previous = elements[0];
    for (let i = 0; i < elements.length - 1; i++) {
      let element = elements[i + 1];
      element.y = previous.y + previous.height + gap;
      previous = element;
    }
  }
  static alignAnchors(displayObject, padding, anchors, ...elements) {
    for (let element of elements) {
      if (anchors.includes(LoaderUI.ANCHOR_LEFT)) {
        element.x = displayObject.x + padding;
      }
      if (anchors.includes(LoaderUI.ANCHOR_CENTRE)) {
        element.x = displayObject.x + Math.trunc((displayObject.width - element.width) / 2);
      }
      if (anchors.includes(LoaderUI.ANCHOR_RIGHT)) {
        element.x = displayObject.x + displayObject.width - element.width - padding;
      }
      if (anchors.includes(LoaderUI.ANCHOR_TOP)) {
        element.y = displayObject.y + padding;
      }
      if (anchors.includes(LoaderUI.ANCHOR_MIDDLE)) {
        element.y = displayObject.y + Math.trunc((displayObject.height - element.height) / 2);
      }
      if (anchors.includes(LoaderUI.ANCHOR_BOTTOM)) {
        element.y = displayObject.y + displayObject.height - element.height - padding;
      }
    }
  }
  static createBalloon(width, height, pointerOffset, unused, colour = 16777215, direction = "up") {
    if (pointerOffset < 0) {
      pointerOffset = Math.trunc((width - 9) / 2);
    }
    let DARK_BALLOON = NineSplitSprite.DARK_BALLOON;
    let pointer = null;
    let balloon;
    switch (direction) {
      case "up":
        pointer = getLoaderUiBitmapData("block_dark_point_up_png");
        balloon = new Bitmap(new BitmapData(width, height + pointer.height, true, 860986));
        DARK_BALLOON.renderOn(balloon, new FlashRectangle(0, pointer.height, width, height));
        balloon.bitmapData?.copyPixels(pointer, pointer.rect, new FlashPoint(pointerOffset, 0));
        break;
      case "down":
        pointer = getLoaderUiBitmapData("block_dark_point_down_png");
        balloon = new Bitmap(new BitmapData(width, height + pointer.height, true, 860986));
        DARK_BALLOON.renderOn(balloon, new FlashRectangle(0, pointer.height, width, height));
        balloon.bitmapData?.copyPixels(pointer, pointer.rect, new FlashPoint(pointerOffset, height + pointer.height));
        break;
      case "left":
        pointer = getLoaderUiBitmapData("block_dark_point_left_png");
        balloon = new Bitmap(new BitmapData(width + pointer.width, height, true, 16777215));
        DARK_BALLOON.renderOn(balloon, new FlashRectangle(pointer.width, 0, width, height));
        balloon.bitmapData?.copyPixels(pointer, pointer.rect, new FlashPoint(0, pointerOffset - pointer.width));
        break;
      case "right":
        pointer = getLoaderUiBitmapData("block_dark_point_right_png");
        balloon = new Bitmap(new BitmapData(width + pointer.width, height, true, 860986));
        DARK_BALLOON.renderOn(balloon, new FlashRectangle(0, 0, width, height));
        balloon.bitmapData?.copyPixels(pointer, pointer.rect, new FlashPoint(width, pointerOffset - pointer.width));
        break;
      case "none":
      default:
        balloon = new Bitmap(new BitmapData(width, height, true, 860986));
        DARK_BALLOON.renderOn(balloon, new FlashRectangle(0, 0, width, height));
        break;
    }
    balloon.bitmapData?.colorTransform(
      balloon.bitmapData.rect,
      new ColorTransform(((colour >> 16) & 255) / 255, ((colour >> 8) & 255) / 255, (colour & 255) / 255),
    );
    return balloon;
  }
  static createFrame(title, subtitle, rectangle, style = 1) {
    let flashSprite = new FlashSprite();
    let textColour = style === LoaderUI.STYLE_HITCH ? LoaderUI.HITCH_TEXT_BODY_COLOUR : 16777215;
    let fontSize = style === LoaderUI.STYLE_HITCH ? 24 : 40;
    let textField = LoaderUI.createTextField(title, fontSize, textColour, false, false, false, false);
    flashSprite.x = rectangle.x;
    flashSprite.y = rectangle.y;
    if (style === LoaderUI.STYLE_ILLUMINA) {
      flashSprite.addChild(NineSplitSprite.FRAME.render(rectangle.width, rectangle.height));
    }
    textField.y = -(fontSize + 8);
    textField.autoSize = TextFieldAutoSize.LEFT;
    flashSprite.addChild(textField);
    if (style === LoaderUI.STYLE_HITCH) {
      textField.width = rectangle.width;
      textField.thickness = 50;
    }
    if (subtitle !== "") {
      let textField = LoaderUI.createTextField(subtitle, 10, 11184810, true);
      textField.x = 8;
      textField.y = -(fontSize + 16);
      textField.autoSize = TextFieldAutoSize.LEFT;
      flashSprite.addChild(textField);
    }
    return flashSprite;
  }
  static resizeFrame(sprite, width, height) {
    sprite.removeChildAt(0);
    sprite.addChildAt(NineSplitSprite.FRAME.render(width, height), 0);
  }
  static createScale9GridShapeFromImage(bitmapData, rectangle) {
    return create9SliceSprite(rectangle, bitmapData);
  }
  static createTextBorder() {
    return LoaderUI.createScale9GridShapeFromImage(
      getLoaderUiBitmapData("border_text_hitch_png"),
      new FlashRectangle(10, 10, 10, 10),
    );
  }
};
