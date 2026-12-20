var onRenderMixin;
var initOnRenderMixin = __esm(() => {
  "use strict";

  onRenderMixin = {
    _onRender: null,
    set onRender(onRender) {
      let renderGroup = this.renderGroup || this.parentRenderGroup;
      if (!onRender) {
        if (this._onRender) {
          renderGroup?.removeOnRender(this);
        }
        this._onRender = null;
        return;
      }
      if (!this._onRender) {
        renderGroup?.addOnRender(this);
      }
      this._onRender = onRender;
    },
    get onRender() {
      return this._onRender;
    },
  };
});
