var FurnitureCuckooClockLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureCuckooClockLogic");
  }
  _state = -1;
  _lastMessageLoc = null;
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectPlaySoundIdEvent.PLAY_SOUND_AT_PITCH]);
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    let dataUpdateMessage =
      roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (dataUpdateMessage != null) {
      if (this._state !== -1 && dataUpdateMessage.state !== this._state) {
        this.playSoundAt(this._lastMessageLoc?.z ?? 0);
      }
      this._state = dataUpdateMessage.state;
    } else {
      if (roomObjectUpdateMessage?.loc != null) {
        this._lastMessageLoc = roomObjectUpdateMessage.loc;
      }
    }
  }
  playSoundAt(height) {
    if (this.object == null) return;
    let pitch = Math.pow(2, height - 1.2);
    this.eventDispatcher?.dispatchEvent?.(
      new RoomObjectPlaySoundIdEvent(
        RoomObjectPlaySoundIdEvent.PLAY_SOUND_AT_PITCH,
        this.object,
        "FURNITURE_cuckoo_clock",
        pitch,
      ),
    );
  }
};
