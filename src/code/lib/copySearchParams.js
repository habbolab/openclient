var copySearchParams;
var initCopySearchParams = __esm(() => {
  "use strict";

  copySearchParams = __name((i, e) => {
    let t = e.split("?")[1];
    if (t) {
      i += `?${t}`;
    }
    return i;
  }, "copySearchParams");
});
