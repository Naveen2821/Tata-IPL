import React, { useEffect, useMemo, useState } from "react";
import {
  Copy,
  Check,
  Save,
  Trophy,
  ArrowRight,
  ArrowLeft,
  UserPlus,
  Zap,
  ArrowLeftRight,
  Timer,
  Lock,
} from "lucide-react";
import {
  TEAMS,
  INITIAL_PLAYERS,
  IPL_LOGO_URL,
  getTeamLogoFallback,
} from "../data/iplData";

const CATEGORIES = [
  { id: "OPENERS", label: "Openers", match: (p) => p.role === "BAT" },
  { id: "MIDDLE", label: "Middle Order", match: (p) => p.role === "BAT" },
  { id: "FINISHERS", label: "Finishers", match: (p) => p.role === "AR" },
  { id: "WK", label: "Wicketkeepers", match: (p) => p.role === "WK" },
  { id: "AR", label: "All-Rounders", match: (p) => p.role === "AR" },
  { id: "FAST", label: "Fast Bowlers", match: (p) => p.role === "BOWL" },
  { id: "SPIN", label: "Spinners", match: (p) => p.role === "BOWL" },
];

function getBestXIStrength(squad = [], targetSize = 11) {
  const ratings = squad
    .map((p) => Math.round((Number(p.bat || 60) + Number(p.bowl || 60)) / 2))
    .sort((a, b) => b - a)
    .slice(0, targetSize);
  while (ratings.length < targetSize) ratings.push(50);
  const avg = ratings.reduce((sum, r) => sum + r, 0) / targetSize;
  return Number(avg.toFixed(1));
}

function getOrdinal(n) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

