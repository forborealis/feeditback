import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BarChart3, 
  Layers, 
  Calendar, 
  Clock, 
  User, 
  MapPin, 
  ChevronRight, 
  UserCheck, 
  MessageSquarePlus, 
  Search, 
  Filter, 
  Sparkles, 
  Smile, 
  Users,
  Eye,
  ArrowRight,
  Info,
  Sun,
  Moon,
  Monitor
} from "lucide-react";
import { Event } from "./types";
import { StatsDashboard } from "./components/StatsDashboard";
import { FeedbackFormModal } from "./components/FeedbackFormModal";
import { EventDetailModal } from "./components/EventDetailModal";

export default function App() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<"attendee" | "organizer">("attendee");
  
  // Theme Toggle: dark, light, system
  const [theme, setTheme] = useState<"light" | "dark" | "system">(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("theme") as "light" | "dark" | "system") || "system";
    }
    return "system";
  });

  // Handle active class updates of theme
  useEffect(() => {
    const root = window.document.documentElement;
    const applyTheme = (t: "light" | "dark" | "system") => {
      root.classList.remove("dark");
      if (t === "dark") {
        root.classList.add("dark");
      } else if (t === "light") {
        root.classList.remove("dark");
      } else {
        const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        if (systemTheme === "dark") {
          root.classList.add("dark");
        }
      }
    };

    applyTheme(theme);
    localStorage.setItem("theme", theme);

    if (theme === "system") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      const listener = (e: MediaQueryListEvent) => {
        root.classList.remove("dark");
        if (e.matches) {
          root.classList.add("dark");
        }
      };
      mediaQuery.addEventListener("change", listener);
      return () => mediaQuery.removeEventListener("change", listener);
    }
  }, [theme]);
  
  // Filtering & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "present" | "upcoming" | "past">("all");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Selected modals structures
  const [selectedEventForDetail, setSelectedEventForDetail] = useState<Event | null>(null);
  const [selectedEventForFeedback, setSelectedEventForFeedback] = useState<Event | null>(null);

  // Load events representation on mount
  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/events");
      if (res.ok) {
        const data = await res.ok ? await res.json() : [];
        setEvents(data);
      }
    } catch (e) {
      console.error("Failed to load events catalog:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterRSVP = async (eventId: string) => {
    try {
      const res = await fetch(`/api/events/${eventId}/register`, {
        method: "POST"
      });
      if (res.ok) {
        const data = await res.json();
        setEvents(prev => prev.map(evt => {
          if (evt.id === eventId) {
            return {
              ...evt,
              isRegistered: data.isRegistered,
              attendeesCount: data.attendeesCount
            };
          }
          return evt;
        }));

        // Keep selected details modal in sync
        if (selectedEventForDetail && selectedEventForDetail.id === eventId) {
          setSelectedEventForDetail(prev => prev ? {
            ...prev,
            isRegistered: data.isRegistered,
            attendeesCount: data.attendeesCount
          } : null);
        }
      }
    } catch (err) {
      console.error("RSVP transaction failure:", err);
    }
  };

  const handleRefreshEventState = () => {
    // Re-fetch to coordinate updated feedback posts or photo lists
    fetchEvents().then(() => {
      // Re-initialize details modal in-sync
      if (selectedEventForDetail) {
        const found = events.find(e => e.id === selectedEventForDetail.id);
        if (found) {
          setSelectedEventForDetail(found);
        }
      }
    });
  };

  // Sync selected model details when base list mutates
  useEffect(() => {
    if (selectedEventForDetail && events.length > 0) {
      const refreshed = events.find(e => e.id === selectedEventForDetail.id);
      if (refreshed) {
        setSelectedEventForDetail(refreshed);
      }
    }
  }, [events]);

  const categories = ["All", "Fullstack Development", "AI & Data Science", "Cloud & DevOps", "Security"];

  // Filter Logic
  const filteredEvents = events.filter(evt => {
    const matchesKeyword = evt.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           evt.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           evt.speaker.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || evt.status === statusFilter;
    const matchesCategory = categoryFilter === "All" || evt.category === categoryFilter;

    return matchesKeyword && matchesStatus && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-stone-50/70 dark:bg-stone-950 text-stone-900 dark:text-stone-100 font-sans tracking-tight pb-16 transition-colors duration-200" id="applet-root">
      
      {/* Top Banner Navigation bar */}
      <header className="sticky top-0 z-30 bg-stone-50/80 dark:bg-stone-950/80 backdrop-blur-md border-b border-stone-200/80 dark:border-stone-850" id="site-header">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3 text-left">
            {/* Logo Image */}
            <div className="h-10 w-10 overflow-hidden rounded-full flex items-center justify-center shrink-0">
              <img 
                src="/images/feeditback_logo.png" 
                alt="FeedITBack" 
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <span className="text-sm font-semibold tracking-tight text-stone-905 dark:text-stone-50 leading-none">
                FeedITBack
              </span>
            </div>
          </div>

          {/* Theme Switcher and Role Selector */}
          <div className="flex items-center space-x-3.5">
            {/* Theme Selector segmented control */}
            <div className="flex bg-stone-100 dark:bg-stone-900 rounded-lg p-0.5 border border-stone-200/60 dark:border-stone-850" id="theme-selector">
              <button
                onClick={() => setTheme("light")}
                className={`p-1.5 rounded-md transition-all cursor-pointer ${theme === "light" ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-white shadow-xs' : 'text-stone-400 dark:text-stone-500 hover:text-stone-605'}`}
                title="Light Mode"
              >
                <Sun className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setTheme("dark")}
                className={`p-1.5 rounded-md transition-all cursor-pointer ${theme === "dark" ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-white shadow-xs' : 'text-stone-400 dark:text-stone-500 hover:text-stone-605'}`}
                title="Dark Mode"
              >
                <Moon className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setTheme("system")}
                className={`p-1.5 rounded-md transition-all cursor-pointer ${theme === "system" ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-white shadow-xs' : 'text-stone-400 dark:text-stone-500 hover:text-stone-605'}`}
                title="System Theme"
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Role Changer segment */}
            <div className="flex bg-stone-100 dark:bg-stone-900 rounded-lg p-0.5 border border-stone-200/60 dark:border-stone-850 animate-transition" id="role-selector">
              <button
                onClick={() => setUserRole("attendee")}
                className={`px-3 py-1.5 rounded-md text-[11px] font-semibold tracking-tight transition-all flex items-center space-x-1.5 cursor-pointer ${userRole === "attendee" ? 'bg-white dark:bg-stone-800 text-stone-950 dark:text-white shadow-xs' : 'text-stone-400 hover:text-stone-700 dark:hover:text-stone-300'}`}
                id="role-btn-attendee"
              >
                <Users className="w-3.5 h-3.5 text-stone-400" />
                <span className="hidden sm:inline">Attendee Portal</span>
                <span className="sm:hidden">Attendee</span>
              </button>
              <button
                onClick={() => setUserRole("organizer")}
                className={`px-3 py-1.5 rounded-md text-[11px] font-semibold tracking-tight transition-all flex items-center space-x-1.5 cursor-pointer ${userRole === "organizer" ? 'bg-white dark:bg-stone-800 text-stone-955 dark:text-white shadow-xs' : 'text-stone-400 hover:text-stone-700 dark:hover:text-stone-300'}`}
                id="role-btn-organizer"
              >
                <BarChart3 className="w-3.5 h-3.5 text-stone-400" />
                <span className="hidden sm:inline">Steering Panel</span>
                <span className="sm:hidden">Steering</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Body Grid */}
      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 space-y-10">
        
        {/* Intro Greeting Banner Card */}
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-8 flex flex-col md:flex-row md:items-center justify-between gap-8 text-left" id="promo-banner">
          <div className="max-w-2xl space-y-3">
            <span className="text-[10px] uppercase font-bold text-stone-500 dark:text-stone-400 bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-750 px-2.5 py-0.5 rounded-md tracking-wider inline-block">
              Engineering Feedback System
            </span>
            <h1 className="text-2xl md:text-3.5xl font-semibold text-stone-950 dark:text-stone-50 tracking-tight leading-tight">
              Optimize Core Training. <span className="text-stone-450 dark:text-stone-400 font-normal">Shape the Tech Stack.</span>
            </h1>
            <p className="text-xs md:text-sm text-stone-500 dark:text-stone-400 leading-relaxed font-normal">
              Register for upcoming peer development events, check scheduled tracks, upload live workshop slides, and contribute insights. The integrated sentiment parsing engine aggregates feedback metrics to optimize organizational learning quality.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4 border-l border-stone-100 dark:border-stone-800 pl-0 md:pl-8 shrink-0 justify-end">
            <div className="px-5 py-3 bg-stone-50 dark:bg-stone-955 border border-stone-200 dark:border-stone-800 rounded-lg text-center min-w-[120px]">
              <span className="text-lg font-mono font-bold text-stone-800 dark:text-stone-200">{events.length}</span>
              <p className="text-[10px] text-stone-400 dark:text-stone-500 font-semibold uppercase tracking-wider mt-0.5">Total Courses</p>
            </div>
            <div className="px-5 py-3 bg-stone-50/70 dark:bg-stone-955 border border-stone-200 dark:border-stone-800 rounded-lg text-center min-w-[120px]">
              <span className="text-lg font-mono font-bold text-stone-800 dark:text-stone-250 font-mono">
                {events.flatMap(e => e.feedback).length}
              </span>
              <p className="text-[10px] text-stone-500 dark:text-stone-500 font-semibold uppercase tracking-wider mt-0.5">Reviews Filed</p>
            </div>
          </div>
        </div>

        {/* CONDITION 1: COMMITTEE STEERING INSIGHTS BOARD */}
        {userRole === "organizer" ? (
          <StatsDashboard events={events} />
        ) : (
          /* CONDITION 2: ATTENDEE EVENT SELECTOR PORTAL WITH SIDEBAR */
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8" id="attendees-portal-area">
            
            {/* Left 3 cols: Filters & Event Cards */}
            <div className="lg:col-span-3 space-y-8 text-left">
              {/* Filter and query selection bars */}
              <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-6 space-y-5" id="filters-panel">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                  
                  {/* Search Text Area */}
                  <div className="relative w-full md:max-w-md">
                    <Search className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
                    <input
                      type="text"
                      placeholder="Filter by title, speaker name, or tags..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full text-xs pl-10 pr-4 py-2 bg-stone-55 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-lg focus:outline-hidden focus:bg-white dark:focus:bg-stone-900 focus:border-stone-400 dark:focus:border-stone-600 text-stone-800 dark:text-stone-100 placeholder-stone-405 dark:placeholder-stone-500 font-medium h-10 transition-all"
                      id="search-box-input"
                    />
                  </div>

                  {/* Status Switch Buttons */}
                  <div className="flex bg-stone-100 dark:bg-stone-950 p-0.5 rounded-lg border border-stone-200 dark:border-stone-800 self-stretch md:self-auto overflow-x-auto" id="status-filters">
                    {[
                      { key: "all", label: "All Sessions" },
                      { key: "present", label: "Active Today" },
                      { key: "upcoming", label: "Upcoming" },
                      { key: "past", label: "Completed" }
                    ].map((filter) => (
                      <button
                        key={filter.key}
                        onClick={() => setStatusFilter(filter.key as any)}
                        className={`text-xs font-semibold px-4 py-1.5 rounded-md whitespace-nowrap cursor-pointer transition-all ${statusFilter === filter.key ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-white shadow-3xs' : 'text-stone-400 hover:text-stone-705 dark:hover:text-stone-300'}`}
                      >
                        {filter.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Category badges selection row */}
                <div className="flex flex-wrap items-center gap-2 border-t border-stone-100 dark:border-stone-805 pt-4" id="category-badges">
                  <span className="text-[10px] uppercase font-bold text-stone-400 dark:text-stone-500 tracking-wider mr-2 flex items-center">
                    <Filter className="w-3 h-3 mr-1" />
                    Category:
                  </span>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategoryFilter(cat)}
                      className={`text-[11px] font-semibold px-3 py-1 rounded-md cursor-pointer transition-all border ${categoryFilter === cat ? 'bg-stone-900 dark:bg-stone-100 hover:bg-stone-800 dark:hover:bg-white border-stone-900 dark:border-stone-100 text-white dark:text-stone-900' : 'bg-white dark:bg-stone-900 hover:bg-stone-50 dark:hover:bg-stone-850 border-stone-200 dark:border-stone-800 text-stone-605 dark:text-stone-400'}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Event Cards Grid */}
              {loading ? (
                <div className="py-24 text-center">
                  <div className="w-8 h-8 border-2 border-stone-200 dark:border-stone-805 border-t-stone-600 dark:border-t-stone-300 rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-xs font-medium text-stone-500">Retrieving scheduled core events data...</p>
                </div>
              ) : filteredEvents.length === 0 ? (
                <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl py-20 text-center shadow-xs">
                  <Layers className="w-10 h-10 text-stone-300 dark:text-stone-650 mx-auto mb-3" />
                  <h3 className="text-sm font-semibold text-stone-800 dark:text-stone-200">No scheduled events match filter</h3>
                  <p className="text-xs text-stone-550 dark:text-stone-400 mt-1 max-w-sm mx-auto">
                    Try adjusting your keyword options or browsing a different structural category.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="events-grid">
                  {filteredEvents.map((evt) => (
                    <motion.div
                      key={evt.id}
                      className="group relative bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden shadow-2xs flex flex-col justify-between"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.2 }}
                      id={`event-card-${evt.id}`}
                    >
                      {/* Top image thumbnail */}
                      <div className="relative h-44 bg-stone-950 overflow-hidden">
                        <img 
                          src={evt.bannerUrl} 
                          alt={evt.title}
                          className="w-full h-full object-cover group-hover:scale-101 transition-transform duration-300 opacity-80"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 to-transparent" />
                        
                        {/* Floating status tag */}
                        <span className="absolute top-4 left-4 text-[9px] font-bold uppercase tracking-widest bg-stone-950/75 border border-stone-800 text-stone-300 px-2.5 py-1 rounded-sm backdrop-blur-xs">
                          {evt.category}
                        </span>

                        {/* Active tag blinking */}
                        {evt.status === "present" && (
                          <span className="absolute top-4 right-4 text-[9px] font-bold uppercase tracking-widest bg-emerald-600 text-white px-2.5 py-1 rounded-sm shadow-xs">
                            Active Today
                          </span>
                        )}
                        
                        {/* Attendance indicator tag */}
                        {evt.isRegistered && (
                          <span className="absolute bottom-4 left-4 text-[9px] font-bold uppercase tracking-widest bg-stone-105 text-stone-900 px-2.5 py-1 rounded-sm flex items-center shadow-xs">
                            <UserCheck className="w-3.5 h-3.5 mr-1" />
                            Registered
                          </span>
                        )}
                      </div>

                      {/* Middle attributes and descriptions */}
                      <div className="p-6 flex-1 flex flex-col justify-between text-left space-y-4">
                        <div className="space-y-2">
                          <h3 className="text-sm font-semibold text-stone-900 dark:text-white leading-tight">
                            {evt.title}
                          </h3>
                          <p className="text-xs text-stone-550 dark:text-stone-400 line-clamp-2 leading-relaxed h-10">
                            {evt.description}
                          </p>
                        </div>

                        {/* Attribute Lists */}
                        <div className="space-y-2 pt-4 border-t border-stone-150 dark:border-stone-805 text-[11px] font-normal text-stone-500 dark:text-stone-400">
                          <div className="flex items-center space-x-2">
                            <User className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                            <span className="truncate">Mentor: <span className="text-stone-800 dark:text-stone-200 font-semibold">{evt.speaker}</span></span>
                          </div>
                          <div className="flex items-start space-x-2">
                            <Calendar className="w-3.5 h-3.5 text-stone-400 shrink-0 mt-0.5" />
                            <span className="text-stone-800 dark:text-stone-200 font-semibold">{evt.date} <span className="text-[10px] text-stone-400 font-normal">({evt.time})</span></span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                            <span className="truncate">{evt.location}</span>
                          </div>
                        </div>
                      </div>

                      {/* Footer Buttons Bar */}
                      <div className="px-6 py-4 border-t border-stone-100 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-955/20 flex flex-wrap items-center justify-between gap-2 shrink-0">
                        
                        {/* Details button is ALWAYS accessible */}
                        <button
                          onClick={() => setSelectedEventForDetail(evt)}
                          className="text-[11px] font-bold px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-705 text-stone-605 dark:text-stone-400 hover:bg-white dark:hover:bg-stone-800 hover:text-stone-950 dark:hover:text-stone-200 transition-all flex items-center space-x-1.5 cursor-pointer shrink-0"
                          id={`btn-details-${evt.id}`}
                        >
                          <Eye className="w-3.5 h-3.5 text-stone-400" />
                          <span>Snaps & Reviews ({evt.feedback.length})</span>
                        </button>

                        <div className="flex items-center space-x-1.5">
                          {/* RSVP registration toggle button, disabled only for past workshops */}
                          <button
                            onClick={() => handleRegisterRSVP(evt.id)}
                            className={`text-[11px] font-semibold px-3 py-2 rounded-lg transition-all cursor-pointer ${evt.isRegistered ? 'bg-stone-200 dark:bg-stone-800 text-stone-900 dark:text-stone-200 border border-stone-300 dark:border-stone-700' : 'bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-350 hover:bg-white dark:hover:bg-stone-800 hover:border-stone-300 dark:hover:border-stone-600'}`}
                            id={`btn-rsvp-${evt.id}`}
                          >
                            {evt.isRegistered ? "Registered" : "Register RSVP"}
                          </button>

                          {/* Submit feedback button, active ONLY for Present/Past events once registered */}
                          {(evt.status === "past" || evt.status === "present") && (
                            <button
                              onClick={() => setSelectedEventForFeedback(evt)}
                              disabled={!evt.isRegistered}
                              className={`p-2 rounded-lg border transition-all ${evt.isRegistered ? 'bg-stone-900 dark:bg-white border-stone-850 dark:border-stone-200 text-white dark:text-[#0C0A09] hover:bg-stone-800 dark:hover:bg-stone-100 cursor-pointer' : 'bg-stone-100 dark:bg-stone-800/40 border-stone-200 dark:border-stone-800 text-stone-300 dark:text-stone-600 cursor-not-allowed'}`}
                              title={evt.isRegistered ? "Submit Feedback Form" : "You must RSVP register to submit event feedback"}
                              id={`btn-give-feedback-${evt.id}`}
                            >
                              <MessageSquarePlus className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Side 1 col Sidebar: My Participation Tracking Widget */}
            <div className="lg:col-span-1 space-y-6 text-left" id="participation-sidebar">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-2xs space-y-5">
                <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center">
                    <UserCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 mr-1.5" />
                    My Participation Tracker
                  </h3>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                    Track your personalized tech learning journey and registered RSVPs.
                  </p>
                </div>

                {/* Aggregated user stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-850 text-center">
                    <p className="text-lg font-mono font-bold text-blue-600 dark:text-blue-400">
                      {events.filter(e => e.isRegistered).length}
                    </p>
                    <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-tight">Registered</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-850 text-center">
                    <p className="text-lg font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {events.filter(e => e.isRegistered && e.status === "past").length}
                    </p>
                    <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-tight">Completed</p>
                  </div>
                </div>

                {/* History list of registered events */}
                <div className="space-y-3">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
                    Your Registered RSVPs
                  </span>
                  {events.filter(e => e.isRegistered).length === 0 ? (
                    <div className="text-center py-6 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-400 dark:text-slate-500">
                      No active entries. Tap "RSVP Track" on any event card to join!
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
                      {events.filter(e => e.isRegistered).map(e => (
                        <div 
                          key={e.id} 
                          onClick={() => setSelectedEventForDetail(e)}
                          className="group p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-blue-200 dark:hover:border-slate-700 bg-slate-50/40 dark:bg-slate-950/40 hover:bg-white dark:hover:bg-slate-900 transition-all cursor-pointer flex justify-between items-center"
                        >
                          <div className="min-w-0 flex-1 pr-2">
                            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400">
                              {e.title}
                            </h4>
                            <div className="flex items-center space-x-1.5 mt-1 text-[9px] text-slate-405 dark:text-slate-500 font-mono">
                              <span>{e.date}</span>
                              <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-750 shrink-0" />
                              <span className="capitalize text-slate-500 dark:text-slate-400">{e.status}</span>
                            </div>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 group-hover:translate-x-0.5 transition-transform shrink-0" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* Info panel footer */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-start gap-4 text-left shadow-2xs font-sans" id="footer-info">
          <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 shrink-0">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800 dark:text-white">Quick MVP Note on Persisted State:</h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal mt-0.5 max-w-4xl">
              This interactive template runs the server backend in container sandbox memories. Initial pre-populated events allow testing of past evaluations & Gemini replies. Switching user roles toggles between live participant and coordinator dashboards instantly!
            </p>
          </div>
        </div>
      </main>

      {/* MODAL 1: PRECISE FEEDBACK FORM (7 QUESTIONS) */}
      {selectedEventForFeedback && (
        <FeedbackFormModal 
          event={selectedEventForFeedback}
          isOpen={!!selectedEventForFeedback}
          onClose={() => setSelectedEventForFeedback(null)}
          onFeedbackSubmitted={handleRefreshEventState}
        />
      )}

      {/* MODAL 2: EVENT DETAILS (REVIEWS AUDIT, DRAG UPLOAD, DOWNLOAD CAPTURES) */}
      {selectedEventForDetail && (
        <EventDetailModal
          event={selectedEventForDetail}
          isOpen={!!selectedEventForDetail}
          onClose={() => setSelectedEventForDetail(null)}
          onImageUploaded={handleRefreshEventState}
          userRole={userRole}
        />
      )}
    </div>
  );
}
