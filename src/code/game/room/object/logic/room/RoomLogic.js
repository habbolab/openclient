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
  initialize(e) {
    if (e == null || this.object == null || this._planeParser == null || !this._planeParser.initializeFromXML(e))
      return;
    let model = this.object.getModel();
    if (model != null) {
      model.setString(RoomObjectVariableEnum.ROOM_PLANE_XML, e.toString());
      model.setNumber(RoomObjectVariableEnum.ROOM_BACKGROUND_COLOR, 16777215);
      model.setNumber(RoomObjectVariableEnum.ROOM_FLOOR_VISIBILITY, 1);
      model.setNumber(RoomObjectVariableEnum.ROOM_WALL_VISIBILITY, 1);
      model.setNumber(RoomObjectVariableEnum.ROOM_LANDSCAPE_VISIBILITY, 1);
    }
  }
  update(e) {
    super.update(e);
    this.updateBackgroundColor(e);
    if (this._floorHolesChanged && this.object != null && this._planeParser != null) {
      let model = this.object.getModel();
      if (model != null) {
        let xml = this._planeParser.getXML();
        model.setString(RoomObjectVariableEnum.ROOM_PLANE_XML, xml.toString());
        model.setNumber(RoomObjectVariableEnum.ROOM_FLOOR_HOLE_UPDATE_TIME, e);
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
    let a = 0;
    let spriteTag = roomSpriteMouseEvent.spriteTag;
    if (spriteTag != null && spriteTag.indexOf("@") >= 0) {
      a = Number.parseInt(spriteTag.slice(spriteTag.indexOf("@") + 1), 10);
    }
    if (a < 1 || a > this._planeParser.planeCount) {
      if (roomSpriteMouseEvent.type === FlashMouseEvent.ROLL_OUT) {
        model.setNumber(RoomObjectVariableEnum.ROOM_SELECTED_PLANE, 0);
      }
      return;
    }
    a -= 1;
    let planeLocation = this._planeParser.getPlaneLocation(a);
    let planeLeftSide = this._planeParser.getPlaneLeftSide(a);
    let planeRightSide = this._planeParser.getPlaneRightSide(a);
    let planeNormalDirection = this._planeParser.getPlaneNormalDirection(a);
    let planeType = this._planeParser.getPlaneType(a);
    if (planeLocation == null || planeLeftSide == null || planeRightSide == null || planeNormalDirection == null)
      return;
    let length = planeLeftSide.length;
    let length2 = planeRightSide.length;
    if (length === 0 || length2 === 0) return;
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
    let p = Vector3d.product(planeLeftSide, planePosition.x / length) ?? new Vector3d();
    let m = Vector3d.product(planeRightSide, planePosition.y / length2);
    if (m == null) {
      model.setNumber(RoomObjectVariableEnum.ROOM_SELECTED_PLANE, 0);
      return;
    }
    p.add(m);
    p.add(planeLocation);
    if (planePosition.x >= 0 && planePosition.x < length && planePosition.y >= 0 && planePosition.y < length2) {
      model.setNumber(RoomObjectVariableEnum.ROOM_SELECTED_X, p.x);
      model.setNumber(RoomObjectVariableEnum.ROOM_SELECTED_Y, p.y);
      model.setNumber(RoomObjectVariableEnum.ROOM_SELECTED_Z, p.z);
      model.setNumber(RoomObjectVariableEnum.ROOM_SELECTED_PLANE, a + 1);
    } else {
      model.setNumber(RoomObjectVariableEnum.ROOM_SELECTED_PLANE, 0);
      return;
    }
    if (this.eventDispatcher == null) return;
    let v = "";
    if (
      roomSpriteMouseEvent.type === FlashMouseEvent.MOUSE_MOVE ||
      roomSpriteMouseEvent.type === FlashMouseEvent.ROLL_OVER
    )
      v = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_MOVE;
    else if (roomSpriteMouseEvent.type === FlashMouseEvent.CLICK) v = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_CLICK;
    else if (roomSpriteMouseEvent.type === FlashMouseEvent.MOUSE_DOWN) v = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_DOWN;
    else return;
    if (planeType === RoomPlaneData.PLANE_FLOOR) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectTileMouseEvent(
          v,
          this.object,
          roomSpriteMouseEvent.eventId,
          p.x,
          p.y,
          p.z,
          roomSpriteMouseEvent.altKey,
          roomSpriteMouseEvent.ctrlKey,
          roomSpriteMouseEvent.shiftKey,
        ),
      );
      return;
    }
    if (planeType === RoomPlaneData.PLANE_WALL || planeType === RoomPlaneData.PLANE_LANDSCAPE) {
      let w = planeNormalDirection.x + 90;
      if (w > 360) {
        w -= 360;
      }
      let I = (planeLeftSide.length * planePosition.x) / length;
      let C = (planeRightSide.length * planePosition.y) / length2;
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWallMouseEvent(
          v,
          this.object,
          roomSpriteMouseEvent.eventId,
          planeLocation,
          planeLeftSide,
          planeRightSide,
          I,
          C,
          w,
        ),
      );
    }
  }
  updateBackgroundColor(e) {
    if (!(this.object == null || this._backgroundColorTransitioner == null)) {
      if (this._backgroundColorTransitioner.updateColor(e)) {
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
    let r = false;
    switch (roomObjectRoomMaskUpdateMessage.type) {
      case RoomObjectRoomMaskUpdateMessage.ADD_MASK: {
        let a =
          roomObjectRoomMaskUpdateMessage.maskCategory === RoomObjectRoomMaskUpdateMessage.MASK_CATEGORY_HOLE
            ? RoomPlaneBitmapMaskData.MASK_CATEGORY_HOLE
            : RoomPlaneBitmapMaskData.MASK_CATEGORY_WINDOW;
        r = this._bitmapMaskParser.addMask(
          roomObjectRoomMaskUpdateMessage.maskId,
          roomObjectRoomMaskUpdateMessage.maskType,
          roomObjectRoomMaskUpdateMessage.maskLocation,
          a,
        );
        break;
      }
      case RoomObjectRoomMaskUpdateMessage.REMOVE_MASK:
        r = this._bitmapMaskParser.removeMask(roomObjectRoomMaskUpdateMessage.maskId);
        break;
    }
    if (r) {
      let a = this._bitmapMaskParser.getXML().toXMLString();
      roomObjectModelController.setString(RoomObjectVariableEnum.ROOM_PLANE_MASK_XML, a);
    }
  }
  updatePlaneVisibilities(roomObjectRoomPlaneVisibilityUpdateMessage, roomObjectModelController) {
    let r = roomObjectRoomPlaneVisibilityUpdateMessage.visible ? 1 : 0;
    switch (roomObjectRoomPlaneVisibilityUpdateMessage.type) {
      case RoomObjectRoomPlaneVisibilityUpdateMessage.FLOOR_VISIBILITY:
        roomObjectModelController.setNumber(RoomObjectVariableEnum.ROOM_FLOOR_VISIBILITY, r);
        break;
      case RoomObjectRoomPlaneVisibilityUpdateMessage.WALL_VISIBILITY:
        roomObjectModelController.setNumber(RoomObjectVariableEnum.ROOM_WALL_VISIBILITY, r);
        roomObjectModelController.setNumber(RoomObjectVariableEnum.ROOM_LANDSCAPE_VISIBILITY, r);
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
  updateFloorHoles(e) {
    if (this._planeParser != null)
      switch (e.type) {
        case RoomObjectRoomFloorHoleUpdateMessage.ADD_HOLE:
          this._planeParser.addFloorHole(e.id, e.x, e.y, e.width, e.height, e.invert);
          this._floorHolesChanged = true;
          break;
        case RoomObjectRoomFloorHoleUpdateMessage.REMOVE_HOLE:
          this._planeParser.removeFloorHole(e.id);
          this._floorHolesChanged = true;
          break;
      }
  }
  updateColors(roomObjectRoomColorUpdateMessage, roomObjectModelController) {
    roomObjectModelController.setNumber(
      RoomObjectVariableEnum.ROOM_COLORIZE_BG_ONLY,
      Number(roomObjectRoomColorUpdateMessage.bgOnly),
    );
    let r = roomObjectRoomColorUpdateMessage.bgOnly ? roomObjectRoomColorUpdateMessage.color : 16777215;
    let a = roomObjectRoomColorUpdateMessage.bgOnly ? roomObjectRoomColorUpdateMessage.light : 255;
    this._backgroundColorTransitioner?.startTransition(r, a, getTimer());
  }
};
