var AvatarEffectsHandler = class extends BaseHandler {
  static {
    __name(this, "AvatarEffectsHandler");
  }
  constructor(connection, roomHandlerListener) {
    super(connection, roomHandlerListener);
  }
  onAvatarEffects(messageEvent) {
    let parser = messageEvent.getParser();
    this.listener;
  }
};
