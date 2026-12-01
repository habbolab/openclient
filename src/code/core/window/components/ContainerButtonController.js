var ContainerButtonController = class extends InteractiveController {
  static {
    __name(this, "ContainerButtonController");
  }
  get iterator() {
    return new ContainerIterator(this);
  }
};
