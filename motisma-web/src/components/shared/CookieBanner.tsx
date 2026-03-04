"use client";

import { useState, useEffect } from "react";
import Button from "@/components/ui/Button";

export default function CookieBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("motisma-cookie-consent");
    if (!consent) setShow(true);
  }, []);

  function accept() {
    localStorage.setItem("motisma-cookie-consent", "accepted");
    setShow(false);
  }

  function decline() {
    localStorage.setItem("motisma-cookie-consent", "declined");
    setShow(false);
  }

  if (!show) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-[#F97316] p-4 shadow-2xl">
      <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-sm text-white">
          Nous utilisons des cookies essentiels pour le fonctionnement du site.
          Aucun tracking tiers.{" "}
          <a href="/legal/privacy" className="text-white underline">
            En savoir plus
          </a>
        </p>
        <div className="flex gap-3">
          <button onClick={decline} className="rounded-lg border border-white px-4 py-1.5 text-sm font-medium text-white bg-transparent hover:bg-white/10 transition-colors">
            Refuser
          </button>
          <button onClick={accept} className="rounded-lg bg-white px-4 py-1.5 text-sm font-medium text-[#F97316] hover:bg-white/90 transition-colors">
            Accepter
          </button>
        </div>
      </div>
    </div>
  );
}
