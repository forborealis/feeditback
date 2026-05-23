import { motion } from "motion/react";
import { Event, Feedback } from "../types";
import { 
  BarChart3, 
  MessageSquare, 
  Smile, 
  Meh, 
  Frown, 
  CheckCircle,
  TrendingUp,
  Award,
  AlertCircle
} from "lucide-react";

interface StatsDashboardProps {
  events: Event[];
}

export function StatsDashboard({ events }: StatsDashboardProps) {
  // Aggregate all feedbacks across all events
  const feedbacks = events.flatMap(e => e.feedback);
  const totalFeedbackCount = feedbacks.length;

  // Sentiment counters
  const positiveFeedbacks = feedbacks.filter(f => f.sentiment === "positive");
  const neutralFeedbacks = feedbacks.filter(f => f.sentiment === "neutral");
  const negativeFeedbacks = feedbacks.filter(f => f.sentiment === "negative");

  const positivePct = totalFeedbackCount > 0 
    ? Math.round((positiveFeedbacks.length / totalFeedbackCount) * 100) 
    : 0;
  const neutralPct = totalFeedbackCount > 0 
    ? Math.round((neutralFeedbacks.length / totalFeedbackCount) * 100) 
    : 0;
  const negativePct = totalFeedbackCount > 0 
    ? Math.round((negativeFeedbacks.length / totalFeedbackCount) * 100) 
    : 0;

  // Question Average Calculations
  const calculateAverage = (key: keyof Pick<Feedback, 'rating1' | 'rating2' | 'rating3' | 'rating4' | 'rating5' | 'rating6'>) => {
    if (totalFeedbackCount === 0) return 0;
    const sum = feedbacks.reduce((acc, curr) => acc + (curr[key] as number), 0);
    return Math.round((sum / totalFeedbackCount) * 10) / 10;
  };

  const ratings = [
    { name: "Content Quality", avg: calculateAverage("rating1"), color: "bg-stone-900 dark:bg-stone-100", desc: "Relevancy, depth & accuracy of topics" },
    { name: "Speaker Effectiveness", avg: calculateAverage("rating2"), color: "bg-stone-800 dark:bg-stone-200", desc: "Delivery style, clarity & engagement" },
    { name: "Venue & Logistics", avg: calculateAverage("rating3"), color: "bg-stone-700 dark:bg-stone-300", desc: "Comfort, audio, visibility & platforms" },
    { name: "Pacing of Sessions", avg: calculateAverage("rating4"), color: "bg-stone-600 dark:bg-stone-400", desc: "Time allocation & rhythm of session" },
    { name: "Labs & Practical Material", avg: calculateAverage("rating5"), color: "bg-stone-500 dark:bg-stone-500", desc: "Usefulness of hands-on workshops" },
    { name: "Engagement & Q&A", avg: calculateAverage("rating6"), color: "bg-stone-400 dark:bg-stone-600", desc: "Networking & interaction opportunities" },
  ];

  // Derive target priorities based on ratings score (avg < 4.2)
  const prioritizedActions = ratings
    .filter(r => r.avg > 0 && r.avg < 4.2)
    .sort((a, b) => a.avg - b.avg);

  // Total participation count (registered attendees)
  const totalAttendees = events.reduce((sum, e) => sum + e.attendeesCount, 0);

  // Assemble filtered slices data for Pie Chart
  const sentimentSlices = (() => {
    if (totalFeedbackCount === 0) return [];
    const rawData = [
      { label: "Positive", value: positiveFeedbacks.length, pct: positivePct, color: "#22c55e" },
      { label: "Neutral", value: neutralFeedbacks.length, pct: neutralPct, color: "#eab308" },
      { label: "Negative", value: negativeFeedbacks.length, pct: negativePct, color: "#ef4444" }
    ].filter(s => s.value > 0);

    let accum = 0;
    return rawData.map(slice => {
      const startPercent = accum;
      accum += slice.value / totalFeedbackCount;
      const endPercent = accum;
      return {
        ...slice,
        startPercent,
        endPercent
      };
    });
  })();

  return (
    <div className="space-y-8" id="organizer-dashboard">
      {/* Metrics Banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-left">
        <motion.div 
          className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-xl p-6 shadow-xs flex items-center space-x-4"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          id="stat-card-events"
        >
          <div className="p-3 rounded-lg bg-stone-50 dark:bg-stone-950 text-stone-700 dark:text-stone-300 border border-stone-100 dark:border-stone-800">
            <BarChart3 className="w-5 h-5 text-stone-500" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-stone-400 dark:text-stone-550 uppercase tracking-wider">Sessions Tracked</p>
            <p className="text-xl font-semibold text-stone-900 dark:text-white mt-0.5">{events.length}</p>
          </div>
        </motion.div>

        <motion.div 
          className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-xl p-6 shadow-xs flex items-center space-x-4"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.05 }}
          id="stat-card-feedback"
        >
          <div className="p-3 rounded-lg bg-stone-50 dark:bg-stone-950 text-stone-700 dark:text-stone-300 border border-stone-100 dark:border-stone-800">
            <MessageSquare className="w-5 h-5 text-stone-500" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-stone-400 dark:text-stone-550 uppercase tracking-wider">Reviews Filed</p>
            <p className="text-xl font-semibold text-stone-900 dark:text-white mt-0.5">{totalFeedbackCount}</p>
          </div>
        </motion.div>

        <motion.div 
          className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-xl p-6 shadow-xs flex items-center space-x-4"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.1 }}
          id="stat-card-sentiment"
        >
          <div className="p-3 rounded-lg bg-stone-50 dark:bg-stone-950 text-stone-700 dark:text-stone-300 border border-stone-100 dark:border-stone-800">
            <Smile className="w-5 h-5 text-stone-500" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-stone-400 dark:text-stone-550 uppercase tracking-wider">Positive Index</p>
            <p className="text-xl font-semibold text-stone-900 dark:text-white mt-0.5">{positivePct}%</p>
          </div>
        </motion.div>

        <motion.div 
          className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-xl p-6 shadow-xs flex items-center space-x-4"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.15 }}
          id="stat-card-attendance"
        >
          <div className="p-3 rounded-lg bg-stone-50 dark:bg-stone-950 text-stone-700 dark:text-stone-300 border border-stone-100 dark:border-stone-800">
            <TrendingUp className="w-5 h-5 text-stone-500" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-stone-400 dark:text-stone-550 uppercase tracking-wider">Participants Registered</p>
            <p className="text-xl font-semibold text-stone-900 mt-0.5 dark:text-stone-100">{totalAttendees}</p>
          </div>
        </motion.div>
      </div>

      {/* Main Grid: Sentiment Chart & Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
        {/* Sentiment Analysis Meter Card */}
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-6 shadow-xs lg:col-span-1 flex flex-col justify-between" id="sentiment-analysis-card">
          <div>
            <h3 className="text-sm font-semibold text-stone-900 dark:text-white tracking-tight flex items-center">
              <Smile className="w-4 h-4 text-stone-500 mr-2" />
              Aggregate Sentiment Distribution
            </h3>
            <p className="text-xs text-stone-400 dark:text-stone-500 mt-1 leading-relaxed">
              Calculated automatically from open-ended feedback commentary.
            </p>
          </div>

          {totalFeedbackCount === 0 ? (
            <div className="py-12 text-center text-stone-400 dark:text-stone-600 text-xs">
              No feedback segments registered yet.
            </div>
          ) : (
            <div className="space-y-6 mt-4 flex flex-col items-center">
              {/* SVG Pie Chart */}
              <div className="w-full flex justify-center items-center py-2 bg-stone-50/30 dark:bg-stone-950/20 rounded-xl border border-stone-100 dark:border-stone-800">
                <svg viewBox="0 0 320 220" className="w-full h-auto max-h-[210px] mx-auto overflow-visible">
                  {sentimentSlices.length === 1 ? (() => {
                    const single = sentimentSlices[0];
                    const cx = 160;
                    const cy = 110;
                    const r = 60;
                    return (
                      <g className="group cursor-pointer">
                        <circle 
                          cx={cx} 
                          cy={cy} 
                          r={r} 
                          fill={single.color} 
                          className="transition-all duration-300 hover:opacity-95" 
                        />
                        <polyline
                          points={`${cx},${cy - r + 5} ${cx},${cy - r - 15} ${cx + 35},${cy - r - 15}`}
                          fill="none"
                          stroke={single.color}
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="opacity-60 dark:opacity-40"
                        />
                        <text
                          x={cx + 40}
                          y={cy - r - 11}
                          textAnchor="start"
                          className="text-[10px] font-bold fill-stone-700 dark:fill-stone-300"
                        >
                          {single.label} ({single.pct}%)
                        </text>
                      </g>
                    );
                  })() : (
                    sentimentSlices.map((slice, i) => {
                      const cx = 160;
                      const cy = 110;
                      const r = 60;

                      const startAngle = 2 * Math.PI * slice.startPercent - Math.PI / 2;
                      const endAngle = 2 * Math.PI * slice.endPercent - Math.PI / 2;

                      const x1 = cx + r * Math.cos(startAngle);
                      const y1 = cy + r * Math.sin(startAngle);
                      const x2 = cx + r * Math.cos(endAngle);
                      const y2 = cy + r * Math.sin(endAngle);

                      const largeArcFlag = (slice.endPercent - slice.startPercent) > 0.5 ? 1 : 0;

                      const pathData = [
                        `M ${cx} ${cy}`,
                        `L ${x1} ${y1}`,
                        `A ${r} ${r} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                        `Z`
                      ].join(' ');

                      // Midpoint angle for label placement
                      const midAngle = startAngle + (endAngle - startAngle) / 2;

                      // External label position
                      const labelRadius = r * 1.3;
                      const lx = cx + labelRadius * Math.cos(midAngle);
                      const ly = cy + labelRadius * Math.sin(midAngle);

                      // Line endpoints on circle and elbow
                      const px = cx + r * 0.95 * Math.cos(midAngle);
                      const py = cy + r * 0.95 * Math.sin(midAngle);
                      const lx_line = cx + r * 1.12 * Math.cos(midAngle);
                      const ly_line = cy + r * 1.12 * Math.sin(midAngle);

                      const textAnchor = Math.cos(midAngle) > 0.08 ? "start" : Math.cos(midAngle) < -0.08 ? "end" : "middle";

                      return (
                        <g key={i} className="group cursor-pointer">
                          <path
                            d={pathData}
                            fill={slice.color}
                            className="transition-all duration-300 hover:opacity-90 hover:scale-102 origin-center"
                            style={{ transformOrigin: `${cx}px ${cy}px` }}
                          />
                          {slice.pct > 0 && (
                            <>
                              {/* Leader line */}
                              <polyline
                                points={`${px},${py} ${lx_line},${ly_line} ${lx},${ly}`}
                                fill="none"
                                stroke={slice.color}
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="opacity-50 dark:opacity-40 group-hover:opacity-100 transition-opacity"
                              />
                              {/* Label Text */}
                              <text
                                x={lx + (textAnchor === "start" ? 5 : textAnchor === "end" ? -5 : 0)}
                                y={ly + 4}
                                textAnchor={textAnchor}
                                className="text-[10px] font-bold select-none fill-stone-700 dark:fill-stone-300 transition-all duration-300 group-hover:scale-103"
                                style={{ transformOrigin: `${lx}px ${ly}px` }}
                              >
                                {slice.label} ({slice.pct}%)
                              </text>
                            </>
                          )}
                        </g>
                      );
                    })
                  )}
                </svg>
              </div>

              {/* Sentiment Detail Breakdowns */}
              <div className="space-y-2.5 w-full">
                <div className="flex items-center justify-between p-3 rounded-lg bg-green-50/20 dark:bg-green-950/20 border border-green-200/55 dark:border-green-900/40">
                  <div className="flex items-center space-x-2.5">
                    <Smile className="w-4 h-4 text-green-600 dark:text-green-500 shrink-0" />
                    <span className="text-xs font-semibold text-green-800 dark:text-green-400 font-sans">Positive Core Ideas</span>
                  </div>
                  <div className="flex items-baseline space-x-1.5 font-mono">
                    <span className="text-xs font-bold text-green-700 dark:text-green-300">{positiveFeedbacks.length}</span>
                    <span className="text-[10px] text-green-600/70 dark:text-green-400/80 font-semibold font-sans">({positivePct}%)</span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-yellow-50/20 dark:bg-yellow-950/20 border border-yellow-205 dark:border-yellow-900/30">
                  <div className="flex items-center space-x-2.5">
                    <Meh className="w-4 h-4 text-yellow-600 dark:text-yellow-550 shrink-0" />
                    <span className="text-xs font-semibold text-yellow-850 dark:text-yellow-400 font-sans">Neutral Observations</span>
                  </div>
                  <div className="flex items-baseline space-x-1.5 font-mono">
                    <span className="text-xs font-bold text-yellow-705 dark:text-yellow-300">{neutralFeedbacks.length}</span>
                    <span className="text-[10px] text-yellow-600/70 dark:text-yellow-400/80 font-semibold font-sans">({neutralPct}%)</span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-red-50/20 dark:bg-red-950/20 border border-red-200/50 dark:border-red-900/40">
                  <div className="flex items-center space-x-2.5">
                    <Frown className="w-4 h-4 text-red-600 dark:text-red-500 shrink-0" />
                    <span className="text-xs font-semibold text-red-800 dark:text-red-400 font-sans">Critical Concerns Raised</span>
                  </div>
                  <div className="flex items-baseline space-x-1.5 font-mono">
                    <span className="text-xs font-bold text-red-700 dark:text-red-300">{negativeFeedbacks.length}</span>
                    <span className="text-[10px] text-red-600/70 dark:text-red-400/80 font-semibold font-sans font-mono">({negativePct}%)</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="border-t border-stone-100 dark:border-stone-805 pt-4 mt-6 flex justify-between items-center text-[10px] text-stone-400 font-mono">
            <span>Sentiment model enabled</span>
            <span className="text-stone-700 dark:text-stone-300 font-semibold uppercase tracking-wider">Aggregation active</span>
          </div>
        </div>

        {/* Breakdown of Specific Form Elements */}
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-6 shadow-xs lg:col-span-2 flex flex-col justify-between" id="form-ratings-card">
          <div>
            <h3 className="text-sm font-semibold text-stone-900 dark:text-white tracking-tight flex items-center">
              <Award className="w-4 h-4 text-stone-500 mr-2" />
              Event Ratings Breakdown (1-5 Metrics)
            </h3>
            <p className="text-xs text-stone-404 dark:text-stone-500 mt-1 leading-relaxed">
              Weighted feedback scores derived across the six operational course benchmarks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            {ratings.map((r, idx) => (
              <div key={idx} className="p-4 rounded-lg border border-stone-150 dark:border-stone-805 bg-stone-50/30 dark:bg-stone-950/25 flex flex-col justify-between space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-semibold text-stone-800 dark:text-stone-200 tracking-tight">{r.name}</span>
                    <p className="text-[10px] text-stone-400 dark:text-stone-500 font-normal mt-0.5 leading-relaxed">{r.desc}</p>
                  </div>
                  <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-md ${r.avg >= 4.0 ? 'bg-stone-950 text-white dark:bg-white dark:text-stone-955' : r.avg >= 3.0 ? 'bg-stone-105 text-stone-800 dark:bg-stone-800 dark:text-stone-200' : totalFeedbackCount === 0 ? 'bg-stone-100 dark:bg-stone-800 text-stone-400' : 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'}`}>
                    {totalFeedbackCount === 0 ? "N/A" : `${r.avg} / 5`}
                  </span>
                </div>
                
                {/* Visual metric bar */}
                <div className="w-full bg-stone-100 dark:bg-stone-800 h-1.5 rounded-full overflow-hidden">
                  <div 
                    style={{ width: totalFeedbackCount === 0 ? '0%' : `${(r.avg / 5) * 100}%` }} 
                    className={`h-full ${r.color} transition-all duration-500`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Task List prioritization board */}
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-6 shadow-xs text-left" id="prioritization-board">
        <h3 className="text-sm font-semibold text-stone-900 dark:text-white tracking-tight flex items-center mb-1">
          <AlertCircle className="w-4 h-4 text-stone-500 mr-2" />
          Feedback Driven Improvement Matrix
        </h3>
        <p className="text-xs text-stone-400 dark:text-stone-500 mb-6 leading-relaxed">
          Aggregates areas returning lower-average responses first, allowing steering managers to optimize workshop materials.
        </p>

        {totalFeedbackCount === 0 ? (
          <div className="bg-stone-50 dark:bg-stone-950 rounded-lg p-8 border border-dashed border-stone-200 dark:border-stone-800 text-center text-stone-400 dark:text-stone-600 text-xs">
            Awaiting attendee review profiles to compile strategic priorities.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {prioritizedActions.map((action, i) => (
              <div key={i} className="bg-stone-50/50 dark:bg-stone-950/20 border border-stone-200 dark:border-stone-800 p-5 rounded-lg flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-750 px-2.5 py-0.5 rounded">
                      Index Priority {i + 1}
                    </span>
                    <span className="text-xs font-mono text-stone-400 dark:text-stone-500 font-semibold">Avg: {action.avg}/5</span>
                  </div>
                  <h4 className="text-xs font-semibold text-stone-800 dark:text-stone-200">{action.name}</h4>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-2 leading-relaxed">
                    User response metrics indicate requirements for adjustments to: <span className="font-medium text-stone-605 lowercase">{action.desc}</span>.
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-stone-100 dark:border-stone-800 text-[11px] text-stone-500 dark:text-stone-400 flex items-center space-x-1.5 font-medium">
                  <CheckCircle className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                  <span>Recommend focus during upcoming planning circles.</span>
                </div>
              </div>
            ))}
            {prioritizedActions.length === 0 && (
              <div className="col-span-3 bg-stone-50/50 dark:bg-stone-950/20 border border-stone-200 dark:border-stone-800 p-6 rounded-lg text-center">
                <Smile className="w-6 h-6 text-stone-550 dark:text-stone-400 mx-auto mb-2" />
                <h4 className="text-xs font-semibold text-stone-900 dark:text-white">Optimal Steering Quality</h4>
                <p className="text-xs text-stone-500/80 dark:text-stone-400 mt-1 max-w-sm mx-auto leading-relaxed">
                  All rating metrics register in high-standing average levels (above 4.2 of 5). Maintain active protocols and standard session guidelines.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
