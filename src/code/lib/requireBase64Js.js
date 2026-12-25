var requireBase64Js = __commonJS((bfe) => {
  "use strict";

  bfe.byteLength = byteLength;
  bfe.toByteArray = toByteArray;
  bfe.fromByteArray = fromByteArray;
  var lookup = [];
  var revLookup = [];
  var Qvt = typeof Uint8Array < "u" ? Uint8Array : Array;
  var QYe = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  for (tableIndex = 0, nlt = QYe.length; tableIndex < nlt; ++tableIndex) {
    lookup[tableIndex] = QYe[tableIndex];
    revLookup[QYe.charCodeAt(tableIndex)] = tableIndex;
  }
  var tableIndex;
  var nlt;
  revLookup[45] = 62;
  revLookup[95] = 63;
  function getLens(b64) {
    var length = b64.length;
    if (length % 4 > 0) throw new Error("Invalid string. Length must be a multiple of 4");
    var validLen = b64.indexOf("=");
    if (validLen === -1) {
      validLen = length;
    }
    var placeHoldersLen = validLen === length ? 0 : 4 - (validLen % 4);
    return [validLen, placeHoldersLen];
  }
  __name(getLens, "getLens");
  function byteLength(b64) {
    var lens = getLens(b64);
    var validLen = lens[0];
    var placeHoldersLen = lens[1];
    return ((validLen + placeHoldersLen) * 3) / 4 - placeHoldersLen;
  }
  __name(byteLength, "byteLength");
  function _byteLength(b64, validLen, placeHoldersLen) {
    return ((validLen + placeHoldersLen) * 3) / 4 - placeHoldersLen;
  }
  __name(_byteLength, "_byteLength");
  function toByteArray(b64) {
    var tmp;
    var lens = getLens(b64);
    var validLen = lens[0];
    var placeHoldersLen = lens[1];
    var qvt = new Qvt(_byteLength(b64, validLen, placeHoldersLen));
    var curByte = 0;
    var fullLen = placeHoldersLen > 0 ? validLen - 4 : validLen;
    var index;
    for (index = 0; index < fullLen; index += 4) {
      tmp =
        (revLookup[b64.charCodeAt(index)] << 18) |
        (revLookup[b64.charCodeAt(index + 1)] << 12) |
        (revLookup[b64.charCodeAt(index + 2)] << 6) |
        revLookup[b64.charCodeAt(index + 3)];
      qvt[curByte++] = (tmp >> 16) & 255;
      qvt[curByte++] = (tmp >> 8) & 255;
      qvt[curByte++] = tmp & 255;
    }
    if (placeHoldersLen === 2) {
      tmp = (revLookup[b64.charCodeAt(index)] << 2) | (revLookup[b64.charCodeAt(index + 1)] >> 4);
      qvt[curByte++] = tmp & 255;
    }
    if (placeHoldersLen === 1) {
      tmp =
        (revLookup[b64.charCodeAt(index)] << 10) |
        (revLookup[b64.charCodeAt(index + 1)] << 4) |
        (revLookup[b64.charCodeAt(index + 2)] >> 2);
      qvt[curByte++] = (tmp >> 8) & 255;
      qvt[curByte++] = tmp & 255;
    }
    return qvt;
  }
  __name(toByteArray, "toByteArray");
  function tripletToBase64(num) {
    return lookup[(num >> 18) & 63] + lookup[(num >> 12) & 63] + lookup[(num >> 6) & 63] + lookup[num & 63];
  }
  __name(tripletToBase64, "tripletToBase64");
  function encodeChunk(bytes, start, end) {
    for (var tmp, output = [], index = start; index < end; index += 3) {
      tmp = ((bytes[index] << 16) & 16711680) + ((bytes[index + 1] << 8) & 65280) + (bytes[index + 2] & 255);
      output.push(tripletToBase64(tmp));
    }
    return output.join("");
  }
  __name(encodeChunk, "encodeChunk");
  function fromByteArray(bytes) {
    for (
      var tmp,
        length = bytes.length,
        extraBytes = length % 3,
        parts = [],
        maxChunkLength = 16383,
        index = 0,
        mainLength = length - extraBytes;
      index < mainLength;
      index += maxChunkLength
    )
      parts.push(encodeChunk(bytes, index, index + maxChunkLength > mainLength ? mainLength : index + maxChunkLength));
    if (extraBytes === 1) {
      tmp = bytes[length - 1];
      parts.push(lookup[tmp >> 2] + lookup[(tmp << 4) & 63] + "==");
    } else {
      if (extraBytes === 2) {
        tmp = (bytes[length - 2] << 8) + bytes[length - 1];
        parts.push(lookup[tmp >> 10] + lookup[(tmp >> 4) & 63] + lookup[(tmp << 2) & 63] + "=");
      }
    }
    return parts.join("");
  }
  __name(fromByteArray, "fromByteArray");
});
