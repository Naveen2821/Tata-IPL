import React, { useState, useMemo } from "react";
import { Trophy, Award, Swords, RotateCcw, Flame, Target } from "lucide-react";
import { TEAMS, getTeamLogoFallback } from "../data/iplData";

function calcTeamStrength(team) {
  const squad = team?.squad || [];
  if (!squad.length) return { bat: 68, bowl: 68, ovr: 68 };
  const bat =
    squad.reduce((s, p) => s + Number(p.bat ?? p.rating ?? 72), 0) /
    squad.length;
  const bowl =
    squad.reduce((s, p) => s + Number(p.bowl ?? p.rating ?? 70), 0) /
    squad.length;
  return { bat, bowl, ovr: Math.round(((bat + bowl) / 2) * 10) / 10 };
}

function simulateMatch(teamA, teamB, label = "League") {
  const sA = calcTeamStrength(teamA);
  const sB = calcTeamStrength(teamB);

  const scoreA = Math.round(140 + sA.bat * 0.65 - sB.bowl * 0.2 + Math.random() * 45);
  const wktsA = Math.min(10, Math.max(2, Math.round(4 + (sB.bowl - sA.bat) * 0.08 + Math.random() * 4)));
  const scoreB = Math.round(140 + sB.bat * 0.65 - sA.bowl * 0.2 + Math.random() * 45);
  const wktsB = Math.min(10, Math.max(2, Math.round(4 + (sA.bowl - sB.bat) * 0.08 + Math.random() * 4)));

  const winner = scoreA >= scoreB ? teamA.team_code : teamB.team_code;
  const loser = scoreA >= scoreB ? teamB.team_code : teamA.team_code;

  return {
    label,
    teamA: teamA.team_code,
    teamB: teamB.team_code,
    scoreA,
    wktsA,
    scoreB,
    wktsB,
    winner,
    loser,
  };
}

function generatePlayerAwards(roomTeams, matchesPlayedPerTeam) {
  const stats = [];
  roomTeams.forEach((team) => {
    const mCount = matchesPlayedPerTeam[team.team_code] || 9;
    (team.squad || []).forEach((p) => {
      const bat = Number(p.bat ?? p.rating ?? 70);
      const bowl = Number(p.bowl ?? p.rating ?? 65);
      const runs = Math.round(mCount * Math.max(5, (bat - 48) * (0.75 + Math.random() * 0.6)));
      const wickets = Math.round(mCount * Math.max(0, (bowl - 62) * (0.04 + Math.random() * 0.04)));
      stats.push({
        name: p.name,
        team: team.team_code,
        role: p.role || "",
        runs,
        wickets,
        mvpPts: runs + wickets * 25,
      });
    });
  });

  const orangeCap = [...stats].sort((a, b) => b.runs - a.runs)[0] || null;
  const purpleCap = [...stats].sort((a, b) => b.wickets - a.wickets)[0] || null;
  const mvp = [...stats].sort((a, b) => b.mvpPts - a.mvpPts)[0] || null;

  return { orangeCap, purpleCap, mvp };
}

