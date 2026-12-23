import React, { useState } from "react";
import { Trophy, RotateCcw, Swords } from "lucide-react";
import { TEAMS } from "../data/iplData";

function calcTeamStrength(team) {
  const squad = team?.squad || [];
  if (squad.length === 0) return { bat: 68, bowl: 68 };
  const bat = squad.reduce((sum, p) => sum + (p.bat || 60), 0) / squad.length;
  const bowl = squad.reduce((sum, p) => sum + (p.bowl || 60), 0) / squad.length;
  return { bat, bowl };
}

function simulateMatch(teamA, teamB) {
  const sA = calcTeamStrength(teamA);
  const sB = calcTeamStrength(teamB);

  const scoreA = Math.round(135 + sA.bat * 0.7 - sB.bowl * 0.25 + Math.random() * 45);
  const wktsA = Math.min(10, Math.max(2, Math.round(3 + (sB.bowl - sA.bat) * 0.08 + Math.random() * 5)));
  const scoreB = Math.round(135 + sB.bat * 0.7 - sA.bowl * 0.25 + Math.random() * 45);
  const wktsB = Math.min(10, Math.max(2, Math.round(3 + (sA.bowl - sB.bat) * 0.08 + Math.random() * 5)));

  const winner = scoreA >= scoreB ? teamA.team_code : teamB.team_code;
  return {
    a: teamA.team_code,
    b: teamB.team_code,
    scoreA: `${scoreA}/${wktsA}`,
    scoreB: `${scoreB}/${wktsB}`,
    winner,
  };
}

export default function MatchSimulator({ roomTeams, seasonMode = "SHORT", onRestart }) {
  const [results, setResults] = useState([]);

  const runLeague = () => {
    const matches = [];
    const rounds = seasonMode === "FULL" ? 2 : 1;
    for (let r = 0; r < rounds; r++) {
      for (let i = 0; i < roomTeams.length; i++) {
        for (let j = i + 1; j < roomTeams.length; j++) {
          matches.push(
            r === 0
              ? simulateMatch(roomTeams[i], roomTeams[j])
              : simulateMatch(roomTeams[j], roomTeams[i])
          );
        }
      }
    }
    setResults(matches);
  };

  const standings = TEAMS.map((t) => {
    const played = results.filter((m) => m.a === t.code || m.b === t.code);
    const won = played.filter((m) => m.winner === t.code).length;
    return { code: t.code, color: t.color, p: played.length, w: won, l: played.length - won, pts: won * 2 };
  }).sort((a, b) => b.pts - a.pts);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-2">
            <Trophy className="text-yellow-400" /> Season Simulator
          </h2>
          <p className="text-sm text-slate-400">
            Matches use the actual BAT & BOWL ratings of the players you bought in the auction.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={runLeague}
            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-black px-5 py-2.5 rounded-xl cursor-pointer"
          >
            <Swords size={18} /> {results.length ? "Re-Simulate League" : "Simulate All Matches"}
          </button>
          <button
            onClick={onRestart}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 px-4 py-2.5 rounded-xl font-semibold cursor-pointer"
          >
            <RotateCcw size={16} /> New Room
          </button>
        </div>
      </div>

      {results.length > 0 && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-400 mb-3">
              Points Table
            </h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-400 border-b border-slate-800">
                  <th className="text-left py-2">Team</th>
                  <th className="text-center">P</th>
                  <th className="text-center">W</th>
                  <th className="text-center">L</th>
                  <th className="text-right">PTS</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((row, idx) => (
                  <tr key={row.code} className="border-b border-slate-800/60">
                    <td className="py-2.5 font-bold" style={{ color: row.color }}>
                      #{idx + 1} {row.code}
                    </td>
                    <td className="text-center">{row.p}</td>
                    <td className="text-center text-green-400 font-semibold">{row.w}</td>
                    <td className="text-center text-red-400">{row.l}</td>
                    <td className="text-right font-black text-yellow-400">{row.pts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 max-h-[450px] overflow-y-auto space-y-2">
            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-400 mb-3">
              Match Results ({results.length})
            </h3>
            {results.map((m, i) => (
              <div
                key={i}
                className="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm"
              >
                <span className="font-bold">
                  {m.a} <span className="text-slate-400 font-mono">{m.scoreA}</span>
                </span>
                <span className="text-xs text-slate-500">vs</span>
                <span className="font-bold">
                  {m.b} <span className="text-slate-400 font-mono">{m.scoreB}</span>
                </span>
                <span className="text-xs font-bold text-yellow-400">Won: {m.winner}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}