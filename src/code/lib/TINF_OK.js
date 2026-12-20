if (!String.prototype.codePointAt) {
  (function () {
    var i = (function () {
      try {
        var t = {};
        var defineProperty = Object.defineProperty;
        var a = defineProperty(t, t, t) && defineProperty;
      } catch {}
      return a;
    })();
    var e = __name(function (t) {
      if (this == null) throw TypeError();
      var r = String(this);
      var length = r.length;
      var s = t ? Number(t) : 0;
      if (s != s) {
        s = 0;
      }
      if (!(s < 0 || s >= length)) {
        var o = r.charCodeAt(s);
        var d;
        return o >= 55296 && o <= 56319 && length > s + 1 && ((d = r.charCodeAt(s + 1)), d >= 56320 && d <= 57343)
          ? (o - 55296) * 1024 + d - 56320 + 65536
          : o;
      }
    }, "codePointAt");
    if (i) {
      i(String.prototype, "codePointAt", { value: e, configurable: true, writable: true });
    } else {
      String.prototype.codePointAt = e;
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
