var SystemRunner;
var initSystemRunner = __esm(() => {
  "use strict";

  SystemRunner = class {
    static {
      __name(this, "SystemRunner");
    }
    constructor(e) {
      this.items = [];
      this._name = e;
    }
    emit(e, t, r, a, s, o, d, c) {
      let { name: f, items: l } = this;
      for (let b = 0, _ = l.length; b < _; b++) l[b][f](e, t, r, a, s, o, d, c);
      return this;
    }
    add(e) {
      if (e[this._name]) {
        this.remove(e);
        this.items.push(e);
      }
      return this;
    }
    remove(e) {
      let t = this.items.indexOf(e);
      if (t !== -1) {
        this.items.splice(t, 1);
      }
      return this;
    }
    contains(e) {
      return this.items.indexOf(e) !== -1;
    }
    removeAll() {
      this.items.length = 0;
      return this;
    }
    destroy() {
      this.removeAll();
      this.items = null;
      this._name = null;
    }
    get empty() {
      return this.items.length === 0;
    }
    get name() {
      return this._name;
    }
  };
});
