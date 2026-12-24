import React, { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import localize from "@/lib/i18n/localize";
import { base44 } from "@/api/base44Client";
import { Image as ImageIcon, LogOut, Loader2, Camera, Pencil, Check, History, CreditCard, Heart, Inbox, Settings, KeyRound, Trash2, Download, HelpCircle, Ban, UserPlus, Eye, Users, Upload, Smartphone, ListChecks, Share2 } from "lucide-react";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/AuthContext";
import WhirlpoolBadges from "@/components/WhirlpoolBadges";
import MembershipDialog from "@/components/MembershipDialog";
import TrialStatusNote from "@/components/TrialStatusNote";
import AdminAccessGrant from "@/components/AdminAccessGrant";
import DeleteAccountDialog from "@/components/DeleteAccountDialog";
import StoreArtworkDialog from "@/components/StoreArtworkDialog";
import { StarEmblem } from "@/components/ElevationBadges";
import Medallion from "@/components/Medallion";
import UserBadge from "@/components/UserBadge";
import { displayName } from "@/lib/userName";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { isHandset, listHandsets } from "@/lib/deviceSessions";
import ManageDevices from "@/components/ManageDevices";

export default function ProfileMenu({ onNavigate, onShowIntro }) {
  const { user: authUser, refreshUser } = useAuth();
  const { t } = useTranslation();
  const [localOverride, setLocalOverride] = useState(null);
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [newSupportCount, setNewSupportCount] = useState(0);
  const [subDialogOpen, setSubDialogOpen] = useState(false);
  const [grantOpen, setGrantOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [artworkOpen, setArtworkOpen] = useState(false);
  const [phonesOpen, setPhonesOpen] = useState(false);
  const [phoneState, setPhoneState] = useState(null);
  const fileRef = useRef(null);
  const menuRef = useRef(null);

  // Merge the AuthContext user (already loaded, reliable) with any local
  // optimistic override (e.g. right after a photo/name change before the
  // server round-trip completes).
  const user = localOverride ? { ...authUser, ...localOverride } : authUser;

  // Re-fetch whenever the menu opens so newly-earned badges appear.
  useEffect(() => {
    if (open) {
      refreshUser();
      setLocalOverride(null);
      if (authUser?.role === "admin") {
        base44.entities.SupportMessage.count({ status: "new" })
          .then(setNewSupportCount)
          .catch(() => {});
      }
    }
  }, [open]);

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
      setLocalOverride({ profile_image_url: file_url });
      refreshUser();
    } catch (err) {
      // ignore
    }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleLogout = async () => {
    await base44.auth.logout();
  };

  // Opens the membership window inside the app: brand, features, every plan,
  // and an in-app way to cancel an existing subscription. Nothing here ever
  // sends anyone to an outside site.
  const handleManageSubscription = () => {
    setOpen(false);
    setSubDialogOpen(true);
  };

  // 17-2: the member opens their own handsets on demand, not only when the
  // fourth phone is already locked out. Without this there was no way to free a
  // slot voluntarily — which is the only way a wrongly-registered phone leaves
  // the list.
  const openPhones = async () => {
    setOpen(false);
    try {
      const res = await listHandsets();
      setPhoneState(res);
      setPhonesOpen(true);
    } catch (e) {
      // A handset that cannot be read says nothing rather than opening empty.
    }
  };

  const startEditName = () => {
    setNameDraft(displayName(user) || "");
    setEditingName(true);
  };

  const saveName = async () => {
    const name = nameDraft.trim();
    if (!name) return;
    setSavingName(true);
    try {
      // full_name is a built-in that updateMe cannot change, so the editable
      // name is stored in the custom display_name field.
      await base44.auth.updateMe({ display_name: name });
      setLocalOverride({ display_name: name });
      refreshUser();
      setEditingName(false);
    } catch (e) {
      // ignore
    }
    setSavingName(false);
  };

  const initial = (displayName(user) || user?.email || "?")[0]?.toUpperCase() || "?";
  const hasBadge = user?.has_badge_of_honour;
  const hasStar = user?.has_gold_star;
  const whirlpoolReached = Array.isArray(user?.total_milestones_reached) ? user.total_milestones_reached : [];

  return localize(
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative w-11 h-11 rounded-full overflow-hidden shadow-sm shrink-0 ring-1 ring-slate-200 hover:ring-slate-300 transition group"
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
      <div
        className="absolute top-1/2 -translate-y-1/2 left-full ml-1 hidden sm:block"
        title={t("profile.elevationsEarned")}
      >
        {whirlpoolReached.length > 0 ? (
          <UserBadge reached={whirlpoolReached} size={26} />
        ) : (hasBadge || hasStar) ? (
          <Medallion earned size={26}>
            <StarEmblem earned />
          </Medallion>
        ) : null}
      </div>

      {open && (
        <div className="absolute right-0 mt-2 w-64 max-h-[calc(100dvh_-_6rem)] overflow-y-auto overscroll-contain bg-neutral-900 text-neutral-200 rounded-2xl shadow-xl border border-neutral-800 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
          {/* Profile head */}
          <div className="p-4 flex flex-col items-center text-center border-b border-neutral-800 bg-neutral-950/60">
            <div className="relative">
              <div className="w-16 h-16 rounded-full overflow-hidden ring-2 ring-neutral-700 shadow-sm">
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
                className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-neutral-800 shadow-md ring-1 ring-neutral-700 flex items-center justify-center hover:bg-neutral-700 transition disabled:opacity-50 after:absolute after:-inset-2.5 after:content-['']"
                title={t("profile.uploadPhoto")}
              >
                {uploading ? <Loader2 className="w-3 h-3 animate-spin text-neutral-300" /> : <Camera className="w-3 h-3 text-neutral-300" />}
              </button>
            </div>
            {editingName ? (
              <div className="mt-2.5 w-full flex items-center gap-1.5 justify-center">
                <Input
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && saveName()}
                  placeholder={t("profile.chooseName")}
                  maxLength={40}
                  autoFocus
                  className="h-8 text-sm max-w-[140px] border-neutral-700 bg-neutral-900 text-neutral-100 placeholder:text-neutral-500"
                />
                <button
                  onClick={saveName}
                  disabled={savingName || !nameDraft.trim()}
                  className="w-7 h-7 rounded-full bg-amber-400 text-black flex items-center justify-center disabled:opacity-50 hover:bg-amber-300 transition"
                  title={t("profile.saveName")}
                >
                  {savingName ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={() => setEditingName(false)}
                  className="text-xs text-neutral-400 hover:text-neutral-200 px-1"
                  title={t("profile.cancel")}
                >
                  {t("profile.cancel")}
                </button>
              </div>
            ) : (
              <div className="mt-2.5 flex items-center justify-center gap-1.5 max-w-full">
                <p className="text-sm font-semibold text-neutral-100 truncate max-w-[150px]">{displayName(user) || t("profile.yourProfile")}</p>
                <button
                  onClick={startEditName}
                  className="text-neutral-400 hover:text-neutral-100 transition shrink-0"
                  title={t("profile.editName")}
                >
                  <Pencil className="w-3 h-3" />
                </button>
              </div>
            )}
            <p className="text-xs text-neutral-400 truncate max-w-full mt-1">{user?.email}</p>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          </div>

          {/* Deleting the account is a promise to the member and a requirement
              of the app stores: it sits at the top of the menu, where it is
              seen, rather than buried under the badges below. */}
          <div className="p-2 border-b border-neutral-800">
            <p className="px-3 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-500">
              {t("profile.accountSection")}
            </p>
            <button
              onClick={() => { setDeleteOpen(true); setOpen(false); }}
              className="w-full flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm text-rose-400 hover:bg-rose-500/10 transition"
            >
              <Trash2 className="w-4 h-4" /> {t("profile.deleteAccount")}
            </button>
          </div>

          {/* Navigation */}
          {onNavigate && (
            <div className="p-2 border-b border-neutral-800">
              <button
                onClick={() => { onNavigate("history"); setOpen(false); }}
                className="w-full flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm text-neutral-300 hover:bg-neutral-800 transition"
              >
                <History className="w-4 h-4" /> {t("tab.history")}
              </button>
              <button
                onClick={() => { onNavigate("plans"); setOpen(false); }}
                className="w-full flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm text-neutral-300 hover:bg-neutral-800 transition"
              >
                <CreditCard className="w-4 h-4" /> {t("tab.plans")}
              </button>
              {onShowIntro && (
                <button
                  onClick={() => { onShowIntro(); setOpen(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm text-neutral-300 hover:bg-neutral-800 transition"
                >
                  <HelpCircle className="w-4 h-4" /> {t("intro.title")}
                </button>
              )}
              <button
                onClick={() => { onNavigate("contact"); setOpen(false); }}
                className="w-full flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm text-neutral-300 hover:bg-neutral-800 transition"
              >
                <Heart className="w-4 h-4" /> {t("tab.support")}
              </button>
              {/* The owner's own tools, gathered under one heading so the
                  marker grid is found in one look instead of being buried
                  among them. */}
              {user?.role === "admin" && (
                <p className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-500">
                  Owner
                </p>
              )}
              {user?.role === "admin" && (
                <Link
                  to="/markers"
                  onClick={() => setOpen(false)}
                  className="w-full flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm text-neutral-300 hover:bg-neutral-800 transition"
                >
                  <ListChecks className="w-4 h-4" /> Every marker and its weight
                </Link>
              )}
              {user?.role === "admin" && (
                <Link
                  to="/support-inbox"
                  onClick={() => setOpen(false)}
                  className="w-full flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm text-neutral-300 hover:bg-neutral-800 transition"
                >
                  <Inbox className="w-4 h-4" /> {t("profile.supportInbox")}
                  {newSupportCount > 0 && (
                    <span className="ml-auto min-w-[20px] h-5 px-1.5 rounded-full bg-rose-500 text-white text-xs font-semibold flex items-center justify-center">
                      {newSupportCount}
                    </span>
                  )}
                </Link>
              )}
              {user?.role === "admin" && (
                <Link
                  to="/blocked-emails"
                  onClick={() => setOpen(false)}
                  className="w-full flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm text-neutral-300 hover:bg-neutral-800 transition"
                >
                  <Ban className="w-4 h-4" /> Blocked addresses
                </Link>
              )}
              {user?.role === "admin" && (
                <Link
                  to="/signups"
                  onClick={() => setOpen(false)}
                  className="w-full flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm text-neutral-300 hover:bg-neutral-800 transition"
                >
                  <UserPlus className="w-4 h-4" /> Everyone who signed up
                </Link>
              )}
              {user?.role === "admin" && (
                <Link
                  to="/visitor-analyses"
                  onClick={() => setOpen(false)}
                  className="w-full flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm text-neutral-300 hover:bg-neutral-800 transition"
                >
                  <Eye className="w-4 h-4" /> What people analysed
                </Link>
              )}
              {user?.role === "admin" && (
                <Link
                  to="/visitors"
                  onClick={() => setOpen(false)}
                  className="w-full flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm text-neutral-300 hover:bg-neutral-800 transition"
                >
                  <Users className="w-4 h-4" /> Who visited
                </Link>
              )}
              {user?.role === "admin" && (
                <Link
                  to="/social-stats"
                  onClick={() => setOpen(false)}
                  className="w-full flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm text-neutral-300 hover:bg-neutral-800 transition"
                >
                  <Share2 className="w-4 h-4" /> Social stats
                </Link>
              )}
              {user?.role === "admin" && (
                <button
                  onClick={() => { setGrantOpen(true); setOpen(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm text-neutral-300 hover:bg-neutral-800 transition"
                >
                  <KeyRound className="w-4 h-4" /> {t("admin.grants")}
                </button>
              )}
              {user?.role === "admin" && (
                <button
                  onClick={() => { setArtworkOpen(true); setOpen(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm text-neutral-300 hover:bg-neutral-800 transition"
                >
                  <Download className="w-4 h-4" /> Store artwork
                </button>
              )}
              {user?.role === "admin" && (
                <Link
                  to="/release-upload"
                  onClick={() => setOpen(false)}
                  className="w-full flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm text-neutral-300 hover:bg-neutral-800 transition"
                >
                  <Upload className="w-4 h-4" /> Send a build to Play
                </Link>
              )}
            </div>
          )}

          {/* Trial status — the exact day the free trial ends, and that it never charges. */}
          <TrialStatusNote
            variant="compact"
            onSeePlans={onNavigate ? () => { onNavigate("plans"); setOpen(false); } : undefined}
          />

          {/* Magic achieved — all badges in one place */}
          <WhirlpoolBadges reached={whirlpoolReached} hasStar={hasStar} hasBadge={hasBadge} />

          {/* Actions */}
          <div className="p-2">
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="w-full flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm text-neutral-300 hover:bg-neutral-800 transition disabled:opacity-50"
            >
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
              {uploading ? t("profile.uploading") : t("profile.changePhoto")}
            </button>
            <a
              href="/check-a-message"
              className="w-full flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm text-neutral-300 hover:bg-neutral-800 transition"
            >
              <Smartphone className="w-4 h-4" />
              Check a message with the side button
            </a>
            {isHandset() && (
              <button
                onClick={openPhones}
                className="w-full flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm text-neutral-300 hover:bg-neutral-800 transition"
              >
                <Smartphone className="w-4 h-4" /> Your phones
              </button>
            )}
            <button
              onClick={handleManageSubscription}
              className="w-full flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm text-neutral-300 hover:bg-neutral-800 transition"
            >
              <Settings className="w-4 h-4" />
              {t("profile.manageSubscription")}
            </button>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm text-rose-400 hover:bg-rose-500/10 transition"
            >
              <LogOut className="w-4 h-4" /> {t("profile.signOut")}
            </button>
          </div>
        </div>
      )}

      <MembershipDialog
        open={subDialogOpen}
        onOpenChange={setSubDialogOpen}
      />

      <AdminAccessGrant open={grantOpen} onOpenChange={setGrantOpen} />

      <DeleteAccountDialog open={deleteOpen} onOpenChange={setDeleteOpen} />

      <StoreArtworkDialog open={artworkOpen} onOpenChange={setArtworkOpen} />

      <ManageDevices
        open={phonesOpen}
        onOpenChange={setPhonesOpen}
        devices={phoneState?.devices}
        current={phoneState?.current}
        onChanged={(res) =>
          setPhoneState((s) => ({ ...(s || {}), devices: res?.devices || s?.devices || [] }))
        }
      />
    </div>
  );
}