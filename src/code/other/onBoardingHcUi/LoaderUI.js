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
  static createTextField(e, t, r, a = false, s = false, o = false, d = false, c = "left", f = false, l = false) {
    let flashTextFormat = new FlashTextFormat("Ubuntu", t, r, a, d, l);
    let localizedTextField = new LocalizedTextField();
    flashTextFormat.align = c;
    flashTextFormat.kerning = f;
    localizedTextField.embedFonts = true;
    localizedTextField.antiAliasType = ___i.ADVANCED;
    localizedTextField.defaultTextFormat = flashTextFormat;
    localizedTextField.multiline = s;
    localizedTextField.wordWrap = s;
    localizedTextField.type = o ? TextFieldType.INPUT : TextFieldType.DYNAMIC;
    localizedTextField.selectable = o;
    localizedTextField.htmlText = e;
    localizedTextField.autoSize = TextFieldAutoSize.LEFT;
    localizedTextField.width = localizedTextField.textWidth;
    localizedTextField.height = localizedTextField.textHeight;
    return localizedTextField;
  }
  static addEtching(displayObject, t = false) {
    displayObject.filters = [t ? LoaderUI.NEGATIVE_ETCHING_FILTER.clone() : LoaderUI.ETCHING_FILTER.clone()];
  }
  static lineUpHorizontally(displayObject, ...t) {
    for (let i = 0; i < Math.floor(t.length / 2); i++) {
      let a = Number(t[i * 2] ?? 0);
      let s = t[i * 2 + 1];
      s.x = displayObject.x + displayObject.width + a;
      displayObject = s;
    }
  }
  static lineUpHorizontallyRevers(displayObject, ...t) {
    for (let i = 0; i < Math.floor(t.length / 2); i++) {
      let a = Number(t[i * 2] ?? 0);
      let s = t[i * 2 + 1];
      s.x = displayObject.x - a - s.width;
      displayObject = s;
    }
  }
  static lineUpVerticallyRevers(displayObject, ...t) {
    for (let i = 0; i < Math.floor(t.length / 2); i++) {
      let a = Number(t[i * 2] ?? 0);
      let s = t[i * 2 + 1];
      s.y = displayObject.y - a - s.height;
      displayObject = s;
    }
  }
  static lineUpVertically(displayObject, ...t) {
    for (let i = 0; i < Math.floor(t.length / 2); i++) {
      let a = Number(t[i * 2] ?? 0);
      let s = t[i * 2 + 1];
      s.y = displayObject.y + displayObject.height + a;
      displayObject = s;
    }
  }
  static lineUpElementsVertically(e, t) {
    if (e == null || e.length < 2) return;
    let r = e[0];
    for (let i = 0; i < e.length - 1; i++) {
      let s = e[i + 1];
      s.y = r.y + r.height + t;
      r = s;
    }
  }
  static alignAnchors(displayObject, t, r, ...a) {
    for (let s of a) {
      if (r.includes(LoaderUI.ANCHOR_LEFT)) {
        s.x = displayObject.x + t;
      }
      if (r.includes(LoaderUI.ANCHOR_CENTRE)) {
        s.x = displayObject.x + Math.trunc((displayObject.width - s.width) / 2);
      }
      if (r.includes(LoaderUI.ANCHOR_RIGHT)) {
        s.x = displayObject.x + displayObject.width - s.width - t;
      }
      if (r.includes(LoaderUI.ANCHOR_TOP)) {
        s.y = displayObject.y + t;
      }
      if (r.includes(LoaderUI.ANCHOR_MIDDLE)) {
        s.y = displayObject.y + Math.trunc((displayObject.height - s.height) / 2);
      }
      if (r.includes(LoaderUI.ANCHOR_BOTTOM)) {
        s.y = displayObject.y + displayObject.height - s.height - t;
      }
    }
  }
  static createBalloon(e, t, r, a, s = 16777215, o = "up") {
    if (r < 0) {
      r = Math.trunc((e - 9) / 2);
    }
    let DARK_BALLOON = NineSplitSprite.DARK_BALLOON;
    let c = null;
    let f;
    switch (o) {
      case "up":
        c = getLoaderUiBitmapData("block_dark_point_up_png");
        f = new Bitmap(new BitmapData(e, t + c.height, true, 860986));
        DARK_BALLOON.renderOn(f, new FlashRectangle(0, c.height, e, t));
        f.bitmapData?.copyPixels(c, c.rect, new FlashPoint(r, 0));
        break;
      case "down":
        c = getLoaderUiBitmapData("block_dark_point_down_png");
        f = new Bitmap(new BitmapData(e, t + c.height, true, 860986));
        DARK_BALLOON.renderOn(f, new FlashRectangle(0, c.height, e, t));
        f.bitmapData?.copyPixels(c, c.rect, new FlashPoint(r, t + c.height));
        break;
      case "left":
        c = getLoaderUiBitmapData("block_dark_point_left_png");
        f = new Bitmap(new BitmapData(e + c.width, t, true, 16777215));
        DARK_BALLOON.renderOn(f, new FlashRectangle(c.width, 0, e, t));
        f.bitmapData?.copyPixels(c, c.rect, new FlashPoint(0, r - c.width));
        break;
      case "right":
        c = getLoaderUiBitmapData("block_dark_point_right_png");
        f = new Bitmap(new BitmapData(e + c.width, t, true, 860986));
        DARK_BALLOON.renderOn(f, new FlashRectangle(0, 0, e, t));
        f.bitmapData?.copyPixels(c, c.rect, new FlashPoint(e, r - c.width));
        break;
      case "none":
      default:
        f = new Bitmap(new BitmapData(e, t, true, 860986));
        DARK_BALLOON.renderOn(f, new FlashRectangle(0, 0, e, t));
        break;
    }
    f.bitmapData?.colorTransform(
      f.bitmapData.rect,
      new ColorTransform(((s >> 16) & 255) / 255, ((s >> 8) & 255) / 255, (s & 255) / 255),
    );
    return f;
  }
  static createFrame(e, t, r, a = 1) {
    let flashSprite = new FlashSprite();
    let o = a === LoaderUI.STYLE_HITCH ? LoaderUI.HITCH_TEXT_BODY_COLOUR : 16777215;
    let d = a === LoaderUI.STYLE_HITCH ? 24 : 40;
    let textField = LoaderUI.createTextField(e, d, o, false, false, false, false);
    flashSprite.x = r.x;
    flashSprite.y = r.y;
    if (a === LoaderUI.STYLE_ILLUMINA) {
      flashSprite.addChild(NineSplitSprite.FRAME.render(r.width, r.height));
    }
    textField.y = -(d + 8);
    textField.autoSize = TextFieldAutoSize.LEFT;
    flashSprite.addChild(textField);
    if (a === LoaderUI.STYLE_HITCH) {
      textField.width = r.width;
      textField.thickness = 50;
    }
    if (t !== "") {
      let textField = LoaderUI.createTextField(t, 10, 11184810, true);
      textField.x = 8;
      textField.y = -(d + 16);
      textField.autoSize = TextFieldAutoSize.LEFT;
      flashSprite.addChild(textField);
    }
    return flashSprite;
  }
  static resizeFrame(sprite, t, r) {
    sprite.removeChildAt(0);
    sprite.addChildAt(NineSplitSprite.FRAME.render(t, r), 0);
  }
  static createScale9GridShapeFromImage(bitmapData, t) {
    return create9SliceSprite(t, bitmapData);
  }
  static createTextBorder() {
    return LoaderUI.createScale9GridShapeFromImage(
      getLoaderUiBitmapData("border_text_hitch_png"),
      new FlashRectangle(10, 10, 10, 10),
    );
  }
};
