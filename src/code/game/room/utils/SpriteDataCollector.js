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
  getFurniData(e, roomRenderingCanvas, roomEngine, a) {
    let s = [];
    let o = roomEngine;
    let d = roomRenderingCanvas.getSortableSpriteList();
    let roomObjects = o.getRoomObjects?.(roomEngine.activeRoomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? [];
    for (let f of roomObjects) {
      if (f.getId() === a) continue;
      let spriteList = f.getVisualization()?.getSpriteList() ?? null;
      if (spriteList == null) continue;
      let _ = 0;
      let u = 0;
      for (let m of d)
        if (m.name === `avatar_${f.getId()}`) {
          _ = m.z;
          u = (m.y + m.height - roomRenderingCanvas.geometry.scale / 4) | 0;
          break;
        }
      let roomObjectScreenLocation = roomEngine.getRoomObjectScreenLocation(
        roomEngine.activeRoomId,
        f.getId(),
        RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
        roomRenderingCanvas.getId(),
      );
      if (roomObjectScreenLocation != null) {
        if (u === 0) {
          u = roomObjectScreenLocation.y | 0;
        }
        for (let m of spriteList) {
          m.x += roomObjectScreenLocation.x - roomRenderingCanvas.screenOffsetX;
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
        SpriteDataCollector.isSpriteInViewPort(f, e, roomRenderingCanvas) &&
        (a < 0 || f.objectId !== a)
      ) {
        s.push(this.getSpriteDataObject(f, e, roomRenderingCanvas, o));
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
        let roomObject = t.getRoomObject(t.activeRoomId, a.objectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
        if (roomObject != null) {
          let spriteList = roomObject.getVisualization()?.getSpriteList() ?? null;
          if (spriteList != null)
            for (let d of spriteList) {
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
  getSpriteDataObject(roomObjectSpriteData, t, roomRenderingCanvas, roomEngine) {
    let s = {
      name: roomObjectSpriteData.name,
      x: roomObjectSpriteData.x - t.x + roomRenderingCanvas.screenOffsetX,
      y: roomObjectSpriteData.y - t.y + roomRenderingCanvas.screenOffsetY,
      z: roomObjectSpriteData.z,
    };
    let o = roomObjectSpriteData.name;
    let d = null;
    if (roomObjectSpriteData.name.indexOf("@") !== -1) {
      let f = roomObjectSpriteData.name.split("@");
      o = f[0];
      d = f[1] ?? null;
    }
    if (d != null && roomObjectSpriteData.objectType) {
      let b =
        (
          (
            roomEngine.roomContentLoader?.getGraphicAssetCollection(roomObjectSpriteData.objectType) ?? null
          )?.getPaletteXML(d) ?? null
        )
          ?.attribute("source")
          .toString() ?? "";
      if (b) {
        s.paletteSourceName = b;
      }
    }
    let property = roomEngine.configuration?.getProperty("image.library.url") ?? "";
    o = o.replace("%image.library.url%", property);
    if (o.indexOf("%group.badge.url%") !== -1) {
      let property = roomEngine.configuration?.getProperty("group.badge.url") ?? "";
      o = o.replace("%group.badge.url%", "");
      o = property.replace("%imagerdata%", o);
    }
    s.name = o;
    if (roomObjectSpriteData.alpha && String(roomObjectSpriteData.alpha) !== "255") {
      s.alpha = roomObjectSpriteData.alpha;
    }
    if (roomObjectSpriteData.flipH) {
      s.flipH = roomObjectSpriteData.flipH;
    }
    if (roomObjectSpriteData.skew) {
      s.skew = roomObjectSpriteData.skew;
    }
    if (roomObjectSpriteData.frame) {
      s.frame = roomObjectSpriteData.frame;
    }
    if (roomObjectSpriteData.color && roomObjectSpriteData.color.length > 0) {
      s.color = Number(roomObjectSpriteData.color) | 0;
    }
    if (roomObjectSpriteData.blendMode && roomObjectSpriteData.blendMode !== "normal") {
      s.blendMode = roomObjectSpriteData.blendMode;
    }
    if (o.indexOf("http") === 0) {
      s.width = roomObjectSpriteData.width;
      s.height = roomObjectSpriteData.height;
      this.externalImageCount++;
      if (this.externalImageCount > SpriteDataCollector.MAX_EXTERNAL_IMAGE_COUNT) {
        s.name = "box";
      }
    }
    if (roomObjectSpriteData.posture) {
      s.posture = roomObjectSpriteData.posture;
    }
    return s;
  }
  static sortSpriteDataObjects(e, t) {
    return e.z < t.z ? 1 : (e.z > t.z, -1);
  }
  static isSpriteInViewPort(roomObjectSpriteData, t, roomRenderingCanvas) {
    return new FlashRectangle(
      roomObjectSpriteData.x + roomRenderingCanvas.screenOffsetX,
      roomObjectSpriteData.y + roomRenderingCanvas.screenOffsetY,
      roomObjectSpriteData.width,
      roomObjectSpriteData.height,
    ).intersects(t);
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
    let planeDrawingData = new PlaneDrawingData(null, t);
    planeDrawingData.cornerPoints = a;
    planeDrawingData.z = s;
    return planeDrawingData;
  }
  sortRoomPlanes(e, t) {
    let habboMap = new HabboMap();
    let a = 1;
    if (this._firstSpriteZ) {
      a += this._firstSpriteZ;
    }
    for (let d of e) habboMap.add(d.uniqueId, { plane: d, z: a });
    let s = [...t.getPlaneSortableSprites()];
    s.sort((d, c) => d.z - c.z);
    s.reverse();
    let o = [];
    for (let d of s) {
      let c = habboMap.remove(d.sprite?.planeId ?? -1) ?? null;
      if (c != null) {
        c.z = d.z;
        o.push(c);
      }
    }
    return o.concat(habboMap.getValues());
  }
  getRoomPlanes(e, roomRenderingCanvas, roomEngine, a) {
    let s = [];
    let visualization = roomEngine
      .getRoomObject(roomEngine.activeRoomId, -1, RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM)
      ?.getVisualization();
    if (visualization != null) {
      let geometry = roomRenderingCanvas.geometry;
      let f = this.sortRoomPlanes(visualization.planes, roomRenderingCanvas);
      let stage = Core.instance?.displayObjectContainer_?.stage ?? null;
      let b = stage?.stageWidth != null ? stage.stageWidth / 2 : 0;
      let _ = stage?.stageHeight != null ? stage.stageHeight / 2 : 0;
      for (let u of f) {
        let plane = u.plane;
        let m = [];
        let location = plane.location;
        let leftSide = plane.leftSide;
        let rightSide = plane.rightSide;
        if (location == null || leftSide == null || rightSide == null) continue;
        let C = location;
        let W = leftSide;
        let T = rightSide;
        let k = Vector3d.sum(C, W);
        let S = Vector3d.sum(C, T);
        let V = k != null ? Vector3d.sum(k, T) : null;
        if (k == null || S == null || V == null) continue;
        let screenPoint = geometry.getScreenPoint(C);
        let screenPoint2 = geometry.getScreenPoint(k);
        let screenPoint3 = geometry.getScreenPoint(S);
        let te = geometry.getScreenPoint(V);
        if (screenPoint == null || screenPoint2 == null || screenPoint3 == null || te == null) continue;
        m.push(screenPoint, screenPoint2, screenPoint3, te);
        let J = 0;
        let ce = 0;
        for (let me of m) {
          me.offset(b, _);
          me.offset(roomRenderingCanvas.screenOffsetX, roomRenderingCanvas.screenOffsetY);
          me.offset(-e.x, -e.y);
          if (me.x < 0) {
            J--;
          } else {
            if (me.x >= e.width) {
              J++;
            }
          }
          if (me.y < 0) {
            ce--;
          } else {
            if (me.y >= e.height) {
              ce++;
            }
          }
        }
        if (Math.abs(J) === 4 || Math.abs(ce) === 4) continue;
        let Ue = SpriteDataCollector.sortQuadPoints(screenPoint, screenPoint2, screenPoint3, te);
        for (let me of plane.getDrawingDatas(geometry)) {
          me.cornerPoints = Ue;
          me.z = u.z;
          s.push(me);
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
