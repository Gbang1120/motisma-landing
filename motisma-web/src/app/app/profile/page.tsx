"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/hooks/useUser";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import RankBadge from "@/components/app/RankBadge";
import EloDisplay from "@/components/app/EloDisplay";
import Toast from "@/components/ui/Toast";
import type { Profile } from "@/types";

export default function ProfilePage() {
  const { user } = useUser();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ open: boolean; message: string; type: "success" | "error" | "info" | "warning" }>({ open: false, message: "", type: "success" });

  const [form, setForm] = useState({
    display_name: "",
    bio: "",
    country_code: "CH",
    city: "",
    preferred_language: "fr",
    profile_visibility: "public",
  });

  useEffect(() => {
    if (!user) return;
    const supabase = createClient();
    supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .single()
      .then(({ data }) => {
        if (data) {
          setProfile(data);
          setForm({
            display_name: data.display_name || "",
            bio: data.bio || "",
            country_code: data.country_code,
            city: data.city || "",
            preferred_language: data.preferred_language,
            profile_visibility: data.profile_visibility,
          });
        }
        setLoading(false);
      });
  }, [user]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);

    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({
        display_name: form.display_name || null,
        bio: form.bio || null,
        country_code: form.country_code,
        city: form.city || null,
        preferred_language: form.preferred_language,
        profile_visibility: form.profile_visibility,
      })
      .eq("user_id", user.id);

    if (error) {
      setToast({ open: true, message: "Erreur lors de la sauvegarde", type: "error" });
    } else {
      setToast({ open: true, message: "Profil mis a jour !", type: "success" });
    }
    setSaving(false);
  }

  if (loading || !profile) {
    return <div className="text-[#7A7268]">Chargement...</div>;
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Mon profil</h1>

      {/* Stats card */}
      <Card className="p-6 flex flex-col sm:flex-row items-start sm:items-center gap-6">
        <div className="flex items-center gap-4">
          <RankBadge elo={profile.elo_standard} size="lg" />
          <div>
            <p className="text-xl font-bold">{profile.username}</p>
            <p className="text-sm text-[#7A7268]">
              {profile.rank_standard} - {profile.country_code}
            </p>
          </div>
        </div>
        <div className="flex gap-6">
          <div className="text-center">
            <EloDisplay elo={profile.elo_standard} size="sm" />
            <p className="text-xs text-[#7A7268]">Elo Standard</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold font-mono">{profile.total_matches}</p>
            <p className="text-xs text-[#7A7268]">Matchs</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold font-mono">
              {profile.total_matches > 0
                ? Math.round((profile.total_wins / profile.total_matches) * 100)
                : 0}%
            </p>
            <p className="text-xs text-[#7A7268]">Win rate</p>
          </div>
        </div>
      </Card>

      {/* Edit form */}
      <Card className="p-6">
        <h2 className="text-lg font-bold mb-4">Modifier mon profil</h2>
        <form onSubmit={handleSave} className="space-y-4 max-w-md">
          <Input
            label="Nom d'affichage"
            value={form.display_name}
            onChange={(e) =>
              setForm((p) => ({ ...p, display_name: e.target.value }))
            }
            placeholder="Ton nom public"
          />
          <Input
            label="Bio"
            value={form.bio}
            onChange={(e) =>
              setForm((p) => ({ ...p, bio: e.target.value }))
            }
            placeholder="Quelques mots sur toi..."
          />
          <Input
            label="Ville"
            value={form.city}
            onChange={(e) =>
              setForm((p) => ({ ...p, city: e.target.value }))
            }
            placeholder="Geneve, Paris..."
          />
          <Select
            label="Langue"
            value={form.preferred_language}
            onChange={(e) =>
              setForm((p) => ({ ...p, preferred_language: e.target.value }))
            }
            options={[
              { value: "fr", label: "Francais" },
              { value: "en", label: "English" },
            ]}
          />
          <Select
            label="Visibilite du profil"
            value={form.profile_visibility}
            onChange={(e) =>
              setForm((p) => ({ ...p, profile_visibility: e.target.value }))
            }
            options={[
              { value: "public", label: "Public" },
              { value: "private", label: "Prive" },
            ]}
          />
          <Button type="submit" loading={saving}>
            Enregistrer
          </Button>
        </form>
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
