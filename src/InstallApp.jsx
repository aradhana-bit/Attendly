import React, { useEffect, useState } from "react";

export default function InstallApp() {
  const [prompt, setPrompt] = useState(null);
  const [ios, setIos] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
    setInstalled(isStandalone);
    setIos(/iphone|ipad|ipod/i.test(window.navigator.userAgent) && !isStandalone);
    const capture = event => {
      event.preventDefault();
      setPrompt(event);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (prompt) {
      prompt.prompt();
      await prompt.userChoice;
      setPrompt(null);
      return;
    }
    if (ios) window.alert("To install ClassBerry: tap the Share button in Safari, then choose 'Add to Home Screen'.");
  }

  if (installed || (!prompt && !ios)) return null;
  return <button className="pwa-install-button" onClick={install}>{prompt ? "Install app" : "Add to Home Screen"}</button>;
}