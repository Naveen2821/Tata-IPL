import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { IPL_TEAMS } from "../data/iplData";

export default function HomeLobby({ user, roomCode, onEnterAuction }) {
  const [roomTeams, setRoomTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [claimingTeam, setClaimingTeam] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  // Load current team claims for this room
  const fetchRoomTeams = async () => {
    if (!roomCode) return;
    const { data, error } = await supabase
      .from("room_teams")
      .select("room_code, team_code, user_id")
      .eq("room_code", roomCode);

    if (error) {
      setErrorMsg(error.message);
    } else {
      setRoomTeams(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchRoomTeams();

    // Subscribe to real-time changes in room_teams for this room
    const channel = supabase
      .channel(`room_teams:${roomCode}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "room_teams",
          filter: `room_code=eq.${roomCode}`,
        },
        () => {
          fetchRoomTeams();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomCode]);

  // Map team_code -> user_id for fast lookup
  const takenMap = roomTeams.reduce((acc, row) => {
    acc[row.team_code] = row.user_id;
    return acc;
  }, {});

  const myClaim = roomTeams.find((row) => row.user_id === user?.id);

  const handleSelectTeam = async (teamCode) => {
    if (!user?.id || !roomCode) return;
    setErrorMsg("");
    setClaimingTeam(teamCode);

    // Prevent switching if already taken by someone else
    const existingOwner = takenMap[teamCode];
    if (existingOwner && existingOwner !== user.id) {
      setErrorMsg("That team is already taken by another player.");
      setClaimingTeam(null);
      return;
    }

    // If user already owns this team, just enter the auction
    if (existingOwner === user.id) {
      setClaimingTeam(null);
      onEnterAuction?.(teamCode);
      return;
    }

    // If user previously picked a different team in this room, release it first
    if (myClaim && myClaim.team_code !== teamCode) {
      await supabase
        .from("room_teams")
        .delete()
        .eq("room_code", roomCode)
        .eq("user_id", user.id);
    }

    const { error } = await supabase.from("room_teams").insert({
      room_code: roomCode,
      team_code: teamCode,
      user_id: user.id,
    });

    if (error) {
      if (error.code === "23505") {
        setErrorMsg("That team was just taken by another player! Pick another franchise.");
        await fetchRoomTeams();
      } else {
        setErrorMsg(error.message);
      }
      setClaimingTeam(null);
      return;
    }

    await fetchRoomTeams();
    setClaimingTeam(null);
    onEnterAuction?.(teamCode);
  };

  if (loading) {
    return <div className="p-6 text-center text-white">Loading room teams...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6 text-white">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Select Your Franchise</h2>
          <p className="text-sm text-gray-400">
            Room Code: <span className="font-mono text-yellow-400">{roomCode}</span>
          </p>
        </div>
        {myClaim && (
          <button
            onClick={() => onEnterAuction?.(myClaim.team_code)}
            className="px-4 py-2 rounded bg-yellow-500 text-black font-semibold hover:bg-yellow-400"
          >
            Enter Auction as {myClaim.team_code}
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="mb-4 p-3 rounded bg-red-900/60 border border-red-500 text-red-100 text-sm">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {IPL_TEAMS.map((team) => {
          const teamCode = team.code || team.shortName || team.id;
          const ownerId = takenMap[teamCode];
          const isTakenByOther = Boolean(ownerId && ownerId !== user?.id);
          const isMine = ownerId === user?.id;
          const isBusy = claimingTeam === teamCode;

          return (
            <button
              key={teamCode}
              disabled={isTakenByOther || isBusy}
              onClick={() => handleSelectTeam(teamCode)}
              className={`relative p-4 rounded-xl border text-center transition ${
                isMine
                  ? "border-yellow-400 bg-yellow-500/20"
                  : isTakenByOther
                  ? "border-gray-700 bg-gray-800/60 opacity-50 cursor-not-allowed"
                  : "border-gray-700 bg-gray-900 hover:border-yellow-400 hover:bg-gray-800"
              }`}
            >
              <div className="font-bold text-lg">{teamCode}</div>
              <div className="text-xs text-gray-400 mt-1">{team.name}</div>

              {isTakenByOther && (
                <span className="mt-2 inline-block px-2 py-0.5 text-xs rounded bg-red-600/80 text-white">
                  Taken
                </span>
              )}
              {isMine && (
                <span className="mt-2 inline-block px-2 py-0.5 text-xs rounded bg-yellow-500 text-black font-semibold">
                  Your Team
                </span>
              )}
              {isBusy && (
                <span className="mt-2 inline-block text-xs text-yellow-300">
                  Claiming...
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}