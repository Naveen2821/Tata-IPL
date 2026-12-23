import React, { useEffect, useState, useCallback, useRef } from "react";
import { supabase, isSupabaseConfigured } from "./lib/supabase";
import { INITIAL_PLAYERS, TEAMS, generateRoomCode } from "./data/iplData";
import HomeLobby from "./components/HomeLobby";
import AuctionRoom from "./components/AuctionRoom";
import TeamSheet from "./components/TeamSheet";
import MatchSimulator from "./components/MatchSimulator";
import ProfilePage from "./components/ProfilePage";

const DEFAULT_RULES = {
  format: "Mega Auction",
  bidClock: 10,
  purse: 90,
  maxSquad: 25,
  minSquad: 18,
  maxOverseas: 8,
  tradeWindow: "15 min",
  aiEnabled: true,
  aiDifficulty: "MEDIUM",
};

const DEFAULT_STATS = {
  games: 0,
  seasons: 0,
  titles: 0,
  favouriteTeam: "CSK",
  favouriteTeamCount: 0,
  favouritePlayer: null,
  playersYouGoFor: [],
};

const loadStats = () => {
  try {
    const raw = localStorage.getItem("ipl-auction-profile-stats");
    return raw ? { ...DEFAULT_STATS, ...JSON.parse(raw) } : DEFAULT_STATS;
  } catch {
    return DEFAULT_STATS;
  }
};

