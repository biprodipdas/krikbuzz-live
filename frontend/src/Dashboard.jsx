import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Radio,
  Trophy,
  MessageCircle,
  Sparkles,
  LogOut,
  ChevronRight,
  Zap,
  Target,
  CircleDot,
} from "lucide-react";

import {
  getMatchScore,
  getMatchBalls,
} from "./services/match.service";

import {
  getWebSocketTicket,
  connectMatchWebSocket,
} from "./services/websocket.service";

import { askMatchQuestion } from "./services/ask.service";

import {
  getChatMessages,
  sendChatMessage,
} from "./services/chat.service";

import {
  submitPrediction,
  getLeaderboard,
} from "./services/prediction.service";

function Dashboard({ user, onLogout }) {
  const [scoreData, setScoreData] = useState(null);
  const [balls, setBalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scoreError, setScoreError] = useState("");
  const [connection, setConnection] = useState("Connecting");
  const [question, setQuestion] = useState("");
  const [askAnswer, setAskAnswer] = useState("");
  const [asking, setAsking] = useState(false);
  const [askError, setAskError] = useState("");
  const [chatMessages, setChatMessages] = useState([]);
  const [chatText, setChatText] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatSending, setChatSending] = useState(false);
  const [chatError, setChatError] = useState("");
  // Prediction states
  const [predictionBucket, setPredictionBucket] = useState("");
  const [predictionLoading, setPredictionLoading] = useState(false);
  const [predictionMessage, setPredictionMessage] = useState("");
  const [predictionError, setPredictionError] = useState("");

