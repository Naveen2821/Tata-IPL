import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
const IPL_TEAMS = [
  { code: "CSK", name: "Chennai Super Kings" },
  { code: "MI", name: "Mumbai Indians" },
  { code: "RCB", name: "Royal Challengers Bengaluru" },
  { code: "KKR", name: "Kolkata Knight Riders" },
  { code: "SRH", name: "Sunrisers Hyderabad" },
  { code: "RR", name: "Rajasthan Royals" },
  { code: "GT", name: "Gujarat Titans" },
  { code: "DC", name: "Delhi Capitals" },
  { code: "PBKS", name: "Punjab Kings" },
  { code: "LSG", name: "Lucknow Super Giants" },
];
export default function HomeLobby({ user, roomCode, onEnterAuction }) {
  const [roomTeams, setRoomTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [claimingTeam, setClaimingTeam] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  // Use the user's display name or email prefix as owner_name
  const myName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "Player";

  const fetchRoomTeams = async () => {
    if (!roomCode) { setLoading(false); setErrorMsg("No room code found. Open a valid room invite link."); return; }
    const { data, error } = await supabase
      .from("room_teams")
      .select("id, room_code, team_code, owner_name, purse_remaining")
      .eq("room_code", roomCode)
      .order("id", { ascending: true });

    if (error) {
      setErrorMsg(error.message);
    } else {
      setRoomTeams(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchRoomTeams();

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

  // Map team_code -> owner_name
  const takenMap = roomTeams.reduce((acc, row) => {
    acc[row.team_code] = row.owner_name;
    return acc;
  }, {});

  const myClaim = roomTeams.find(
    (row) => row.owner_name && row.owner_name === myName
  );

  const handleSelectTeam = async (teamCode) => {
    if (!roomCode) { setLoading(false); setErrorMsg("No room code found. Open a valid room invite link."); return; }
    setErrorMsg("");
    setClaimingTeam(teamCode);

    const existingOwner = takenMap[teamCode];

    // Already owned by someone else
    if (existingOwner && existingOwner !== myName) {
      setErrorMsg(`${teamCode} is already taken by ${existingOwner}.`);
      setClaimingTeam(null);
      return;
    }

    // Already owned by me -> enter auction
    if (existingOwner === myName) {
      setClaimingTeam(null);
      onEnterAuction?.(teamCode);
      return;
    }

    // Release any previous team I claimed in this room
    if (myClaim && myClaim.team_code !== teamCode) {
      await supabase
        .from("room_teams")
        .update({ owner_name: null })
        .eq("room_code", roomCode)
        .eq("owner_name", myName);
    }

    // Atomically claim the team ONLY if owner_name is still NULL
    const { data, error } = await supabase
      .from("room_teams")
      .update({ owner_name: myName })
      .eq("room_code", roomCode)
      .eq("team_code", teamCode)
      .is("owner_name", null)
      .select();

    if (error) {
      setErrorMsg(error.message);
      setClaimingTeam(null);
      return;
    }

    if (!data || data.length === 0) {
      setErrorMsg(`${teamCode} was just taken by another player!`);
      await fetchRoomTeams();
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
          const ownerName = takenMap[teamCode];
          const isTakenByOther = Boolean(ownerName && ownerName !== myName);
          const isMine = ownerName === myName;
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
                  Taken ({ownerName})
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