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
  getFurniData(viewPort, roomRenderingCanvas, roomEngine, excludedObjectId) {
    let spriteDataObjects = [];
    let o = roomEngine;
    let sortableSprites = roomRenderingCanvas.getSortableSpriteList();
    let roomObjects = o.getRoomObjects?.(roomEngine.activeRoomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? [];
    for (let f of roomObjects) {
      if (f.getId() === excludedObjectId) continue;
      let spriteList = f.getVisualization()?.getSpriteList() ?? null;
      if (spriteList == null) continue;
      let avatarZ = 0;
      let avatarY = 0;
      for (let m of sortableSprites)
        if (m.name === `avatar_${f.getId()}`) {
          avatarZ = m.z;
          avatarY = (m.y + m.height - roomRenderingCanvas.geometry.scale / 4) | 0;
          break;
        }
      let roomObjectScreenLocation = roomEngine.getRoomObjectScreenLocation(
        roomEngine.activeRoomId,
        f.getId(),
        RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
        roomRenderingCanvas.getId(),
      );
      if (roomObjectScreenLocation != null) {
        if (avatarY === 0) {
          avatarY = roomObjectScreenLocation.y | 0;
        }
        for (let m of spriteList) {
          m.x += roomObjectScreenLocation.x - roomRenderingCanvas.screenOffsetX;
          m.y += avatarY;
          m.z += avatarZ;
          if (m.name.indexOf("h_std_fx29_") === 0 || m.name.indexOf("h_std_fx185_") === 0) {
            m.y += SpriteDataCollector.AVATAR_WATER_EFFECT_MAGIC_Y_OFFSET;
          }
          sortableSprites.push(m);
        }
      }
    }
    sortableSprites = this.addMannequinSprites(sortableSprites, o);
    sortableSprites.sort(SpriteDataCollector.sortSpriteDataObjects);
    for (let f of sortableSprites)
      if (
        f.name != null &&
        f.name.length > 0 &&
        f.name.indexOf("tile_cursor_") !== 0 &&
        SpriteDataCollector.isSpriteInViewPort(f, viewPort, roomRenderingCanvas) &&
        (excludedObjectId < 0 || f.objectId !== excludedObjectId)
      ) {
        spriteDataObjects.push(this.getSpriteDataObject(f, viewPort, roomRenderingCanvas, o));
        if (!this._firstSpriteZ) {
          this._firstSpriteZ = f.z;
        }
        this._spriteCount++;
      }
    return JSON.stringify(spriteDataObjects);
  }
  addMannequinSprites(sprites, roomEngine) {
    let resultSprites = [];
    for (let sprite of sprites)
      if (sprite.objectType === "boutique_mannequin1" && sprite.name.indexOf("mannequin_") === 0) {
        let roomObject = roomEngine.getRoomObject(
          roomEngine.activeRoomId,
          sprite.objectId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
        );
        if (roomObject != null) {
          let spriteList = roomObject.getVisualization()?.getSpriteList() ?? null;
          if (spriteList != null)
            for (let mannequinSprite of spriteList) {
              mannequinSprite.x += sprite.x + sprite.width / 2 + SpriteDataCollector.MANNEQUIN_MAGIC_X_OFFSET;
              mannequinSprite.y += sprite.y + sprite.height + SpriteDataCollector.MANNEQUIN_MAGIC_Y_OFFSET;
              mannequinSprite.z += sprite.z;
              resultSprites.push(mannequinSprite);
            }
        }
      } else resultSprites.push(sprite);
    return resultSprites;
  }
  getRenderingModifiersJson(e) {
    return JSON.stringify({});
  }
  getSpriteDataObject(roomObjectSpriteData, viewPort, roomRenderingCanvas, roomEngine) {
    let spriteData = {
      name: roomObjectSpriteData.name,
      x: roomObjectSpriteData.x - viewPort.x + roomRenderingCanvas.screenOffsetX,
      y: roomObjectSpriteData.y - viewPort.y + roomRenderingCanvas.screenOffsetY,
      z: roomObjectSpriteData.z,
    };
    let spriteName = roomObjectSpriteData.name;
    let paletteName = null;
    if (roomObjectSpriteData.name.indexOf("@") !== -1) {
      let nameParts = roomObjectSpriteData.name.split("@");
      spriteName = nameParts[0];
      paletteName = nameParts[1] ?? null;
    }
    if (paletteName != null && roomObjectSpriteData.objectType) {
      let paletteSource =
        (
          (
            roomEngine.roomContentLoader?.getGraphicAssetCollection(roomObjectSpriteData.objectType) ?? null
          )?.getPaletteXML(paletteName) ?? null
        )
          ?.attribute("source")
          .toString() ?? "";
      if (paletteSource) {
        spriteData.paletteSourceName = paletteSource;
      }
    }
    let property = roomEngine.configuration?.getProperty("image.library.url") ?? "";
    spriteName = spriteName.replace("%image.library.url%", property);
    if (spriteName.indexOf("%group.badge.url%") !== -1) {
      let property = roomEngine.configuration?.getProperty("group.badge.url") ?? "";
      spriteName = spriteName.replace("%group.badge.url%", "");
      spriteName = property.replace("%imagerdata%", spriteName);
    }
    spriteData.name = spriteName;
    if (roomObjectSpriteData.alpha && String(roomObjectSpriteData.alpha) !== "255") {
      spriteData.alpha = roomObjectSpriteData.alpha;
    }
    if (roomObjectSpriteData.flipH) {
      spriteData.flipH = roomObjectSpriteData.flipH;
    }
    if (roomObjectSpriteData.skew) {
      spriteData.skew = roomObjectSpriteData.skew;
    }
    if (roomObjectSpriteData.frame) {
      spriteData.frame = roomObjectSpriteData.frame;
    }
    if (roomObjectSpriteData.color && roomObjectSpriteData.color.length > 0) {
      spriteData.color = Number(roomObjectSpriteData.color) | 0;
    }
    if (roomObjectSpriteData.blendMode && roomObjectSpriteData.blendMode !== "normal") {
      spriteData.blendMode = roomObjectSpriteData.blendMode;
    }
    if (spriteName.indexOf("http") === 0) {
      spriteData.width = roomObjectSpriteData.width;
      spriteData.height = roomObjectSpriteData.height;
      this.externalImageCount++;
      if (this.externalImageCount > SpriteDataCollector.MAX_EXTERNAL_IMAGE_COUNT) {
        spriteData.name = "box";
      }
    }
    if (roomObjectSpriteData.posture) {
      spriteData.posture = roomObjectSpriteData.posture;
    }
    return spriteData;
  }
  static sortSpriteDataObjects(spriteA, spriteB) {
    return spriteA.z < spriteB.z ? 1 : (spriteA.z > spriteB.z, -1);
  }
  static isSpriteInViewPort(roomObjectSpriteData, viewPort, roomRenderingCanvas) {
    return new FlashRectangle(
      roomObjectSpriteData.x + roomRenderingCanvas.screenOffsetX,
      roomObjectSpriteData.y + roomRenderingCanvas.screenOffsetY,
      roomObjectSpriteData.width,
      roomObjectSpriteData.height,
    ).intersects(viewPort);
  }
  makeBackgroundPlane(viewPort, t, planeDrawingDatas) {
    let cornerPoints = SpriteDataCollector.sortQuadPoints(
      new FlashPoint(0, 0),
      new FlashPoint(viewPort.width, 0),
      new FlashPoint(0, viewPort.height),
      new FlashPoint(viewPort.width, viewPort.height),
    );
    let z;
    if (planeDrawingDatas.length > 0) {
      z = planeDrawingDatas[0].z;
      if (this._firstSpriteZ) {
        z = Math.max(this._firstSpriteZ, z);
      }
    } else {
      z = this._firstSpriteZ ? this._firstSpriteZ : 0;
    }
    z += this._spriteCount * 1.776104 + planeDrawingDatas.length * 2.31743;
    let planeDrawingData = new PlaneDrawingData(null, t);
    planeDrawingData.cornerPoints = cornerPoints;
    planeDrawingData.z = z;
    return planeDrawingData;
  }
  sortRoomPlanes(planes, roomRenderingCanvas) {
    let habboMap = new HabboMap();
    let baseZ = 1;
    if (this._firstSpriteZ) {
      baseZ += this._firstSpriteZ;
    }
    for (let d of planes) habboMap.add(d.uniqueId, { plane: d, z: baseZ });
    let sortableSprites = [...roomRenderingCanvas.getPlaneSortableSprites()];
    sortableSprites.sort((d, c) => d.z - c.z);
    sortableSprites.reverse();
    let sortedPlanes = [];
    for (let d of sortableSprites) {
      let planeEntry = habboMap.remove(d.sprite?.planeId ?? -1) ?? null;
      if (planeEntry != null) {
        planeEntry.z = d.z;
        sortedPlanes.push(planeEntry);
      }
    }
    return sortedPlanes.concat(habboMap.getValues());
  }
  getRoomPlanes(viewPort, roomRenderingCanvas, roomEngine, a) {
    let planeDrawingDatas = [];
    let visualization = roomEngine
      .getRoomObject(roomEngine.activeRoomId, -1, RoomObjectCategoryEnum.OBJECT_CATEGORY_ROOM)
      ?.getVisualization();
    if (visualization != null) {
      let geometry = roomRenderingCanvas.geometry;
      let sortedPlanes = this.sortRoomPlanes(visualization.planes, roomRenderingCanvas);
      let stage = Core.instance?.displayObjectContainer_?.stage ?? null;
      let halfStageWidth = stage?.stageWidth != null ? stage.stageWidth / 2 : 0;
      let halfStageHeight = stage?.stageHeight != null ? stage.stageHeight / 2 : 0;
      for (let sortedPlane of sortedPlanes) {
        let plane = sortedPlane.plane;
        let screenPoints = [];
        let location = plane.location;
        let leftSide = plane.leftSide;
        let rightSide = plane.rightSide;
        if (location == null || leftSide == null || rightSide == null) continue;
        let C = location;
        let W = leftSide;
        let T = rightSide;
        let leftCorner = Vector3d.sum(C, W);
        let rightCorner = Vector3d.sum(C, T);
        let oppositeCorner = leftCorner != null ? Vector3d.sum(leftCorner, T) : null;
        if (leftCorner == null || rightCorner == null || oppositeCorner == null) continue;
        let screenPoint = geometry.getScreenPoint(C);
        let screenPoint2 = geometry.getScreenPoint(leftCorner);
        let screenPoint3 = geometry.getScreenPoint(rightCorner);
        let screenPoint4 = geometry.getScreenPoint(oppositeCorner);
        if (screenPoint == null || screenPoint2 == null || screenPoint3 == null || screenPoint4 == null) continue;
        screenPoints.push(screenPoint, screenPoint2, screenPoint3, screenPoint4);
        let horizontalOutside = 0;
        let verticalOutside = 0;
        for (let me of screenPoints) {
          me.offset(halfStageWidth, halfStageHeight);
          me.offset(roomRenderingCanvas.screenOffsetX, roomRenderingCanvas.screenOffsetY);
          me.offset(-viewPort.x, -viewPort.y);
          if (me.x < 0) {
            horizontalOutside--;
          } else {
            if (me.x >= viewPort.width) {
              horizontalOutside++;
            }
          }
          if (me.y < 0) {
            verticalOutside--;
          } else {
            if (me.y >= viewPort.height) {
              verticalOutside++;
            }
          }
        }
        if (Math.abs(horizontalOutside) === 4 || Math.abs(verticalOutside) === 4) continue;
        let sortedCornerPoints = SpriteDataCollector.sortQuadPoints(
          screenPoint,
          screenPoint2,
          screenPoint3,
          screenPoint4,
        );
        for (let me of plane.getDrawingDatas(geometry)) {
          me.cornerPoints = sortedCornerPoints;
          me.z = sortedPlane.z;
          planeDrawingDatas.push(me);
        }
      }
      planeDrawingDatas.unshift(this.makeBackgroundPlane(viewPort, a, planeDrawingDatas));
    }
    return planeDrawingDatas;
  }
  static sortQuadPoints(first, second, third, fourth) {
    let points = [first, second, third, fourth];
    if (first.x === second.x) {
      points[1] = third;
      points[2] = second;
    } else {
      if (first.x === third.x) {
        points[1] = second;
        points[2] = third;
      } else {
        if ((second.x < first.x && second.y > first.y) || (second.x > first.x && second.y < first.y)) {
          points[1] = third;
          points[2] = second;
        } else {
          points[1] = second;
          points[2] = third;
        }
      }
    }
    points[3] = fourth;
    if (points[0].x < points[1].x) {
      [points[0], points[1]] = [points[1], points[0]];
      [points[2], points[3]] = [points[3], points[2]];
    }
    if (points[0].y < points[2].y) {
      [points[0], points[2]] = [points[2], points[0]];
      [points[1], points[3]] = [points[3], points[1]];
    }
    return points;
  }
};
