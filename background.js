console.log("background skripta pokrenuta");

// slusam poruke
chrome.runtime.onMessage.addListener(function(message, sender, sendResponse) {
  if (message.type === "PING") {
    console.log("primio ping iz content skripte", message);

    if (sender.tab && sender.tab.id !== undefined) {
      chrome.tabs.sendMessage(sender.tab.id, { type: "PONG" });
    }
  }
});

chrome.runtime.onMessage.addListener(function(message, sender, sendResponse) {
  if (message.type === "PING") {
    console.log("primio ping iz content skripte", message);

    if (sender.tab && sender.tab.id !== undefined) {
      chrome.tabs.sendMessage(sender.tab.id, { type: "PONG" });
    }
  }

  // pokrecem tajmer za sliku
  if (message.type === "START_TIMER") {
    var stealthId = message.stealthId;
    var tabId = sender.tab && sender.tab.id;

    console.log("pokrecem tajmer za sliku", stealthId);

    setTimeout(function() {
      console.log("tajmer istekao za", stealthId);
      if (tabId !== undefined) {
        chrome.tabs.sendMessage(tabId, {
          type: "HIDE_IMAGE",
          stealthId: stealthId
        });
      }
    }, 2000); // 2 sekunde
  }
});