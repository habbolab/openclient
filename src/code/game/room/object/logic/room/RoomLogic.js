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
    let t = this.object.getModel();
    if (t != null) {
      t.setString(RoomObjectVariableEnum.ROOM_PLANE_XML, e.toString());
      t.setNumber(RoomObjectVariableEnum.ROOM_BACKGROUND_COLOR, 16777215);
      t.setNumber(RoomObjectVariableEnum.ROOM_FLOOR_VISIBILITY, 1);
      t.setNumber(RoomObjectVariableEnum.ROOM_WALL_VISIBILITY, 1);
      t.setNumber(RoomObjectVariableEnum.ROOM_LANDSCAPE_VISIBILITY, 1);
    }
  }
  update(e) {
    super.update(e);
    this.updateBackgroundColor(e);
    if (this._floorHolesChanged && this.object != null && this._planeParser != null) {
      let t = this.object.getModel();
      if (t != null) {
        let r = this._planeParser.getXML();
        t.setString(RoomObjectVariableEnum.ROOM_PLANE_XML, r.toString());
        t.setNumber(RoomObjectVariableEnum.ROOM_FLOOR_HOLE_UPDATE_TIME, e);
        this._planeParser.initializeFromXML(r);
      }
      this._floorHolesChanged = false;
    }
  }
  processUpdateMessage(e) {
    if (e == null || this.object == null) return;
    let t = this.object.getModel();
    if (t != null) {
      if (e instanceof RoomObjectRoomUpdateMessage) {
        this.updatePlaneTypes(e, t);
        return;
      }
      if (e instanceof RoomObjectRoomMaskUpdateMessage) {
        this.updatePlaneMasks(e, t);
        return;
      }
      if (e instanceof RoomObjectRoomPlaneVisibilityUpdateMessage) {
        this.updatePlaneVisibilities(e, t);
        return;
      }
      if (e instanceof RoomObjectRoomPlanePropertyUpdateMessage) {
        this.updatePlaneProperties(e, t);
        return;
      }
      if (e instanceof RoomObjectRoomFloorHoleUpdateMessage) {
        this.updateFloorHoles(e);
      }
      if (e instanceof RoomObjectRoomColorUpdateMessage) {
        this.updateColors(e, t);
      }
    }
  }
  mouseEvent(e, t) {
    if (t == null || e == null || this.object == null || this._planeParser == null) return;
    let r = this.object.getModel();
    if (r == null) return;
    let a = 0;
    let s = e.spriteTag;
    if (s != null && s.indexOf("@") >= 0) {
      a = Number.parseInt(s.slice(s.indexOf("@") + 1), 10);
    }
    if (a < 1 || a > this._planeParser.planeCount) {
      if (e.type === FlashMouseEvent.ROLL_OUT) {
        r.setNumber(RoomObjectVariableEnum.ROOM_SELECTED_PLANE, 0);
      }
      return;
    }
    a -= 1;
    let o = this._planeParser.getPlaneLocation(a);
    let d = this._planeParser.getPlaneLeftSide(a);
    let c = this._planeParser.getPlaneRightSide(a);
    let f = this._planeParser.getPlaneNormalDirection(a);
    let l = this._planeParser.getPlaneType(a);
    if (o == null || d == null || c == null || f == null) return;
    let b = d.length;
    let _ = c.length;
    if (b === 0 || _ === 0) return;
    let u = t.getPlanePosition(new FlashPoint(e.screenX, e.screenY), o, d, c);
    if (u == null) {
      r.setNumber(RoomObjectVariableEnum.ROOM_SELECTED_PLANE, 0);
      return;
    }
    let p = Vector3d.product(d, u.x / b) ?? new Vector3d();
    let m = Vector3d.product(c, u.y / _);
    if (m == null) {
      r.setNumber(RoomObjectVariableEnum.ROOM_SELECTED_PLANE, 0);
      return;
    }
    p.add(m);
    p.add(o);
    if (u.x >= 0 && u.x < b && u.y >= 0 && u.y < _) {
      r.setNumber(RoomObjectVariableEnum.ROOM_SELECTED_X, p.x);
      r.setNumber(RoomObjectVariableEnum.ROOM_SELECTED_Y, p.y);
      r.setNumber(RoomObjectVariableEnum.ROOM_SELECTED_Z, p.z);
      r.setNumber(RoomObjectVariableEnum.ROOM_SELECTED_PLANE, a + 1);
    } else {
      r.setNumber(RoomObjectVariableEnum.ROOM_SELECTED_PLANE, 0);
      return;
    }
    if (this.eventDispatcher == null) return;
    let v = "";
    if (e.type === FlashMouseEvent.MOUSE_MOVE || e.type === FlashMouseEvent.ROLL_OVER)
      v = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_MOVE;
    else if (e.type === FlashMouseEvent.CLICK) v = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_CLICK;
    else if (e.type === FlashMouseEvent.MOUSE_DOWN) v = RoomObjectMouseEvent.ROOM_OBJECT_MOUSE_DOWN;
    else return;
    if (l === RoomPlaneData.PLANE_FLOOR) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectTileMouseEvent(v, this.object, e.eventId, p.x, p.y, p.z, e.altKey, e.ctrlKey, e.shiftKey),
      );
      return;
    }
    if (l === RoomPlaneData.PLANE_WALL || l === RoomPlaneData.PLANE_LANDSCAPE) {
      let w = f.x + 90;
      if (w > 360) {
        w -= 360;
      }
      let I = (d.length * u.x) / b;
      let C = (c.length * u.y) / _;
      this.eventDispatcher?.dispatchEvent?.(new RoomObjectWallMouseEvent(v, this.object, e.eventId, o, d, c, I, C, w));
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
  updatePlaneTypes(e, t) {
    switch (e.type) {
      case RoomObjectRoomUpdateMessage.ROOM_FLOOR_UPDATE:
        t.setString(RoomObjectVariableEnum.ROOM_FLOOR_TYPE, e.value);
        break;
      case RoomObjectRoomUpdateMessage.ROOM_WALL_UPDATE:
        t.setString(RoomObjectVariableEnum.ROOM_WALL_TYPE, e.value);
        break;
      case RoomObjectRoomUpdateMessage.ROOM_LANDSCAPE_UPDATE:
        t.setString(RoomObjectVariableEnum.ROOM_LANDSCAPE_TYPE, e.value);
        break;
    }
  }
  updatePlaneMasks(e, t) {
    if (this._bitmapMaskParser == null) return;
    let r = false;
    switch (e.type) {
      case RoomObjectRoomMaskUpdateMessage.ADD_MASK: {
        let a =
          e.maskCategory === RoomObjectRoomMaskUpdateMessage.MASK_CATEGORY_HOLE
            ? RoomPlaneBitmapMaskData.MASK_CATEGORY_HOLE
            : RoomPlaneBitmapMaskData.MASK_CATEGORY_WINDOW;
        r = this._bitmapMaskParser.addMask(e.maskId, e.maskType, e.maskLocation, a);
        break;
      }
      case RoomObjectRoomMaskUpdateMessage.REMOVE_MASK:
        r = this._bitmapMaskParser.removeMask(e.maskId);
        break;
    }
    if (r) {
      let a = this._bitmapMaskParser.getXML().toXMLString();
      t.setString(RoomObjectVariableEnum.ROOM_PLANE_MASK_XML, a);
    }
  }
  updatePlaneVisibilities(e, t) {
    let r = e.visible ? 1 : 0;
    switch (e.type) {
      case RoomObjectRoomPlaneVisibilityUpdateMessage.FLOOR_VISIBILITY:
        t.setNumber(RoomObjectVariableEnum.ROOM_FLOOR_VISIBILITY, r);
        break;
      case RoomObjectRoomPlaneVisibilityUpdateMessage.WALL_VISIBILITY:
        t.setNumber(RoomObjectVariableEnum.ROOM_WALL_VISIBILITY, r);
        t.setNumber(RoomObjectVariableEnum.ROOM_LANDSCAPE_VISIBILITY, r);
        break;
    }
  }
  updatePlaneProperties(e, t) {
    switch (e.type) {
      case RoomObjectRoomPlanePropertyUpdateMessage.FLOOR_THICKNESS:
        t.setNumber(RoomObjectVariableEnum.ROOM_FLOOR_THICKNESS_MULTIPLIER, e.value);
        break;
      case RoomObjectRoomPlanePropertyUpdateMessage.WALL_THICKNESS:
        t.setNumber(RoomObjectVariableEnum.ROOM_WALL_THICKNESS_MULTIPLIER, e.value);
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
  updateColors(e, t) {
    t.setNumber(RoomObjectVariableEnum.ROOM_COLORIZE_BG_ONLY, Number(e.bgOnly));
    let r = e.bgOnly ? e.color : 16777215;
    let a = e.bgOnly ? e.light : 255;
    this._backgroundColorTransitioner?.startTransition(r, a, getTimer());
  }
};
