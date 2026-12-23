import React, { useState } from "react";
import {
  Plus,
  Check,
  Play,
  Link2,
  Send,
  ChevronRight,
  Users,
  SlidersHorizontal,
  MessageSquare,
  Globe,
  User,
} from "lucide-react";
import {
  TEAMS,
  SQUAD_PRESETS,
  IPL_LOGO_URL,
  getTeamLogoFallback,
} from "../data/iplData";

const AI_LEVELS = ["EASY", "MEDIUM", "HARD", "MASTER"];

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export default function HomeLobby({
  hostName,
  playerName,
  setPlayerName,
  myTeamCode,
  setMyTeamCode,
  roomCode,
  roomTeams,
  publicRooms,
  rules,
  onUpdateRules,
  isHost,
  chatMessages,
  onSendChat,
  onSwitchTeam,
  onCreateRoom,
  onJoinRoom,
  onStartAuction,
  isOnline,
  user,
  onGoogleLogin,
  onOpenProfile,
}) {
  const [joinInput, setJoinInput] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);
  const [chatInput, setChatInput] = useState("");

  const selectedTeam = TEAMS.find((t) => t.code === myTeamCode) || TEAMS[0];
  const inviteUrl = `${window.location.origin}${window.location.pathname}?room=${roomCode}`;

  const currentPreset =
    SQUAD_PRESETS.find(
      (p) => p.maxSquad === rules.maxSquad && p.maxOverseas === rules.maxOverseas
    )?.id || "full25";

  const copyInviteLink = () => {
    navigator.clipboard.writeText(inviteUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    onSendChat(chatInput.trim());
    setChatInput("");
  };

  // ==================== ROOM LOBBY ====================
  if (roomCode) {
    const humanCount = roomTeams.filter((t) => t.owner_name).length;
    const aiCount = rules.aiEnabled
      ? roomTeams.filter((t) => !t.owner_name).length
      : 0;

    return (
      <div className="min-h-screen text-[#f5f5f7]">
        <nav className="sticky top-0 z-50 px-4 pt-3">
          <div className="max-w-7xl mx-auto liquid-glass rounded-full px-5 h-14 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src={IPL_LOGO_URL}
                alt="TATA IPL"
                className="h-8 w-auto object-contain bg-white rounded-lg px-1.5 py-0.5"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
              <span className="text-sm font-semibold tracking-tight text-white">
                TATA IPL
              </span>
              <span className="text-xs font-mono text-white/70 bg-white/10 border border-white/15 px-2.5 py-0.5 rounded-full">
                {roomCode}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={copyInviteLink}
                className="liquid-pill flex items-center gap-1.5 text-xs font-medium px-3.5 py-1.5 rounded-full cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check size={13} className="text-emerald-400" /> Copied
                  </>
                ) : (
                  <>
                    <Link2 size={13} /> Invite Friends
                  </>
                )}
              </button>

              <button
                onClick={onStartAuction}
                disabled={!isHost}
                className="liquid-pill-blue flex items-center gap-1.5 text-xs font-semibold px-4 py-1.5 rounded-full disabled:opacity-45 disabled:cursor-not-allowed text-white cursor-pointer"
              >
                <Play size={12} fill="currentColor" />
                {isHost ? "Start Auction" : "Waiting for Host"}
              </button>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-5 py-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-1">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#8e8e93]">
                {rules.format} · {isHost ? "Host Controls Active" : "Guest View"}
              </p>
              <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mt-1">
                Room <span className="font-mono">{roomCode}</span>
              </h1>
              <p className="text-sm text-[#a1a1a6] mt-1">
                {humanCount} manager{humanCount !== 1 ? "s" : ""} ready ·{" "}
                {aiCount} AI · ₹{rules.purse} Cr purse · Max {rules.maxSquad} (
                {rules.maxOverseas} OS) · {rules.bidClock}s clock
              </p>
            </div>

            <div className="flex flex-col items-start sm:items-end gap-1.5">
              <span className="text-[11px] font-medium text-[#8e8e93]">
                AI Difficulty {isHost ? "" : "(Host only)"}
              </span>
              <div className="inline-flex liquid-glass p-1 rounded-full">
                {AI_LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    disabled={!isHost}
                    onClick={() => onUpdateRules({ aiDifficulty: lvl })}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold tracking-wide transition-all duration-300 ${
                      rules.aiDifficulty === lvl
                        ? "bg-white text-black shadow-md"
                        : "text-white/65 hover:text-white"
                    } ${
                      isHost ? "cursor-pointer" : "cursor-not-allowed opacity-65"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 liquid-card rounded-[28px] p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold tracking-tight">
                  Pick your franchise
                </h2>
                <span className="text-xs text-[#a1a1a6]">
                  Switch anytime before the hammer drops
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {TEAMS.map((t) => {
                  const entry = roomTeams.find((rt) => rt.team_code === t.code);
                  const isMine = t.code === myTeamCode;
                  const takenByOther =
                    entry?.owner_name && entry.owner_name !== playerName;

                  return (
                    <button
                      key={t.code}
                      disabled={takenByOther}
                      onClick={() => onSwitchTeam(t.code)}
                      className={`group relative rounded-2xl p-4 flex flex-col items-center text-center transition-all duration-300 border ${
                        isMine
                          ? "bg-white/15 border-white/50 scale-[1.03] shadow-xl"
                          : takenByOther
                          ? "bg-white/[0.03] border-white/5 opacity-45 cursor-not-allowed"
                          : "bg-white/[0.05] border-white/10 hover:bg-white/[0.11] hover:border-white/25 cursor-pointer"
                      }`}
                    >
                      <div
                        className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-0.5 rounded-full"
                        style={{
                          backgroundColor: t.color,
                          opacity: isMine ? 1 : 0.45,
                        }}
                      />
                      <img
                        src={t.logo}
                        alt={t.name}
                        className="w-12 h-12 object-contain mt-1 mb-2.5 transition-transform duration-300 group-hover:scale-110"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = getTeamLogoFallback(
                            t.code,
                            t.color
                          );
                        }}
                      />
                      <p className="text-sm font-semibold text-white leading-none">
                        {t.code}
                      </p>
                      <p className="text-[11px] text-[#a1a1a6] mt-1 line-clamp-1">
                        {t.name}
                      </p>
                      <span
                        className={`mt-2.5 text-[10px] font-medium px-2 py-0.5 rounded-full ${
                          isMine
                            ? "bg-[#0a84ff] text-white"
                            : takenByOther
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-white/10 text-white/60"
                        }`}
                      >
                        {isMine ? "You" : takenByOther ? `${entry.owner_name}${hostName && entry.owner_name === hostName ? " (Host)" : ""}` : "Open"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-4 space-y-5">
              <div className="liquid-card rounded-[28px] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold flex items-center gap-2">
                    <SlidersHorizontal size={14} className="text-[#0a84ff]" />
                    Room Rules
                  </h3>
                  {!isHost && (
                    <span className="text-[10px] text-white/60 bg-white/10 px-2 py-0.5 rounded-full">
                      Read only
                    </span>
                  )}
                </div>

                <div className="divide-y divide-white/10 text-xs">
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-[#a1a1a6]">Format</span>
                    <select
                      disabled={!isHost}
                      value={rules.format}
                      onChange={(e) =>
                        onUpdateRules({ format: e.target.value })
                      }
                      className="bg-transparent text-white font-medium outline-none text-right cursor-pointer disabled:opacity-60"
                    >
                      <option className="bg-[#1c1c1e]" value="Mega Auction">
                        Mega Auction
                      </option>
                      <option className="bg-[#1c1c1e]" value="Quick Auction">
                        Quick Auction
                      </option>
                      <option className="bg-[#1c1c1e]" value="Mini Auction">
                        Mini Auction
                      </option>
                    </select>
                  </div>

                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-[#a1a1a6]">Squad Size</span>
                    <select
                      disabled={!isHost}
                      value={currentPreset}
                      onChange={(e) => {
                        const preset = SQUAD_PRESETS.find(
                          (p) => p.id === e.target.value
                        );
                        if (preset) {
                          onUpdateRules({
                            maxSquad: preset.maxSquad,
                            minSquad: preset.minSquad,
                            maxOverseas: preset.maxOverseas,
                          });
                        }
                      }}
                      className="bg-transparent text-white font-medium outline-none text-right cursor-pointer disabled:opacity-60"
                    >
                      {SQUAD_PRESETS.map((p) => (
                        <option
                          key={p.id}
                          className="bg-[#1c1c1e]"
                          value={p.id}
                        >
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-[#a1a1a6]">Bid clock</span>
                    <select
                      disabled={!isHost}
                      value={rules.bidClock}
                      onChange={(e) =>
                        onUpdateRules({ bidClock: Number(e.target.value) })
                      }
                      className="bg-transparent text-white font-medium outline-none text-right cursor-pointer disabled:opacity-60"
                    >
                      <option className="bg-[#1c1c1e]" value={5}>
                        5 seconds
                      </option>
                      <option className="bg-[#1c1c1e]" value={10}>
                        10 seconds
                      </option>
                      <option className="bg-[#1c1c1e]" value={15}>
                        15 seconds
                      </option>
                      <option className="bg-[#1c1c1e]" value={20}>
                        20 seconds
                      </option>
                    </select>
                  </div>

                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-[#a1a1a6]">Purse</span>
                    <select
                      disabled={!isHost}
                      value={rules.purse}
                      onChange={(e) =>
                        onUpdateRules({ purse: Number(e.target.value) })
                      }
                      className="bg-transparent text-white font-medium outline-none text-right cursor-pointer disabled:opacity-60"
                    >
                      <option className="bg-[#1c1c1e]" value={60}>
                        ₹60 Cr
                      </option>
                      <option className="bg-[#1c1c1e]" value={90}>
                        ₹90 Cr
                      </option>
                      <option className="bg-[#1c1c1e]" value={100}>
                        ₹100 Cr
                      </option>
                      <option className="bg-[#1c1c1e]" value={120}>
                        ₹120 Cr
                      </option>
                    </select>
                  </div>

                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-[#a1a1a6]">AI managers</span>
                    <button
                      type="button"
                      disabled={!isHost}
                      onClick={() =>
                        onUpdateRules({ aiEnabled: !rules.aiEnabled })
                      }
                      className={`w-10 h-6 rounded-full transition-colors p-0.5 flex items-center ${
                        rules.aiEnabled ? "bg-emerald-500" : "bg-white/20"
                      } ${isHost ? "cursor-pointer" : "opacity-60"}`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full bg-white shadow transition-transform duration-300 ${
                          rules.aiEnabled ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              <div className="liquid-card rounded-[28px] p-5 space-y-3">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <Users size={14} className="text-emerald-400" />
                  In the room
                </h3>
                <div className="space-y-2 max-h-28 overflow-y-auto">
                  {roomTeams
                    .filter((rt) => rt.owner_name)
                    .map((rt) => {
                      const info = TEAMS.find((t) => t.code === rt.team_code);
                      return (
                        <div
                          key={rt.team_code}
                          className="flex items-center justify-between text-xs bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2"
                        >
                          <span className="flex items-center gap-2 font-medium">
                            <span
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: info?.color }}
                            />
                            {rt.owner_name}{hostName && rt.owner_name === hostName && (<span className="ml-1 text-yellow-400 font-semibold">(Host)</span>)}
                            {rt.owner_name === playerName && (
                              <span className="text-white/50">(you)</span>
                            )}
                          </span>
                          <span className="text-[11px] font-semibold text-white/70">
                            {rt.team_code}
                          </span>
                        </div>
                      );
                    })}
                </div>
              </div>

              <div className="liquid-card rounded-[28px] p-5 space-y-3">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <MessageSquare size={14} className="text-[#0a84ff]" />
                  Chatter
                </h3>
                <div className="space-y-1.5 max-h-28 overflow-y-auto text-xs pr-1">
                  {chatMessages.map((m, i) => (
                    <p key={i} className="text-[#d2d2d7] leading-relaxed">
                      <span className="font-semibold text-white">
                        {m.sender}:{" "}
                      </span>
                      {m.text}
                    </p>
                  ))}
                </div>
                <form onSubmit={handleChatSubmit} className="flex gap-2">
                  <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Message room..."
                    className="flex-1 bg-white/[0.07] border border-white/15 rounded-full px-3.5 py-1.5 text-xs outline-none focus:border-white/40"
                  />
                  <button
                    type="submit"
                    className="w-8 h-8 rounded-full liquid-pill-blue flex items-center justify-center cursor-pointer"
                  >
                    <Send size={13} />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ==================== LANDING PAGE ====================
  return (
    <div className="min-h-screen text-[#f5f5f7]">
      <nav className="sticky top-0 z-50 px-4 pt-3">
        <div className="max-w-5xl mx-auto liquid-glass rounded-full px-4 sm:px-5 h-13 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img
              src={IPL_LOGO_URL}
              alt="TATA IPL"
              className="h-7 w-auto object-contain bg-white rounded-lg px-1.5 py-0.5"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <span className="text-xs font-semibold tracking-tight text-white">
              TATA IPL
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden sm:flex text-[11px] font-medium text-white/75 items-center gap-1.5">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isOnline ? "bg-emerald-400" : "bg-amber-400"
                }`}
              />
              {isOnline ? "Online" : "Local AI Mode"}
            </span>

            {user ? (
              <button
                onClick={onOpenProfile}
                className="liquid-pill flex items-center gap-2 text-xs font-semibold pl-1.5 pr-3.5 py-1 rounded-full cursor-pointer"
              >
                {user.user_metadata?.avatar_url ? (
                  <img
                    src={user.user_metadata.avatar_url}
                    alt={playerName}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                ) : (
                  <User size={14} />
                )}
                <span className="max-w-[90px] truncate">{playerName}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={onOpenProfile}
                  className="liquid-pill hidden sm:flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-full cursor-pointer"
                >
                  <User size={13} /> Profile
                </button>
                <button
                  onClick={onGoogleLogin}
                  className="bg-white hover:bg-white/90 text-black flex items-center gap-2 text-xs font-bold px-3.5 py-1.5 rounded-full shadow-md transition cursor-pointer"
                >
                  <GoogleIcon />
                  Sign in with Google
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      <section className="relative overflow-hidden pt-16 pb-12 px-5 text-center">
        <div
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[720px] h-[360px] rounded-full blur-[130px] opacity-25 transition-colors duration-700"
          style={{ backgroundColor: selectedTeam.color }}
        />

        <div className="relative z-10 max-w-3xl mx-auto space-y-5">
          <p className="text-xs sm:text-sm font-medium uppercase tracking-[0.22em] text-white/60">
            Mega Auction 2026
          </p>
          <h1 className="text-5xl sm:text-7xl font-semibold tracking-[-0.03em] leading-[1.04] text-white">
            Own the table.
            <br />
            <span
              className="transition-colors duration-500"
              style={{ color: selectedTeam.color }}
            >
              Build the XI.
            </span>
          </h1>
          <p className="text-base sm:text-lg text-[#a1a1a6] max-w-xl mx-auto leading-relaxed">
            73+ current stars, new auction buys & legends. Host private rooms
            with friends, raise your paddle live, and simulate the season.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3 max-w-xl mx-auto">
            <input
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Your name"
              className="w-full sm:w-48 liquid-pill rounded-full px-5 py-3 text-sm font-medium text-white outline-none text-center sm:text-left"
            />
            <button
              onClick={onCreateRoom}
              className="w-full sm:w-auto liquid-pill-blue flex items-center justify-center gap-2 text-white font-medium text-sm px-7 py-3 rounded-full cursor-pointer"
            >
              <Plus size={16} />
              Create Room as {selectedTeam.code}
            </button>
          </div>

          <div className="pt-1 flex items-center justify-center gap-2 max-w-sm mx-auto">
            <input
              value={joinInput}
              onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
              placeholder="Enter 6-letter code"
              maxLength={6}
              className="flex-1 bg-transparent border-b border-white/25 focus:border-white/70 px-2 py-2 text-xs font-mono tracking-[0.2em] uppercase text-center text-white outline-none transition"
            />
            <button
              onClick={() => joinInput && onJoinRoom(joinInput)}
              className="flex items-center gap-1 text-xs font-medium text-[#5ac8fa] hover:underline cursor-pointer"
            >
              Join <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pb-16 space-y-6">
        <div className="text-center">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            Choose your franchise.
          </h2>
          <p className="text-sm text-[#a1a1a6] mt-1">
            Tap a team to preview its colors and claim your default table.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
          {TEAMS.map((t) => {
            const active = t.code === myTeamCode;
            return (
              <button
                key={t.code}
                type="button"
                onClick={() => setMyTeamCode(t.code)}
                className={`group liquid-card rounded-[26px] p-5 flex flex-col items-center text-center cursor-pointer ${
                  active ? "ring-2 ring-white/80 scale-[1.03]" : ""
                }`}
              >
                <img
                  src={t.logo}
                  alt={t.name}
                  className="w-16 h-16 object-contain transition-transform duration-300 group-hover:scale-110"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = getTeamLogoFallback(t.code, t.color);
                  }}
                />
                <p className="text-base font-semibold text-white mt-3 leading-none">
                  {t.code}
                </p>
                <p className="text-[11px] text-[#a1a1a6] mt-1 line-clamp-1">
                  {t.name}
                </p>
                <span
                  className="mt-3 w-2 h-2 rounded-full transition-transform duration-300 group-hover:scale-125"
                  style={{ backgroundColor: t.color }}
                />
              </button>
            );
          })}
        </div>

        {isOnline && publicRooms.length > 0 && (
          <div className="liquid-card rounded-[28px] p-6 space-y-4 mt-8">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Globe size={15} className="text-[#0a84ff]" />
              Open Rooms
            </h3>
            <div className="grid sm:grid-cols-3 gap-3">
              {publicRooms.map((r) => (
                <div
                  key={r.room_code}
                  className="flex items-center justify-between bg-white/[0.05] rounded-2xl px-4 py-3 border border-white/10"
                >
                  <div>
                    <p className="font-mono font-semibold text-sm tracking-widest">
                      {r.room_code}
                    </p>
                    <p className="text-[11px] text-[#a1a1a6]">
                      Host: {r.host_name}
                    </p>
                  </div>
                  <button
                    onClick={() => onJoinRoom(r.room_code)}
                    className="text-xs font-medium text-[#5ac8fa] hover:underline cursor-pointer"
                  >
                    Join
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}