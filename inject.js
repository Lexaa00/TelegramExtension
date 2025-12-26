// test da vidim da li radi
window.INJECT_TEST = "OK_FROM_INJECT";
console.log("inject.js uspesno ubacen");

// hvatam webpack
(function hookWebpackRequire() {
  try {
    var chunkName = "webpackChunktelegram_t";
    var chunkArray = window[chunkName] || [];
    window[chunkName] = chunkArray;

    chunkArray.push([
      [Symbol()],
      {},
      function (__webpack_require__) {
        window.__webpack_require__ = __webpack_require__;
        console.log("uhvatio webpack", __webpack_require__);
      },
    ]);

    console.log("webpack hook postavljen");
  } catch (e) {
    console.log("greska pri hookovanju webpacka", e);
  }
})();

// cekam da webpack bude spreman
function waitForWebpackAndInit() {
  var req = window.__webpack_require__;
  if (!req || !req.m) {
    setTimeout(waitForWebpackAndInit, 100);
    return;
  }

  console.log("webpack spreman", req);

  try {
    initTelegramHelpers(req);
  } catch (e) {
    console.log("greska u init helpera", e);
  }
}

waitForWebpackAndInit();

function initTelegramHelpers(req) {
  // cuvam sve module
  window._allModules = req.m;
  console.log("uhvatio module", req.m);

  // uzimam module koji mi trebaju
  var uploadMod = req("55153");
  var tgConsts = req("23174");
  var DEFAULT_THREAD_ID = tgConsts.l3;
  var hooksMod = req("13439");

  function getSendMessage() {
    var ko = hooksMod.ko;
    var actions = ko();
    return actions.sendMessage;
  }

  async function buildTtlPhotoAttachment(blob, ttlSeconds) {
    var file = new File([blob], "photo.jpg", { type: "image/jpeg" });

    var attachment = await uploadMod.A("photo.jpg", file, {
      ttlSeconds: ttlSeconds,
    });

    return attachment;
  }

  async function sendTtlPhoto(chatId, blob, ttlSeconds) {
    if (!ttlSeconds) {
      ttlSeconds = 5;
    }

    var sendMessage = getSendMessage();
    if (!sendMessage) {
      console.log("sendMessage nije dostupan");
      return;
    }

    var attachment = await buildTtlPhotoAttachment(blob, ttlSeconds);
    var processedAttachments = uploadMod.L([attachment], false);

    var messageList = {
      chatId: chatId,
      threadId: DEFAULT_THREAD_ID,
      type: "thread",
    };

    sendMessage({
      messageList: messageList,
      text: "",
      entities: [],
      attachments: processedAttachments,
      shouldUpdateStickerSetOrder: false,
      shouldGroupMessages: false,
      isSilent: false,
    });
  }

  // izlazem funkciju na window da mogu da je koristim
  window.sendDisappearingPhotoTelegram = sendTtlPhoto;

  // helper za base64
  function decodeBase64ToBlob(base64, mime) {
    if (!mime) {
      mime = "image/jpeg";
    }
    var parts = base64.split(",");
    var raw = atob(parts.pop());
    var len = raw.length;
    var bytes = new Uint8Array(len);
    for (var i = 0; i < len; i++) {
      bytes[i] = raw.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  }

  // slusam poruke sa slike
  window.addEventListener("message", async function(event) {
    if (event.source !== window) {
      return;
    }

    var data = event.data;
    if (!data || data.type !== "SEND_STEALTH_PHOTO") {
      return;
    }

    console.log("primio zahtev za slanje slike", data);

    var chatId = data.chatId;
    var buffer = data.buffer;
    var mimeType = data.mimeType;
    var ttlSeconds = data.ttlSeconds;

    if (!chatId) {
      console.log("nema chatId");
      return;
    }
    if (!buffer) {
      console.log("nema buffer");
      return;
    }

    var uint8 = new Uint8Array(buffer);
    var blob = new Blob([uint8], { type: mimeType || "image/jpeg" });

    if (typeof window.sendDisappearingPhotoTelegram !== "function") {
      console.log("sendDisappearingPhotoTelegram nije definisana");
      return;
    }

    try {
      await window.sendDisappearingPhotoTelegram(chatId, blob, ttlSeconds || 5);
    } catch (e) {
      console.log("greska pri slanju slike", e);
    }
  });

  console.log("telegram helperi inicijalizovani");
}

console.log("inject skripta radi");