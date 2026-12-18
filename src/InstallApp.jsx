import React, { useEffect, useState } from "react";

export default function InstallApp() {
  const [prompt, setPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
    setInstalled(standalone);
    setIos(/iphone|ipad|ipod/i.test(window.navigator.userAgent) && !standalone);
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
    if (ios) {
      window.alert("To install ClassBerry, open this page in Safari, tap Share, then choose 'Add to Home Screen'.");
      return;
    }
    window.alert("To install ClassBerry, open your browser menu (⋮ on Chrome or Edge) and choose 'Install ClassBerry' or 'Add to Home screen'.");
  }

  if (installed) return null;
  return <button className="pwa-install-button" onClick={install}>Install ClassBerry</button>;
}
