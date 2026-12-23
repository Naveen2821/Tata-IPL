import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  Gavel,
  Timer,
  FastForward,
  SkipForward,
  Ban,
  Pause,
  Play,
  Star,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Send,
  Lightbulb,
  Save,
} from "lucide-react";
import {
  TEAMS,
  IPL_LOGO_URL,
  getPlayerAvatar,
  getTeamLogoFallback,
} from "../data/iplData";

const SLOT_LABELS = [
  { key: "openers", label: "Openers", target: 2 },
  { key: "middle", label: "Middle order", target: 2 },
  { key: "keeper", label: "Keeper", target: 1 },
  { key: "finisher", label: "Finisher", target: 1 },
  { key: "newBall", label: "New ball", target: 2 },
  { key: "midOvers", label: "Mid overs", target: 2 },
  { key: "death", label: "Death", target: 2 },
];

function computeSquadCounts(squad = []) {
  const counts = {
    openers: 0,
    middle: 0,
    keeper: 0,
    finisher: 0,
    newBall: 0,
    midOvers: 0,
    death: 0,
  };
  squad.forEach((p) => {
    if (p.role === "BAT") {
      if (counts.openers < 2) counts.openers++;
      else counts.middle++;
    } else if (p.role === "WK") {
      counts.keeper++;
    } else if (p.role === "AR") {
      if (counts.finisher < 1) counts.finisher++;
      else counts.midOvers++;
    } else if (p.role === "BOWL") {
      if (counts.newBall < 2) counts.newBall++;
      else if (counts.midOvers < 2) counts.midOvers++;
      else counts.death++;
    }
  });
  return counts;
}

// Built-in Web Audio API sound effects (no external MP3 needed)
function playTickSound(audioCtxRef, urgent = false) {
  try {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") ctx.resume();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = urgent ? "triangle" : "sine";
    osc.frequency.setValueAtTime(urgent ? 1050 : 720, ctx.currentTime);
    gain.gain.setValueAtTime(urgent ? 0.14 : 0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.075);
  } catch {
    // Ignore autoplay restrictions before first click
  }
}

function playSoldSound(audioCtxRef, isSold = true) {
  try {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") ctx.resume();

    const notes = isSold ? [523.25, 659.25, 783.99] : [260, 200];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.09);
      gain.gain.setValueAtTime(0.14, ctx.currentTime + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + i * 0.09 + 0.28
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.09);
      osc.stop(ctx.currentTime + i * 0.09 + 0.3);
    });
  } catch {
    // Ignore
  }
}

