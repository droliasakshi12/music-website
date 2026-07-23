import { useEffect, useState } from "react";
import { UserCircle, Music, Briefcase, Phone, GraduationCap, Clock, Pencil } from "lucide-react";
import toast from "react-hot-toast";
import Field from "../../components/ui/Field";

const backend_url = import.meta.env.VITE_BACKEND_URL;

function DetailRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 border border-gray-100 rounded-xl px-4 py-3">
      <Icon size={18} className="text-[#E38B1A] shrink-0" />
      <div>
        <p className="text-xs text-gray-400">{label}</p>
        <p className="text-sm text-[#1B1B1B]">{value || "Not set"}</p>
      </div>
    </div>
  );
}

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    picture: "",
    role: "",
    phone: "",
    qualification: "",
    experience_years: "",
  });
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
        setForm({
          picture: data.picture || "",
          role: data.role || "",
          phone: data.phone || "",
          qualification: data.qualification || "",
          experience_years: data.experience_years ?? "",
        });
      } catch (error) {
        console.log(error);
        toast.error("Couldn't load your profile. Please try again later.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSave(e) {
    e.preventDefault();

    setSaving(true);
    try {
      const res = await fetch(`${backend_url}/api/teacher/me`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          picture: form.picture,
          role: form.role,
          phone: form.phone,
          qualification: form.qualification,
          experience_years:
            form.experience_years === "" ? null : Number(form.experience_years),
        }),
      });
      if (!res.ok) throw new Error("Failed to update profile");

      setProfile((prev) => ({ ...prev, ...form }));
      setIsEditing(false);
      toast.success("Profile updated.");
    } catch (error) {
      console.log(error);
      toast.error("Couldn't update your profile.");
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
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            {form.picture ? (
              <img
                src={form.picture}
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

          {!isEditing && (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-1.5 px-3 py-2 min-h-11 text-sm text-[#E38B1A] border border-[#E38B1A]/30 rounded-xl hover:bg-[#E38B1A]/10 transition shrink-0"
            >
              <Pencil size={14} />
              Edit
            </button>
          )}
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
          Name, email, and specialization (instruments taught) are managed by the
          admin.
        </p>

        {isEditing ? (
          <form onSubmit={handleSave} className="mt-6 grid gap-4">
            <Field
              id="profile-picture"
              label="Profile Photo URL"
              icon={UserCircle}
              type="url"
              name="picture"
              value={form.picture}
              onChange={handleChange}
              placeholder="https://…"
            />

            <Field
              id="profile-role"
              label="Role"
              icon={Briefcase}
              type="text"
              name="role"
              value={form.role}
              onChange={handleChange}
              placeholder="e.g. Senior Piano Instructor"
            />

            <Field
              id="profile-phone"
              label="Phone Number"
              icon={Phone}
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="Phone number"
            />

            <Field
              id="profile-qualification"
              label="Qualification"
              icon={GraduationCap}
              type="text"
              name="qualification"
              value={form.qualification}
              onChange={handleChange}
              placeholder="e.g. B.A. in Music Performance"
            />

            <Field
              id="profile-experience"
              label="Years of Experience"
              icon={Clock}
              type="number"
              min="0"
              max="80"
              name="experience_years"
              value={form.experience_years}
              onChange={handleChange}
              placeholder="Years of experience"
            />

            <button
              type="submit"
              disabled={saving}
              className="py-3 min-h-11 bg-[#E38B1A] text-white rounded-2xl hover:bg-orange-600 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </form>
        ) : (
          <div className="mt-6 grid gap-3">
            <DetailRow icon={Briefcase} label="Role" value={form.role} />
            <DetailRow icon={Phone} label="Phone Number" value={form.phone} />
            <DetailRow icon={GraduationCap} label="Qualification" value={form.qualification} />
            <DetailRow
              icon={Clock}
              label="Experience"
              value={form.experience_years !== "" ? `${form.experience_years} years` : ""}
            />
          </div>
        )}
      </div>
    </div>
  );
}
