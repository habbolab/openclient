var SnowWarWindowUtils = class SnowWarWindowUtils {
  static {
    __name(this, "WindowUtils");
  }
  static _assets = null;
  static _windowManager = null;
  static init(e, t) {
    SnowWarWindowUtils._assets = e;
    SnowWarWindowUtils._windowManager = t;
  }
  static setCaption(e, t) {
    if (e == null) return;
    e.caption = t;
    let r = null;
    if (e.parent != null && "findChildByName" in e.parent) {
      r = e.parent.findChildByName(`${e.name}_stroke`);
    }
    if (r == null && e.parent != null && "getListItemByName" in e.parent) {
      r = e.parent.getListItemByName(`${e.name}_stroke`);
    }
    if (r == null && e.parent != null && "getGridItemByName" in e.parent) {
      r = e.parent.getGridItemByName(`${e.name}_stroke`);
    }
    if (r != null && r.caption !== t) {
      r.caption = t;
    }
  }
  static setElementImage(e, t, r = 0, a = 0, s = 0) {
    if (e == null || t == null || e.disposed) return;
    let o = r > 0 ? r : e.height;
    let d = Math.floor((e.width - t.width) / 2 + a);
    let c = Math.floor((o - t.height) / 2 + s);
    if ("bitmap" in e) {
      let f = e;
      if (f.bitmap == null || r > 0) {
        f.bitmap = new BitmapData(e.width, o, true, 16777215);
      }
      f.bitmap.fillRect(f.bitmap.rect, 16777215);
      f.bitmap.copyPixels(t, t.rect, new FlashPoint(d, c), null, null, false);
      e.invalidate();
      return;
    }
    if ("setDisplayObject" in e) {
      let bitmap = new Bitmap();
      bitmap.bitmapData = t;
      e.setDisplayObject(bitmap);
    }
  }
  static createWindow(e, t = 2) {
    let content = SnowWarWindowUtils._assets?.getAssetByName(e)?.content;
    if (content == null || SnowWarWindowUtils._windowManager == null) return null;
    let a = SnowWarWindowUtils._windowManager.buildFromXML(content, t);
    if (a == null) return null;
    let s = [];
    if ("groupChildrenWithTag" in a) {
      a.groupChildrenWithTag("bitmap", s, -1);
    } else {
      if ("groupListItemsWithTag" in a) {
        a.groupListItemsWithTag("bitmap", s, -1);
      }
    }
    for (let o of s)
      if ("bitmap" in o) {
        SnowWarWindowUtils.setDefaultElementImage(o, false);
      }
    return a;
  }
  static hideElement(e, t) {
    let childByName = e.findChildByName(t);
    if (childByName != null) {
      childByName.visible = false;
    }
    let childByName2 = e.findChildByName(`${t}_stroke`);
    if (childByName2 != null) {
      childByName2.visible = false;
    }
  }
  static colorStrokes(e, t) {
    let r = [];
    if ("groupChildrenWithTag" in e) {
      e.groupChildrenWithTag("stroke", r, 10);
    } else {
      if ("groupListItemsWithTag" in e) {
        e.groupListItemsWithTag("stroke", r, 10);
      }
    }
    for (let a of r)
      if ("textColor" in a) {
        a.textColor = t;
      }
  }
  static showElement(e, t) {
    let childByName = e.findChildByName(t);
    if (childByName != null) {
      childByName.visible = true;
    }
    let childByName2 = e.findChildByName(`${t}_stroke`);
    if (childByName2 != null) {
      childByName2.visible = true;
    }
  }
  static setDefaultElementImage(e, t) {
    if (SnowWarWindowUtils._assets == null || e == null) return;
    let a = e.properties.filter((o) => o instanceof PropertyStruct).find((o) => o.key === "bitmap_asset_name")?.value;
    if (a == null || a.length === 0) return;
    if (t) {
      a = a.replace("_on", "");
    }
    let content = SnowWarWindowUtils._assets.getAssetByName(a)?.content;
    if (content != null) {
      e.bitmap = new BitmapData(e.width, e.height, true, 0);
      e.bitmap.copyPixels(
        content,
        content.rect,
        new FlashPoint((e.width - content.width) / 2, (e.height - content.height) / 2),
      );
    }
  }
};
