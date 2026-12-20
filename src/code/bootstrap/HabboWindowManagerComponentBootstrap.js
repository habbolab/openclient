var windowManagerLibraryHandles = Object.freeze([windowManagerComLibraryHandle]);
var HabboWindowManagerComponentBootstrap = class extends HabboWindowManagerComponent {
  static {
    __name(this, "HabboWindowManagerComponentBootstrap");
  }
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
  }
};
