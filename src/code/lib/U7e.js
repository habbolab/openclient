function __xc(index, key) {
  index = index - 138;
  var strings = __U7e();
  var encoded = strings[index];
  if (__xc.JCVXDo === void 0) {
    var decoder = __name(function (input) {
      for (
        var alphabet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/=",
          decoded = "",
          percentEncoded = "",
          charCount = 0,
          buffer,
          char,
          position = 0;
        (char = input.charAt(position++));
        ~char && ((buffer = charCount % 4 ? buffer * 64 + char : char), charCount++ % 4)
          ? (decoded += String.fromCharCode(255 & (buffer >> ((-2 * charCount) & 6))))
          : 0
      )
        char = alphabet.indexOf(char);
      for (var i = 0, length = decoded.length; i < length; i++)
        percentEncoded += "%" + ("00" + decoded.charCodeAt(i).toString(16)).slice(-2);
      return decodeURIComponent(percentEncoded);
    }, "_0x56576b");
    __xc.LsrizE = decoder;
    __xc.JxuFcs = {};
    __xc.JCVXDo = true;
  }
  var firstString = strings[0];
  if (__xc.CGlWyn !== firstString) {
    __xc.JxuFcs = {};
    __xc.CGlWyn = firstString;
  }
  var cached = __xc.JxuFcs[index];
  if (cached === void 0) {
    encoded = __xc.LsrizE(encoded);
    __xc.JxuFcs[index] = encoded;
  } else {
    encoded = cached;
  }
  return encoded;
}
__name(__xc, "_0x5046");
