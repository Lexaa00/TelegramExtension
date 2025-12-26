// stavljam inject.js u stranicu
function injectScript() {
  const script = document.createElement("script");
  script.src = chrome.runtime.getURL("inject.js");
  script.onload = function() {
    script.remove();
  };
  document.documentElement.appendChild(script);
}

injectScript();
// probam ponovo posle 2 sekunde ako nije radilo
setTimeout(function() {
  injectScript();
}, 2000);


// funkcija za slanje slike
async function sendStealthPhoto() {
  try {
    // uzimam chat id iz url-a
    var hash = window.location.hash;
    var match = hash.match(/#(-?\d+)/);
    
    if (!match) {
      console.log("nema chat id-a");
      return;
    }

    var chatId = match[1];
    var imageUrl = "https://telegram.org/img/t_logo.png";

    // skidam sliku sa neta
    var response = await fetch(imageUrl);
    var blob = await response.blob();
    var buffer = await blob.arrayBuffer();

    // saljem poruku inject skripti
    window.postMessage({
      source: "my-ext",
      type: "SEND_STEALTH_PHOTO",
      chatId: chatId,
      buffer: buffer,
      mimeType: blob.type,
      ttlSeconds: 5,
    }, "*");

    console.log("slika poslata");
  } catch (error) {
    console.log("greska", error);
  }
}

// testiram posle 5 sekundi
setTimeout(function() {
  sendStealthPhoto();
}, 5000);


// saljem ping background skripti
console.log("saljem ping");
chrome.runtime.sendMessage({ type: "PING" });

// slusam poruke
chrome.runtime.onMessage.addListener(function(message) {
  if (message.type === "PONG") {
    console.log("dobio pong");
  }

  // ako treba da sakrijem sliku
  if (message.type === "HIDE_IMAGE") {
    var stealthId = message.stealthId;
    var img = document.querySelector('img[data-stealth-id="' + stealthId + '"]');
    
    if (img) {
      var messageBubble = img.closest(".message");
      img.remove();
      
      if (messageBubble) {
        var expiredText = document.createElement("div");
        expiredText.textContent = "slika je istekla";
        expiredText.style.opacity = "0.5";
        messageBubble.appendChild(expiredText);
      }
    }
  }
});


// trazim sve slike koje sam poslao
function checkMyImages() {
  var images = document.querySelectorAll(".message-list-item.own img");

  for (var i = 0; i < images.length; i++) {
    var img = images[i];
    
    // preskoci ako sam vec obradio ovu sliku
    if (img.dataset.handled) {
      continue;
    }
    
    img.dataset.handled = "1";
    
    // pravim jedinstveni id
    var uniqueId = Date.now() + "_" + Math.random();
    img.dataset.stealthId = uniqueId;

    // saljem poruku da startuje timer
    chrome.runtime.sendMessage({
      type: "START_TIMER",
      stealthId: uniqueId,
    });
  }
}

// proverim odmah
checkMyImages();

// pravim observer da prati kad se dodaju nove slike
var observer = new MutationObserver(function() {
  checkMyImages();
});

observer.observe(document.body, { 
  childList: true, 
  subtree: true 
});