// Leaderboard states
  const [leaderboard, setLeaderboard] = useState([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(true);
  const [leaderboardError, setLeaderboardError] = useState("");

  const [commentary, setCommentary] = useState("");


  const matchId = "demo";


useEffect(() => {
  let active = true;
  let socket;

  const loadMatch = async () => {
    try {
      const [scoreResult, ballResult] = await Promise.all([
        getMatchScore(matchId),
        getMatchBalls(matchId, 0),
      ]);

      if (!active) return;

      setScoreData(scoreResult);
      setBalls(ballResult.balls || []);
      
     
setChatLoading(true);
setChatError("");

try {
  const chatResult = await getChatMessages(matchId);

  if (!active) return;

  setChatMessages(chatResult.messages || []);
} catch (error) {
  console.error("Chat history loading error:", error);

  if (active) {
    setChatError(
      error.response?.data?.message ||
      "Unable to load chat messages."
    );
  }
} finally {
  if (active) {
    setChatLoading(false);
  }
}

      
      setLoading(false);

      const lastSeq = Math.max(
        0,
        ...(ballResult.balls || []).map((ball) => ball.seq)
      );

      // Get temporary WebSocket ticket
      const ticketResult = await getWebSocketTicket();

      if (!active) return;

      const ticket =
        ticketResult.ticket || ticketResult.data?.ticket;

      if (!ticket) {
        throw new Error("WebSocket ticket not found");
      }

      // Connect to live match updates
      socket = connectMatchWebSocket(
        ticket,
        matchId,
        lastSeq
      );

      socket.onopen = () => {
        if (active) setConnection("Live Connected");
      };


socket.onmessage = async (event) => {
  if (!active) return;

  try {
    const message = JSON.parse(event.data);
 
    // Handle real-time chat messages
    // Handle AI-generated commentary
if (message.type === "commentary") {
  setCommentary(message.commentary || "");
}
    if (message.type === "chat") {
      const newMessage = message.data;

      setChatMessages((previousMessages) => {
        if (
          previousMessages.some(
            (item) => item.id === newMessage.id
          )
        ) {
          return previousMessages;
        }

        return [...previousMessages, newMessage];
      });
    }

    // Handle live ball updates
    if (message.type === "ball") {
      setBalls((previousBalls) => {
        if (
          previousBalls.some(
            (ball) => ball.seq === message.seq
          )
        ) {
          return previousBalls;
        }

        return [...previousBalls, message].sort(
          (a, b) => a.seq - b.seq
        );
      });

      const updatedScore = await getMatchScore(matchId);

      if (active) {
        setScoreData(updatedScore);
      }
    }
  } catch (error) {
    console.error("WebSocket message error:", error);
  }
};


      socket.onclose = () => {
        if (active) setConnection("Disconnected");
      };

      socket.onerror = () => {
        if (active) setConnection("Connection Error");
      };
    } catch (error) {
  console.error("Live match connection error:", error);

  if (active) {
    setLoading(false);
    setConnection("Offline");

    setScoreError(
      error.response?.data?.message ||
      "Unable to load live match data. Please try again."
    );
  }
}
  };

  loadMatch();

  return () => {
    active = false;
    if (socket) socket.close();
  };
}, []);

const handleAskMatch = async (e) => {
  e.preventDefault();

  const trimmedQuestion = question.trim();

  if (!trimmedQuestion || asking) return;

  try {
    setAsking(true);
    setAskError("");
    setAskAnswer("");

    const response = await askMatchQuestion(
      matchId,
      trimmedQuestion
    );

    setAskAnswer(response.answer || "No answer received.");
    setQuestion("");
  } catch (error) {
    setAskError(
      error.response?.data?.message ||
      "Unable to get an answer. Please try again."
    );
  } finally {
    setAsking(false);
  }
};

const handleSendChat = async (e) => {
  e.preventDefault();

  const trimmedText = chatText.trim();

  if (!trimmedText || chatSending) return;

  try {
    setChatSending(true);
    setChatError("");

    const response = await sendChatMessage(matchId, trimmedText);

    const newMessage = response.data;

    setChatMessages((previousMessages) => {
      if (previousMessages.some((item) => item.id === newMessage.id)) {
        return previousMessages;
      }

      return [...previousMessages, newMessage];
    });

    setChatText("");
  } catch (error) {
    setChatError(
      error.response?.data?.message ||
      "Unable to send message. Please try again."
    );
  } finally {
    setChatSending(false);
  }
};

// Submit match prediction
const handleSubmitPrediction = async (e) => {
  e.preventDefault();

  if (!predictionBucket || predictionLoading) return;

  try {
    setPredictionLoading(true);
    setPredictionMessage("");
    setPredictionError("");

   const currentOver = Math.ceil(
  (score?.legalBalls || 0) / 6
);

    const response = await submitPrediction(matchId, {
      innings: 1,
      over: currentOver,
      bucket: predictionBucket,
    });

setPredictionMessage(
  "Prediction submitted successfully! Points will be updated after the over is completed."
);

setPredictionBucket("");
  } catch (error) {
    setPredictionError(
      error.response?.data?.message ||
      "Unable to submit prediction. Please try again."
    );
  } finally {
    setPredictionLoading(false);
  }
};

// Load prediction leaderboard
const loadLeaderboard = useCallback(async () => {
  try {
    setLeaderboardLoading(true);
    setLeaderboardError("");

    const response = await getLeaderboard(matchId);

    setLeaderboard(response.leaderboard || []);
  } catch (error) {
    setLeaderboardError(
      error.response?.data?.message ||
      "Unable to load leaderboard."
    );
  } finally {
    setLeaderboardLoading(false);
  }
}, [matchId]);

// Load leaderboard when dashboard opens
useEffect(() => {
  loadLeaderboard();
}, [loadLeaderboard]);

  const score = scoreData?.score;
  const match = scoreData?.match;

  const latestBalls = [...balls]
    .sort((a, b) => b.seq - a.seq)
    .slice(0, 12);

  const getBallLabel = (ball) => {
    if (ball.isWicket) return "W";
    if (ball.extras > 0 && ball.runs === 0) return "EX";
    return ball.runs;
  };

  const getBallStyle = (ball) => {
    if (ball.isWicket) return "bg-red-500 text-white";
    if (ball.runs === 6) return "bg-purple-500 text-white";
    if (ball.runs === 4) return "bg-emerald-400 text-black";
    return "bg-[#24362f] text-white";
  };

  return (
    <div className="min-h-screen bg-[#07110e] text-white">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#07110e]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 lg:px-10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400 text-black">
              <Activity size={23} strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight">
                KRIK<span className="text-emerald-400">BUZZ</span>
              </h1>
              <p className="text-[9px] font-bold uppercase tracking-[3px] text-gray-500">
                Live cricket centre
              </p>
            </div>
          </div>

          <nav className="hidden items-center gap-8 text-sm font-semibold text-gray-400 md:flex">
            <a href="#live" className="text-emerald-400">Live Match</a>
            <a href="#predictions" className="transition hover:text-white">Predictions</a>
            <a href="#leaderboard" className="transition hover:text-white">Leaderboard</a>
            <a href="#fan-zone" className="transition hover:text-white">Fan Zone</a>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold">{user?.name || "Cricket Fan"}</p>
              <p className="text-[10px] text-gray-500">Fan account</p>
            </div>
             <button
              onClick={onLogout}
              type="button"
              aria-label="Logout from your account"
              title="Logout"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-gray-400 transition hover:border-red-400/40 hover:bg-red-400/10 hover:text-red-400"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-5 py-7 lg:px-10 lg:py-10">
        {/* Page heading */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[3px] text-emerald-400">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              Match centre
            </div>
            <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
              The game, <span className="text-gray-500">in real time.</span>
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Every delivery. Every moment. All in one place.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-gray-400">
            <Radio size={14} className="text-emerald-400" />
            {connection}
          </div>
        </div>

        {/* Main scoreboard */}
        <section id="live" className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#101e18]">
          <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-emerald-400/10 blur-[100px]" />

          <div className="relative border-b border-white/10 px-6 py-5 sm:px-9">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="rounded-md bg-red-500 px-3 py-1 text-[10px] font-black tracking-widest">
                  LIVE
                </span>
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  {match?.title || "Demo Match"}
                </span>
              </div>
              <span className="text-xs text-gray-500">Match ID: {matchId}</span>
            </div>
          </div>

          <div className="relative grid gap-8 px-6 py-9 sm:px-9 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[2px] text-gray-500">
                Team A
              </p>
              <h3 className="text-2xl font-black sm:text-3xl">
                {match?.teamA || "Team A"}
              </h3>
              <p className="mt-3 text-sm text-gray-500">Batting team</p>
            </div>

            <div className="text-center">
               {loading ? (
  <p className="animate-pulse text-sm text-gray-400">
    Loading score...
  </p>
) : scoreError ? (
  <p className="text-sm text-red-400" role="alert">
    {scoreError}
  </p>
) : (
                <>
                  <div className="text-5xl font-black tracking-tighter sm:text-6xl">
                    {score?.totalRuns ?? "--"}
                    <span className="mx-1 text-gray-600">/</span>
                    {score?.totalWickets ?? "--"}
                  </div>
                  <div className="mt-3 flex flex-wrap justify-center gap-3 text-xs font-semibold text-gray-400">
                    <span>OVERS {score?.overs ?? "0.0"}</span>
                    <span className="text-gray-700">|</span>
                    <span>RR {score?.runRate ?? "0.00"}</span>
                  </div>
                </>
              )}
            </div>

            <div className="lg:text-right">
              <p className="mb-3 text-xs font-bold uppercase tracking-[2px] text-gray-500">
                Team B
              </p>
              <h3 className="text-2xl font-black sm:text-3xl">
                {match?.teamB || "Team B"}
              </h3>
              <p className="mt-3 text-sm text-gray-500">Opponent</p>
            </div>
          </div>

          <div className="relative grid grid-cols-2 border-t border-white/10 sm:grid-cols-4">
            {[
              ["TOTAL RUNS", score?.totalRuns ?? "--"],
              ["WICKETS", score?.totalWickets ?? "--"],
              ["LEGAL BALLS", score?.legalBalls ?? "--"],
              ["RUN RATE", score?.runRate ?? "--"],
            ].map(([label, value]) => (
              <div key={label} className="border-r border-white/10 px-5 py-5 last:border-r-0">
                <p className="text-[10px] font-bold tracking-[2px] text-gray-500">{label}</p>
                <p className="mt-2 text-xl font-black">{value}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Main content */}
        <div className="mt-7 grid gap-7 lg:grid-cols-[1.5fr_1fr]">
          {/* Ball by ball */}
          <section className="rounded-3xl border border-white/10 bg-[#101e18] p-6 sm:p-8">
            <div className="mb-7 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Zap size={18} className="text-emerald-400" />
                  <h3 className="text-lg font-black">Ball by ball</h3>
                </div>
                <p className="mt-1 text-xs text-gray-500">Latest match deliveries</p>
              </div>
              <span className="rounded-lg bg-white/5 px-3 py-2 text-[10px] font-bold tracking-wider text-gray-400">
                {balls.length} BALLS
              </span>
            </div>

              {loading ? (
  <p className="py-10 text-center text-sm text-gray-500">
    Loading deliveries...
  </p>
) : scoreError ? (
  <p className="py-10 text-center text-sm text-red-400" role="alert">
    Unable to load deliveries.
  </p>
) : latestBalls.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 py-12 text-center">
                <CircleDot className="mx-auto mb-3 text-gray-600" size={28} />
                <p className="text-sm font-semibold text-gray-400">Waiting for the first ball</p>
                <p className="mt-1 text-xs text-gray-600">Live deliveries will appear here.</p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-3">
                {latestBalls.map((ball) => (
                  <div key={ball.seq} className="text-center">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-full text-sm font-black ${getBallStyle(ball)}`}>
                      {getBallLabel(ball)}
                    </div>
                    <p className="mt-2 text-[9px] text-gray-500">
                      {ball.overNumber}.{ball.ballNumber}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-7 border-t border-white/10 pt-5">
              <p className="text-xs leading-6 text-gray-500">
                <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-400" />
                4 runs
                <span className="mx-4 inline-block h-2 w-2 rounded-full bg-purple-500" />
                6 runs
                <span className="mx-4 inline-block h-2 w-2 rounded-full bg-red-500" />
                Wicket
              </p>
            </div>
          </section>

          {/* AI Live Commentary */}
{commentary && (
  <section className="mt-7 rounded-3xl border border-purple-400/20 bg-gradient-to-br from-[#17152b] to-[#101e18] p-6 sm:p-7">
    <div className="mb-4 flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400">
        <Sparkles size={22} />
      </div>

      <div>
        <h3 className="font-black">AI Live Commentary</h3>
        <p className="mt-1 text-xs text-gray-500">
          AI-generated match updates
        </p>
      </div>
    </div>

    <p className="text-sm leading-7 text-gray-200">
      {commentary}
    </p>
  </section>
)}

          {/* Quick access */}
          <section className="space-y-4">
            <div className="rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-[#123b2a] to-[#10251b] p-6">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400 text-black">
                <Target size={22} />
              </div>
              <h3 className="text-xl font-black">Predict the game.</h3>
              <p className="mt-2 text-sm leading-6 text-gray-400">
                Make your over predictions and compete with other fans.
              </p>
              <a href="#predictions" className="mt-6 flex items-center gap-2 text-sm font-bold text-emerald-400">
                Explore predictions <ChevronRight size={17} />
              </a>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <a id="leaderboard" href="#leaderboard-content" className="rounded-2xl border border-white/10 bg-[#101e18] p-5 transition hover:border-yellow-400/40">
                <Trophy className="mb-4 text-yellow-400" size={23} />
                <p className="font-bold">Leaderboard</p>
                <p className="mt-1 text-xs text-gray-500">Top fans</p>
              </a>
              <a id="fan-zone" href="#fan-zone-content" className="rounded-2xl border border-white/10 bg-[#101e18] p-5 transition hover:border-sky-400/40">
                <MessageCircle className="mb-4 text-sky-400" size={23} />
                <p className="font-bold">Fan chat</p>
                <p className="mt-1 text-xs text-gray-500">Join the crowd</p>
              </a>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#101e18] p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400">
                  <Sparkles size={20} />
                </div>
                <div>
                  <p className="font-bold">Ask the Match AI</p>
                  <p className="mt-1 text-xs text-gray-500">Get insights from match data</p>
                </div>
              </div>
              <a href="#ask-match" className="mt-5 flex items-center gap-2 text-sm font-bold text-purple-400">
                Ask a question <ChevronRight size={17} />
              </a>
            </div>
          </section>
        </div>

        {/* Feature placeholders for next integration steps */}
        <section className="mt-7 grid gap-5 md:grid-cols-2">
          <div
  id="predictions"
  className="rounded-3xl border border-emerald-400/20 bg-[#101e18] p-6 sm:p-7"
>
  <div className="mb-5 flex items-center gap-3">
    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
      <Target size={23} />
    </div>

    <div>
      <h3 className="text-lg font-black">Match Predictions</h3>
      <p className="mt-1 text-xs text-gray-500">
        Predict the total runs in the upcoming over
      </p>
    </div>
  </div>

  <div className="mb-5 rounded-2xl border border-white/10 bg-black/20 p-4">
    <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
      Upcoming over
    </p>

    <p className="mt-2 text-2xl font-black text-emerald-400">
      Over {Math.ceil((score?.legalBalls || 0) / 6)}
    </p>

    <p className="mt-1 text-xs text-gray-500">
      Choose your expected total runs for this over.
    </p>
  </div>

  <form onSubmit={handleSubmitPrediction}>
    <p className="mb-3 text-xs font-bold text-gray-400">
      SELECT YOUR PREDICTION
    </p>

    <div className="grid grid-cols-3 gap-3">
      {["0-5", "6-10", "11+"].map((bucket) => (
        <button
          key={bucket}
          type="button"
          aria-pressed={predictionBucket === bucket}
          onClick={() => {
            setPredictionBucket(bucket);
            setPredictionMessage("");
            setPredictionError("");
          }}
          className={`rounded-xl border py-4 text-sm font-black transition ${
            predictionBucket === bucket
              ? "border-emerald-400 bg-emerald-400 text-black"
              : "border-white/10 bg-white/[0.04] text-gray-300 hover:border-emerald-400/50"
          }`}
        >
          {bucket}
        </button>
      ))}
    </div>

    <div className="mt-5 flex items-center justify-between gap-3">
      <p className="text-[10px] text-gray-500">
        Exact: 10 points · Adjacent: 3 points
      </p>

      <button
        type="submit"
        disabled={!predictionBucket || predictionLoading || loading}
        className="rounded-xl bg-emerald-400 px-5 py-3 text-xs font-black text-black transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {predictionLoading ? "Submitting..." : "Submit Prediction"}
      </button>
    </div>
  </form>

  {predictionMessage && (
    <div className="mt-4 rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-400">
      {predictionMessage}
    </div>
  )}

  {predictionError && (
    <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
      {predictionError}
    </div>
  )}
</div>

          <div
  id="ask-match"
  className="rounded-3xl border border-purple-400/20 bg-gradient-to-br from-[#17152b] to-[#101e18] p-6 sm:p-7"
>
  <div className="mb-5 flex items-center gap-3">
    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400">
      <Sparkles size={22} />
    </div>

    <div>
      <h3 className="text-lg font-black">Ask the Match AI</h3>
      <p className="mt-1 text-xs text-gray-400">
        AI insights powered by live match data
      </p>
    </div>
  </div>

  <form onSubmit={handleAskMatch}>
    <textarea
      value={question}
      onChange={(e) => setQuestion(e.target.value)}
      placeholder="Ask anything about this match..."
      maxLength={500}
      rows={3}
      className="w-full resize-none rounded-2xl border border-white/10 bg-black/20 p-4 text-sm text-white outline-none placeholder:text-gray-600 focus:border-purple-400/60"
    />

    <div className="mt-3 flex items-center justify-between gap-3">
      <span className="text-[10px] text-gray-500">
        {question.length}/500 characters
      </span>

      <button
        type="submit"
        disabled={asking || !question.trim()}
        className="flex items-center gap-2 rounded-xl bg-purple-500 px-5 py-3 text-xs font-bold text-white transition hover:bg-purple-400 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Sparkles size={15} />
        {asking ? "Thinking..." : "Ask AI"}
      </button>
    </div>
  </form>

  {askError && (
    <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
      {askError}
    </div>
  )}

  {askAnswer && (
    <div className="mt-5 rounded-2xl border border-purple-400/20 bg-purple-500/10 p-5">
      <div className="mb-3 flex items-center gap-2 text-purple-300">
        <Sparkles size={16} />
        <span className="text-xs font-bold">AI MATCH INSIGHT</span>
      </div>

      <p className="whitespace-pre-wrap text-sm leading-7 text-gray-200">
        {askAnswer}
      </p>
    </div>
  )}
</div>
        </section>

        
{/* Fan Chat */}
<section
  id="fan-zone-content"
  className="mt-7 rounded-3xl border border-sky-400/20 bg-[#101e18] p-6 sm:p-8"
>
  <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
        <MessageCircle size={22} />
      </div>

      <div>
        <h3 className="text-lg font-black">Fan Zone Chat</h3>
        <p className="mt-1 text-xs text-gray-500">
          Chat with other cricket fans in real time
        </p>
      </div>
    </div>

    <span className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-[10px] font-bold text-emerald-400">
      <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
      LIVE CHAT
    </span>
  </div>

  {/* Messages */}
  <div className="mb-5 h-[350px] space-y-4 overflow-y-auto rounded-2xl border border-white/5 bg-black/20 p-4">
    {chatLoading ? (
      <p className="py-10 text-center text-sm text-gray-500">
        Loading messages...
      </p>
    ) : chatMessages.length === 0 ? (
      <div className="flex h-full flex-col items-center justify-center text-center">
        <MessageCircle size={30} className="mb-3 text-gray-600" />
        <p className="text-sm font-semibold text-gray-400">
          No messages yet
        </p>
        <p className="mt-1 text-xs text-gray-600">
          Be the first fan to start the conversation!
        </p>
      </div>
    ) : (
      chatMessages.map((message) => (
        <div key={message.id} className="rounded-xl bg-white/[0.04] p-4">
          <div className="mb-2 flex items-center justify-between gap-3">
            <p className="text-xs font-bold text-sky-400">
              {message.user?.name || "Cricket Fan"}
            </p>

            <span className="text-[10px] text-gray-600">
              {message.createdAt
                ? new Date(message.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : ""}
            </span>
          </div>

          <p className="break-words text-sm leading-6 text-gray-200">
            {message.text}
          </p>
        </div>
      ))
    )}
  </div>

  {/* Send Message */}
  <form onSubmit={handleSendChat}>
    <textarea
      value={chatText}
      onChange={(e) => setChatText(e.target.value)}
      placeholder="Share your thoughts about the match..."
      maxLength={500}
      rows={2}
      className="w-full resize-none rounded-2xl border border-white/10 bg-black/20 p-4 text-sm text-white outline-none placeholder:text-gray-600 focus:border-sky-400/60"
    />

    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
      <span className="text-[10px] text-gray-500">
        {chatText.length}/500 characters
      </span>

      <button
        type="submit"
        disabled={chatSending || !chatText.trim()}
        className="flex items-center gap-2 rounded-xl bg-sky-500 px-6 py-3 text-xs font-bold text-white transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <MessageCircle size={15} />
        {chatSending ? "Sending..." : "Send Message"}
      </button>
    </div>
  </form>

  {chatError && (
    <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
      {chatError}
    </div>
  )}
</section>

{/* Prediction Leaderboard */}
<section
  id="leaderboard-content"
  className="mt-7 rounded-3xl border border-yellow-400/20 bg-[#101e18] p-6 sm:p-8"
>
  <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-400/10 text-yellow-400">
        <Trophy size={23} />
      </div>

      <div>
        <h3 className="text-lg font-black">Prediction Leaderboard</h3>
        <p className="mt-1 text-xs text-gray-500">
          Top fans ranked by prediction points
        </p>
      </div>
    </div>

    <button
      onClick={loadLeaderboard}
      disabled={leaderboardLoading}
      className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold text-gray-300 transition hover:border-yellow-400/40 hover:text-yellow-400 disabled:opacity-50"
    >
      {leaderboardLoading ? "Loading..." : "Refresh"}
    </button>
  </div>

  {leaderboardLoading ? (
    <p className="py-10 text-center text-sm text-gray-500">
      Loading leaderboard...
    </p>
  ) : leaderboardError ? (
    <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
      {leaderboardError}
    </div>
  ) : leaderboard.length === 0 ? (
    <div className="rounded-2xl border border-dashed border-white/10 py-12 text-center">
      <Trophy size={30} className="mx-auto mb-3 text-gray-600" />
      <p className="text-sm font-semibold text-gray-400">
        No leaderboard entries yet
      </p>
      <p className="mt-1 text-xs text-gray-600">
        Points will appear after predictions are scored.
      </p>
    </div>
  ) : (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[450px] text-left">
        <thead>
          <tr className="border-b border-white/10 text-[10px] font-bold uppercase tracking-widest text-gray-500">
            <th className="px-4 py-4">Rank</th>
            <th className="px-4 py-4">Fan</th>
            <th className="px-4 py-4">Scored</th>
            <th className="px-4 py-4 text-right">Points</th>
          </tr>
        </thead>

        <tbody>
          {leaderboard.map((player) => (
            <tr
              key={player.userId}
              className="border-b border-white/5 last:border-0"
            >
              <td className="px-4 py-4">
                <span className={`font-black ${
                  player.rank === 1
                    ? "text-yellow-400"
                    : "text-gray-400"
                }`}>
                  #{player.rank}
                </span>
              </td>

              <td className="px-4 py-4">
                <span className="text-sm font-bold text-white">
                  {player.name}
                </span>
              </td>

              <td className="px-4 py-4 text-sm text-gray-400">
                {player.scoredPredictions}
              </td>

              <td className="px-4 py-4 text-right">
                <span className="font-black text-emerald-400">
                  {player.points} pts
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</section>


        <footer className="mt-12 border-t border-white/10 py-6 text-center text-xs text-gray-600">
          KRIKBUZZ LIVE · Built for cricket fans
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;
