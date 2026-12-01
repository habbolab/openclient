var RoomRendererFactory = class extends Component {
  static {
    __name(this, "RoomRendererFactory");
  }
  constructor(e, t = 0) {
    super(e, t);
  }
  createRenderer() {
    return new RoomRenderer(this);
  }
};
