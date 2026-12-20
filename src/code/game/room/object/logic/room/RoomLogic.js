var RoomLogic = class extends ObjectLogicBase {
  static {
    __name(this, "RoomLogic");
  }
  _planeParser = new RoomPlaneParser();
  _bitmapMaskParser = new RoomPlaneBitmapMaskParser();
  _backgroundColorTransitioner = new ColorTransitioner();
  _floorHolesChanged = false;
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [
      RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_MOVE,
      RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_CLICK,
    ]);
  }
  dispose() {
    super.dispose();
    this._planeParser?.dispose();
    this._planeParser = null;
    this._bitmapMaskParser?.dispose();
    this._bitmapMaskParser = null;
    this._backgroundColorTransitioner = null;
  }
  initialize(xml) {
    if (xml == null || this.object == null || this._planeParser == null || !this._planeParser.initializeFromXML(xml))
      return;
    let model = this.object.getModel();
    if (model != null) {
      model.setString(RoomObjectVariableEnum.ROOM_PLANE_XML, xml.toString());
      model.setNumber(RoomObjectVariableEnum.ROOM_BACKGROUND_COLOR, 16777215);
      model.setNumber(RoomObjectVariableEnum.ROOM_FLOOR_VISIBILITY, 1);
      model.setNumber(RoomObjectVariableEnum.ROOM_WALL_VISIBILITY, 1);
      model.setNumber(RoomObjectVariableEnum.ROOM_LANDSCAPE_VISIBILITY, 1);
    }
  }
  update(time) {
    super.update(time);
    this.updateBackgroundColor(time);
    if (this._floorHolesChanged && this.object != null && this._planeParser != null) {
      let model = this.object.getModel();
      if (model != null) {
        let xml = this._planeParser.getXML();
        model.setString(RoomObjectVariableEnum.ROOM_PLANE_XML, xml.toString());
        model.setNumber(RoomObjectVariableEnum.ROOM_FLOOR_HOLE_UPDATE_TIME, time);
        this._planeParser.initializeFromXML(xml);
      }
      this._floorHolesChanged = false;
    }
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    if (roomObjectUpdateMessage == null || this.object == null) return;
    let model = this.object.getModel();
    if (model != null) {
      if (roomObjectUpdateMessage instanceof RoomObjectRoomUpdateMessage) {
        this.updatePlaneTypes(roomObjectUpdateMessage, model);
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectRoomMaskUpdateMessage) {
        this.updatePlaneMasks(roomObjectUpdateMessage, model);
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectRoomPlaneVisibilityUpdateMessage) {
        this.updatePlaneVisibilities(roomObjectUpdateMessage, model);
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectRoomPlanePropertyUpdateMessage) {
        this.updatePlaneProperties(roomObjectUpdateMessage, model);
        return;
      }
      if (roomObjectUpdateMessage instanceof RoomObjectRoomFloorHoleUpdateMessage) {
        this.updateFloorHoles(roomObjectUpdateMessage);
      }
      if (roomObjectUpdateMessage instanceof RoomObjectRoomColorUpdateMessage) {
        this.updateColors(roomObjectUpdateMessage, model);
      }
    }
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (roomGeometry == null || roomSpriteMouseEvent == null || this.object == null || this._planeParser == null)
      return;
    let model = this.object.getModel();
    if (model == null) return;
    let planeIndex = 0;
    let spriteTag = roomSpriteMouseEvent.spriteTag;
    if (spriteTag != null && spriteTag.indexOf("@") >= 0) {
      planeIndex = Number.parseInt(spriteTag.slice(spriteTag.indexOf("@") + 1), 10);
    }
    if (planeIndex < 1 || planeIndex > this._planeParser.planeCount) {
      if (roomSpriteMouseEvent.type === FlashMouseEvent.ROLL_OUT) {
        model.setNumber(RoomObjectVariableEnum.ROOM_SELECTED_PLANE, 0);
      }
      return;
    }
    planeIndex -= 1;
    let planeLocation = this._planeParser.getPlaneLocation(planeIndex);
    let planeLeftSide = this._planeParser.getPlaneLeftSide(planeIndex);
    let planeRightSide = this._planeParser.getPlaneRightSide(planeIndex);
    let planeNormalDirection = this._planeParser.getPlaneNormalDirection(planeIndex);
    let planeType = this._planeParser.getPlaneType(planeIndex);
    if (planeLocation == null || planeLeftSide == null || planeRightSide == null || planeNormalDirection == null)
      return;
    let length = planeLeftSide.length;
    let rightSideLength = planeRightSide.length;
    if (length === 0 || rightSideLength === 0) return;
    let planePosition = roomGeometry.getPlanePosition(
      new FlashPoint(roomSpriteMouseEvent.screenX, roomSpriteMouseEvent.screenY),
      planeLocation,
      planeLeftSide,
      planeRightSide,
    );
    if (planePosition == null) {
      model.setNumber(RoomObjectVariableEnum.ROOM_SELECTED_PLANE, 0);
      return;
    }
    let worldLocation = Vector3d.product(planeLeftSide, planePosition.x / length) ?? new Vector3d();
    let rightSideOffset = Vector3d.product(planeRightSide, planePosition.y / rightSideLength);
    if (rightSideOffset == null) {
      model.setNumber(RoomObjectVariableEnum.ROOM_SELECTED_PLANE, 0);
      return;
    }
    worldLocation.add(rightSideOffset);
    worldLocation.add(planeLocation);
    if (planePosition.x >= 0 && planePosition.x < length && planePosition.y >= 0 && planePosition.y < rightSideLength) {
      model.setNumber(RoomObjectVariableEnum.ROOM_SELECTED_X, worldLocation.x);
      model.setNumber(RoomObjectVariableEnum.ROOM_SELECTED_Y, worldLocation.y);
      model.setNumber(RoomObjectVariableEnum.ROOM_SELECTED_Z, worldLocation.z);
      model.setNumber(RoomObjectVariableEnum.ROOM_SELECTED_PLANE, planeIndex + 1);
    } else {
      model.setNumber(RoomObjectVariableEnum.ROOM_SELECTED_PLANE, 0);
      return;
    }
    if (this.eventDispatcher == null) return;
    let mouseEventType = "";
    if (
      roomSpriteMouseEvent.type === FlashMouseEvent.MOUSE_MOVE ||
      roomSpriteMouseEvent.type === FlashMouseEvent.ROLL_OVER
    )
      mouseEventType = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_MOVE;
    else if (roomSpriteMouseEvent.type === FlashMouseEvent.CLICK)
      mouseEventType = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_CLICK;
    else if (roomSpriteMouseEvent.type === FlashMouseEvent.MOUSE_DOWN)
      mouseEventType = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_DOWN;
    else return;
    if (planeType === RoomPlaneData.PLANE_FLOOR) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectTileMouseEvent(
          mouseEventType,
          this.object,
          roomSpriteMouseEvent.eventId,
          worldLocation.x,
          worldLocation.y,
          worldLocation.z,
          roomSpriteMouseEvent.altKey,
          roomSpriteMouseEvent.ctrlKey,
          roomSpriteMouseEvent.shiftKey,
        ),
      );
      return;
    }
    if (planeType === RoomPlaneData.PLANE_WALL || planeType === RoomPlaneData.PLANE_LANDSCAPE) {
      let wallDirection = planeNormalDirection.x + 90;
      if (wallDirection > 360) {
        wallDirection -= 360;
      }
      let wallX = (planeLeftSide.length * planePosition.x) / length;
      let wallY = (planeRightSide.length * planePosition.y) / rightSideLength;
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWallMouseEvent(
          mouseEventType,
          this.object,
          roomSpriteMouseEvent.eventId,
          planeLocation,
          planeLeftSide,
          planeRightSide,
          wallX,
          wallY,
          wallDirection,
        ),
      );
    }
  }
  updateBackgroundColor(time) {
    if (!(this.object == null || this._backgroundColorTransitioner == null)) {
      if (this._backgroundColorTransitioner.updateColor(time)) {
        this.object
          .getModel()
          ?.setNumber(RoomObjectVariableEnum.ROOM_BACKGROUND_COLOR, this._backgroundColorTransitioner.color);
      }
    }
  }
  updatePlaneTypes(roomObjectRoomUpdateMessage, roomObjectModelController) {
    switch (roomObjectRoomUpdateMessage.type) {
      case RoomObjectRoomUpdateMessage.ROOM_FLOOR_UPDATE:
        roomObjectModelController.setString(RoomObjectVariableEnum.ROOM_FLOOR_TYPE, roomObjectRoomUpdateMessage.value);
        break;
      case RoomObjectRoomUpdateMessage.ROOM_WALL_UPDATE:
        roomObjectModelController.setString(RoomObjectVariableEnum.ROOM_WALL_TYPE, roomObjectRoomUpdateMessage.value);
        break;
      case RoomObjectRoomUpdateMessage.ROOM_LANDSCAPE_UPDATE:
        roomObjectModelController.setString(
          RoomObjectVariableEnum.ROOM_LANDSCAPE_TYPE,
          roomObjectRoomUpdateMessage.value,
        );
        break;
    }
  }
  updatePlaneMasks(roomObjectRoomMaskUpdateMessage, roomObjectModelController) {
    if (this._bitmapMaskParser == null) return;
    let maskChanged = false;
    switch (roomObjectRoomMaskUpdateMessage.type) {
      case RoomObjectRoomMaskUpdateMessage.ADD_MASK: {
        let maskCategory =
          roomObjectRoomMaskUpdateMessage.maskCategory === RoomObjectRoomMaskUpdateMessage.MASK_CATEGORY_HOLE
            ? RoomPlaneBitmapMaskData.MASK_CATEGORY_HOLE
            : RoomPlaneBitmapMaskData.MASK_CATEGORY_WINDOW;
        maskChanged = this._bitmapMaskParser.addMask(
          roomObjectRoomMaskUpdateMessage.maskId,
          roomObjectRoomMaskUpdateMessage.maskType,
          roomObjectRoomMaskUpdateMessage.maskLocation,
          maskCategory,
        );
        break;
      }
      case RoomObjectRoomMaskUpdateMessage.REMOVE_MASK:
        maskChanged = this._bitmapMaskParser.removeMask(roomObjectRoomMaskUpdateMessage.maskId);
        break;
    }
    if (maskChanged) {
      let maskXml = this._bitmapMaskParser.getXML().toXMLString();
      roomObjectModelController.setString(RoomObjectVariableEnum.ROOM_PLANE_MASK_XML, maskXml);
    }
  }
  updatePlaneVisibilities(roomObjectRoomPlaneVisibilityUpdateMessage, roomObjectModelController) {
    let visibility = roomObjectRoomPlaneVisibilityUpdateMessage.visible ? 1 : 0;
    switch (roomObjectRoomPlaneVisibilityUpdateMessage.type) {
      case RoomObjectRoomPlaneVisibilityUpdateMessage.FLOOR_VISIBILITY:
        roomObjectModelController.setNumber(RoomObjectVariableEnum.ROOM_FLOOR_VISIBILITY, visibility);
        break;
      case RoomObjectRoomPlaneVisibilityUpdateMessage.WALL_VISIBILITY:
        roomObjectModelController.setNumber(RoomObjectVariableEnum.ROOM_WALL_VISIBILITY, visibility);
        roomObjectModelController.setNumber(RoomObjectVariableEnum.ROOM_LANDSCAPE_VISIBILITY, visibility);
        break;
    }
  }
  updatePlaneProperties(roomObjectRoomPlanePropertyUpdateMessage, roomObjectModelController) {
    switch (roomObjectRoomPlanePropertyUpdateMessage.type) {
      case RoomObjectRoomPlanePropertyUpdateMessage.FLOOR_THICKNESS:
        roomObjectModelController.setNumber(
          RoomObjectVariableEnum.ROOM_FLOOR_THICKNESS_MULTIPLIER,
          roomObjectRoomPlanePropertyUpdateMessage.value,
        );
        break;
      case RoomObjectRoomPlanePropertyUpdateMessage.WALL_THICKNESS:
        roomObjectModelController.setNumber(
          RoomObjectVariableEnum.ROOM_WALL_THICKNESS_MULTIPLIER,
          roomObjectRoomPlanePropertyUpdateMessage.value,
        );
        break;
    }
  }
  updateFloorHoles(floorHoleMessage) {
    if (this._planeParser != null)
      switch (floorHoleMessage.type) {
        case RoomObjectRoomFloorHoleUpdateMessage.ADD_HOLE:
          this._planeParser.addFloorHole(
            floorHoleMessage.id,
            floorHoleMessage.x,
            floorHoleMessage.y,
            floorHoleMessage.width,
            floorHoleMessage.height,
            floorHoleMessage.invert,
          );
          this._floorHolesChanged = true;
          break;
        case RoomObjectRoomFloorHoleUpdateMessage.REMOVE_HOLE:
          this._planeParser.removeFloorHole(floorHoleMessage.id);
          this._floorHolesChanged = true;
          break;
      }
  }
  updateColors(roomObjectRoomColorUpdateMessage, roomObjectModelController) {
    roomObjectModelController.setNumber(
      RoomObjectVariableEnum.ROOM_COLORIZE_BG_ONLY,
      Number(roomObjectRoomColorUpdateMessage.bgOnly),
    );
    let color = roomObjectRoomColorUpdateMessage.bgOnly ? roomObjectRoomColorUpdateMessage.color : 16777215;
    let light = roomObjectRoomColorUpdateMessage.bgOnly ? roomObjectRoomColorUpdateMessage.light : 255;
    this._backgroundColorTransitioner?.startTransition(color, light, getTimer());
  }
};
