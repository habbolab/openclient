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
    let b = new FlashTextFormat("Ubuntu", t, r, a, d, l);
    let _ = new LocalizedTextField();
    b.align = c;
    b.kerning = f;
    _.embedFonts = true;
    _.antiAliasType = ___i.ADVANCED;
    _.defaultTextFormat = b;
    _.multiline = s;
    _.wordWrap = s;
    _.type = o ? TextFieldType.INPUT : TextFieldType.DYNAMIC;
    _.selectable = o;
    _.htmlText = e;
    _.autoSize = TextFieldAutoSize.LEFT;
    _.width = _.textWidth;
    _.height = _.textHeight;
    return _;
  }
  static addEtching(e, t = false) {
    e.filters = [t ? LoaderUI.NEGATIVE_ETCHING_FILTER.clone() : LoaderUI.ETCHING_FILTER.clone()];
  }
  static lineUpHorizontally(e, ...t) {
    for (let r = 0; r < Math.floor(t.length / 2); r++) {
      let a = Number(t[r * 2] ?? 0);
      let s = t[r * 2 + 1];
      s.x = e.x + e.width + a;
      e = s;
    }
  }
  static lineUpHorizontallyRevers(e, ...t) {
    for (let r = 0; r < Math.floor(t.length / 2); r++) {
      let a = Number(t[r * 2] ?? 0);
      let s = t[r * 2 + 1];
      s.x = e.x - a - s.width;
      e = s;
    }
  }
  static lineUpVerticallyRevers(e, ...t) {
    for (let r = 0; r < Math.floor(t.length / 2); r++) {
      let a = Number(t[r * 2] ?? 0);
      let s = t[r * 2 + 1];
      s.y = e.y - a - s.height;
      e = s;
    }
  }
  static lineUpVertically(e, ...t) {
    for (let r = 0; r < Math.floor(t.length / 2); r++) {
      let a = Number(t[r * 2] ?? 0);
      let s = t[r * 2 + 1];
      s.y = e.y + e.height + a;
      e = s;
    }
  }
  static lineUpElementsVertically(e, t) {
    if (e == null || e.length < 2) return;
    let r = e[0];
    for (let a = 0; a < e.length - 1; a++) {
      let s = e[a + 1];
      s.y = r.y + r.height + t;
      r = s;
    }
  }
  static alignAnchors(e, t, r, ...a) {
    for (let s of a) {
      if (r.includes(LoaderUI.ANCHOR_LEFT)) {
        s.x = e.x + t;
      }
      if (r.includes(LoaderUI.ANCHOR_CENTRE)) {
        s.x = e.x + Math.trunc((e.width - s.width) / 2);
      }
      if (r.includes(LoaderUI.ANCHOR_RIGHT)) {
        s.x = e.x + e.width - s.width - t;
      }
      if (r.includes(LoaderUI.ANCHOR_TOP)) {
        s.y = e.y + t;
      }
      if (r.includes(LoaderUI.ANCHOR_MIDDLE)) {
        s.y = e.y + Math.trunc((e.height - s.height) / 2);
      }
      if (r.includes(LoaderUI.ANCHOR_BOTTOM)) {
        s.y = e.y + e.height - s.height - t;
      }
    }
  }
  static createBalloon(e, t, r, a, s = 16777215, o = "up") {
    if (r < 0) {
      r = Math.trunc((e - 9) / 2);
    }
    let d = NineSplitSprite.DARK_BALLOON;
    let c = null;
    let f;
    switch (o) {
      case "up":
        c = getLoaderUiBitmapData("block_dark_point_up_png");
        f = new Bitmap(new BitmapData(e, t + c.height, true, 860986));
        d.renderOn(f, new FlashRectangle(0, c.height, e, t));
        f.bitmapData?.copyPixels(c, c.rect, new FlashPoint(r, 0));
        break;
      case "down":
        c = getLoaderUiBitmapData("block_dark_point_down_png");
        f = new Bitmap(new BitmapData(e, t + c.height, true, 860986));
        d.renderOn(f, new FlashRectangle(0, c.height, e, t));
        f.bitmapData?.copyPixels(c, c.rect, new FlashPoint(r, t + c.height));
        break;
      case "left":
        c = getLoaderUiBitmapData("block_dark_point_left_png");
        f = new Bitmap(new BitmapData(e + c.width, t, true, 16777215));
        d.renderOn(f, new FlashRectangle(c.width, 0, e, t));
        f.bitmapData?.copyPixels(c, c.rect, new FlashPoint(0, r - c.width));
        break;
      case "right":
        c = getLoaderUiBitmapData("block_dark_point_right_png");
        f = new Bitmap(new BitmapData(e + c.width, t, true, 860986));
        d.renderOn(f, new FlashRectangle(0, 0, e, t));
        f.bitmapData?.copyPixels(c, c.rect, new FlashPoint(e, r - c.width));
        break;
      case "none":
      default:
        f = new Bitmap(new BitmapData(e, t, true, 860986));
        d.renderOn(f, new FlashRectangle(0, 0, e, t));
        break;
    }
    f.bitmapData?.colorTransform(
      f.bitmapData.rect,
      new ColorTransform(((s >> 16) & 255) / 255, ((s >> 8) & 255) / 255, (s & 255) / 255),
    );
    return f;
  }
  static createFrame(e, t, r, a = 1) {
    let s = new FlashSprite();
    let o = a === LoaderUI.STYLE_HITCH ? LoaderUI.HITCH_TEXT_BODY_COLOUR : 16777215;
    let d = a === LoaderUI.STYLE_HITCH ? 24 : 40;
    let c = LoaderUI.createTextField(e, d, o, false, false, false, false);
    s.x = r.x;
    s.y = r.y;
    if (a === LoaderUI.STYLE_ILLUMINA) {
      s.addChild(NineSplitSprite.FRAME.render(r.width, r.height));
    }
    c.y = -(d + 8);
    c.autoSize = TextFieldAutoSize.LEFT;
    s.addChild(c);
    if (a === LoaderUI.STYLE_HITCH) {
      c.width = r.width;
      c.thickness = 50;
    }
    if (t !== "") {
      let f = LoaderUI.createTextField(t, 10, 11184810, true);
      f.x = 8;
      f.y = -(d + 16);
      f.autoSize = TextFieldAutoSize.LEFT;
      s.addChild(f);
    }
    return s;
  }
  static resizeFrame(e, t, r) {
    e.removeChildAt(0);
    e.addChildAt(NineSplitSprite.FRAME.render(t, r), 0);
  }
  static createScale9GridShapeFromImage(e, t) {
    return create9SliceSprite(t, e);
  }
  static createTextBorder() {
    return LoaderUI.createScale9GridShapeFromImage(
      getLoaderUiBitmapData("border_text_hitch_png"),
      new FlashRectangle(10, 10, 10, 10),
    );
  }
};