export default function MatchSimulator({
  roomTeams = [],
  seasonMode = "SHORT",
  onRestart,
}) {
  const [results, setResults] = useState([]);
  const [finalMatch, setFinalMatch] = useState(null);
  const [awards, setAwards] = useState(null);

  const runLeague = () => {
    const matches = [];
    const rounds = seasonMode === "FULL" ? 2 : 1;

    for (let r = 0; r < rounds; r++) {
      for (let i = 0; i < roomTeams.length; i++) {
        for (let j = i + 1; j < roomTeams.length; j++) {
          matches.push(
            r === 0
              ? simulateMatch(roomTeams[i], roomTeams[j], "League")
              : simulateMatch(roomTeams[j], roomTeams[i], "League")
          );
        }
      }
    }

    const tableMap = {};
    const playedMap = {};
    roomTeams.forEach((t) => {
      tableMap[t.team_code] = { code: t.team_code, p: 0, w: 0, l: 0, pts: 0 };
      playedMap[t.team_code] = 0;
    });

    matches.forEach((m) => {
      tableMap[m.teamA].p += 1;
      tableMap[m.teamB].p += 1;
      playedMap[m.teamA] += 1;
      playedMap[m.teamB] += 1;
      tableMap[m.winner].w += 1;
      tableMap[m.winner].pts += 2;
      tableMap[m.loser].l += 1;
    });

    const sorted = Object.values(tableMap).sort((a, b) => b.pts - a.pts || b.w - a.w);
    const t1 = roomTeams.find((t) => t.team_code === sorted[0]?.code);
    const t2 = roomTeams.find((t) => t.team_code === sorted[1]?.code);

    let fin = null;
    if (t1 && t2) {
      fin = simulateMatch(t1, t2, "FINAL");
      playedMap[t1.team_code] += 1;
      playedMap[t2.team_code] += 1;
    }

    setResults(matches);
    setFinalMatch(fin);
    setAwards(generatePlayerAwards(roomTeams, playedMap));
  };

  const pointsTable = useMemo(() => {
    const map = {};
    roomTeams.forEach((t) => {
      map[t.team_code] = {
        code: t.team_code,
        owner: t.owner_name || "AI manager",
        p: 0,
        w: 0,
        l: 0,
        pts: 0,
      };
    });
    results.forEach((m) => {
      if (!map[m.teamA] || !map[m.teamB]) return;
      map[m.teamA].p += 1;
      map[m.teamB].p += 1;
      map[m.winner].w += 1;
      map[m.winner].pts += 2;
      map[m.loser].l += 1;
    });
    return Object.values(map).sort((a, b) => b.pts - a.pts || b.w - a.w);
  }, [results, roomTeams]);

  const getTeamMeta = (code) => TEAMS.find((t) => t.code === code) || { code, name: code, color: "#facc15" };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-2">
            <Trophy className="text-yellow-400" />
            {seasonMode === "FULL" ? "Full Season (18 Matches/Team)" : "Short Season (9 Matches/Team)"}
          </h2>
          <p className="text-sm text-slate-400">
            Matches use the actual BAT & BOWL ratings of the players bought in your auction.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={runLeague}
            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-black px-5 py-2.5 rounded-xl cursor-pointer"
          >
            <Swords size={18} />
            {results.length ? "Re-Simulate Season" : "Simulate Season"}
          </button>
          <button
            onClick={onRestart}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 px-4 py-2.5 rounded-xl font-semibold cursor-pointer"
          >
            <RotateCcw size={16} /> New Room
          </button>
        </div>
      </div>

      {finalMatch && (
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-yellow-500/20 to-slate-900 border border-yellow-400/50 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-yellow-400">Champion (Winner)</p>
              <h3 className="text-2xl font-black mt-1">{getTeamMeta(finalMatch.winner).name}</h3>
              <p className="text-xs text-slate-300 mt-1">
                Final: {finalMatch.teamA} {finalMatch.scoreA}/{finalMatch.wktsA} vs {finalMatch.teamB} {finalMatch.scoreB}/{finalMatch.wktsB}
              </p>
            </div>
            <img
              src={getTeamMeta(finalMatch.winner).logo}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = getTeamLogoFallback(finalMatch.winner, getTeamMeta(finalMatch.winner).color);
              }}
              alt={finalMatch.winner}
              className="w-16 h-16 object-contain bg-white rounded-full p-1"
            />
          </div>

          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-slate-400">Runner-Up</p>
              <h3 className="text-2xl font-black mt-1">{getTeamMeta(finalMatch.loser).name}</h3>
              <p className="text-xs text-slate-400 mt-1">Finalist</p>
            </div>
            <img
              src={getTeamMeta(finalMatch.loser).logo}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = getTeamLogoFallback(finalMatch.loser, getTeamMeta(finalMatch.loser).color);
              }}
              alt={finalMatch.loser}
              className="w-14 h-14 object-contain bg-white rounded-full p-1 opacity-90"
            />
          </div>
        </div>
      )}

      {awards && (
        <div className="grid sm:grid-cols-3 gap-4">
          {awards.orangeCap && (
            <div className="bg-gradient-to-br from-orange-500/20 to-slate-900 border border-orange-500/40 rounded-2xl p-4">
              <p className="text-xs font-black uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
                <Flame size={14} /> Orange Cap
              </p>
              <p className="text-lg font-black mt-1">{awards.orangeCap.name}</p>
              <p className="text-xs text-slate-300">{awards.orangeCap.team} · {awards.orangeCap.runs} runs</p>
            </div>
          )}
          {awards.purpleCap && (
            <div className="bg-gradient-to-br from-purple-500/20 to-slate-900 border border-purple-500/40 rounded-2xl p-4">
              <p className="text-xs font-black uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                <Target size={14} /> Purple Cap
              </p>
              <p className="text-lg font-black mt-1">{awards.purpleCap.name}</p>
              <p className="text-xs text-slate-300">{awards.purpleCap.team} · {awards.purpleCap.wickets} wickets</p>
            </div>
          )}
          {awards.mvp && (
            <div className="bg-gradient-to-br from-emerald-500/20 to-slate-900 border border-emerald-500/40 rounded-2xl p-4">
              <p className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <Award size={14} /> Player of the Season (MVP)
              </p>
              <p className="text-lg font-black mt-1">{awards.mvp.name}</p>
              <p className="text-xs text-slate-300">{awards.mvp.team} · {awards.mvp.mvpPts} pts</p>
            </div>
          )}
        </div>
      )}

      {results.length > 0 && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-400 mb-3">
              Points Table
            </h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-400 border-b border-slate-800">
                  <th className="text-left py-2">#</th>
                  <th className="text-left py-2">Team</th>
                  <th className="text-right py-2">P</th>
                  <th className="text-right py-2">W</th>
                  <th className="text-right py-2">L</th>
                  <th className="text-right py-2">Pts</th>
                </tr>
              </thead>
              <tbody>
                {pointsTable.map((row, idx) => (
                  <tr key={row.code} className="border-b border-slate-800/60">
                    <td className="py-2 text-slate-400">{idx + 1}</td>
                    <td className="py-2 font-bold">
                      {row.code}{" "}
                      <span className="text-xs font-normal text-slate-400">({row.owner})</span>
                    </td>
                    <td className="text-right py-2">{row.p}</td>
                    <td className="text-right py-2 text-emerald-400">{row.w}</td>
                    <td className="text-right py-2 text-red-400">{row.l}</td>
                    <td className="text-right py-2 font-black text-yellow-400">{row.pts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 max-h-[450px] overflow-y-auto space-y-2">
            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-400 mb-3">
              League Match Results ({results.length})
            </h3>
            {results.map((m, i) => (
              <div
                key={i}
                className="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm"
              >
                <span className="font-bold">
                  {m.teamA} {m.scoreA}/{m.wktsA}
                </span>
                <span className="text-xs text-slate-500">vs</span>
                <span className="font-bold">
                  {m.teamB} {m.scoreB}/{m.wktsB}
                </span>
                <span className="text-xs font-bold text-emerald-400">{m.winner} won</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}