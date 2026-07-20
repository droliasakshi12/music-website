import { useEffect, useState } from "react";
import { UserCircle, Music } from "lucide-react";
import toast from "react-hot-toast";
import Field from "../../components/ui/Field";

const backend_url = import.meta.env.VITE_BACKEND_URL;

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [picture, setPicture] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${backend_url}/api/teacher/me`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to load profile");
        const data = await res.json();
        setProfile(data);
        setPicture(data.picture || "");
      } catch (error) {
        console.log(error);
        toast.error("Couldn't load your profile. Please try again later.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function handleSave(e) {
    e.preventDefault();

    setSaving(true);
    try {
      const res = await fetch(`${backend_url}/api/teacher/me`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ picture }),
      });
      if (!res.ok) throw new Error("Failed to update profile");

      setProfile((prev) => ({ ...prev, picture }));
      toast.success("Profile photo updated.");
    } catch (error) {
      console.log(error);
      toast.error("Couldn't update your profile photo.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="animate-pulse bg-gray-200 rounded-2xl h-64 max-w-xl" />;
  }

  if (!profile) return null;

  return (
    <div>
      <h1 className="text-3xl sm:text-4xl font-display text-[#1B1B1B]">Profile</h1>

      <div className="mt-8 max-w-xl bg-white border border-gray-200 rounded-2xl p-6">
        <div className="flex items-center gap-4">
          {picture ? (
            <img
              src={picture}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-full object-cover"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-[#E38B1A]/10 flex items-center justify-center">
              <UserCircle size={32} className="text-[#E38B1A]" />
            </div>
          )}

          <div>
            <p className="text-lg font-display text-[#1B1B1B]">{profile.name}</p>
            <p className="text-sm text-gray-500">{profile.email}</p>
          </div>
        </div>

        {profile.specialization.length > 0 && (
          <div className="mt-4 flex items-center gap-2 flex-wrap">
            <Music size={16} className="text-[#E38B1A]" />
            {profile.specialization.map((s) => (
              <span
                key={s}
                className="rounded-full px-3 py-1 text-xs bg-[#E38B1A]/10 text-[#E38B1A]"
              >
                {s}
              </span>
            ))}
          </div>
        )}

        <p className="mt-2 text-xs text-gray-400">
          Name, email, and specialization are managed by the admin.
        </p>

        <form onSubmit={handleSave} className="mt-6 grid gap-4">
          <Field
            id="profile-picture"
            label="Profile Photo URL"
            icon={UserCircle}
            type="url"
            value={picture}
            onChange={(e) => setPicture(e.target.value)}
            placeholder="https://…"
          />

          <button
            type="submit"
            disabled={saving}
            className="py-3 min-h-11 bg-[#E38B1A] text-white rounded-2xl hover:bg-orange-600 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {saving ? "Saving..." : "Save Photo"}
          </button>
        </form>
      </div>
    </div>
  );
}
