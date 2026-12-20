if (!String.prototype.codePointAt) {
  (function () {
    var defineFn = (function () {
      try {
        var target = {};
        var defineProperty = Object.defineProperty;
        var result = defineProperty(target, target, target) && defineProperty;
      } catch {}
      return result;
    })();
    var codePointAt = __name(function (position) {
      if (this == null) throw TypeError();
      var string = String(this);
      var length = string.length;
      var index = position ? Number(position) : 0;
      if (index != index) {
        index = 0;
      }
      if (!(index < 0 || index >= length)) {
        var first = string.charCodeAt(index);
        var second;
        return first >= 55296 &&
          first <= 56319 &&
          length > index + 1 &&
          ((second = string.charCodeAt(index + 1)), second >= 56320 && second <= 57343)
          ? (first - 55296) * 1024 + second - 56320 + 65536
          : first;
      }
    }, "codePointAt");
    if (defineFn) {
      defineFn(String.prototype, "codePointAt", { value: codePointAt, configurable: true, writable: true });
    } else {
      String.prototype.codePointAt = codePointAt;
    }
  })();
}
var TINF_OK = 0;
var TINF_DATA_ERROR = -3;
function Tree() {
  this.table = new Uint16Array(16);
  this.trans = new Uint16Array(288);
}
__name(Tree, "Tree");
function Data(source, dest) {
  this.source = source;
  this.sourceIndex = 0;
  this.tag = 0;
  this.bitcount = 0;
  this.dest = dest;
  this.destLen = 0;
  this.ltree = new Tree();
  this.dtree = new Tree();
}
__name(Data, "Data");
