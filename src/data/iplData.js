export const IPL_LOGO_URL = "/tata-ipl-logo.png";

export const SQUAD_PRESETS = [
  { id: "full25", label: "Max 25 · 8 OS (Full IPL)", maxSquad: 25, minSquad: 18, maxOverseas: 8 },
  { id: "std18", label: "Min 18 · 4 OS (Standard)", maxSquad: 18, minSquad: 18, maxOverseas: 4 },
  { id: "xi11", label: "11 Max · 4 OS (Quick XI)", maxSquad: 11, minSquad: 11, maxOverseas: 4 },
  { id: "mini12", label: "12 Max · 5 OS (Mini)", maxSquad: 12, minSquad: 10, maxOverseas: 5 },
];

export const getTeamLogoFallback = (code, color) => {
  const bg = color.replace("#", "");
  const textColor = code === "CSK" || code === "GT" ? "0f172a" : "ffffff";
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(
    code
  )}&background=${bg}&color=${textColor}&size=128&bold=true&rounded=true`;
};

export const TEAMS = [
  {
    code: "CSK",
    name: "Chennai Super Kings",
    tableName: "Table 1 • CSK",
    color: "#facc15",
    bg: "bg-yellow-500/15",
    border: "border-yellow-500/50",
    pitch: "SPIN",
    venue: "MA Chidambaram Stadium",
    logo: "https://documents.iplt20.com/ipl/CSK/logos/Logooutline/CSKoutline.png",
  },
  {
    code: "MI",
    name: "Mumbai Indians",
    tableName: "Table 2 • MI",
    color: "#3b82f6",
    bg: "bg-blue-500/15",
    border: "border-blue-500/50",
    pitch: "FLAT",
    venue: "Wankhede Stadium",
    logo: "https://documents.iplt20.com/ipl/MI/Logos/Logooutline/MIoutline.png",
  },
  {
    code: "RCB",
    name: "Royal Challengers Bengaluru",
    tableName: "Table 3 • RCB",
    color: "#ef4444",
    bg: "bg-red-500/15",
    border: "border-red-500/50",
    pitch: "FLAT",
    venue: "M. Chinnaswamy Stadium",
    logo: "https://documents.iplt20.com/ipl/RCB/Logos/Logooutline/RCBoutline.png",
  },
  {
    code: "KKR",
    name: "Kolkata Knight Riders",
    tableName: "Table 4 • KKR",
    color: "#a855f7",
    bg: "bg-purple-500/15",
    border: "border-purple-500/50",
    pitch: "SPIN",
    venue: "Eden Gardens",
    logo: "https://documents.iplt20.com/ipl/KKR/Logos/Logooutline/KKRoutline.png",
  },
  {
    code: "SRH",
    name: "Sunrisers Hyderabad",
    tableName: "Table 5 • SRH",
    color: "#f97316",
    bg: "bg-orange-500/15",
    border: "border-orange-500/50",
    pitch: "FLAT",
    venue: "Rajiv Gandhi Stadium",
    logo: "https://documents.iplt20.com/ipl/SRH/Logos/Logooutline/SRHoutline.png",
  },
  {
    code: "RR",
    name: "Rajasthan Royals",
    tableName: "Table 6 • RR",
    color: "#ec4899",
    bg: "bg-pink-500/15",
    border: "border-pink-500/50",
    pitch: "PACE",
    venue: "Sawai Mansingh Stadium",
    logo: "https://documents.iplt20.com/ipl/RR/Logos/Logooutline/RRoutline.png",
  },
  {
    code: "GT",
    name: "Gujarat Titans",
    tableName: "Table 7 • GT",
    color: "#38bdf8",
    bg: "bg-sky-500/15",
    border: "border-sky-500/50",
    pitch: "PACE",
    venue: "Narendra Modi Stadium",
    logo: "https://documents.iplt20.com/ipl/GT/Logos/Logooutline/GToutline.png",
  },
  {
    code: "DC",
    name: "Delhi Capitals",
    tableName: "Table 8 • DC",
    color: "#60a5fa",
    bg: "bg-blue-400/15",
    border: "border-blue-400/50",
    pitch: "FLAT",
    venue: "Arun Jaitley Stadium",
    logo: "/dc-logo.png",
  },
  {
    code: "PBKS",
    name: "Punjab Kings",
    tableName: "Table 9 • PBKS",
    color: "#f87171",
    bg: "bg-red-400/15",
    border: "border-red-400/50",
    pitch: "PACE",
    venue: "Mullanpur Stadium",
    logo: "https://documents.iplt20.com/ipl/PBKS/Logos/Logooutline/PBKSoutline.png",
  },
  {
    code: "LSG",
    name: "Lucknow Super Giants",
    tableName: "Table 10 • LSG",
    color: "#2dd4bf",
    bg: "bg-teal-500/15",
    border: "border-teal-500/50",
    pitch: "SPIN",
    venue: "Ekana Stadium",
    logo: "https://documents.iplt20.com/ipl/LSG/Logos/Logooutline/LSGoutline.png",
  },
];

export const getPlayerAvatar = (name) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(
    name
  )}&background=0f172a&color=facc15&size=256&bold=true`;

