var TabContainerButtonController = class extends SelectableController {
  static {
    __name(this, "TabContainerButtonController");
  }
  get iterator() {
    return new ContainerIterator(this);
  }
};
