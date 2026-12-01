var onRenderMixin;
var initOnRenderMixin = __esm(() => {
  "use strict";

  onRenderMixin = {
    _onRender: null,
    set onRender(i) {
      let e = this.renderGroup || this.parentRenderGroup;
      if (!i) {
        if (this._onRender) {
          e?.removeOnRender(this);
        }
        this._onRender = null;
        return;
      }
      if (!this._onRender) {
        e?.addOnRender(this);
      }
      this._onRender = i;
    },
    get onRender() {
      return this._onRender;
    },
  };
});
