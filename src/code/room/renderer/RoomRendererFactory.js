var RoomRendererFactory = class extends Component {
  static {
    __name(this, "RoomRendererFactory");
  }
  constructor(context, flags = 0) {
    super(context, flags);
  }
  createRenderer() {
    return new RoomRenderer(this);
  }
};
