import React, { useState } from "react";
import { ArrowLeft, LogOut, Trash2, Shield, Check } from "lucide-react";
import { TEAMS, IPL_LOGO_URL, getTeamLogoFallback } from "../data/iplData";

export default function ProfilePage({
  user,
  playerName,
  onSaveName,
  stats,
  onSignOut,
  onDeleteAccount,
  onBack,
}) {
  const [nameInput, setNameInput] = useState(playerName || "");
  const [savedToast, setSavedToast] = useState(false);

  const favTeamInfo =
    TEAMS.find((t) => t.code === stats.favouriteTeam) || TEAMS[0];
  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "December 2026";

  const handleSave = (e) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    onSaveName(nameInput.trim());
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  return (
    <div className="min-h-screen text-[#f5f5f7] pb-16">
      {/* Top Navbar */}
      <nav className="sticky top-0 z-50 px-4 pt-3">
        <div className="max-w-5xl mx-auto liquid-glass rounded-full px-5 h-14 flex items-center justify-between gap-3">
          <button
            onClick={onBack}
            className="liquid-pill flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-full cursor-pointer"
          >
            <ArrowLeft size={14} /> Back
          </button>

          <div className="flex items-center gap-2.5">
            <img
              src={IPL_LOGO_URL}
              alt="TATA IPL"
              className="h-7 w-auto object-contain bg-white rounded-lg px-1.5 py-0.5"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <span className="text-sm font-semibold">Your Profile</span>
          </div>

          <button
            onClick={onSignOut}
            className="liquid-pill flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-full text-white/80 hover:text-white cursor-pointer"
          >
            <LogOut size={13} /> Sign out
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        {/* Profile Header */}
        <section className="space-y-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-yellow-400">
            Your Profile
          </p>
          <div className="flex flex-wrap items-center gap-4">
            {user?.user_metadata?.avatar_url ? (
              <img
                src={user.user_metadata.avatar_url}
                alt={playerName}
                className="w-16 h-16 rounded-full border-2 border-white/25 object-cover shadow-xl"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 text-black font-black text-2xl flex items-center justify-center shadow-xl">
                {(playerName || "N")[0].toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="text-4xl sm:text-5xl font-black tracking-tight uppercase">
                {user?.user_metadata?.full_name || playerName}
              </h1>
              <p className="text-sm text-[#a1a1a6] mt-0.5">
                Signed in as{" "}
                <span className="text-white/85">
                  {user?.email || "Guest (Local Mode)"}
                </span>
                . Playing since {memberSince}.
              </p>
            </div>
          </div>

          {/* Games / Seasons / Titles */}
          <div className="grid grid-cols-3 gap-3 max-w-md pt-2">
            <div className="liquid-card rounded-2xl p-4">
              <p className="text-3xl font-black leading-none">{stats.games}</p>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#a1a1a6] mt-1.5">
                Games
              </p>
            </div>
            <div className="liquid-card rounded-2xl p-4">
              <p className="text-3xl font-black leading-none">{stats.seasons}</p>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#a1a1a6] mt-1.5">
                Seasons
              </p>
            </div>
            <div className="liquid-card rounded-2xl p-4">
              <p className="text-3xl font-black leading-none">{stats.titles}</p>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#a1a1a6] mt-1.5">
                Titles
              </p>
            </div>
          </div>
        </section>

        {/* Favourite Player & Favourite Team */}
        <section className="grid md:grid-cols-2 gap-4">
          <div className="liquid-card rounded-[26px] p-5 space-y-3 border-t-2 border-t-yellow-400">
            <p className="text-[11px] font-bold uppercase tracking-widest text-yellow-400">
              Favourite Player
            </p>
            {stats.favouritePlayer ? (
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white text-black font-black text-2xl flex items-center justify-center shrink-0 shadow-lg">
                  {stats.favouritePlayer.rating}
                </div>
                <div className="min-w-0">
                  <h2 className="text-2xl font-black uppercase truncate">
                    {stats.favouritePlayer.name}
                  </h2>
                  <p className="text-xs text-[#a1a1a6]">
                    {stats.favouritePlayer.role}
                  </p>
                  <p className="text-xs text-white/80 mt-1">
                    Went for him {stats.favouritePlayer.attempts} times · bought
                    him {stats.favouritePlayer.bought} times · ₹
                    {Number(stats.favouritePlayer.spent).toFixed(2)} Cr
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-white/50">
                Play an auction to see your most-targeted player.
              </p>
            )}
          </div>

          <div className="liquid-card rounded-[26px] p-5 space-y-3 border-t-2 border-t-yellow-400">
            <p className="text-[11px] font-bold uppercase tracking-widest text-yellow-400">
              Favourite Team
            </p>
            <div className="flex items-center gap-4">
              <img
                src={favTeamInfo.logo}
                alt={favTeamInfo.code}
                className="w-16 h-16 object-contain bg-white rounded-2xl p-1.5 shrink-0 shadow-lg"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = getTeamLogoFallback(
                    favTeamInfo.code,
                    favTeamInfo.color
                  );
                }}
              />
              <div className="min-w-0">
                <h2 className="text-2xl font-black uppercase truncate">
                  {favTeamInfo.name}
                </h2>
                <p className="text-xs text-[#a1a1a6] mt-1">
                  Your pick in {stats.favouriteTeamCount || 0} games
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Players You Go For */}
        <section className="liquid-card rounded-[28px] p-6 space-y-4">
          <h3 className="text-sm font-black uppercase tracking-widest">
            Players You Go For
          </h3>
          {stats.playersYouGoFor && stats.playersYouGoFor.length > 0 ? (
            <div className="divide-y divide-white/10">
              {stats.playersYouGoFor.map((p) => (
                <div key={p.name} className="py-3 first:pt-0 last:pb-0">
                  <p className="text-sm font-bold text-white">{p.name}</p>
                  <p className="text-xs text-[#a1a1a6] mt-0.5">
                    Went for him {p.attempts} times · bought him {p.bought}{" "}
                    times · ₹{Number(p.spent).toFixed(2)} Cr
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-white/50">
              No auction history yet. Start bidding to build your profile stats.
            </p>
          )}
        </section>

        {/* Your Name in Rooms */}
        <section className="liquid-card rounded-[28px] p-6 space-y-3">
          <h3 className="text-sm font-black uppercase tracking-widest">
            Your Name in Rooms
          </h3>
          <form onSubmit={handleSave} className="flex gap-3">
            <input
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Enter display name"
              className="flex-1 bg-white/[0.06] border border-white/15 focus:border-white/40 rounded-2xl px-4 py-3 text-sm font-medium outline-none"
            />
            <button
              type="submit"
              className="liquid-pill-blue px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-wider text-white flex items-center gap-1.5 cursor-pointer"
            >
              {savedToast ? (
                <>
                  <Check size={14} /> Saved
                </>
              ) : (
                "Save"
              )}
            </button>
          </form>
        </section>

        {/* Your Data */}
        <section className="liquid-card rounded-[28px] p-6 space-y-3">
          <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
            <Shield size={14} className="text-emerald-400" />
            Your Data
          </h3>
          <p className="text-xs text-[#a1a1a6]">
            Your display name, favourite team, and auction history are kept
            locally (and linked to your Google account when signed in).
          </p>
          <button
            onClick={onDeleteAccount}
            className="liquid-pill flex items-center gap-2 text-xs font-black uppercase tracking-wider px-5 py-2.5 rounded-xl text-red-300 border-red-400/30 hover:bg-red-500/20 cursor-pointer"
          >
            <Trash2 size={14} /> Delete My Account
          </button>
        </section>
      </main>
    </div>
  );
}