export const INITIAL_PLAYERS = [
  // Marquee Current Stars
  { id: 1, name: "Virat Kohli", role: "BAT", isOverseas: false, basePrice: 2, bat: 96, bowl: 15, set: "Marquee", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/2.png" },
  { id: 2, name: "Jasprit Bumrah", role: "BOWL", isOverseas: false, basePrice: 2, bat: 20, bowl: 98, set: "Marquee", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/9.png" },
  { id: 3, name: "KL Rahul", role: "WK", isOverseas: false, basePrice: 2, bat: 89, bowl: 5, set: "Marquee", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/19.png" },
  { id: 4, name: "Pat Cummins", role: "BOWL", isOverseas: true, basePrice: 2, bat: 52, bowl: 92, set: "Marquee", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/33.png" },
  { id: 5, name: "Hardik Pandya", role: "AR", isOverseas: false, basePrice: 2, bat: 85, bowl: 80, set: "Marquee", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/54.png" },
  { id: 6, name: "Rashid Khan", role: "BOWL", isOverseas: true, basePrice: 2, bat: 48, bowl: 95, set: "Marquee", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/218.png" },
  { id: 7, name: "Rohit Sharma", role: "BAT", isOverseas: false, basePrice: 2, bat: 90, bowl: 15, set: "Marquee", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/6.png" },
  { id: 8, name: "Suryakumar Yadav", role: "BAT", isOverseas: false, basePrice: 2, bat: 94, bowl: 10, set: "Marquee", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/174.png" },
  { id: 9, name: "MS Dhoni", role: "WK", isOverseas: false, basePrice: 2, bat: 81, bowl: 5, set: "Marquee", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/57.png" },
  { id: 10, name: "Rishabh Pant", role: "WK", isOverseas: false, basePrice: 2, bat: 90, bowl: 5, set: "Marquee", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/18.png" },

  // Batters
  { id: 11, name: "Ruturaj Gaikwad", role: "BAT", isOverseas: false, basePrice: 2, bat: 89, bowl: 10, set: "Batters", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/102.png" },
  { id: 12, name: "Yashasvi Jaiswal", role: "BAT", isOverseas: false, basePrice: 2, bat: 91, bowl: 15, set: "Batters", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/533.png" },
  { id: 13, name: "Travis Head", role: "BAT", isOverseas: true, basePrice: 2, bat: 92, bowl: 30, set: "Batters", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/37.png" },
  { id: 14, name: "Shubman Gill", role: "BAT", isOverseas: false, basePrice: 2, bat: 90, bowl: 10, set: "Batters", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/62.png" },
  { id: 15, name: "Shreyas Iyer", role: "BAT", isOverseas: false, basePrice: 2, bat: 88, bowl: 10, set: "Batters", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/12.png" },
  { id: 16, name: "Abhishek Sharma", role: "AR", isOverseas: false, basePrice: 2, bat: 89, bowl: 58, set: "Batters", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/212.png" },
  { id: 17, name: "Rinku Singh", role: "BAT", isOverseas: false, basePrice: 1.5, bat: 87, bowl: 10, set: "Batters", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/152.png" },
  { id: 18, name: "Rajat Patidar", role: "BAT", isOverseas: false, basePrice: 1.5, bat: 87, bowl: 10, set: "Batters", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/597.png" },
  { id: 19, name: "David Miller", role: "BAT", isOverseas: true, basePrice: 1.5, bat: 85, bowl: 10, set: "Batters", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/128.png" },
  { id: 20, name: "Shimron Hetmyer", role: "BAT", isOverseas: true, basePrice: 1.5, bat: 84, bowl: 10, set: "Batters", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/210.png" },

  // Wicketkeepers
  { id: 21, name: "Heinrich Klaasen", role: "WK", isOverseas: true, basePrice: 2, bat: 93, bowl: 5, set: "Wicketkeepers", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/202.png" },
  { id: 22, name: "Sanju Samson", role: "WK", isOverseas: false, basePrice: 2, bat: 87, bowl: 5, set: "Wicketkeepers", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/190.png" },
  { id: 23, name: "Nicholas Pooran", role: "WK", isOverseas: true, basePrice: 2, bat: 90, bowl: 5, set: "Wicketkeepers", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/136.png" },
  { id: 24, name: "Jos Buttler", role: "WK", isOverseas: true, basePrice: 2, bat: 91, bowl: 5, set: "Wicketkeepers", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/182.png" },
  { id: 25, name: "Ishan Kishan", role: "WK", isOverseas: false, basePrice: 2, bat: 86, bowl: 5, set: "Wicketkeepers", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/164.png" },
  { id: 26, name: "Phil Salt", role: "WK", isOverseas: true, basePrice: 2, bat: 88, bowl: 5, set: "Wicketkeepers", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/1220.png" },
  { id: 27, name: "Josh Inglis", role: "WK", isOverseas: true, basePrice: 1.5, bat: 85, bowl: 5, set: "Wicketkeepers", image: "" },
  { id: 28, name: "Shai Hope", role: "WK", isOverseas: true, basePrice: 1.5, bat: 83, bowl: 5, set: "Wicketkeepers", image: "" },

  // All-Rounders
  { id: 29, name: "Cameron Green", role: "AR", isOverseas: true, basePrice: 2, bat: 88, bowl: 82, set: "All-Rounders", image: "https://documents.iplt20.com/ipl/IPLHeadshot2024/550.png" },
  { id: 30, name: "Ben Stokes", role: "AR", isOverseas: true, basePrice: 2, bat: 86, bowl: 84, set: "All-Rounders", image: "" },
  { id: 31, name: "Ravindra Jadeja", role: "AR", isOverseas: false, basePrice: 2, bat: 78, bowl: 86, set: "All-Rounders", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/46.png" },
  { id: 32, name: "Sunil Narine", role: "AR", isOverseas: true, basePrice: 2, bat: 79, bowl: 92, set: "All-Rounders", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/156.png" },
  { id: 33, name: "Andre Russell", role: "AR", isOverseas: true, basePrice: 2, bat: 88, bowl: 78, set: "All-Rounders", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/141.png" },
  { id: 34, name: "Axar Patel", role: "AR", isOverseas: false, basePrice: 2, bat: 75, bowl: 86, set: "All-Rounders", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/110.png" },
  { id: 35, name: "Liam Livingstone", role: "AR", isOverseas: true, basePrice: 2, bat: 86, bowl: 72, set: "All-Rounders", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/183.png" },
  { id: 36, name: "Shivam Dube", role: "AR", isOverseas: false, basePrice: 1.5, bat: 86, bowl: 45, set: "All-Rounders", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/211.png" },
  { id: 37, name: "Venkatesh Iyer", role: "AR", isOverseas: false, basePrice: 2, bat: 85, bowl: 55, set: "All-Rounders", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/584.png" },
  { id: 38, name: "Nitish Kumar Reddy", role: "AR", isOverseas: false, basePrice: 1.5, bat: 83, bowl: 76, set: "All-Rounders", image: "" },
  { id: 39, name: "Marcus Stoinis", role: "AR", isOverseas: true, basePrice: 2, bat: 84, bowl: 75, set: "All-Rounders", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/23.png" },
  { id: 40, name: "Rachin Ravindra", role: "AR", isOverseas: true, basePrice: 1.5, bat: 84, bowl: 68, set: "All-Rounders", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/724.png" },
  { id: 41, name: "Jason Holder", role: "AR", isOverseas: true, basePrice: 1.5, bat: 68, bowl: 82, set: "All-Rounders", image: "" },

  // Pacers & Spinners
  { id: 42, name: "Matheesha Pathirana", role: "BOWL", isOverseas: true, basePrice: 2, bat: 10, bowl: 93, set: "Pacers", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/1014.png" },
  { id: 43, name: "Jofra Archer", role: "BOWL", isOverseas: true, basePrice: 2, bat: 30, bowl: 91, set: "Pacers", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/181.png" },
  { id: 44, name: "Mohammed Shami", role: "BOWL", isOverseas: false, basePrice: 2, bat: 20, bowl: 90, set: "Pacers", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/47.png" },
  { id: 45, name: "Arshdeep Singh", role: "BOWL", isOverseas: false, basePrice: 2, bat: 15, bowl: 89, set: "Pacers", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/125.png" },
  { id: 46, name: "Trent Boult", role: "BOWL", isOverseas: true, basePrice: 2, bat: 22, bowl: 90, set: "Pacers", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/66.png" },
  { id: 47, name: "Josh Hazlewood", role: "BOWL", isOverseas: true, basePrice: 2, bat: 15, bowl: 91, set: "Pacers", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/36.png" },
  { id: 48, name: "Kagiso Rabada", role: "BOWL", isOverseas: true, basePrice: 2, bat: 25, bowl: 90, set: "Pacers", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/116.png" },
  { id: 49, name: "Mohammed Siraj", role: "BOWL", isOverseas: false, basePrice: 2, bat: 15, bowl: 88, set: "Pacers", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/63.png" },
  { id: 50, name: "Mustafizur Rahman", role: "BOWL", isOverseas: true, basePrice: 1.5, bat: 12, bowl: 86, set: "Pacers", image: "" },
  { id: 51, name: "Noor Ahmad", role: "BOWL", isOverseas: true, basePrice: 1.5, bat: 18, bowl: 87, set: "Spinners", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/975.png" },
  { id: 52, name: "Kuldeep Yadav", role: "BOWL", isOverseas: false, basePrice: 2, bat: 25, bowl: 90, set: "Spinners", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/14.png" },
  { id: 53, name: "Yuzvendra Chahal", role: "BOWL", isOverseas: false, basePrice: 2, bat: 15, bowl: 90, set: "Spinners", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/10.png" },
  { id: 54, name: "Varun Chakravarthy", role: "BOWL", isOverseas: false, basePrice: 2, bat: 15, bowl: 90, set: "Spinners", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/140.png" },
  { id: 55, name: "Ravi Bishnoi", role: "BOWL", isOverseas: false, basePrice: 1.5, bat: 20, bowl: 86, set: "Spinners", image: "https://documents.iplt20.com/ipl/IPLHeadshot2025/520.png" },

  // New 2026 / 2027 Young & Rising Sensations
  { id: 56, name: "Vaibhav Suryavanshi", role: "BAT", isOverseas: false, basePrice: 0.5, bat: 80, bowl: 10, set: "New Stars", image: "" },
  { id: 57, name: "Sonny Baker", role: "BOWL", isOverseas: true, basePrice: 2, bat: 18, bowl: 87, set: "New Stars", image: "" },
  { id: 58, name: "Nahid Rana", role: "BOWL", isOverseas: true, basePrice: 1.5, bat: 12, bowl: 86, set: "New Stars", image: "" },
  { id: 59, name: "Prashant Veer", role: "AR", isOverseas: false, basePrice: 0.5, bat: 78, bowl: 79, set: "New Stars", image: "" },
  { id: 60, name: "Kartik Sharma", role: "WK", isOverseas: false, basePrice: 0.5, bat: 81, bowl: 5, set: "New Stars", image: "" },
  { id: 61, name: "Siddharth Joon", role: "WK", isOverseas: false, basePrice: 0.5, bat: 80, bowl: 5, set: "New Stars", image: "" },
  { id: 62, name: "Uday Saharan", role: "BAT", isOverseas: false, basePrice: 0.5, bat: 79, bowl: 20, set: "New Stars", image: "" },

  // Old Famous IPL Legends
  { id: 63, name: "AB de Villiers", role: "WK", isOverseas: true, basePrice: 2, bat: 97, bowl: 15, set: "Legends", image: "" },
  { id: 64, name: "Chris Gayle", role: "BAT", isOverseas: true, basePrice: 2, bat: 96, bowl: 30, set: "Legends", image: "" },
  { id: 65, name: "Suresh Raina", role: "BAT", isOverseas: false, basePrice: 2, bat: 92, bowl: 45, set: "Legends", image: "" },
  { id: 66, name: "Lasith Malinga", role: "BOWL", isOverseas: true, basePrice: 2, bat: 12, bowl: 96, set: "Legends", image: "" },
  { id: 67, name: "Kieron Pollard", role: "AR", isOverseas: true, basePrice: 2, bat: 88, bowl: 78, set: "Legends", image: "" },
  { id: 68, name: "Shane Watson", role: "AR", isOverseas: true, basePrice: 2, bat: 90, bowl: 82, set: "Legends", image: "" },
  { id: 69, name: "Yuvraj Singh", role: "AR", isOverseas: false, basePrice: 2, bat: 89, bowl: 72, set: "Legends", image: "" },
  { id: 70, name: "David Warner", role: "BAT", isOverseas: true, basePrice: 2, bat: 94, bowl: 10, set: "Legends", image: "" },
  { id: 71, name: "Dale Steyn", role: "BOWL", isOverseas: true, basePrice: 2, bat: 18, bowl: 95, set: "Legends", image: "" },
  { id: 72, name: "Gautam Gambhir", role: "BAT", isOverseas: false, basePrice: 2, bat: 89, bowl: 5, set: "Legends", image: "" },
  { id: 73, name: "Brendon McCullum", role: "WK", isOverseas: true, basePrice: 2, bat: 91, bowl: 5, set: "Legends", image: "" },
];

export const generateRoomCode = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
};