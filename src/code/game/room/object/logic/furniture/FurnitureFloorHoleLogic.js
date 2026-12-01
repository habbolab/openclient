var FurnitureFloorHoleLogic = class FurnitureFloorHoleLogic extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureFloorHoleLogic");
  }
  static STATE_HOLE = 0;
  _currentState = -1;
  _currentLoc = null;
  dispose() {
    if (this._currentState === FurnitureFloorHoleLogic.STATE_HOLE && this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectFloorHoleEvent(RoomObjectFloorHoleEvent.REMOVE_HOLE, this.object),
      );
    }
    super.dispose();
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [
      RoomObjectFloorHoleEvent.ADD_HOLE,
      RoomObjectFloorHoleEvent.REMOVE_HOLE,
    ]);
  }
  processUpdateMessage(e) {
    super.processUpdateMessage(e);
    if (this.object != null) {
      if ((e instanceof RoomObjectDataUpdateMessage ? e : null) != null) {
        this.handleStateUpdate(this.object.getState(0));
      }
      let r = this.object.getLocation();
      if (r != null) {
        if (this._currentLoc == null) {
          this._currentLoc = new Vector3d();
        } else {
          if (
            (r.x !== this._currentLoc.x || r.y !== this._currentLoc.y) &&
            this._currentState === FurnitureFloorHoleLogic.STATE_HOLE
          ) {
            this.eventDispatcher?.dispatchEvent?.(
              new RoomObjectFloorHoleEvent(RoomObjectFloorHoleEvent.ADD_HOLE, this.object),
            );
          }
        }
        this._currentLoc.assign(r);
      }
    }
  }
  update(e) {
    super.update(e);
    this.handleAutomaticStateUpdate();
  }
  handleStateUpdate(e) {
    if (e !== this._currentState && this.object != null) {
      if (e === FurnitureFloorHoleLogic.STATE_HOLE) {
        this.eventDispatcher?.dispatchEvent?.(
          new RoomObjectFloorHoleEvent(RoomObjectFloorHoleEvent.ADD_HOLE, this.object),
        );
      } else {
        if (this._currentState === FurnitureFloorHoleLogic.STATE_HOLE) {
          this.eventDispatcher?.dispatchEvent?.(
            new RoomObjectFloorHoleEvent(RoomObjectFloorHoleEvent.REMOVE_HOLE, this.object),
          );
        }
      }
      this._currentState = e;
    }
  }
  handleAutomaticStateUpdate() {
    let t = this.object?.getModel();
    if (t != null) {
      let r = t.getNumber(RoomObjectVariableEnum.FURNITURE_AUTOMATIC_STATE_INDEX);
      if (!Number.isNaN(r)) {
        this.handleStateUpdate(Math.trunc(r) % 2);
      }
    }
  }
};