export default function App() {
  const [user, setUser] = useState(null);
  const [playerName, setPlayerName] = useState(
    () => localStorage.getItem("ipl-player-name") || "Naveen"
  );
  const [profileStats, setProfileStats] = useState(loadStats);
  const [myTeamCode, setMyTeamCode] = useState("CSK");
  const [roomCode, setRoomCode] = useState("");
  const [isHost, setIsHost] = useState(false);
  const [hostName, setHostName] = useState("");
  const [status, setStatus] = useState("LOBBY"); // LOBBY | PROFILE | AUCTION | TEAM_SHEET | SEASON
  const [isPaused, setIsPaused] = useState(false);
  const [seasonMode, setSeasonMode] = useState("SHORT");
  const [readyTeams, setReadyTeams] = useState({});
  const [roomTeams, setRoomTeams] = useState([]);
  const [publicRooms, setPublicRooms] = useState([]);
  const [rules, setRules] = useState(DEFAULT_RULES);
  const [chatMessages, setChatMessages] = useState([]);

  const [playerIdx, setPlayerIdx] = useState(0);
  const [soldCount, setSoldCount] = useState(0);
  const [currentBid, setCurrentBid] = useState(0);
  const [currentBidder, setCurrentBidder] = useState(null);
  const [bidEndsAt, setBidEndsAt] = useState(null);
  const [soldOverlay, setSoldOverlay] = useState(null);
  const finalizingRef = useRef(false);

  // Post-auction 15–20 min Trade Window state
  const [tradeEndsAt, setTradeEndsAt] = useState(null);
  const [tradeOffers, setTradeOffers] = useState([]);

  // Supabase Auth listener for Google OAuth
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        const name =
          session.user.user_metadata?.full_name ||
          session.user.email?.split("@")[0];
        if (name && !localStorage.getItem("ipl-player-name")) {
          setPlayerName(name);
        }
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      if (session?.user) {
        const name =
          session.user.user_metadata?.full_name ||
          session.user.email?.split("@")[0];
        if (name && !localStorage.getItem("ipl-player-name")) {
          setPlayerName(name);
        }
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleGoogleLogin = async () => {
    if (!isSupabaseConfigured) {
      alert("Add your Supabase keys in .env and enable Google OAuth first.");
      return;
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (error) alert("Google Sign-In failed: " + error.message);
  };

  const handleSignOut = async () => {
    if (isSupabaseConfigured) await supabase.auth.signOut();
    setUser(null);
    setRoomCode("");
    setStatus("LOBBY");
  };

  const handleSaveName = (newName) => {
    setPlayerName(newName);
    localStorage.setItem("ipl-player-name", newName);
  };

  const handleDeleteAccount = async () => {
    if (!confirm("Delete your local profile stats and sign out?")) return;
    localStorage.removeItem("ipl-auction-profile-stats");
    localStorage.removeItem("ipl-player-name");
    setProfileStats(DEFAULT_STATS);
    if (isSupabaseConfigured) await supabase.auth.signOut();
    setUser(null);
    setRoomCode("");
    setStatus("LOBBY");
  };

  const saveStats = useCallback((updater) => {
    setProfileStats((prev) => {
      const next = updater(prev);
      localStorage.setItem("ipl-auction-profile-stats", JSON.stringify(next));
      return next;
    });
  }, []);

  // Save invite link & auto-join only AFTER Google login
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const invited = params.get("room");
    if (invited) {
      localStorage.setItem("ipl-pending-room", invited.toUpperCase());
    }

    const pendingRoom = localStorage.getItem("ipl-pending-room");
    if (user && pendingRoom && isSupabaseConfigured && !roomCode) {
      localStorage.removeItem("ipl-pending-room");
      handleJoinRoom(pendingRoom);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase
      .from("auction_rooms")
      .select("*")
      .eq("status", "LOBBY")
      .eq("is_public", true)
      .order("created_at", { ascending: false })
      .then(({ data }) => data && setPublicRooms(data));
  }, []);

  // Realtime sync for room state, teams, rules, chat, pause, and trades
  useEffect(() => {
    if (!isSupabaseConfigured || !roomCode) return;

    const channel = supabase
      .channel(`room-${roomCode}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "auction_rooms",
          filter: `room_code=eq.${roomCode}`,
        },
        ({ new: row }) => {
          if (!row) return;
          setStatus(row.status);
          setPlayerIdx(row.current_player_idx);
          setCurrentBid(Number(row.current_bid));
          setCurrentBidder(row.current_bidder_team);
          setBidEndsAt(row.bid_ends_at);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "room_teams",
          filter: `room_code=eq.${roomCode}`,
        },
        () => {
          supabase
            .from("room_teams")
            .select("*")
            .eq("room_code", roomCode)
            .then(({ data }) => data && setRoomTeams(data));
        }
      )
      .on("broadcast", { event: "rules" }, ({ payload }) => {
        if (payload) setRules((prev) => ({ ...prev, ...payload }));
      })
      .on("broadcast", { event: "chat" }, ({ payload }) => {
        if (payload) setChatMessages((prev) => [...prev, payload]);
      })
      .on("broadcast", { event: "pause" }, ({ payload }) => {
        if (!payload) return;
        setIsPaused(payload.isPaused);
        if (payload.bidEndsAt) setBidEndsAt(payload.bidEndsAt);
      })
      .on("broadcast", { event: "trade_window" }, ({ payload }) => {
        if (payload) setTradeEndsAt(payload.tradeEndsAt);
      })
      .on("broadcast", { event: "trade_offer" }, ({ payload }) => {
        if (payload) setTradeOffers((prev) => [payload, ...prev]);
      })
      .on("broadcast", { event: "ready_update" }, ({ payload }) => {
        if (!payload?.teamCode) return;
        setReadyTeams((prev) => ({ ...prev, [payload.teamCode]: payload.ready }));
      })
      .on("broadcast", { event: "trade_update" }, ({ payload }) => {
        if (!payload) return;
        setTradeOffers((prev) =>
          prev.map((o) =>
            o.id === payload.offerId ? { ...o, status: payload.status } : o
          )
        );
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomCode]);

  const pushFeed = useCallback(
    (sender, text) => {
      const msg = { sender, text };
      setChatMessages((prev) => [...prev, msg]);
      if (isSupabaseConfigured && roomCode) {
        supabase.channel(`room-${roomCode}`).send({
          type: "broadcast",
          event: "chat",
          payload: msg,
        });
      }
    },
    [roomCode]
  );

  const handleTogglePause = () => {
    const nextPaused = !isPaused;
    setIsPaused(nextPaused);
    const newEnd = !nextPaused
      ? new Date(Date.now() + rules.bidClock * 1000).toISOString()
      : null;
    if (!nextPaused && newEnd) setBidEndsAt(newEnd);
    pushFeed(
      "System",
      nextPaused ? "Auction paused by host." : "Auction resumed!"
    );
    if (isSupabaseConfigured && roomCode) {
      supabase.channel(`room-${roomCode}`).send({
        type: "broadcast",
        event: "pause",
        payload: { isPaused: nextPaused, bidEndsAt: newEnd },
      });
    }
  };

  const handleToggleReady = (teamCode, ready) => {
    setReadyTeams((prev) => ({ ...prev, [teamCode]: ready }));
    if (isSupabaseConfigured && roomCode) {
      supabase.channel(`room-${roomCode}`).send({
        type: "broadcast",
        event: "ready_update",
        payload: { teamCode, ready },
      });
    }
  };

  const handleUpdateRules = (patch) => {
    const next = { ...rules, ...patch };
    setRules(next);
    if (patch.purse) {
      setRoomTeams((prev) =>
        prev.map((t) => ({ ...t, purse_remaining: patch.purse }))
      );
    }
    if (isSupabaseConfigured && roomCode) {
      supabase.channel(`room-${roomCode}`).send({
        type: "broadcast",
        event: "rules",
        payload: patch,
      });
    }
  };

  const handleSendChat = (text) => pushFeed(playerName, text);

  const handleSwitchTeam = async (newCode) => {
    const oldCode = myTeamCode;
    setMyTeamCode(newCode);
    setRoomTeams((prev) =>
      prev.map((t) => {
        if (t.team_code === oldCode && t.owner_name === playerName)
          return { ...t, owner_name: null };
        if (t.team_code === newCode) return { ...t, owner_name: playerName };
        return t;
      })
    );
    if (isSupabaseConfigured && roomCode) {
      await supabase
        .from("room_teams")
        .update({ owner_name: null })
        .eq("room_code", roomCode)
        .eq("team_code", oldCode)
        .eq("owner_name", playerName);
      await supabase
        .from("room_teams")
        .update({ owner_name: playerName })
        .eq("room_code", roomCode)
        .eq("team_code", newCode)
        .is("owner_name", null);
    }
  };

  const handleCreateRoom = async () => {
    if (!user) return handleGoogleLogin();
    const code = generateRoomCode();
    const initialTeams = TEAMS.map((t) => ({
      room_code: code,
      team_code: t.code,
      owner_name: t.code === myTeamCode ? playerName : null,
      purse_remaining: rules.purse,
      squad: [],
    }));

    if (isSupabaseConfigured) {
      await supabase.from("auction_rooms").insert({
        room_code: code,
        host_name: playerName,
        status: "LOBBY",
      });
      await supabase.from("room_teams").insert(initialTeams);
    }
    setRoomTeams(initialTeams);
    setRoomCode(code);
    setIsHost(true);
    setHostName(playerName);
    setIsPaused(false);
    setSoldCount(0);
    setSoldOverlay(null);
    setTradeEndsAt(null);
    setTradeOffers([]);
    setStatus("LOBBY");
    setChatMessages([
      { sender: "System", text: `${playerName} joined the room` },
      {
        sender: myTeamCode,
        text: `${playerName} is running ${
          TEAMS.find((t) => t.code === myTeamCode)?.name
        }`,
      },
    ]);
  };

  const handleJoinRoom = async (code) => {
    if (!user) return handleGoogleLogin();
    if (!isSupabaseConfigured)
      return alert("Add your Supabase keys in .env to join online rooms.");
    const { data: room } = await supabase
      .from("auction_rooms")
      .select("*")
      .eq("room_code", code)
      .single();
    if (!room) return alert("Room not found!");

    const { data: existingTeams } = await supabase
      .from("room_teams")
      .select("*")
      .eq("room_code", code);

    const preferred = (existingTeams || []).find(
      (t) => t.team_code === myTeamCode && !t.owner_name
    );
    const firstOpen = (existingTeams || []).find((t) => !t.owner_name);
    const assignedTeam = preferred ? preferred.team_code : firstOpen?.team_code || null;

    if (assignedTeam) {
      await supabase
        .from("room_teams")
        .update({ owner_name: playerName })
        .eq("room_code", code)
        .eq("team_code", assignedTeam)
        .is("owner_name", null);
      setMyTeamCode(assignedTeam);
    }

    const { data: teams } = await supabase
      .from("room_teams")
      .select("*")
      .eq("room_code", code);
    setRoomTeams(teams || []);
    setRoomCode(code);
    setIsHost(room.host_name === playerName);
    setHostName(room.host_name || "");
    setStatus(room.status);
    setPlayerIdx(room.current_player_idx);
    setCurrentBid(Number(room.current_bid));
    setCurrentBidder(room.current_bidder_team);
    setBidEndsAt(room.bid_ends_at);
  };

  const handleStartAuction = async () => {
    const end = new Date(Date.now() + rules.bidClock * 1000).toISOString();
    setStatus("AUCTION");
    setIsPaused(false);
    setSoldOverlay(null);
    setPlayerIdx(0);
    setCurrentBid(0);
    setCurrentBidder(null);
    setBidEndsAt(end);
    pushFeed("System", "The auction is open!");

    saveStats((prev) => ({
      ...prev,
      games: prev.games + 1,
      favouriteTeam: myTeamCode,
      favouriteTeamCount:
        prev.favouriteTeam === myTeamCode
          ? prev.favouriteTeamCount + 1
          : Math.max(prev.favouriteTeamCount, 1),
    }));

    if (isSupabaseConfigured) {
      await supabase
        .from("auction_rooms")
        .update({
          status: "AUCTION",
          current_player_idx: 0,
          current_bid: 0,
          current_bidder_team: null,
          bid_ends_at: end,
        })
        .eq("room_code", roomCode);
    }
  };

  const handlePlaceBid = useCallback(
    async (teamCode, amount) => {
      if (isPaused || soldOverlay) return;
      const end = new Date(Date.now() + rules.bidClock * 1000).toISOString();
      setCurrentBid(amount);
      setCurrentBidder(teamCode);
      setBidEndsAt(end);

      if (teamCode === myTeamCode) {
        const p = INITIAL_PLAYERS[playerIdx];
        if (p) {
          saveStats((prev) => {
            const list = [...(prev.playersYouGoFor || [])];
            const idx = list.findIndex((item) => item.name === p.name);
            if (idx >= 0) {
              list[idx] = { ...list[idx], attempts: list[idx].attempts + 1 };
            } else {
              list.push({
                name: p.name,
                role: p.role,
                rating: Math.round((p.bat + p.bowl) / 2),
                attempts: 1,
                bought: 0,
                spent: 0,
              });
            }
            list.sort((a, b) => b.attempts - a.attempts);
            return {
              ...prev,
              playersYouGoFor: list.slice(0, 10),
              favouritePlayer: list[0] || prev.favouritePlayer,
            };
          });
        }
      }

      if (isSupabaseConfigured) {
        await supabase
          .from("auction_rooms")
          .update({
            current_bid: amount,
            current_bidder_team: teamCode,
            bid_ends_at: end,
          })
          .eq("room_code", roomCode);
      }
    },
    [roomCode, rules.bidClock, isPaused, soldOverlay, myTeamCode, playerIdx, saveStats]
  );

  const handleFinalizeLot = useCallback(async () => {
    if (finalizingRef.current) return;
    finalizingRef.current = true;

    const player = INITIAL_PLAYERS[playerIdx];
    const teamInfo = TEAMS.find((t) => t.code === currentBidder);

    if (currentBidder && player) {
      setSoldOverlay({
        status: "SOLD",
        teamCode: currentBidder,
        teamName: teamInfo?.name || currentBidder,
        price: currentBid,
        playerName: player.name,
      });
      setSoldCount((c) => c + 1);
      pushFeed(
        "SOLD!",
        `${player.name} sold to ${currentBidder} for ₹${currentBid.toFixed(
          2
        )} Cr`
      );

      if (currentBidder === myTeamCode) {
        saveStats((prev) => {
          const list = [...(prev.playersYouGoFor || [])];
          const idx = list.findIndex((item) => item.name === player.name);
          if (idx >= 0) {
            list[idx] = {
              ...list[idx],
              bought: list[idx].bought + 1,
              spent: Number((list[idx].spent + currentBid).toFixed(2)),
            };
          } else {
            list.push({
              name: player.name,
              role: player.role,
              rating: Math.round((player.bat + player.bowl) / 2),
              attempts: 1,
              bought: 1,
              spent: currentBid,
            });
          }
          list.sort((a, b) => b.attempts - a.attempts);
          return {
            ...prev,
            playersYouGoFor: list.slice(0, 10),
            favouritePlayer: list[0] || prev.favouritePlayer,
          };
        });
      }

      setRoomTeams((prev) =>
        prev.map((t) =>
          t.team_code === currentBidder
            ? {
                ...t,
                purse_remaining: Number(
                  (t.purse_remaining - currentBid).toFixed(2)
                ),
                squad: [
                  ...(t.squad || []),
                  { ...player, soldPrice: currentBid },
                ],
              }
            : t
        )
      );

      if (isSupabaseConfigured) {
        const winner = roomTeams.find((t) => t.team_code === currentBidder);
        if (winner) {
          await supabase
            .from("room_teams")
            .update({
              purse_remaining: Number(
                (winner.purse_remaining - currentBid).toFixed(2)
              ),
              squad: [
                ...(winner.squad || []),
                { ...player, soldPrice: currentBid },
              ],
            })
            .eq("room_code", roomCode)
            .eq("team_code", currentBidder);
        }
      }
    } else if (player) {
      setSoldOverlay({
        status: "UNSOLD",
        playerName: player.name,
      });
      pushFeed("UNSOLD", `${player.name} went unsold.`);
    }

    setTimeout(async () => {
      setSoldOverlay(null);
      const nextIdx = playerIdx + 1;
      if (nextIdx >= INITIAL_PLAYERS.length) {
        setStatus("TEAM_SHEET");
        if (isSupabaseConfigured) {
          await supabase
            .from("auction_rooms")
            .update({ status: "TEAM_SHEET" })
            .eq("room_code", roomCode);
        }
        finalizingRef.current = false;
        return;
      }

      const nextEnd = new Date(Date.now() + rules.bidClock * 1000).toISOString();
      setPlayerIdx(nextIdx);
      setCurrentBid(0);
      setCurrentBidder(null);
      setBidEndsAt(nextEnd);

      if (isSupabaseConfigured) {
        await supabase
          .from("auction_rooms")
          .update({
            current_player_idx: nextIdx,
            current_bid: 0,
            current_bidder_team: null,
            bid_ends_at: nextEnd,
          })
          .eq("room_code", roomCode);
      }
      finalizingRef.current = false;
    }, 2200);
  }, [
    playerIdx,
    currentBidder,
    currentBid,
    roomTeams,
    roomCode,
    rules.bidClock,
    myTeamCode,
    pushFeed,
    saveStats,
  ]);

  const handlePickUnsold = async (teamCode, player, price) => {
    setRoomTeams((prev) =>
      prev.map((t) =>
        t.team_code === teamCode
          ? {
              ...t,
              purse_remaining: Number((t.purse_remaining - price).toFixed(2)),
              squad: [...(t.squad || []), { ...player, soldPrice: price }],
            }
          : t
      )
    );

    if (isSupabaseConfigured && roomCode) {
      const target = roomTeams.find((t) => t.team_code === teamCode);
      if (target) {
        await supabase
          .from("room_teams")
          .update({
            purse_remaining: Number(
              (target.purse_remaining - price).toFixed(2)
            ),
            squad: [...(target.squad || []), { ...player, soldPrice: price }],
          })
          .eq("room_code", roomCode)
          .eq("team_code", teamCode);
      }
    }
  };

  // ==================== TRADE WINDOW HANDLERS ====================
  const handleStartTradeWindow = (minutes = 15) => {
    const end = new Date(Date.now() + minutes * 60 * 1000).toISOString();
    setTradeEndsAt(end);
    if (isSupabaseConfigured && roomCode) {
      supabase.channel(`room-${roomCode}`).send({
        type: "broadcast",
        event: "trade_window",
        payload: { tradeEndsAt: end },
      });
    }
  };

  const handleCloseTradeWindow = () => {
    setTradeEndsAt(null);
    if (isSupabaseConfigured && roomCode) {
      supabase.channel(`room-${roomCode}`).send({
        type: "broadcast",
        event: "trade_window",
        payload: { tradeEndsAt: null },
      });
    }
  };

  const handleSendTradeOffer = (offer) => {
    setTradeOffers((prev) => [offer, ...prev]);
    if (isSupabaseConfigured && roomCode) {
      supabase.channel(`room-${roomCode}`).send({
        type: "broadcast",
        event: "trade_offer",
        payload: offer,
      });
    }
  };

  const handleRespondTradeOffer = async (offerId, accept) => {
    const offer = tradeOffers.find((o) => o.id === offerId);
    if (!offer) return;
    const newStatus = accept ? "ACCEPTED" : "REJECTED";

    setTradeOffers((prev) =>
      prev.map((o) => (o.id === offerId ? { ...o, status: newStatus } : o))
    );

    if (accept) {
      const fromList = offer.fromPlayers?.length
        ? offer.fromPlayers
        : offer.fromPlayer
        ? [offer.fromPlayer]
        : [];
      const toList = offer.toPlayers?.length
        ? offer.toPlayers
        : offer.toPlayer
        ? [offer.toPlayer]
        : [];
      const fromIds = new Set(fromList.map((p) => String(p.id)));
      const toIds = new Set(toList.map((p) => String(p.id)));

      const updatedTeams = roomTeams.map((t) => {
        if (t.team_code === offer.fromTeam) {
          return {
            ...t,
            purse_remaining: Number(
              (t.purse_remaining - offer.cashFromSender).toFixed(2)
            ),
            squad: [
              ...(t.squad || []).filter((p) => !fromIds.has(String(p.id))),
              ...toList,
            ],
          };
        }
        if (t.team_code === offer.toTeam) {
          return {
            ...t,
            purse_remaining: Number(
              (t.purse_remaining + offer.cashFromSender).toFixed(2)
            ),
            squad: [
              ...(t.squad || []).filter((p) => !toIds.has(String(p.id))),
              ...fromList,
            ],
          };
        }
        return t;
      });
      setRoomTeams(updatedTeams);

      if (isSupabaseConfigured && roomCode) {
        const fromRow = updatedTeams.find((t) => t.team_code === offer.fromTeam);
        const toRow = updatedTeams.find((t) => t.team_code === offer.toTeam);
        if (fromRow) {
          await supabase
            .from("room_teams")
            .update({
              purse_remaining: fromRow.purse_remaining,
              squad: fromRow.squad,
            })
            .eq("room_code", roomCode)
            .eq("team_code", offer.fromTeam);
        }
        if (toRow) {
          await supabase
            .from("room_teams")
            .update({
              purse_remaining: toRow.purse_remaining,
              squad: toRow.squad,
            })
            .eq("room_code", roomCode)
            .eq("team_code", offer.toTeam);
        }
      }
    }

    if (isSupabaseConfigured && roomCode) {
      supabase.channel(`room-${roomCode}`).send({
        type: "broadcast",
        event: "trade_update",
        payload: { offerId, status: newStatus },
      });
    }
  };

  // Force Google Login before accessing lobby, solo play, or friend rooms
  if (!user) {
    const pendingRoom = new URLSearchParams(window.location.search).get("room");
    return (
      <div className="min-h-screen text-[#f5f5f7] flex items-center justify-center p-5">
        <div className="liquid-card rounded-[32px] p-8 sm:p-10 max-w-md w-full text-center space-y-6">
          <img
            src="/tata-ipl-logo.png"
            alt="TATA IPL"
            className="h-14 w-auto object-contain bg-white rounded-2xl px-3 py-1.5 mx-auto shadow-lg"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />

          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">
              TATA IPL Auction
            </h1>
            <p className="text-sm text-[#a1a1a6]">
              {pendingRoom
                ? `Sign in with Google to join room ${pendingRoom.toUpperCase()}.`
                : "Sign in with Google to play solo or host a room with friends."}
            </p>
          </div>

          <button
            onClick={handleGoogleLogin}
            className="w-full bg-white hover:bg-white/90 text-black font-bold text-sm py-3.5 px-6 rounded-full flex items-center justify-center gap-3 shadow-xl transition cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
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
            Continue with Google
          </button>

          <p className="text-[11px] text-white/45">
            Login is required before starting a game or joining a room.
          </p>
        </div>
      </div>
    );
  }

  if (status === "PROFILE") {
    return (
      <ProfilePage
        user={user}
        playerName={playerName}
        onSaveName={handleSaveName}
        stats={profileStats}
        onSignOut={handleSignOut}
        onDeleteAccount={handleDeleteAccount}
        onBack={() => setStatus("LOBBY")}
      />
    );
  }

  if (status === "AUCTION") {
    return (
      <AuctionRoom
        player={INITIAL_PLAYERS[playerIdx]}
        upcomingPlayers={INITIAL_PLAYERS.slice(playerIdx + 1)}
        playerIdx={playerIdx}
        totalPlayers={INITIAL_PLAYERS.length}
        soldCount={soldCount}
        currentBid={currentBid}
        currentBidder={currentBidder}
        bidEndsAt={bidEndsAt}
        soldOverlay={soldOverlay}
        isPaused={isPaused}
        isHost={isHost}
        onTogglePause={handleTogglePause}
        myTeamCode={myTeamCode}
        roomCode={roomCode}
        roomTeams={roomTeams}
        rules={rules}
        chatMessages={chatMessages}
        onSendChat={handleSendChat}
        onPlaceBid={handlePlaceBid}
        onFinalizeLot={handleFinalizeLot}
        onUpdateRules={handleUpdateRules}
        onSkipToTeamSheet={async () => {
          setStatus("TEAM_SHEET");
          if (isSupabaseConfigured && roomCode) {
            await supabase
              .from("auction_rooms")
              .update({ status: "TEAM_SHEET" })
              .eq("room_code", roomCode);
          }
        }}
      />
    );
  }

  if (status === "TEAM_SHEET") {
    return (
      <TeamSheet
        roomTeams={roomTeams}
        myTeamCode={myTeamCode}
        roomCode={roomCode}
        rules={rules}
        isHost={isHost}
        tradeEndsAt={tradeEndsAt}
        tradeOffers={tradeOffers}
        onStartTradeWindow={handleStartTradeWindow}
        onSendTradeOffer={handleSendTradeOffer}
        onRespondTradeOffer={handleRespondTradeOffer}
        onCloseTradeWindow={handleCloseTradeWindow}
        onPickUnsold={handlePickUnsold}
        onStartSeason={() => {
          saveStats((prev) => ({ ...prev, seasons: prev.seasons + 1 }));
          setStatus("SEASON");
        }}
      />
    );
  }

  if (status === "SEASON") {
    return (
      <MatchSimulator
        roomTeams={roomTeams}
        seasonMode={seasonMode}
        onRestart={() => {
          setRoomCode("");
          setStatus("LOBBY");
        }}
      />
    );
  }

  return (
    <HomeLobby
      playerName={playerName}
      hostName={hostName}
      setPlayerName={setPlayerName}
      myTeamCode={myTeamCode}
      setMyTeamCode={setMyTeamCode}
      roomCode={roomCode}
      roomTeams={roomTeams}
      publicRooms={publicRooms}
      rules={rules}
      onUpdateRules={handleUpdateRules}
      isHost={isHost}
      chatMessages={chatMessages}
      onSendChat={handleSendChat}
      onSwitchTeam={handleSwitchTeam}
      onCreateRoom={handleCreateRoom}
      onJoinRoom={handleJoinRoom}
      onStartAuction={handleStartAuction}
      isOnline={isSupabaseConfigured}
      user={user}
      onGoogleLogin={handleGoogleLogin}
      onOpenProfile={() => setStatus("PROFILE")}
    />
  );
}