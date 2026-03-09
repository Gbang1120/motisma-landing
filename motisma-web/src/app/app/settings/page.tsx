"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/hooks/useUser";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Toast from "@/components/ui/Toast";

interface LinkedAccount {
  id: string;
  platform: "twitch" | "kick" | "discord";
  platform_username: string;
  platform_display_name: string | null;
  platform_avatar_url: string | null;
  connected_at: string;
}

const platformConfig = {
  twitch: {
    name: "Twitch",
    color: "#9146FF",
    bg: "#F3EEFF",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z" />
      </svg>
    ),
  },
  kick: {
    name: "Kick",
    color: "#53FC18",
    bg: "#EDFCE5",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M2 2v20h6.667v-6.667L12 18.667 18.667 12 12 5.333V2H2zm6.667 6.667V12L5.333 8.667h3.334z" />
      </svg>
    ),
  },
  discord: {
    name: "Discord",
    color: "#5865F2",
    bg: "#EEF0FF",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.36-.698.772-1.362 1.225-1.993a.076.076 0 0 0-.041-.107 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z" />
      </svg>
    ),
  },
};

function SettingsContent() {
  const { user } = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [linkedAccounts, setLinkedAccounts] = useState<LinkedAccount[]>([]);
  const [overlayKey, setOverlayKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [disconnecting, setDisconnecting] = useState<string | null>(null);
  const [toast, setToast] = useState<{ open: boolean; message: string; type: "success" | "error" | "info" | "warning" }>({ open: false, message: "", type: "info" });
  const [subscription, setSubscription] = useState<{ plan: string; status: string; current_period_end: string | null; cancel_at_period_end: boolean } | null>(null);
  const [portalLoading, setPortalLoading] = useState(false);

  const fetchLinkedAccounts = useCallback(async () => {
    if (!user) return;
    const supabase = createClient();

    const { data } = await supabase
      .from("linked_accounts")
      .select("id, platform, platform_username, platform_display_name, platform_avatar_url, connected_at")
      .eq("user_id", user.id);

    if (data) setLinkedAccounts(data as LinkedAccount[]);

    const { data: profile } = await supabase
      .from("profiles")
      .select("streamer_overlay_key")
      .eq("user_id", user.id)
      .single();

    if (profile?.streamer_overlay_key) {
      setOverlayKey(profile.streamer_overlay_key);
    }

    // Fetch subscription
    const { data: sub } = await supabase
      .from("subscriptions")
      .select("plan, status, current_period_end, cancel_at_period_end")
      .eq("user_id", user.id)
      .single();

    if (sub) setSubscription(sub);
  }, [user]);

  useEffect(() => {
    fetchLinkedAccounts();
  }, [fetchLinkedAccounts]);

  // Handle OAuth callback messages
  useEffect(() => {
    const success = searchParams.get("success");
    const error = searchParams.get("error");
    if (success) {
      const platform = success.replace("_connected", "");
      setToast({ open: true, message: `${platform.charAt(0).toUpperCase() + platform.slice(1)} connecte avec succes !`, type: "success" });
      fetchLinkedAccounts();
    }
    if (error) {
      setToast({ open: true, message: `Erreur de connexion: ${error}`, type: "error" });
    }
    const payment = searchParams.get("payment");
    if (payment === "success") {
      setToast({ open: true, message: "Abonnement active avec succes !", type: "success" });
      fetchLinkedAccounts(); // Refresh subscription too
    }
    if (payment === "cancelled") {
      setToast({ open: true, message: "Paiement annule.", type: "info" });
    }
  }, [searchParams, fetchLinkedAccounts]);

  async function handleDisconnect(accountId: string, platform: string) {
    setDisconnecting(accountId);
    const supabase = createClient();
    const { error } = await supabase.from("linked_accounts").delete().eq("id", accountId);
    if (error) {
      setToast({ open: true, message: "Erreur lors de la deconnexion.", type: "error" });
    } else {
      setToast({ open: true, message: `${platform} deconnecte.`, type: "success" });
      setLinkedAccounts((prev) => prev.filter((a) => a.id !== accountId));
    }
    setDisconnecting(null);
  }

  function copyOverlayUrl() {
    if (!overlayKey) return;
    const url = `${window.location.origin}/overlay/${overlayKey}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleDeleteAccount() {
    if (!user) return;
    setDeleting(true);
    const supabase = createClient();
    const { error } = await supabase.auth.admin.deleteUser(user.id);
    if (error) {
      setToast({
        open: true,
        message: "Contacte le support pour supprimer ton compte.",
        type: "error",
      });
      setDeleting(false);
    } else {
      await supabase.auth.signOut();
      router.push("/");
    }
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
  }

  async function openBillingPortal() {
    setPortalLoading(true);
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else setToast({ open: true, message: data.error || "Erreur", type: "error" });
    } catch {
      setToast({ open: true, message: "Erreur de connexion.", type: "error" });
    } finally {
      setPortalLoading(false);
    }
  }

  const isConnected = (platform: string) =>
    linkedAccounts.some((a) => a.platform === platform);

  const getAccount = (platform: string) =>
    linkedAccounts.find((a) => a.platform === platform);

  return (
    <div className="space-y-6 max-w-lg">
      <h1 className="text-3xl font-bold">Parametres</h1>

      {/* Account */}
      <Card className="p-6">
        <h2 className="text-lg font-bold mb-4">Compte</h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-[#7A7268]">Email</span>
            <span>{user?.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#7A7268]">ID</span>
            <span className="font-mono text-xs text-[#7A7268]">
              {user?.id?.slice(0, 8)}...
            </span>
          </div>
        </div>
      </Card>

      {/* Subscription */}
      <Card className="p-6">
        <h2 className="text-lg font-bold mb-4">Abonnement</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#1A1714]">
                Plan actuel :{" "}
                <span className={`font-bold ${
                  subscription?.plan === "pro" ? "text-[#9B7FC7]" :
                  subscription?.plan === "league" ? "text-[#F4A261]" :
                  "text-[#6BC4A6]"
                }`}>
                  {subscription?.plan === "pro" ? "Pro" :
                   subscription?.plan === "league" ? "Ligue" :
                   "Gratuit"}
                </span>
              </p>
              {subscription?.current_period_end && subscription.plan !== "free" && (
                <p className="text-xs text-[#7A7268] mt-1">
                  {subscription.cancel_at_period_end
                    ? `Expire le ${new Date(subscription.current_period_end).toLocaleDateString("fr-FR")}`
                    : `Renouvellement le ${new Date(subscription.current_period_end).toLocaleDateString("fr-FR")}`}
                </p>
              )}
            </div>
            {subscription?.plan && subscription.plan !== "free" ? (
              <Button
                variant="secondary"
                size="sm"
                loading={portalLoading}
                onClick={openBillingPortal}
              >
                Gerer
              </Button>
            ) : (
              <a href="/#pricing">
                <Button size="sm">Passer Pro</Button>
              </a>
            )}
          </div>
        </div>
      </Card>

      {/* Streaming — Comptes lies */}
      <Card className="p-6">
        <h2 className="text-lg font-bold mb-1">Comptes lies</h2>
        <p className="text-sm text-[#7A7268] mb-4">
          Connecte tes comptes pour streamer tes duels avec l&apos;overlay Motisma.
        </p>
        <div className="space-y-3">
          {(["twitch", "kick", "discord"] as const).map((platform) => {
            const config = platformConfig[platform];
            const account = getAccount(platform);
            const connected = !!account;

            return (
              <div
                key={platform}
                className="flex items-center justify-between rounded-lg border border-[#E8E4DF] p-3"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-lg"
                    style={{ backgroundColor: config.bg, color: config.color }}
                  >
                    {config.icon}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#1A1714]">{config.name}</p>
                    {connected ? (
                      <p className="text-xs text-[#7A7268]">
                        @{account.platform_username}
                      </p>
                    ) : (
                      <p className="text-xs text-[#7A7268]">Non connecte</p>
                    )}
                  </div>
                </div>
                {connected ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    loading={disconnecting === account.id}
                    onClick={() => handleDisconnect(account.id, config.name)}
                  >
                    Deconnecter
                  </Button>
                ) : (
                  <a href={`/api/auth/${platform}`}>
                    <Button size="sm" variant="secondary">
                      Connecter
                    </Button>
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Overlay URL */}
      {overlayKey && (
        <Card className="p-6">
          <h2 className="text-lg font-bold mb-1">Overlay Stream</h2>
          <p className="text-sm text-[#7A7268] mb-4">
            Ajoute cette URL comme source navigateur dans OBS/Streamlabs pour afficher ton Elo et tes matchs en direct.
          </p>
          <div className="flex items-center gap-2">
            <code className="flex-1 text-xs bg-[#FFF8F0] border border-[#E8E4DF] rounded-lg px-3 py-2 font-mono text-[#7A7268] truncate">
              {typeof window !== "undefined" ? `${window.location.origin}/overlay/${overlayKey}` : `/overlay/${overlayKey}`}
            </code>
            <Button size="sm" variant="secondary" onClick={copyOverlayUrl}>
              {copied ? "Copie !" : "Copier"}
            </Button>
          </div>
          <p className="text-xs text-[#7A7268] mt-2">
            Taille recommandee : 1920x1080 — Fond transparent
          </p>
        </Card>
      )}

      {/* Actions */}
      <Card className="p-6">
        <h2 className="text-lg font-bold mb-4">Actions</h2>
        <div className="space-y-3">
          <Button variant="secondary" className="w-full" onClick={handleSignOut}>
            Se deconnecter
          </Button>
        </div>
      </Card>

      {/* Danger zone */}
      <Card className="p-6 border-red-500/20">
        <h2 className="text-lg font-bold text-red-400 mb-4">Zone de danger</h2>
        {!showDeleteConfirm ? (
          <Button
            variant="danger"
            size="sm"
            onClick={() => setShowDeleteConfirm(true)}
          >
            Supprimer mon compte
          </Button>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-red-400">
              Cette action est irreversible. Toutes tes donnees seront
              supprimees definitivement.
            </p>
            <div className="flex gap-3">
              <Button
                variant="danger"
                size="sm"
                loading={deleting}
                onClick={handleDeleteAccount}
              >
                Confirmer la suppression
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowDeleteConfirm(false)}
              >
                Annuler
              </Button>
            </div>
          </div>
        )}
      </Card>

      <Toast
        open={toast.open}
        onClose={() => setToast((p) => ({ ...p, open: false }))}
        message={toast.message}
        type={toast.type}
      />
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={
      <div className="space-y-6 max-w-lg">
        <h1 className="text-3xl font-bold">Parametres</h1>
        <div className="animate-pulse h-48 bg-[#E8E4DF] rounded-lg" />
      </div>
    }>
      <SettingsContent />
    </Suspense>
  );
}
