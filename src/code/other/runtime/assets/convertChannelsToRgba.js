function convertChannelsToRgba(i, e, t, r) {
  if (i instanceof Uint16Array) return null;
  if (e === 4) return i;
  let a = t * r;
  let uint8Array = new Uint8Array(a * 4);
  let o = 0;
  let d = 0;
  for (let c = 0; c < a; c++)
    switch (e) {
      case 1: {
        let f = i[o++] ?? 0;
        uint8Array[d++] = f;
        uint8Array[d++] = f;
        uint8Array[d++] = f;
        uint8Array[d++] = 255;
        break;
      }
      case 2: {
        let f = i[o++] ?? 0;
        uint8Array[d++] = f;
        uint8Array[d++] = f;
        uint8Array[d++] = f;
        uint8Array[d++] = i[o++] ?? 255;
        break;
      }
      case 3: {
        uint8Array[d++] = i[o++] ?? 0;
        uint8Array[d++] = i[o++] ?? 0;
        uint8Array[d++] = i[o++] ?? 0;
        uint8Array[d++] = 255;
        break;
      }
      default:
        return null;
    }
  return uint8Array;
}
__name(convertChannelsToRgba, "convertChannelsToRgba");
