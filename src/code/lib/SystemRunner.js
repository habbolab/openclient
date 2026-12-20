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
    emit(arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7) {
      let { name: methodName, items } = this;
      for (let i = 0, length = items.length; i < length; i++)
        items[i][methodName](arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7);
      return this;
    }
    add(item) {
      if (item[this._name]) {
        this.remove(item);
        this.items.push(item);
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
