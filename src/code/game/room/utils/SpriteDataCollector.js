var SpriteDataCollector = class SpriteDataCollector {
  static {
    __name(this, "SpriteDataCollector");
  }
  static MANNEQUIN_MAGIC_X_OFFSET = 1;
  static MANNEQUIN_MAGIC_Y_OFFSET = -16;
  static AVATAR_WATER_EFFECT_MAGIC_Y_OFFSET = -52;
  static MAX_EXTERNAL_IMAGE_COUNT = 30;
  _firstSpriteZ = Number.NaN;
  _spriteCount = 0;
  externalImageCount = 0;
  getFurniData(e, t, r, a) {
    let s = [];
    let o = r;
    let d = t.getSortableSpriteList();
    let c = o.getRoomObjects?.(r.activeRoomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? [];
    for (let f of c) {
      if (f.getId() === a) continue;
      let b = f.getVisualization()?.getSpriteList() ?? null;
      if (b == null) continue;
      let _ = 0;
      let u = 0;
      for (let m of d)
        if (m.name === `avatar_${f.getId()}`) {
          _ = m.z;
          u = (m.y + m.height - t.geometry.scale / 4) | 0;
          break;
        }
      let p = r.getRoomObjectScreenLocation(
        r.activeRoomId,
        f.getId(),
        RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
        t.getId(),
      );
      if (p != null) {
        if (u === 0) {
          u = p.y | 0;
        }
        for (let m of b) {
          m.x += p.x - t.screenOffsetX;
          m.y += u;
          m.z += _;
          if (m.name.indexOf("h_std_fx29_") === 0 || m.name.indexOf("h_std_fx185_") === 0) {
            m.y += SpriteDataCollector.AVATAR_WATER_EFFECT_MAGIC_Y_OFFSET;
          }
          d.push(m);
        }
      }
    }
    d = this.addMannequinSprites(d, o);
    d.sort(SpriteDataCollector.sortSpriteDataObjects);
    for (let f of d)
      if (
        f.name != null &&
        f.name.length > 0 &&
        f.name.indexOf("tile_cursor_") !== 0 &&
        SpriteDataCollector.isSpriteInViewPort(f, e, t) &&
        (a < 0 || f.objectId !== a)
      ) {
        s.push(this.getSpriteDataObject(f, e, t, o));
        if (!this._firstSpriteZ) {
          this._firstSpriteZ = f.z;
        }
        this._spriteCount++;
      }
    return JSON.stringify(s);
  }
  addMannequinSprites(e, t) {
    let r = [];
    for (let a of e)
      if (a.objectType === "boutique_mannequin1" && a.name.indexOf("mannequin_") === 0) {
        let s = t.getRoomObject(t.activeRoomId, a.objectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
        if (s != null) {
          let o = s.getVisualization()?.getSpriteList() ?? null;
          if (o != null)
            for (let d of o) {
              d.x += a.x + a.width / 2 + SpriteDataCollector.MANNEQUIN_MAGIC_X_OFFSET;
              d.y += a.y + a.height + SpriteDataCollector.MANNEQUIN_MAGIC_Y_OFFSET;
              d.z += a.z;
              r.push(d);
            }
        }
      } else r.push(a);
    return r;
  }
  getRenderingModifiersJson(e) {
    return JSON.stringify({});
  }
  getSpriteDataObject(e, t, r, a) {
    let s = { name: e.name, x: e.x - t.x + r.screenOffsetX, y: e.y - t.y + r.screenOffsetY, z: e.z };
    let o = e.name;
    let d = null;
    if (e.name.indexOf("@") !== -1) {
      let f = e.name.split("@");
      o = f[0];
      d = f[1] ?? null;
    }
    if (d != null && e.objectType) {
      let b =
        ((a.roomContentLoader?.getGraphicAssetCollection(e.objectType) ?? null)?.getPaletteXML(d) ?? null)
          ?.attribute("source")
          .toString() ?? "";
      if (b) {
        s.paletteSourceName = b;
      }
    }
    let c = a.configuration?.getProperty("image.library.url") ?? "";
    o = o.replace("%image.library.url%", c);
    if (o.indexOf("%group.badge.url%") !== -1) {
      let f = a.configuration?.getProperty("group.badge.url") ?? "";
      o = o.replace("%group.badge.url%", "");
      o = f.replace("%imagerdata%", o);
    }
    s.name = o;
    if (e.alpha && String(e.alpha) !== "255") {
      s.alpha = e.alpha;
    }
    if (e.flipH) {
      s.flipH = e.flipH;
    }
    if (e.skew) {
      s.skew = e.skew;
    }
    if (e.frame) {
      s.frame = e.frame;
    }
    if (e.color && e.color.length > 0) {
      s.color = Number(e.color) | 0;
    }
    if (e.blendMode && e.blendMode !== "normal") {
      s.blendMode = e.blendMode;
    }
    if (o.indexOf("http") === 0) {
      s.width = e.width;
      s.height = e.height;
      this.externalImageCount++;
      if (this.externalImageCount > SpriteDataCollector.MAX_EXTERNAL_IMAGE_COUNT) {
        s.name = "box";
      }
    }
    if (e.posture) {
      s.posture = e.posture;
    }
    return s;
  }
  static sortSpriteDataObjects(e, t) {
    return e.z < t.z ? 1 : (e.z > t.z, -1);
  }
  static isSpriteInViewPort(e, t, r) {
    return new FlashRectangle(e.x + r.screenOffsetX, e.y + r.screenOffsetY, e.width, e.height).intersects(t);
  }
  makeBackgroundPlane(e, t, r) {
    let a = SpriteDataCollector.sortQuadPoints(
      new FlashPoint(0, 0),
      new FlashPoint(e.width, 0),
      new FlashPoint(0, e.height),
      new FlashPoint(e.width, e.height),
    );
    let s;
    if (r.length > 0) {
      s = r[0].z;
      if (this._firstSpriteZ) {
        s = Math.max(this._firstSpriteZ, s);
      }
    } else {
      s = this._firstSpriteZ ? this._firstSpriteZ : 0;
    }
    s += this._spriteCount * 1.776104 + r.length * 2.31743;
    let o = new PlaneDrawingData(null, t);
    o.cornerPoints = a;
    o.z = s;
    return o;
  }
  sortRoomPlanes(e, t) {
    let r = new HabboMap();
    let a = 1;
    if (this._firstSpriteZ) {
      a += this._firstSpriteZ;
    }
    for (let d of e) r.add(d.uniqueId, { plane: d, z: a });
    let s = [...t.getPlaneSortableSprites()];
    s.sort((d, c) => d.z - c.z);
    s.reverse();
    let o = [];
    for (let d of s) {
      let c = r.remove(d.sprite?.planeId ?? -1) ?? null;
      if (c != null) {
        c.z = d.z;
        o.push(c);
      }
    }
    return o.concat(r.getValues());
  }
  getRoomPlanes(e, t, r, a) {
    let s = [];
    let d = r.getRoomObject(r.activeRoomId, -1, RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM)?.getVisualization();
    if (d != null) {
      let c = t.geometry;
      let f = this.sortRoomPlanes(d.planes, t);
      let l = Core.instance?.displayObjectContainer_?.stage ?? null;
      let b = l?.stageWidth != null ? l.stageWidth / 2 : 0;
      let _ = l?.stageHeight != null ? l.stageHeight / 2 : 0;
      for (let u of f) {
        let p = u.plane;
        let m = [];
        let v = p.location;
        let w = p.leftSide;
        let I = p.rightSide;
        if (v == null || w == null || I == null) continue;
        let C = v;
        let E = w;
        let R = I;
        let k = Vector3d.sum(C, E);
        let S = Vector3d.sum(C, R);
        let G = k != null ? Vector3d.sum(k, R) : null;
        if (k == null || S == null || G == null) continue;
        let z = c.getScreenPoint(C);
        let Y = c.getScreenPoint(k);
        let X = c.getScreenPoint(S);
        let ee = c.getScreenPoint(G);
        if (z == null || Y == null || X == null || ee == null) continue;
        m.push(z, Y, X, ee);
        let te = 0;
        let oe = 0;
        for (let le of m) {
          le.offset(b, _);
          le.offset(t.screenOffsetX, t.screenOffsetY);
          le.offset(-e.x, -e.y);
          if (le.x < 0) {
            te--;
          } else {
            if (le.x >= e.width) {
              te++;
            }
          }
          if (le.y < 0) {
            oe--;
          } else {
            if (le.y >= e.height) {
              oe++;
            }
          }
        }
        if (Math.abs(te) === 4 || Math.abs(oe) === 4) continue;
        let He = SpriteDataCollector.sortQuadPoints(z, Y, X, ee);
        for (let le of p.getDrawingDatas(c)) {
          le.cornerPoints = He;
          le.z = u.z;
          s.push(le);
        }
      }
      s.unshift(this.makeBackgroundPlane(e, a, s));
    }
    return s;
  }
  static sortQuadPoints(e, t, r, a) {
    let s = [e, t, r, a];
    if (e.x === t.x) {
      s[1] = r;
      s[2] = t;
    } else {
      if (e.x === r.x) {
        s[1] = t;
        s[2] = r;
      } else {
        if ((t.x < e.x && t.y > e.y) || (t.x > e.x && t.y < e.y)) {
          s[1] = r;
          s[2] = t;
        } else {
          s[1] = t;
          s[2] = r;
        }
      }
    }
    s[3] = a;
    if (s[0].x < s[1].x) {
      [s[0], s[1]] = [s[1], s[0]];
      [s[2], s[3]] = [s[3], s[2]];
    }
    if (s[0].y < s[2].y) {
      [s[0], s[2]] = [s[2], s[0]];
      [s[1], s[3]] = [s[3], s[1]];
    }
    return s;
  }
};
