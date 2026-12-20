var SystemRunner;
var initSystemRunner = __esm(() => {
  "use strict";

  SystemRunner = class {
    static {
      __name(this, "SystemRunner");
    }
    constructor(name) {
      this.items = [];
      this._name = name;
    }
    emit(e, t, r, a, s, o, d, c) {
      let { name: f, items: l } = this;
      for (let i = 0, length = l.length; i < length; i++) l[i][f](e, t, r, a, s, o, d, c);
      return this;
    }
    add(e) {
      if (e[this._name]) {
        this.remove(e);
        this.items.push(e);
      }
      return this;
    }
    remove(item) {
      let index = this.items.indexOf(item);
      if (index !== -1) {
        this.items.splice(index, 1);
      }
      return this;
    }
    contains(item) {
      return this.items.indexOf(item) !== -1;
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