function formatMMSS(totalSec) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function TeamSheet({
  roomTeams = [],
  myTeamCode,
  roomCode,
  rules,
  isHost,
  tradeEndsAt,
  tradeOffers = [],
  onStartTradeWindow,
  onSendTradeOffer,
  onRespondTradeOffer,
  onCloseTradeWindow,
  onPickUnsold,
  readyTeams = {},
  onToggleReady,
  onStartSeason,
}) {
  const [step, setStep] = useState(1); // 1: Your Squad | 2: Improve It (Trades) | 3: Captain & Play
  const [activeCat, setActiveCat] = useState("OPENERS");
  const [seasonMode, setSeasonMode] = useState("SHORT");
  const [captainId, setCaptainId] = useState("");
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  // Trade form state
  const [targetTeamCode, setTargetTeamCode] = useState(
    () => TEAMS.find((t) => t.code !== myTeamCode)?.code || "MI"
  );
  const [myOfferIds, setMyOfferIds] = useState([]);
  const [wantIds, setWantIds] = useState([]);
  const [addMoneyLakhs, setAddMoneyLakhs] = useState(0);
  const [askMoneyLakhs, setAskMoneyLakhs] = useState(0);
  const [tradeSecondsLeft, setTradeSecondsLeft] = useState(0);

  const myTeam = roomTeams.find((t) => t.team_code === myTeamCode);
  const mySquad = myTeam?.squad || [];
  const myPurse = Number(myTeam?.purse_remaining ?? rules?.purse ?? 90);
  const maxSquad = rules?.maxSquad ?? 25;
  const maxOverseas = rules?.maxOverseas ?? 8;
  const myOverseas = mySquad.filter((p) => p.isOverseas).length;
  const remainingSlots = Math.max(0, maxSquad - mySquad.length);

  // Trade window countdown timer (15â€“20 mins or whatever host chose)
  useEffect(() => {
    if (!tradeEndsAt) {
      setTradeSecondsLeft(0);
      return;
    }
    const tick = () => {
      const diff = Math.max(
        0,
        Math.ceil((new Date(tradeEndsAt).getTime() - Date.now()) / 1000)
      );
      setTradeSecondsLeft(diff);
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [tradeEndsAt]);

  const tradeOpen = tradeEndsAt && tradeSecondsLeft > 0;

  const targetTeam = roomTeams.find((t) => t.team_code === targetTeamCode);
  const targetSquad = targetTeam?.squad || [];

  const boughtIds = useMemo(() => {
    const set = new Set();
    roomTeams.forEach((rt) => (rt.squad || []).forEach((p) => set.add(p.id)));
    return set;
  }, [roomTeams]);

  const availablePool = useMemo(
    () => INITIAL_PLAYERS.filter((p) => !boughtIds.has(p.id)),
    [boughtIds]
  );

  const activeCategoryObj =
    CATEGORIES.find((c) => c.id === activeCat) || CATEGORIES[0];
  const filteredPool = availablePool
    .filter(activeCategoryObj.match)
    .slice(0, 8);

  const strengthTable = useMemo(() => {
    return roomTeams
      .map((rt) => {
        const info = TEAMS.find((t) => t.code === rt.team_code);
        return {
          code: rt.team_code,
          name: info?.name || rt.team_code,
          color: info?.color || "#facc15",
          logo: info?.logo,
          owner: rt.owner_name || "AI manager",
          purse: Number(rt.purse_remaining || 0),
          squad: rt.squad || [],
          strength: getBestXIStrength(rt.squad || []),
        };
      })
      .sort((a, b) => b.strength - a.strength);
  }, [roomTeams]);

  const myRank =
    strengthTable.findIndex((t) => t.code === myTeamCode) + 1 || 1;
  const myStrength =
    strengthTable.find((t) => t.code === myTeamCode)?.strength ?? 50;
  const leader = strengthTable[0];
  const totalSpent = Math.max(0, (rules?.purse ?? 90) - myPurse).toFixed(2);

  const biggestBuys = useMemo(() => {
    const all = [];
    roomTeams.forEach((rt) => {
      const info = TEAMS.find((t) => t.code === rt.team_code);
      (rt.squad || []).forEach((p) => {
        all.push({
          ...p,
          teamCode: rt.team_code,
          teamColor: info?.color || "#facc15",
          soldPrice: Number(p.soldPrice || p.basePrice || 0),
        });
      });
    });
    return all.sort((a, b) => b.soldPrice - a.soldPrice).slice(0, 6);
  }, [roomTeams]);

  const handleCopyResults = () => {
    const text = strengthTable
      .map(
        (t, i) =>
          `${i + 1}. ${t.code} (${t.strength}) â€” ${t.squad.length} players Â· â‚¹${t.purse.toFixed(
            1
          )} Cr left`
      )
      .join("\n");
    navigator.clipboard.writeText(
      `TATA IPL Auction Results (Room ${roomCode})\n${text}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSave = () => {
    localStorage.setItem(
      `ipl-auction-save-${roomCode}`,
      JSON.stringify({ roomTeams, rules, stage: "TEAM_SHEET" })
    );
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const handlePick = (player) => {
    if (!onPickUnsold) return;
    const price = Number((player.basePrice * 0.5).toFixed(2));
    if (remainingSlots <= 0) return;
    if (player.isOverseas && myOverseas >= maxOverseas) return;
    if (myPurse < price) return;
    onPickUnsold(myTeamCode, player, price);
  };

  const handleSubmitTrade = (e) => {
    e.preventDefault();
    if (!tradeOpen) return;
    const myPlayer = mySquad.find((p) => String(p.id) === String(myOfferPlayerId));
    const wantPlayer = targetSquad.find(
      (p) => String(p.id) === String(wantPlayerId)
    );
    if (!myPlayer || !wantPlayer) return;

    onSendTradeOffer?.({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fromTeam: myTeamCode,
      toTeam: targetTeamCode,
      fromPlayer: myPlayer,
      toPlayer: wantPlayer,
      cashFromSender: Number(tradeCashDiff) || 0,
      status: "PENDING",
    });

    setMyOfferPlayerId("");
    setWantPlayerId("");
    setTradeCashDiff(0);
  };

  const incomingOffers = tradeOffers.filter(
    (o) => o.toTeam === myTeamCode && o.status === "PENDING"
  );
  const outgoingOffers = tradeOffers.filter((o) => o.fromTeam === myTeamCode);

  return (
    <div className="min-h-screen text-[#f5f5f7] pb-16">
      {/* Top Navbar */}
      <nav className="sticky top-0 z-50 px-4 pt-3">
        <div className="max-w-7xl mx-auto liquid-glass rounded-full px-5 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={IPL_LOGO_URL}
              alt="TATA IPL"
              className="h-7 w-auto object-contain bg-white rounded-lg px-1.5 py-0.5"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <span className="text-sm font-semibold">Post-Auction Summary</span>
            {roomCode && (
              <span className="hidden sm:inline-block text-xs font-mono text-white/65 bg-white/10 px-2.5 py-0.5 rounded-full">
                {roomCode}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {tradeOpen && (
              <span className="hidden md:inline-flex items-center gap-1.5 font-mono text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300">
                <Timer size={13} /> TRADE {formatMMSS(tradeSecondsLeft)}
              </span>
            )}
            <button
              onClick={handleCopyResults}
              className="liquid-pill flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-full cursor-pointer"
            >
              {copied ? (
                <>
                  <Check size={13} className="text-emerald-400" /> COPIED
                </>
              ) : (
                <>
                  <Copy size={13} /> COPY RESULTS
                </>
              )}
            </button>
            <button
              onClick={handleSave}
              className="liquid-pill flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-full cursor-pointer"
            >
              <Save size={13} /> {saved ? "SAVED!" : "SAVE GAME"}
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* COMPLETE YOUR SQUAD (Unsold Fill-in Market) */}
        {remainingSlots > 0 && availablePool.length > 0 && (
          <section className="liquid-card rounded-[28px] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-yellow-400">
                  After the auction
                </p>
                <h2 className="text-2xl font-bold tracking-tight mt-0.5">
                  COMPLETE YOUR SQUAD: {remainingSlots} MORE
                </h2>
                <p className="text-xs text-white/65 mt-0.5">
                  â‚¹{myPurse.toFixed(2)} Cr left Â· Unsold players cost half their
                  base price.
                </p>
              </div>
              <span className="text-xs font-mono bg-white/10 px-3 py-1 rounded-full">
                {mySquad.length}/{maxSquad} Â· OS {myOverseas}/{maxOverseas}
              </span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-7 gap-2">
              {CATEGORIES.map((cat) => {
                const count = availablePool.filter(cat.match).length;
                const active = activeCat === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCat(cat.id)}
                    className={`rounded-xl px-3 py-2 text-left border transition cursor-pointer ${
                      active
                        ? "bg-white text-black border-white"
                        : "bg-white/[0.05] border-white/10 text-white/75 hover:bg-white/10"
                    }`}
                  >
                    <p className="text-[10px] font-bold uppercase truncate">
                      {cat.label}
                    </p>
                    <p className="text-[10px] opacity-70">{count} available</p>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {filteredPool.length === 0 ? (
                <p className="text-xs text-white/45 py-4 text-center">
                  No unsold players left in this category.
                </p>
              ) : (
                filteredPool.map((p) => {
                  const halfPrice = Number((p.basePrice * 0.5).toFixed(2));
                  const ovr = Math.round((p.bat + p.bowl) / 2);
                  const blocked =
                    (p.isOverseas && myOverseas >= maxOverseas) ||
                    myPurse < halfPrice;
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-3 bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-semibold text-white truncate">
                          {p.name}
                        </span>
                        {p.isOverseas && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300">
                            OS
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-yellow-400/20 text-yellow-300 text-[10px] font-bold">
                          {p.role}
                        </span>
                        <span className="font-mono font-bold text-white">
                          {ovr}
                        </span>
                        <span className="font-mono font-bold text-emerald-400">
                          â‚¹{halfPrice} Cr
                        </span>
                        <button
                          disabled={blocked}
                          onClick={() => handlePick(p)}
                          className="flex items-center gap-1 bg-yellow-400 hover:bg-yellow-300 disabled:opacity-35 disabled:cursor-not-allowed text-black font-black px-3 py-1 rounded-lg text-[10px] cursor-pointer"
                        >
                          <UserPlus size={11} /> PICK
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        )}

        {/* 3-Step Flow Stepper */}
        <section className="grid sm:grid-cols-3 gap-3">
          {[
            { num: 1, title: "YOUR SQUAD", sub: "How it turned out" },
            {
              num: 2,
              title: "IMPROVE IT",
              sub: tradeOpen
                ? `Trade open Â· ${formatMMSS(tradeSecondsLeft)}`
                : "Trades & unsold market",
            },
            { num: 3, title: "CAPTAIN & PLAY", sub: "Then the season starts" },
          ].map((item) => (
            <button
              key={item.num}
              onClick={() => setStep(item.num)}
              className={`rounded-2xl px-4 py-3.5 text-left border transition cursor-pointer flex items-center gap-3 ${
                step === item.num
                  ? "bg-white text-black border-white shadow-xl"
                  : "liquid-card text-white/75"
              }`}
            >
              <span
                className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${
                  step === item.num
                    ? "bg-emerald-500 text-black"
                    : "bg-white/10 text-white"
                }`}
              >
                {item.num}
              </span>
              <div>
                <p className="text-xs font-black uppercase tracking-wider">
                  {item.title}
                </p>
                <p className="text-[11px] opacity-70">{item.sub}</p>
              </div>
            </button>
          ))}
        </section>

        {/* STEP 1: YOUR SQUAD */}
        {step === 1 && (
          <section className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 liquid-card rounded-[28px] p-6 space-y-2 flex flex-col justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-yellow-400">
                  Auction Complete
                </p>
                <h2 className="text-5xl font-black tracking-tight mt-2">
                  {getOrdinal(myRank)}{" "}
                  <span className="text-xl font-semibold text-white/60">
                    of {strengthTable.length} on paper
                  </span>
                </h2>
                <p className="text-sm text-white/70 mt-3">
                  Strength{" "}
                  <span className="font-bold text-white">{myStrength}</span>.{" "}
                  {leader && (
                    <>
                      {leader.name} lead on{" "}
                      <span className="font-bold text-white">
                        {leader.strength}
                      </span>
                      .
                    </>
                  )}{" "}
                  You spent â‚¹{totalSpent} Cr of â‚¹{rules?.purse ?? 90} Cr.
                </p>
              </div>

              <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => setStep(3)}
                  className="text-xs font-semibold text-[#5ac8fa] hover:underline cursor-pointer"
                >
                  Skip to captain & play
                </button>
                <button
                  onClick={() => setStep(2)}
                  className="liquid-pill-blue flex items-center gap-1.5 text-xs font-bold px-5 py-2.5 rounded-full text-white cursor-pointer"
                >
                  NEXT: IMPROVE YOUR SQUAD <ArrowRight size={14} />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 liquid-card rounded-[28px] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black uppercase tracking-wider">
                  Your Squad ({myTeamCode})
                </h3>
                <span className="text-xs font-mono text-emerald-400">
                  {mySquad.length}/{maxSquad} players
                </span>
              </div>

              {mySquad.length === 0 ? (
                <p className="text-sm text-white/50 py-6">
                  No players yet. Pick players from the unsold pool above or
                  continue below.
                </p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                  {mySquad.map((p, i) => (
                    <div
                      key={`${p.id}-${i}`}
                      className="flex items-center justify-between bg-white/[0.05] rounded-xl px-3 py-2 text-xs border border-white/10"
                    >
                      <span className="font-semibold truncate">
                        {p.name}{" "}
                        <span className="text-white/45 text-[10px]">
                          {p.role}
                        </span>
                      </span>
                      <span className="font-mono font-bold text-emerald-400 shrink-0">
                        â‚¹{Number(p.soldPrice || 0).toFixed(2)} Cr
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* STEP 2: IMPROVE IT â€” LIVE TRADE WINDOW (15â€“20 MIN TIMER) */}
        {step === 2 && (
          <section className="liquid-card rounded-[28px] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-base font-black uppercase tracking-wider text-yellow-400 flex items-center gap-2">
                  <ArrowLeftRight size={16} /> Trade Window
                </h3>
                <p className="text-xs text-white/65 mt-0.5">
                  {tradeOpen
                    ? "Swap players with any franchise before the timer runs out."
                    : "The trade window is closed."}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {tradeOpen ? (
                  <>
                    <div className="flex items-center gap-1.5 font-mono text-sm font-black px-4 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300">
                      <Timer size={15} /> {formatMMSS(tradeSecondsLeft)}
                    </div>
                    {isHost && (
                      <button
                        onClick={onCloseTradeWindow}
                        className="liquid-pill flex items-center gap-1 text-xs font-bold px-3.5 py-1.5 rounded-full text-red-300 cursor-pointer"
                      >
                        <Lock size={12} /> Close Now
                      </button>
                    )}
                  </>
                ) : (
                  isHost && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onStartTradeWindow?.(15)}
                        className="liquid-pill-blue text-xs font-bold px-4 py-2 rounded-full text-white cursor-pointer"
                      >
                        Open 15 Min
                      </button>
                      <button
                        onClick={() => onStartTradeWindow?.(20)}
                        className="liquid-pill text-xs font-bold px-4 py-2 rounded-full text-white cursor-pointer"
                      >
                        Open 20 Min
                      </button>
                    </div>
                  )
                )}
              </div>
            </div>

            {tradeOpen ? (
              <div className="grid lg:grid-cols-12 gap-5">
                {/* Propose Trade Form */}
                                <form
                  onSubmit={handleSubmitTrade}
                  className="lg:col-span-7 bg-white/[0.04] border border-white/10 rounded-2xl p-4 space-y-4"
                >
                  <p className="text-xs font-black uppercase tracking-wider">
                    Make a Trade
                  </p>

                  {/* Team selector tabs */}
                  <div className="flex flex-wrap gap-1.5">
                    {TEAMS.filter((t) => t.code !== myTeamCode).map((t) => {
                      const rt = roomTeams.find((r) => r.team_code === t.code);
                      const active = targetTeamCode === t.code;
                      return (
                        <button
                          key={t.code}
                          type="button"
                          onClick={() => {
                            setTargetTeamCode(t.code);
                            setWantIds([]);
                          }}
                          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                            active
                              ? "bg-yellow-500/20 border-yellow-400 text-white"
                              : "bg-white/[0.03] border-white/10 text-white/70 hover:text-white"
                          }`}
                        >
                          <span
                            className="px-1.5 py-0.5 rounded text-[10px] font-black text-white"
                            style={{ backgroundColor: t.color || "#334155" }}
                          >
                            {t.code}
                          </span>
                          <span className="truncate max-w-[80px]">
                            {rt?.owner_name || "AI manager"}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Two-column unlimited checkbox lists */}
                  <div className="grid sm:grid-cols-2 gap-3 text-xs">
                    {/* You give */}
                    <div className="bg-black/30 border border-white/10 rounded-xl p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">You give ({selectedMyPlayers.length})</span>
                        <span className="text-[10px] text-white/55">
                          {mySquad.length} players Â· â‚¹{Number(myTeam?.purse_remaining || 0).toFixed(2)} Cr left
                        </span>
                      </div>
                      <div className="max-h-56 overflow-y-auto space-y-1 pr-1">
                        {mySquad.map((p) => {
                          const checked = myOfferIds.includes(String(p.id));
                          return (
                            <label
                              key={p.id}
                              className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg cursor-pointer transition ${
                                checked ? "bg-yellow-500/20 border border-yellow-400/50" : "hover:bg-white/5 border border-transparent"
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleOfferId(p.id)}
                                  className="accent-yellow-400"
                                />
                                <span className="truncate font-semibold">
                                  {p.name}
                                  {isOS(p) && (
                                    <span className="ml-1 text-[9px] text-sky-300 font-black">OS</span>
                                  )}
                                </span>
                              </div>
                              <span className="text-[10px] font-mono text-yellow-300 shrink-0">
                                {p.rating || p.bat || ""} â‚¹{Number(p.price || 0).toFixed(1)}Cr
                              </span>
                            </label>
                          );
                        })}
                      </div>
                      <label className="block pt-1 space-y-1">
                        <span className="text-[10px] text-white/60">Add money (in lakhs, 100 = â‚¹1 Cr)</span>
                        <input
                          type="number"
                          min="0"
                          step="10"
                          value={addMoneyLakhs}
                          onChange={(e) => setAddMoneyLakhs(e.target.value)}
                          className="w-full bg-[#1c1c1e] border border-white/15 rounded-lg px-2.5 py-1.5 outline-none text-xs"
                        />
                      </label>
                    </div>

                    {/* You get */}
                    <div className="bg-black/30 border border-white/10 rounded-xl p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">You get from {targetTeamCode} ({selectedWantPlayers.length})</span>
                        <span className="text-[10px] text-white/55">
                          {targetSquad.length} players Â· â‚¹{Number(targetTeam?.purse_remaining || 0).toFixed(2)} Cr left
                        </span>
                      </div>
                      <div className="max-h-56 overflow-y-auto space-y-1 pr-1">
                        {targetSquad.map((p) => {
                          const checked = wantIds.includes(String(p.id));
                          return (
                            <label
                              key={p.id}
                              className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg cursor-pointer transition ${
                                checked ? "bg-yellow-500/20 border border-yellow-400/50" : "hover:bg-white/5 border border-transparent"
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleWantId(p.id)}
                                  className="accent-yellow-400"
                                />
                                <span className="truncate font-semibold">
                                  {p.name}
                                  {isOS(p) && (
                                    <span className="ml-1 text-[9px] text-sky-300 font-black">OS</span>
                                  )}
                                </span>
                              </div>
                              <span className="text-[10px] font-mono text-yellow-300 shrink-0">
                                {p.rating || p.bat || ""} â‚¹{Number(p.price || 0).toFixed(1)}Cr
                              </span>
                            </label>
                          );
                        })}
                      </div>
                      <label className="block pt-1 space-y-1">
                        <span className="text-[10px] text-white/60">Ask for money (in lakhs, 100 = â‚¹1 Cr)</span>
                        <input
                          type="number"
                          min="0"
                          step="10"
                          value={askMoneyLakhs}
                          onChange={(e) => setAskMoneyLakhs(e.target.value)}
                          className="w-full bg-[#1c1c1e] border border-white/15 rounded-lg px-2.5 py-1.5 outline-none text-xs"
                        />
                      </label>
                    </div>
                  </div>

                  {osWarning && (
                    <p className="text-xs font-semibold text-red-400">{osWarning}</p>
                  )}

                  <button
                    type="submit"
                    disabled={
                      (!selectedMyPlayers.length && !selectedWantPlayers.length) ||
                      Boolean(osWarning)
                    }
                    className="liquid-pill-blue w-full py-2.5 rounded-xl text-xs font-black uppercase tracking-wider text-white disabled:opacity-40 cursor-pointer"
                  >
                    Send Trade Offer to {targetTeamCode}
                  </button>
                </form>

                {/* Incoming & Sent Offers */}
                <div className="lg:col-span-5 space-y-3">
                  <p className="text-xs font-black uppercase tracking-wider">
                    Trade Offers ({incomingOffers.length + outgoingOffers.length})
                  </p>

                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1 text-xs">
                    {incomingOffers.map((o) => (
                      <div
                        key={o.id}
                        className="bg-yellow-400/10 border border-yellow-400/40 rounded-xl p-3 space-y-2"
                      >
                        <p className="font-semibold">
                          <span className="text-yellow-300">{o.fromTeam}</span>{" "}
                          offers <b>{o.fromPlayer.name}</b>
                          {o.cashFromSender > 0
                            ? ` + â‚¹${o.cashFromSender} Cr`
                            : ""}{" "}
                          for <b>{o.toPlayer.name}</b>
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => onRespondTradeOffer?.(o.id, true)}
                            className="flex-1 bg-emerald-500 text-black font-bold py-1.5 rounded-lg cursor-pointer"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => onRespondTradeOffer?.(o.id, false)}
                            className="flex-1 bg-white/10 text-white font-bold py-1.5 rounded-lg cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}

                    {outgoingOffers.map((o) => (
                      <div
                        key={o.id}
                        className="bg-white/[0.04] border border-white/10 rounded-xl p-3 flex items-center justify-between gap-2"
                      >
                        <p className="truncate">
                          <b>{o.fromPlayer.name}</b> â†’{" "}
                          <span className="text-sky-300">{o.toTeam}</span> (
                          {o.toPlayer.name})
                        </p>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            o.status === "ACCEPTED"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : o.status === "REJECTED"
                              ? "bg-red-500/20 text-red-300"
                              : "bg-white/10 text-white/70"
                          }`}
                        >
                          {o.status}
                        </span>
                      </div>
                    ))}

                    {incomingOffers.length === 0 &&
                      outgoingOffers.length === 0 && (
                        <p className="text-white/45 py-4 text-center">
                          No trade offers yet.
                        </p>
                      )}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-white/60">
                {isHost
                  ? "Click Open 15 Min or Open 20 Min above to start the live trade window for everyone in the room."
                  : "Waiting for the room host to open the trade window."}
              </p>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => setStep(1)}
                className="liquid-pill flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-full cursor-pointer"
              >
                <ArrowLeft size={14} /> BACK
              </button>
              <button
                onClick={() => setStep(3)}
                className="liquid-pill-blue flex items-center gap-1.5 text-xs font-bold px-5 py-2.5 rounded-full text-white cursor-pointer"
              >
                NEXT: CAPTAIN & PLAY <ArrowRight size={14} />
              </button>
            </div>
          </section>
        )}

                {/* STEP 3: CAPTAIN & PLAY */}
        {step === 3 && (
          <section className="liquid-card rounded-[28px] p-6 grid lg:grid-cols-12 gap-6 items-start">
            {/* Pick Your Captain Card */}
            <div className="lg:col-span-5 bg-white/[0.04] border border-white/10 rounded-2xl p-4 space-y-3">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-yellow-400">
                  Pick Your Captain
                </h3>
                <p className="text-[11px] text-white/60 mt-0.5">
                  A good captain lifts the whole side a little, more in tight finishes and playoffs. The number is leadership.
                </p>
              </div>
              {(() => {
                const ranked = [...mySquad]
                  .map((p) => {
                    const base = Number(p.rating ?? p.bat ?? p.bowl ?? 70);
                    const isKnown = /rohit|kohli|dhoni|samson|gaikwad|pandya|iyer|rahul|pant|gill|cummins|bumrah|rashid|jadeja|markram|kl/i.test(p.name || "");
                    const lead = Math.min(99, Math.max(25, Math.round(isKnown ? base + 5 : base * 0.65)));
                    return { ...p, lead, isKnown };
                  })
                  .sort((a, b) => b.lead - a.lead);
                const top3 = ranked.slice(0, 3);
                const selectedId = captainId || (top3[0] ? String(top3[0].id) : "");

                return (
                  <div className="space-y-2">
                    {top3.map((p, idx) => {
                      const active = String(p.id) === String(selectedId);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setCaptainId(String(p.id))}
                          className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
                            active
                              ? "bg-yellow-500/20 border-yellow-400 text-white"
                              : "bg-black/30 border-white/10 text-white/80 hover:border-white/25"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="text-base font-black text-yellow-300 w-7 text-center">
                              {p.lead}
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-black uppercase truncate">{p.name}</p>
                              <p className="text-[10px] text-white/55">
                                {p.isKnown ? "Proven captain" : "Leadership"}
                              </p>
                            </div>
                          </div>
                          {idx === 0 && (
                            <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-yellow-400 text-black shrink-0">
                              BEST
                            </span>
                          )}
                        </button>
                      );
                    })}
                    <div className="pt-1">
                      <select
                        value={selectedId}
                        onChange={(e) => setCaptainId(e.target.value)}
                        className="w-full bg-[#1c1c1e] border border-white/15 rounded-xl px-3 py-2 text-xs outline-none"
                      >
                        <option value="">Someone else from your squad...</option>
                        {ranked.map((p) => (
                          <option key={p.id} value={String(p.id)}>
                            {p.name} ({p.lead} leadership)
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-black tracking-tight">
                  READY TO PLAY?
                </h3>
                <p className="text-xs text-white/65 mt-0.5">
                  {seasonMode === "FULL"
                    ? "Full Season: 18 matches per team (home and away), then playoffs."
                    : "Short Season: 9 matches per team (single round-robin), then finals."}
                </p>
              </div>
              <div className="inline-flex liquid-glass p-1 rounded-full">
                {["FULL", "SHORT"].map((m) => (
                  <button
                    key={m}
                    onClick={() => setSeasonMode(m)}
                    className={`px-4 py-1.5 rounded-full text-[11px] font-bold transition cursor-pointer ${
                      seasonMode === m
                        ? "bg-white text-black"
                        : "text-white/65 hover:text-white"
                    }`}
                  >
                    {m === "FULL" ? "FULL SEASON" : "SHORT SEASON"}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {(() => {
                const humanTeams = roomTeams.filter((t) => t.owner_name);
                const myReady = Boolean(readyTeams[myTeamCode]);
                const readyCount = humanTeams.filter((t) => readyTeams[t.team_code]).length;
                const allReady = humanTeams.length > 0 && readyCount === humanTeams.length;

                return (
                  <div className="flex flex-wrap items-center gap-3 w-full">
                    <button
                      onClick={() => onToggleReady?.(myTeamCode, !myReady)}
                      className={`text-xs font-black px-5 py-3 rounded-full cursor-pointer transition ${
                        myReady
                          ? "bg-emerald-500 text-black"
                          : "liquid-pill text-white"
                      }`}
                    >
                      {myReady ? "READY âœ“" : "I'M READY"}
                    </button>
                    <span className="text-xs text-white/70 font-semibold">
                      {readyCount}/{humanTeams.length || 1} Ready
                    </span>
                    {isHost && (
                      <button
                        disabled={!allReady}
                        onClick={() => onStartSeason(seasonMode)}
                        className="flex-1 sm:flex-none liquid-pill-blue flex items-center justify-center gap-2 text-sm font-black px-8 py-3.5 rounded-full text-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Trophy size={16} /> PLAY THE SEASON
                      </button>
                    )}
                    {isHost && (
                      <button
                        disabled={!allReady}
                        onClick={() => onStartSeason("SHORT")}
                        className="liquid-pill flex items-center justify-center gap-1.5 text-xs font-bold px-5 py-3.5 rounded-full cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Zap size={14} /> SKIP TO THE FINAL RESULTS
                      </button>
                    )}
                  </div>
                );
              })()}
              <button
                onClick={() => setStep(2)}
                className="text-xs text-white/60 hover:text-white px-3 py-2 cursor-pointer"
              >
                Back
              </button>
            </div>
            </div>
          </section>
        )}

        {/* EVERY TEAM: SQUAD STRENGTH BAR CHART */}
        <section className="liquid-card rounded-[28px] p-6 space-y-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-yellow-400">
              Every Team
            </p>
            <h3 className="text-lg font-black uppercase tracking-tight">
              Squad Strength
            </h3>
            <p className="text-xs text-white/55">
              Average rating of each side's best eleven. Empty slots count as 50.
            </p>
          </div>

          <div className="space-y-3">
            {strengthTable.map((t, idx) => (
              <div key={t.code} className="grid grid-cols-12 items-center gap-3">
                <div className="col-span-5 sm:col-span-4 flex items-center gap-2.5 min-w-0">
                  <span className="text-xs font-mono text-white/50 w-4">
                    {idx + 1}
                  </span>
                  <img
                    src={t.logo}
                    alt={t.code}
                    className="w-6 h-6 object-contain bg-white rounded-full p-0.5 shrink-0"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = getTeamLogoFallback(t.code, t.color);
                    }}
                  />
                  <div className="min-w-0">
                    <p
                      className="text-xs font-bold truncate"
                      style={{ color: t.color }}
                    >
                      {t.name}
                    </p>
                    <p className="text-[10px] text-white/45 truncate">
                      {t.owner}
                    </p>
                  </div>
                </div>

                <div className="col-span-5 sm:col-span-7 h-3 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min(100, t.strength)}%`,
                      backgroundColor: t.color,
                    }}
                  />
                </div>

                <span className="col-span-2 sm:col-span-1 text-right font-mono font-bold text-xs">
                  {t.strength}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* BIGGEST BUYS + ALL TEAM CARDS */}
        <section className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 liquid-card rounded-[28px] p-5 space-y-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-yellow-400">
              Biggest Buys
            </h3>
            {biggestBuys.length === 0 ? (
              <p className="text-xs text-white/45">No players bought yet.</p>
            ) : (
              <div className="space-y-2">
                {biggestBuys.map((p, idx) => (
                  <div
                    key={`${p.id}-${idx}`}
                    className="flex items-center justify-between gap-2 bg-white/[0.04] rounded-xl px-3 py-2 text-xs"
                  >
                    <div className="min-w-0 flex items-center gap-2">
                      <span className="font-mono text-white/45">{idx + 1}.</span>
                      <span
                        className="text-[9px] font-black px-1.5 py-0.5 rounded text-black"
                        style={{ backgroundColor: p.teamColor }}
                      >
                        {p.teamCode}
                      </span>
                      <span className="font-semibold truncate">{p.name}</span>
                    </div>
                    <span className="font-mono font-bold text-yellow-300 shrink-0">
                      â‚¹{p.soldPrice.toFixed(2)} Cr
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-8 grid sm:grid-cols-2 gap-4">
            {strengthTable.map((t) => (
              <div
                key={t.code}
                className="liquid-card rounded-[24px] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <div className="flex items-center gap-2">
                    <img
                      src={t.logo}
                      alt={t.code}
                      className="w-6 h-6 object-contain bg-white rounded-full p-0.5"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = getTeamLogoFallback(t.code, t.color);
                      }}
                    />
                    <span
                      className="text-xs font-black uppercase"
                      style={{ color: t.color }}
                    >
                      {t.name}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-white/70">
                    {t.squad.length} pl Â· â‚¹{t.purse.toFixed(1)} Cr
                  </span>
                </div>

                {t.squad.length === 0 ? (
                  <p className="text-[11px] text-white/40">No players yet</p>
                ) : (
                  <div className="space-y-1 max-h-48 overflow-y-auto pr-1 text-[11px]">
                    {t.squad.map((p, i) => (
                      <div
                        key={`${p.id}-${i}`}
                        className="flex items-center justify-between gap-2"
                      >
                        <span className="text-white/85 truncate">
                          {p.name}{" "}
                          {p.isOverseas && (
                            <span className="text-[9px] text-sky-400">OS</span>
                          )}
                        </span>
                        <span className="font-mono text-emerald-300 shrink-0">
                          {p.role} Â· â‚¹{Number(p.soldPrice || 0).toFixed(1)}Cr
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
