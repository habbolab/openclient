var ShoreMaskCreatorUtility = class ShoreMaskCreatorUtility {
  static {
    __name(this, "ShoreMaskCreatorUtility");
  }
  static OUTER_CUT = 0;
  static STRAIGHT_CUT = 1;
  static INNER_CUT = 2;
  static CUT_TYPE_COUNT = 3;
  static MASK_COLOR_TRANSPARENT = 0;
  static MASK_COLOR_SOLID = 4294967295;
  static createEmptyMask(e, t) {
    return new BitmapData(e, t, true, ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT);
  }
  static getInstanceMaskName(e, t) {
    return `instance_mask_${e}_${t}`;
  }
  static getBorderType(e, t) {
    return e + t * ShoreMaskCreatorUtility.CUT_TYPE_COUNT;
  }
  static getInstanceMask(e, t, r, a) {
    if (r == null) return null;
    let s = ShoreMaskCreatorUtility.getInstanceMaskName(e, t);
    let o = r.getAsset(s);
    if (o == null) {
      let d = a?.width ?? 0;
      let c = a?.height ?? 0;
      if (d > 0 && c > 0) {
        r.addAsset(
          s,
          new BitmapData(d, c, true, ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT),
          false,
          a?.offsetX ?? 0,
          a?.offsetY ?? 0,
        );
        o = r.getAsset(s);
      }
    }
    return o;
  }
  static disposeInstanceMask(e, t, r) {
    r?.disposeAsset(ShoreMaskCreatorUtility.getInstanceMaskName(e, t));
  }
  static createShoreMask2x2(e, t, r, a, s) {
    e.fillRect(e.rect, ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT);
    if (s == null) return e;
    for (let o = 0; o < r.length; o++) {
      if (!r[o]) continue;
      let c = s.getAsset(`mask_${t}_${o}_${a[o]}`)?.asset?.content;
      if (c != null) {
        e.copyPixels(c, c.rect, new FlashPoint(0, 0), c, new FlashPoint(0, 0), true);
      }
    }
    return e;
  }
  static initializeShoreMasks(e, t, r) {
    if (t == null) return false;
    let a = `masks_done_${e}`;
    if (t.getAsset(a) != null) return true;
    let s = r?.width ?? 0;
    let o = r?.height ?? 0;
    if (s <= 0 || o <= 0) return false;
    let d = [
      ShoreMaskCreatorUtility.OUTER_CUT,
      ShoreMaskCreatorUtility.STRAIGHT_CUT,
      ShoreMaskCreatorUtility.INNER_CUT,
      ShoreMaskCreatorUtility.OUTER_CUT,
      ShoreMaskCreatorUtility.STRAIGHT_CUT,
      ShoreMaskCreatorUtility.INNER_CUT,
    ];
    let c = [
      ShoreMaskCreatorUtility.STRAIGHT_CUT,
      ShoreMaskCreatorUtility.STRAIGHT_CUT,
      ShoreMaskCreatorUtility.STRAIGHT_CUT,
      ShoreMaskCreatorUtility.INNER_CUT,
      ShoreMaskCreatorUtility.INNER_CUT,
      ShoreMaskCreatorUtility.INNER_CUT,
    ];
    for (let f = 0; f < d.length && f < c.length; f++) {
      let l = ShoreMaskCreatorUtility.createMaskLeft(s, o);
      ShoreMaskCreatorUtility.cutLeftMask(l, e, d[f], c[f]);
      ShoreMaskCreatorUtility.storeLeftMask(t, l, e, d[f], c[f]);
      let b = ShoreMaskCreatorUtility.createMaskRight(s, o);
      ShoreMaskCreatorUtility.cutRightMask(b, e, c[f], d[f]);
      ShoreMaskCreatorUtility.storeRightMask(t, b, e, c[f], d[f]);
    }
    t.addAsset(a, new BitmapData(1, 1, true, 0), false);
    return true;
  }
  static createMaskLeft(e, t) {
    let r = new BitmapData(e, t, true, ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT);
    ShoreMaskCreatorUtility.fillTopLeftCorner(
      r,
      r.width / 2,
      r.height / 2 - 1,
      1,
      ShoreMaskCreatorUtility.MASK_COLOR_SOLID,
    );
    return r;
  }
  static cutLeftMask(e, t, r, a) {
    if (r === ShoreMaskCreatorUtility.STRAIGHT_CUT) {
      ShoreMaskCreatorUtility.cutLeftMaskOuterCorner(e, t, false);
    } else {
      if (r === ShoreMaskCreatorUtility.INNER_CUT) {
        ShoreMaskCreatorUtility.cutLeftMaskOuterCorner(e, t, true);
      }
    }
    if (a === ShoreMaskCreatorUtility.INNER_CUT) {
      ShoreMaskCreatorUtility.cutLeftMaskInnerCorner(e, t);
    }
  }
  static cutLeftMaskOuterCorner(e, t, r) {
    let a = e.height / 2 - t / 2;
    let s = e.width / 2;
    if (r) {
      e.fillRect(new FlashRectangle(s, 0, e.width, a), ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT);
    } else {
      ShoreMaskCreatorUtility.fillTopLeftCorner(e, s, a - 1, 1, ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT);
    }
  }
  static cutLeftMaskInnerCorner(e, t) {
    let r = e.width / 2 + t / 2;
    e.fillRect(new FlashRectangle(r, 0, e.width, e.height / 2), ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT);
  }
  static createMaskRight(e, t) {
    let r = new BitmapData(e, t, true, ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT);
    ShoreMaskCreatorUtility.fillBottomRightCorner(
      r,
      r.width / 2 + 1,
      r.height / 2 - 1,
      ShoreMaskCreatorUtility.MASK_COLOR_SOLID,
    );
    return r;
  }
  static cutRightMask(e, t, r, a) {
    if (a === ShoreMaskCreatorUtility.STRAIGHT_CUT) {
      ShoreMaskCreatorUtility.cutRightMaskOuterCorner(e, t, false);
    } else {
      if (a === ShoreMaskCreatorUtility.INNER_CUT) {
        ShoreMaskCreatorUtility.cutRightMaskOuterCorner(e, t, true);
      }
    }
    if (r === ShoreMaskCreatorUtility.INNER_CUT) {
      ShoreMaskCreatorUtility.cutRightMaskInnerCorner(e, t);
    }
  }
  static cutRightMaskInnerCorner(e, t) {
    let r = e.width / 2 + t / 2;
    e.fillRect(new FlashRectangle(r, 0, e.width, e.height / 2 - t / 4), ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT);
  }
  static cutRightMaskOuterCorner(e, t, r) {
    let a = e.height / 2;
    let s = e.width / 2 + t;
    if (r) {
      e.fillRect(new FlashRectangle(s, 0, e.width, a), ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT);
    } else {
      ShoreMaskCreatorUtility.fillBottomRightCorner(e, s + 1, a - 1, ShoreMaskCreatorUtility.MASK_COLOR_TRANSPARENT);
    }
  }
  static storeLeftMask(e, t, r, a, s) {
    e.addAsset(`mask_${r}_0_${ShoreMaskCreatorUtility.getBorderType(a, s)}`, t, false);
    let o = Rasterizer.getFlipVBitmapData(t);
    let d = Rasterizer.getFlipHVBitmapData(t);
    let c = Rasterizer.getFlipHBitmapData(t);
    if (o != null) {
      e.addAsset(`mask_${r}_3_${ShoreMaskCreatorUtility.getBorderType(s, a)}`, o, false);
    }
    if (d != null) {
      e.addAsset(`mask_${r}_4_${ShoreMaskCreatorUtility.getBorderType(a, s)}`, d, false);
    }
    if (c != null) {
      e.addAsset(`mask_${r}_7_${ShoreMaskCreatorUtility.getBorderType(s, a)}`, c, false);
    }
  }
  static storeRightMask(e, t, r, a, s) {
    e.addAsset(`mask_${r}_1_${ShoreMaskCreatorUtility.getBorderType(a, s)}`, t, false);
    let o = Rasterizer.getFlipVBitmapData(t);
    let d = Rasterizer.getFlipHVBitmapData(t);
    let c = Rasterizer.getFlipHBitmapData(t);
    if (o != null) {
      e.addAsset(`mask_${r}_2_${ShoreMaskCreatorUtility.getBorderType(s, a)}`, o, false);
    }
    if (d != null) {
      e.addAsset(`mask_${r}_5_${ShoreMaskCreatorUtility.getBorderType(a, s)}`, d, false);
    }
    if (c != null) {
      e.addAsset(`mask_${r}_6_${ShoreMaskCreatorUtility.getBorderType(s, a)}`, c, false);
    }
  }
  static fillTopLeftCorner(e, t, r, a, s) {
    let o = t;
    let d = r;
    let c = a;
    for (; d >= 0;) {
      for (let f = d; f >= 0; f--) e.setPixel32(o, f, s);
      c++;
      if (c >= 2) {
        d--;
        c = 0;
      }
      o++;
    }
  }
  static fillBottomRightCorner(e, t, r, a) {
    let s = t;
    let o = r;
    for (; s < e.width;) {
      for (let d = s; d < e.width; d++) e.setPixel32(d, o, a);
      o--;
      s += 2;
    }
  }
};
