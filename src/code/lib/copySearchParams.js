var copySearchParams;
var initCopySearchParams = __esm(() => {
  "use strict";

  copySearchParams = __name((url, sourceUrl) => {
    let search = sourceUrl.split("?")[1];
    if (search) {
      url += `?${search}`;
    }
    return url;
  }, "copySearchParams");
});
