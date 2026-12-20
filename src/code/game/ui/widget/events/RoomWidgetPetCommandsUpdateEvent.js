var RoomWidgetPetCommandsUpdateEvent = class RoomWidgetPetCommandsUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(id, allCommands, enabledCommands, bubbles = false, cancelable = false) {
    super(RoomWidgetPetCommandsUpdateEvent.PET_COMMANDS, bubbles, cancelable);
    this._id = id;
    this._allCommands = allCommands;
    this._enabledCommands = enabledCommands;
  }
  static {
    __name(this, "RoomWidgetPetCommandsUpdateEvent");
  }
  static PET_COMMANDS = "RWPCUE_PET_COMMANDS";
  static OPEN_PET_TRAINING = "RWPCUE_OPEN_PET_TRAINING";
  static CLOSE_PET_TRAINING = "RWPCUE_CLOSE_PET_TRAINING";
  get id() {
    return this._id;
  }
  get allCommands() {
    return this._allCommands;
  }
  get enabledCommands() {
    return this._enabledCommands;
  }
};
