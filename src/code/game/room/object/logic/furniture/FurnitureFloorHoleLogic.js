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
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    if (this.object != null) {
      if ((roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null) != null) {
        this.handleStateUpdate(this.object.getState(0));
      }
      let location = this.object.getLocation();
      if (location != null) {
        if (this._currentLoc == null) {
          this._currentLoc = new Vector3d();
        } else {
          if (
            (location.x !== this._currentLoc.x || location.y !== this._currentLoc.y) &&
            this._currentState === FurnitureFloorHoleLogic.STATE_HOLE
          ) {
            this.eventDispatcher?.dispatchEvent?.(
              new RoomObjectFloorHoleEvent(RoomObjectFloorHoleEvent.ADD_HOLE, this.object),
            );
          }
        }
        this._currentLoc.assign(location);
      }
    }
  }
  update(time) {
    super.update(time);
    this.handleAutomaticStateUpdate();
  }
  handleStateUpdate(currentState) {
    if (currentState !== this._currentState && this.object != null) {
      if (currentState === FurnitureFloorHoleLogic.STATE_HOLE) {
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
      this._currentState = currentState;
    }
  }
  handleAutomaticStateUpdate() {
    let model = this.object?.getModel();
    if (model != null) {
      let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_AUTOMATIC_STATE_INDEX);
      if (!Number.isNaN(number)) {
        this.handleStateUpdate(Math.trunc(number) % 2);
      }
    }
  }
};
