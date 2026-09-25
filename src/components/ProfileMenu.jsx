import React, { useState, useRef, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Image as ImageIcon, Award, Star, LogOut, Loader2, Camera, X } from "lucide-react";
import { Image } from "@/components/ui/image";
import WhirlpoolBadges from "@/components/WhirlpoolBadges";

export default function ProfileMenu() {
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
    };
    if (open) document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      await base44.auth.updateMe({ profile_image_url: file_url });
      setUser((u) => ({ ...u, profile_image_url: file_url }));
    } catch (err) {
      // ignore
    }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleLogout = async () => {
    await base44.auth.logout();
  };

  const initial = user?.full_name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || "?";
  const hasBadge = user?.has_badge_of_honour;
  const hasStar = user?.has_gold_star;
  const whirlpoolReached = Array.isArray(user?.total_milestones_reached) ? user.total_milestones_reached : [];

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative w-9 h-9 rounded-full overflow-hidden shadow-sm shrink-0 ring-1 ring-slate-200 hover:ring-slate-300 transition group"
        aria-label="Profile"
      >
        {user?.profile_image_url ? (
          <Image src={user.profile_image_url} alt="Profile" className="w-full h-full" fittingType="fill" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-slate-900 text-white text-sm font-semibold">
            {initial}
          </div>
        )}
      </button>
      {(hasBadge || hasStar) && (
        <span
          className="absolute top-1/2 -translate-y-1/2 left-full ml-1.5 w-7 h-7 rounded-full flex items-center justify-center"
          style={{
            background: "radial-gradient(circle at 35% 30%, #ffe9a8, #e0a93a 55%, #b07a1e)",
            boxShadow: "0 0 0 1.5px #fff, 0 0 0 2.5px rgba(176,122,30,0.5), 0 2px 6px rgba(200,140,40,0.55)",
          }}
          title="Elevations earned"
        >
          <Star className="w-4 h-4 text-amber-50" fill="#fff7e0" strokeWidth={1.5} />
        </span>
      )}

      {open && (
        <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50 animate-in fade-in slide-in-from-top-1 duration-150">
          {/* Profile head */}
          <div className="p-4 flex flex-col items-center text-center border-b border-slate-100 bg-slate-50/50">
            <div className="relative">
              <div className="w-16 h-16 rounded-full overflow-hidden ring-2 ring-slate-200 shadow-sm">
                {user?.profile_image_url ? (
                  <Image src={user.profile_image_url} alt="Profile" className="w-full h-full" fittingType="fill" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-slate-900 text-white text-xl font-semibold">
                    {initial}
                  </div>
                )}
              </div>
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white shadow-md ring-1 ring-slate-200 flex items-center justify-center hover:bg-slate-50 transition disabled:opacity-50"
                title="Upload photo"
              >
                {uploading ? <Loader2 className="w-3 h-3 animate-spin text-slate-600" /> : <Camera className="w-3 h-3 text-slate-600" />}
              </button>
            </div>
            <p className="mt-2.5 text-sm font-semibold text-slate-900 truncate max-w-full">{user?.full_name || "Your profile"}</p>
            <p className="text-xs text-slate-500 truncate max-w-full">{user?.email}</p>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          </div>

          {/* Badges */}
          <div className="p-4 border-b border-slate-100">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-2.5">Elevations deserved</p>
            <div className="flex flex-wrap gap-2">
              {hasStar ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-amber-50 border border-amber-300 text-amber-700 text-xs font-semibold shadow-sm">
                  ⭐ Gold Star
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white border border-slate-300 text-slate-600 text-xs font-medium shadow-sm">
                  ⭐ Gold Star
                </span>
              )}
              {hasBadge ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-amber-50 border border-amber-300 text-amber-700 text-xs font-semibold shadow-sm">
                  🏅 Badge of Honour
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white border border-slate-300 text-slate-600 text-xs font-medium shadow-sm">
                  🏅 Badge of Honour
                </span>
              )}
            </div>
          </div>

          {/* Whirlpool phase badges */}
          <WhirlpoolBadges reached={whirlpoolReached} />

          {/* Actions */}
          <div className="p-2">
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm text-slate-700 hover:bg-slate-50 transition disabled:opacity-50"
            >
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
              {uploading ? "Uploading…" : "Change photo"}
            </button>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm text-rose-600 hover:bg-rose-50 transition"
            >
              <LogOut className="w-4 h-4" /> Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}