function FranchiseRepresentativeTable({ team, roomTeam, isRaised, isMine }) {
  const purse = Number(roomTeam?.purse_remaining ?? 90).toFixed(1);
  const squadCount = roomTeam?.squad?.length || 0;
  const owner = roomTeam?.owner_name || "AI Manager";
  const textOnColor =
    team.code === "CSK" || team.code === "GT" ? "#090d16" : "#ffffff";

  return (
    <div className="relative flex flex-col items-center">
      <div className="relative w-full h-24 sm:h-28 flex items-end justify-center overflow-visible">
        <svg
          viewBox="0 0 140 110"
          className="w-full max-w-[130px] h-full overflow-visible"
          aria-label={`${team.name} representative`}
        >
          <g opacity="0.68" transform="translate(36, 6)">
            <circle cx="58" cy="34" r="11" fill="#d4a373" />
            <path
              d="M47 32 C47 22, 69 22, 69 32 C66 27, 50 27, 47 32 Z"
              fill="#1f2937"
            />
            <path
              d="M40 72 C40 52, 76 52, 76 72 L78 88 L38 88 Z"
              fill="#27272a"
            />
          </g>

          <g transform="translate(-8, 0)">
            <path
              d="M42 96 L42 62 C42 50, 50 45, 64 45 L72 45 C86 45, 94 50, 94 62 L94 96 Z"
              fill="#1e293b"
            />
            <path d="M68 47 L63 62 L68 78 L73 62 Z" fill={team.color} />
            <path d="M58 45 L68 56 L78 45 Z" fill="#f8fafc" opacity="0.92" />
            <circle cx="68" cy="30" r="13.5" fill="#e0b284" />
            <path
              d="M54 28 C54 14, 82 14, 82 28 C78 21, 58 21, 54 28 Z"
              fill="#18181b"
            />
            <circle cx="63.5" cy="30" r="1.4" fill="#18181b" />
            <circle cx="72.5" cy="30" r="1.4" fill="#18181b" />
            <path
              d="M64 36 Q68 39 72 36"
              stroke="#7c4a2d"
              strokeWidth="1.4"
              fill="none"
              strokeLinecap="round"
            />

            <path d="M89 58 L98 84 L88 86 L80 62 Z" fill="#1e293b" />
            <circle cx="93" cy="86" r="4.5" fill="#e0b284" />

            <g className={isRaised ? "bidding-arm-up" : "bidding-arm"}>
              <rect
                x="41"
                y="50"
                width="10"
                height="32"
                rx="5"
                fill="#1e293b"
              />
              <circle cx="46" cy="82" r="4.8" fill="#e0b284" />
              <rect
                x="44"
                y="84"
                width="4"
                height="16"
                rx="2"
                fill={team.color}
              />
              <g transform="translate(46, 108)">
                <circle
                  cx="0"
                  cy="0"
                  r="14.5"
                  fill={team.color}
                  stroke="#ffffff"
                  strokeWidth="2.4"
                  style={
                    isRaised
                      ? { filter: `drop-shadow(0 0 12px ${team.color})` }
                      : undefined
                  }
                />
                <text
                  x="0"
                  y="3.8"
                  textAnchor="middle"
                  fill={textOnColor}
                  fontSize="8.5"
                  fontWeight="800"
                  letterSpacing="0.02em"
                >
                  {team.code}
                </text>
              </g>
            </g>
          </g>
        </svg>
      </div>

      <div
        className={`relative w-full rounded-2xl border overflow-hidden transition-all duration-300 ${
          isRaised
            ? "scale-[1.04] z-20"
            : isMine
            ? "border-white/50"
            : "border-white/15"
        }`}
        style={{
          background: `linear-gradient(135deg, ${team.color}cc 0%, ${team.color}66 100%)`,
          borderColor: isRaised ? "#ffffff" : undefined,
          boxShadow: isRaised
            ? `0 0 28px ${team.color}66, inset 0 1px 0 rgba(255,255,255,0.45)`
            : "0 10px 20px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.28)",
        }}
      >
        <div className="h-1 w-full bg-white/25" />
        <div className="px-2 py-1.5 flex items-center justify-between gap-1.5 bg-black/45 backdrop-blur-md">
          <div className="flex items-center gap-1.5 min-w-0">
            <img
              src={team.logo}
              alt={team.code}
              className="w-6 h-6 object-contain bg-white/95 rounded-full p-0.5 shrink-0"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = getTeamLogoFallback(team.code, team.color);
              }}
            />
            <div className="min-w-0">
              <p className="font-bold text-[11px] leading-none text-white flex items-center gap-1">
                {team.code}
                {isMine && (
                  <span className="text-[7px] px-1 py-0.5 rounded bg-white text-black font-bold">
                    YOU
                  </span>
                )}
              </p>
              <p className="text-[8px] text-white/80 truncate mt-0.5">
                {isRaised ? "Bidding" : owner}
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <p className="font-mono font-bold text-[9px] text-emerald-300 leading-none">
              ₹{purse}
            </p>
            <p className="text-[8px] text-white/75 mt-0.5">{squadCount}pl</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AuctionRoom({
  player,
  upcomingPlayers,
  playerIdx,
  totalPlayers,
  soldCount,
  currentBid,
  currentBidder,
  bidEndsAt,
  soldOverlay,
  isPaused,
  isHost,
  onTogglePause,
  myTeamCode,
  roomCode,
  roomTeams,
  rules,
  chatMessages,
  onSendChat,
  onPlaceBid,
  onFinalizeLot,
  onSkipToTeamSheet,
  onUpdateRules,
}) {
  const [secondsLeft, setSecondsLeft] = useState(rules.bidClock || 10);
  const [passed, setPassed] = useState(false);
  const [activeTab, setActiveTab] = useState("FEED");
  const [chatInput, setChatInput] = useState("");
  const [starredIds, setStarredIds] = useState([]);
  const [onlyStars, setOnlyStars] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [showTips, setShowTips] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const audioCtxRef = useRef(null);
  const lastTickRef = useRef(null);

  const myTeam = roomTeams.find((t) => t.team_code === myTeamCode);
  const mySquad = myTeam?.squad || [];
  const myOverseas = mySquad.filter((p) => p.isOverseas).length;
  const myPurse = Number(myTeam?.purse_remaining ?? rules.purse);
  const nextBid = Number(
    (currentBid === 0 ? player.basePrice : currentBid + 0.25).toFixed(2)
  );
  const osBlocked = player.isOverseas && myOverseas >= rules.maxOverseas;
  const squadFull = mySquad.length >= rules.maxSquad;
  const canAfford =
    !isPaused &&
    !soldOverlay &&
    !osBlocked &&
    !squadFull &&
    myPurse >= nextBid &&
    !passed &&
    currentBidder !== myTeamCode;

  useEffect(() => {
    setPassed(false);
    lastTickRef.current = null;
  }, [playerIdx]);

  // Play SOLD / UNSOLD chime
  useEffect(() => {
    if (soldOverlay && soundOn) {
      playSoldSound(audioCtxRef, soldOverlay.status === "SOLD");
    }
  }, [soldOverlay, soundOn]);

  // Play timer ticking sound on every second change
  useEffect(() => {
    if (!soundOn || isPaused || soldOverlay) return;
    if (secondsLeft > 0 && lastTickRef.current !== secondsLeft) {
      lastTickRef.current = secondsLeft;
      playTickSound(audioCtxRef, secondsLeft <= 3);
    }
  }, [secondsLeft, soundOn, isPaused, soldOverlay]);

  const handleMyBid = useCallback(() => {
    if (!canAfford) return;
    onPlaceBid(myTeamCode, nextBid);
  }, [canAfford, myTeamCode, nextBid, onPlaceBid]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (e.code === "Space" || e.key.toLowerCase() === "b") {
        e.preventDefault();
        handleMyBid();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleMyBid]);

  useEffect(() => {
    if (isPaused || soldOverlay) return;
    const interval = setInterval(() => {
      if (!bidEndsAt) return;
      const diff = Math.max(
        0,
        Math.ceil((new Date(bidEndsAt).getTime() - Date.now()) / 1000)
      );
      setSecondsLeft(diff);
      if (diff === 0) onFinalizeLot();
    }, 200);
    return () => clearInterval(interval);
  }, [bidEndsAt, isPaused, soldOverlay, onFinalizeLot]);

  useEffect(() => {
    if (!rules.aiEnabled || isPaused || soldOverlay) return;
    const difficultyChance =
      rules.aiDifficulty === "EASY"
        ? 0.2
        : rules.aiDifficulty === "MEDIUM"
        ? 0.35
        : rules.aiDifficulty === "HARD"
        ? 0.5
        : 0.65;

    const timer = setTimeout(() => {
      if (secondsLeft <= 1 || secondsLeft > Math.max(1, rules.bidClock - 1))
        return;
      const aiTeams = roomTeams.filter((t) => {
        if (t.owner_name || t.team_code === currentBidder) return false;
        const sq = t.squad || [];
        if (sq.length >= rules.maxSquad) return false;
        if (
          player.isOverseas &&
          sq.filter((p) => p.isOverseas).length >= rules.maxOverseas
        )
          return false;
        return t.purse_remaining >= nextBid + 3;
      });
      if (aiTeams.length === 0) return;

      const maxVal = (player.bat + player.bowl) / 14 + player.basePrice;
      if (nextBid <= maxVal && Math.random() < difficultyChance) {
        const picked = aiTeams[Math.floor(Math.random() * aiTeams.length)];
        onPlaceBid(picked.team_code, nextBid);
      }
    }, 900);
    return () => clearTimeout(timer);
  }, [
    currentBid,
    currentBidder,
    secondsLeft,
    nextBid,
    player,
    roomTeams,
    rules,
    isPaused,
    soldOverlay,
    onPlaceBid,
  ]);

  const toggleStar = (id) => {
    setStarredIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  const handleSave = () => {
    localStorage.setItem(
      `ipl-auction-save-${roomCode}`,
      JSON.stringify({ roomTeams, playerIdx, rules })
    );
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    onSendChat(chatInput.trim());
    setChatInput("");
  };

  const bidderInfo = TEAMS.find((t) => t.code === currentBidder);
  const ovr = Math.round((player.bat + player.bowl) / 2);
  const nextPlayer = upcomingPlayers[0];
  const filteredUpcoming = onlyStars
    ? upcomingPlayers.filter((p) => starredIds.includes(p.id))
    : upcomingPlayers;

  const myCounts = computeSquadCounts(mySquad);
  const myGaps = SLOT_LABELS.filter((s) => myCounts[s.key] < s.target).map(
    (s) => s.label
  );

  return (
    <div className="min-h-screen text-[#f5f5f7] pb-6">
      <nav className="sticky top-0 z-50 px-3 sm:px-4 pt-2.5">
        <div className="max-w-[1440px] mx-auto liquid-glass rounded-full px-4 h-14 flex items-center justify-between gap-2 overflow-x-auto">
          <div className="flex items-center gap-2.5 shrink-0">
            <img
              src={IPL_LOGO_URL}
              alt="TATA IPL"
              className="h-8 w-auto object-contain bg-white rounded-lg px-1.5 py-0.5"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <span className="text-[11px] font-mono bg-white/10 border border-white/15 px-2.5 py-0.5 rounded-full">
              Room {roomCode}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live · Lot {playerIdx + 1} of {totalPlayers} · {soldCount} sold
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isHost && (
              <button
                onClick={onTogglePause}
                className={`flex items-center gap-1 text-[11px] font-semibold px-3 py-1.5 rounded-full cursor-pointer transition ${
                  isPaused
                    ? "bg-emerald-500 text-black"
                    : "liquid-pill text-white"
                }`}
              >
                {isPaused ? (
                  <>
                    <Play size={12} fill="currentColor" /> RESUME
                  </>
                ) : (
                  <>
                    <Pause size={12} fill="currentColor" /> PAUSE
                  </>
                )}
              </button>
            )}
            {isHost && (<button
              onClick={onSkipToTeamSheet}
              className="liquid-pill text-[11px] font-semibold px-3 py-1.5 rounded-full text-red-300 cursor-pointer"
            >
              END
            </button>)}
            <button
              onClick={handleSave}
              className="liquid-pill hidden sm:flex items-center gap-1 text-[11px] font-semibold px-3 py-1.5 rounded-full cursor-pointer"
            >
              <Save size={12} /> {savedToast ? "SAVED!" : "SAVE GAME"}
            </button>
            <button
              onClick={() => setShowTips((v) => !v)}
              className="liquid-pill hidden md:flex items-center gap-1 text-[11px] font-semibold px-3 py-1.5 rounded-full cursor-pointer"
            >
              <Lightbulb size={12} /> {showTips ? "HIDE TIPS" : "SHOW TIPS"}
            </button>
            <button
              onClick={() => setSoundOn((v) => !v)}
              className={`liquid-pill flex items-center gap-1 text-[11px] font-semibold px-3 py-1.5 rounded-full cursor-pointer ${
                soundOn ? "text-emerald-300" : "text-white/60"
              }`}
            >
              {soundOn ? <Volume2 size={12} /> : <VolumeX size={12} />}
              {soundOn ? "SOUND: ON" : "SOUND: OFF"}
            </button>
            <button
              onClick={toggleFullscreen}
              className="liquid-pill flex items-center gap-1 text-[11px] font-semibold px-3 py-1.5 rounded-full cursor-pointer"
            >
              {isFullscreen ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
              <span className="hidden sm:inline">
                {isFullscreen ? "EXIT" : "FULL SCREEN"}
              </span>
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-[1440px] mx-auto px-3 sm:px-4 pt-4 grid lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 space-y-4">
          <section className="relative overflow-hidden liquid-card rounded-[28px] p-4 sm:p-5">
            <div
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[500px] h-[220px] rounded-full blur-[110px] opacity-30 transition-colors duration-700"
              style={{
                backgroundColor: soldOverlay
                  ? "#22c55e"
                  : bidderInfo?.color || "#0a84ff",
              }}
            />

            {isPaused && (
              <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/55 backdrop-blur-md">
                <div className="liquid-glass rounded-3xl px-8 py-6 text-center space-y-3">
                  <Pause size={26} className="mx-auto text-amber-300" />
                  <p className="text-xl font-semibold">Auction Paused</p>
                  {isHost && (
                    <button
                      onClick={onTogglePause}
                      className="liquid-pill-blue px-6 py-2 rounded-full text-xs font-semibold text-white cursor-pointer"
                    >
                      Resume Auction
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="relative z-10 text-center pb-3">
              {soldOverlay ? (
                <div className="inline-block bg-black/70 border border-emerald-400/70 rounded-2xl px-6 py-3 shadow-2xl">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-300">
                    {soldOverlay.status === "SOLD"
                      ? `SOLD! ${soldOverlay.teamCode} · ₹${soldOverlay.price.toFixed(
                          2
                        )} Cr`
                      : "UNSOLD"}
                  </p>
                  <p className="text-3xl sm:text-4xl font-black text-emerald-400 mt-0.5">
                    {soldOverlay.status === "SOLD"
                      ? `SOLD FOR ${soldOverlay.teamCode}`
                      : "UNSOLD"}
                  </p>
                  <p className="text-xs text-white/80 mt-0.5">
                    {soldOverlay.teamName
                      ? `${soldOverlay.playerName} → ${soldOverlay.teamName} (₹${soldOverlay.price.toFixed(
                          2
                        )} Cr)`
                      : soldOverlay.playerName}
                  </p>
                </div>
              ) : (
                <div className="inline-block bg-black/55 border border-yellow-400/40 rounded-2xl px-8 py-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/60">
                    LOT {playerIdx + 1}/{totalPlayers} · {player.set}
                  </p>
                  <p className="text-4xl sm:text-5xl font-bold tracking-tight text-[#facc15]">
                    ₹{currentBid === 0 ? "0.00" : currentBid.toFixed(2)} Cr
                  </p>
                  <p className="text-xs font-bold tracking-widest uppercase mt-0.5">
                    {bidderInfo ? (
                      <span style={{ color: bidderInfo.color }}>
                        {bidderInfo.code} LEADS
                      </span>
                    ) : (
                      <span className="text-white/50">
                        Waiting for opening bid
                      </span>
                    )}
                  </p>
                </div>
              )}
            </div>

            <div className="relative z-10 grid grid-cols-2 sm:grid-cols-5 gap-x-2.5 gap-y-4">
              {TEAMS.map((team) => {
                const rt = roomTeams.find((t) => t.team_code === team.code);
                return (
                  <FranchiseRepresentativeTable
                    key={team.code}
                    team={team}
                    roomTeam={rt}
                    isRaised={currentBidder === team.code && !soldOverlay}
                    isMine={team.code === myTeamCode}
                  />
                );
              })}
            </div>

            <div className="relative z-20 mt-4 bg-black/70 backdrop-blur-xl border border-white/15 rounded-2xl p-4 flex items-center gap-4">
              {soldOverlay && (
                <div className="absolute inset-0 z-30 flex flex-col items-center justify-center rounded-2xl bg-black/75 backdrop-blur-sm">
                  <div
                    className={`px-6 py-2 rounded-xl border-4 font-black text-3xl sm:text-4xl tracking-widest uppercase -rotate-3 shadow-2xl ${
                      soldOverlay.status === "SOLD"
                        ? "border-emerald-400 text-emerald-400 bg-emerald-950/60"
                        : "border-red-400 text-red-400 bg-red-950/60"
                    }`}
                  >
                    {soldOverlay.status === "SOLD" ? "SOLD" : "UNSOLD"}
                  </div>
                  <p className="text-sm font-bold text-white mt-2">
                    {soldOverlay.status === "SOLD"
                      ? `Sold for ${soldOverlay.teamCode} · ${soldOverlay.teamName} · ₹${soldOverlay.price.toFixed(
                          2
                        )} Cr`
                      : `${soldOverlay.playerName} went unsold`}
                  </p>
                </div>
              )}

              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-white/10 border border-white/20 shrink-0">
                <img
                  src={player.image || getPlayerAvatar(player.name)}
                  alt={player.name}
                  className="w-full h-full object-cover object-top"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = getPlayerAvatar(player.name);
                  }}
                />
              </div>

              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                  <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-400/30">
                    {player.role}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-white/10 text-white">
                    {player.isOverseas ? "OS" : "IND"}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-white/10 text-white/75">
                    {player.set}
                  </span>
                  <span className="text-white/50">
                    Base ₹{player.basePrice} Cr
                  </span>
                </div>

                <h2 className="text-xl sm:text-2xl font-bold tracking-tight truncate">
                  {player.name}
                </h2>

                <div className="grid grid-cols-3 gap-2 max-w-xs text-center">
                  <div className="bg-white/[0.06] rounded-lg py-1">
                    <p className="font-bold text-sm text-emerald-400 leading-none">
                      {player.bat}
                    </p>
                    <p className="text-[9px] text-white/55 mt-0.5">Batting</p>
                  </div>
                  <div className="bg-white/[0.06] rounded-lg py-1">
                    <p className="font-bold text-sm text-sky-400 leading-none">
                      {player.bowl}
                    </p>
                    <p className="text-[9px] text-white/55 mt-0.5">Bowling</p>
                  </div>
                  <div className="bg-white/15 rounded-lg py-1">
                    <p className="font-bold text-sm text-white leading-none">
                      {ovr}
                    </p>
                    <p className="text-[9px] text-white/80 mt-0.5">Overall</p>
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0 space-y-1">
                <div
                  className={`inline-flex items-center gap-1 font-mono text-sm font-bold px-3 py-1 rounded-full border ${
                    secondsLeft <= 3 && !soldOverlay
                      ? "bg-red-500/20 border-red-400 text-red-300 animate-pulse"
                      : "bg-white/10 border-white/20 text-white"
                  }`}
                >
                  <Timer size={13} /> {soldOverlay ? "0s" : `${secondsLeft}s`}
                </div>
                {isHost && (
                  <div className="flex items-center gap-1 ml-1">
                    {[5, 10, 15, 20, 30].map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => {
                          if (onUpdateRules) { onUpdateRules({ bidClock: sec }); } else { rules.bidClock = sec; }
                          setSecondsLeft(sec);
                        }}
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full cursor-pointer transition ${
                          (rules.bidClock || 10) === sec
                            ? "bg-yellow-500 text-black"
                            : "liquid-pill text-white/70 hover:text-white"
                        }`}
                      >
                        {sec}s
                      </button>
                    ))}
                  </div>
                )}
                {bidderInfo && (
                  <p
                    className="text-xs font-bold"
                    style={{ color: bidderInfo.color }}
                  >
                    {bidderInfo.name}
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="liquid-card rounded-[24px] p-4 space-y-3">
            {nextPlayer && (
              <div className="flex items-center justify-between text-xs border-b border-white/10 pb-2.5">
                <span className="text-white/60">
                  <span className="font-bold text-yellow-400 mr-1.5">NEXT</span>
                  <span className="font-semibold text-white">
                    {nextPlayer.name}
                  </span>{" "}
                  · {nextPlayer.role}
                </span>
                <span className="font-mono font-bold text-white/80">
                  {Math.round((nextPlayer.bat + nextPlayer.bowl) / 2)}
                </span>
              </div>
            )}

            <div className="grid sm:grid-cols-12 gap-3 items-center">
              <div className="sm:col-span-7 space-y-2.5">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 bg-white/[0.06] border border-white/10 rounded-xl px-3 py-1.5">
                    <span className="text-xs font-black text-yellow-400">
                      {myTeamCode}
                    </span>
                    <div className="text-[10px] leading-tight">
                      <span className="text-white/50">Purse </span>
                      <span className="font-mono font-bold text-emerald-400">
                        ₹{myPurse.toFixed(1)} Cr
                      </span>
                    </div>
                    <div className="text-[10px] leading-tight border-l border-white/10 pl-2">
                      <span className="text-white/50">Squad </span>
                      <span className="font-mono font-bold">
                        {mySquad.length}/{rules.maxSquad}
                      </span>
                    </div>
                    <div className="text-[10px] leading-tight border-l border-white/10 pl-2">
                      <span className="text-white/50">OS </span>
                      <span className="font-mono font-bold text-sky-400">
                        {myOverseas}/{rules.maxOverseas}
                      </span>
                    </div>
                  </div>
                </div>

                {showTips && (
                  <p className="text-[10px] text-white/50">
                    Press{" "}
                    <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-white">
                      B
                    </kbd>{" "}
                    or{" "}
                    <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-white">
                      Space
                    </kbd>{" "}
                    to raise your paddle.
                  </p>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setPassed(true)}
                    disabled={
                      isPaused ||
                      Boolean(soldOverlay) ||
                      passed ||
                      currentBidder === myTeamCode
                    }
                    className="liquid-pill flex items-center gap-1 text-[11px] font-semibold px-3.5 py-1.5 rounded-full disabled:opacity-40 cursor-pointer"
                  >
                    <Ban size={12} /> {passed ? "PASSED" : "PASS"}
                  </button>
                  <button
                    onClick={onFinalizeLot}
                    disabled={isPaused || Boolean(soldOverlay)}
                    className="liquid-pill flex items-center gap-1 text-[11px] font-semibold px-3.5 py-1.5 rounded-full disabled:opacity-40 cursor-pointer"
                  >
                    <FastForward size={12} /> FAST FORWARD
                  </button>
                  {isHost && (<button
                    onClick={onSkipToTeamSheet}
                    className="liquid-pill flex items-center gap-1 text-[11px] font-semibold px-3.5 py-1.5 rounded-full text-[#5ac8fa] cursor-pointer"
                  >
                    <SkipForward size={12} /> SKIP TO THE END
                  </button>)}
                </div>
              </div>

              <div className="sm:col-span-5">
                <button
                  disabled={!canAfford}
                  onClick={handleMyBid}
                  className="w-full liquid-pill-blue rounded-2xl py-4 px-5 flex flex-col items-center justify-center gap-0.5 disabled:opacity-40 disabled:cursor-not-allowed text-white cursor-pointer"
                >
                  <span className="text-[10px] font-semibold uppercase tracking-widest opacity-90 flex items-center gap-1">
                    <Gavel size={12} />
                    {soldOverlay
                      ? "Hammer Down"
                      : isPaused
                      ? "Paused"
                      : squadFull
                      ? "Squad Full"
                      : osBlocked
                      ? "OS Limit Reached"
                      : currentBidder === myTeamCode
                      ? "Paddle Raised"
                      : passed
                      ? "Passed"
                      : "Raise Paddle"}
                  </span>
                  <span className="text-2xl sm:text-3xl font-bold tracking-tight">
                    ₹{nextBid.toFixed(2)} Cr
                  </span>
                </button>
              </div>
            </div>
          </section>
        </div>

        <aside className="lg:col-span-4 liquid-card rounded-[28px] overflow-hidden flex flex-col h-[calc(100vh-104px)] min-h-[540px] sticky top-20">
          <div className="grid grid-cols-5 border-b border-white/10 bg-black/30 text-[10px] font-bold">
            {["FEED", "TEAMS", "WEAKNESS", "UP NEXT", "MY SQUAD"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-3 px-1 transition cursor-pointer ${
                  activeTab === tab
                    ? "bg-yellow-400 text-black"
                    : "text-white/65 hover:text-white hover:bg-white/5"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
            {activeTab === "FEED" && (
              <div className="flex flex-col h-full justify-between gap-3">
                <div className="space-y-2 overflow-y-auto flex-1 pr-1">
                  {chatMessages.map((m, idx) => (
                    <div
                      key={idx}
                      className="text-xs leading-relaxed text-white/85 bg-white/[0.04] rounded-xl px-3 py-2 border border-white/5"
                    >
                      <span className="font-bold text-yellow-400">
                        {m.sender}:{" "}
                      </span>
                      <span>{m.text}</span>
                    </div>
                  ))}
                </div>
                <form
                  onSubmit={handleChatSubmit}
                  className="flex gap-2 pt-2 border-t border-white/10"
                >
                  <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Say something..."
                    className="flex-1 bg-white/[0.07] border border-white/15 rounded-full px-3.5 py-2 text-xs outline-none focus:border-white/40"
                  />
                  <button
                    type="submit"
                    className="px-3.5 rounded-full liquid-pill-blue flex items-center justify-center cursor-pointer"
                  >
                    <Send size={13} />
                  </button>
                </form>
              </div>
            )}

            {activeTab === "TEAMS" &&
              roomTeams.map((rt) => {
                const info = TEAMS.find((t) => t.code === rt.team_code);
                const sq = rt.squad || [];
                return (
                  <div
                    key={rt.team_code}
                    className="bg-white/[0.04] border border-white/10 rounded-2xl p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 font-bold">
                        <img
                          src={info?.logo}
                          alt={rt.team_code}
                          className="w-5 h-5 object-contain"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = getTeamLogoFallback(
                              rt.team_code,
                              info?.color || "#facc15"
                            );
                          }}
                        />
                        <span style={{ color: info?.color }}>
                          {rt.team_code}
                        </span>
                      </span>
                      <span className="font-mono text-emerald-400 font-bold">
                        ₹{Number(rt.purse_remaining).toFixed(1)} Cr · {sq.length}/{rules.maxSquad}
                      </span>
                    </div>
                    {sq.length > 0 ? (
                      <p className="text-[11px] text-white/70">
                        {sq.map((p) => p.name).join(", ")}
                      </p>
                    ) : (
                      <p className="text-[11px] text-white/40">No players yet</p>
                    )}
                  </div>
                );
              })}

            {activeTab === "WEAKNESS" &&
              roomTeams.map((rt) => {
                const info = TEAMS.find((t) => t.code === rt.team_code);
                const counts = computeSquadCounts(rt.squad || []);
                const missing = SLOT_LABELS.filter(
                  (s) => counts[s.key] < s.target
                ).map((s) => s.label.toLowerCase());
                return (
                  <div
                    key={rt.team_code}
                    className="bg-white/[0.04] border border-white/10 rounded-2xl p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="font-bold flex items-center gap-1.5"
                        style={{ color: info?.color }}
                      >
                        {rt.team_code}
                      </span>
                      <span className="font-mono text-[11px] text-white/80">
                        ₹{Number(rt.purse_remaining).toFixed(0)} Cr · {(rt.squad || []).length}/{rules.maxSquad}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {SLOT_LABELS.map((slot) => {
                        const c = counts[slot.key];
                        const full = c >= slot.target;
                        return (
                          <div
                            key={slot.key}
                            className={`rounded-lg px-1.5 py-1 text-[9px] font-bold border ${
                              full
                                ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300"
                                : "bg-orange-500/20 border-orange-400/50 text-orange-300"
                            }`}
                          >
                            <p className="truncate">{slot.label}</p>
                            <p className="font-mono">
                              {c}/{slot.target}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-[10px] text-white/55">
                      {missing.length > 0
                        ? `Needs: ${missing.join(", ")}`
                        : "Balanced squad!"}
                    </p>
                  </div>
                );
              })}

            {activeTab === "UP NEXT" && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-white/60 text-[11px]">
                    {upcomingPlayers.length} players still to come
                  </span>
                  <button
                    onClick={() => setOnlyStars((v) => !v)}
                    className={`flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full border cursor-pointer ${
                      onlyStars
                        ? "bg-yellow-400 text-black border-yellow-400"
                        : "bg-white/5 text-white/70 border-white/15"
                    }`}
                  >
                    <Star size={10} /> Only my stars
                  </button>
                </div>

                {filteredUpcoming.length === 0 ? (
                  <p className="text-center text-white/40 py-8">
                    No starred players remaining.
                  </p>
                ) : (
                  filteredUpcoming.map((p, i) => {
                    const isStarred = starredIds.includes(p.id);
                    const pOvr = Math.round((p.bat + p.bowl) / 2);
                    return (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-2 bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-white truncate">
                            <span className="text-white/40 font-mono mr-1.5">
                              {i + 1}
                            </span>
                            {p.name}
                          </p>
                          <p className="text-[10px] text-white/55">
                            {p.role} · {p.set} · Base ₹{p.basePrice} Cr
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono font-bold text-yellow-300">
                            {pOvr}
                          </span>
                          <button
                            onClick={() => toggleStar(p.id)}
                            className="cursor-pointer"
                          >
                            <Star
                              size={15}
                              className={
                                isStarred
                                  ? "fill-yellow-400 text-yellow-400"
                                  : "text-white/35 hover:text-white"
                              }
                            />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {activeTab === "MY SQUAD" && (
              <div className="space-y-3">
                <div className="bg-orange-500/15 border border-orange-400/40 rounded-xl p-2.5 text-[10px] text-orange-200">
                  <span className="font-bold">Squad gaps: </span>
                  {myGaps.length > 0
                    ? myGaps.join(" · ")
                    : "All core slots filled!"}
                </div>

                <div className="bg-yellow-400/15 border border-yellow-400/40 rounded-2xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-yellow-300">
                      {myTeamCode} Squad
                    </span>
                    <span className="font-mono text-[11px] text-white">
                      ₹{myPurse.toFixed(1)} Cr · {mySquad.length}/{rules.maxSquad}
                    </span>
                  </div>

                  {mySquad.length === 0 ? (
                    <p className="text-white/50 text-[11px]">No players yet</p>
                  ) : (
                    <div className="space-y-1.5">
                      {mySquad.map((p, idx) => (
                        <div
                          key={`${p.id}-${idx}`}
                          className="flex items-center justify-between bg-black/40 rounded-lg px-2.5 py-1.5"
                        >
                          <span className="font-semibold text-white truncate">
                            {p.name}{" "}
                            <span className="text-[10px] text-white/50">
                              ({p.role})
                            </span>
                          </span>
                          <span className="font-mono font-bold text-emerald-300 shrink-0">
                            ₹{Number(p.soldPrice).toFixed(2)} Cr
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}