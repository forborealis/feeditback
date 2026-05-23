import express from "express";
import path from "path";
import dotenv from "dotenv";
import { spawn } from "child_process";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { Event, Feedback, EventImage } from "./src/types";

dotenv.config();

const app = express();
const PORT = 3000;

// Spawn Python Sentiment Companion microservice on internal port 5000
console.log("Starting Python Sentiment ML Companion microservice on port 5000...");
const pythonProcess = spawn("python", ["sentiment_service.py", "5000"], {
  stdio: "inherit",
});

pythonProcess.on("error", (err) => {
  console.error("Critical: Failed to launch Python sentiment microservice. Node fallbacks will satisfy reviews.", err);
});

process.on("exit", () => {
  console.log("Shutting down Python sentiment worker...");
  pythonProcess.kill();
});

// Enable JSON parser with larger limit for base64 image uploads
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key) {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

// In-memory Database for tech events, pre-populated with realistic details
let events: Event[] = [
  {
    id: "evt-01",
    title: "React 19 & Compilation Engine Deep Dive",
    description: "An intensive masterclass examining React 19 features: React Compiler (React Forget), actions, Server Components, and asset loading. Attendees will participate in structural lab sessions.",
    category: "Fullstack Development",
    date: "2026-05-10",
    time: "14:00 - 17:00",
    status: "past",
    speaker: "Sarah Connor",
    speakerTitle: "Principal UI Architect",
    location: "Auditorium A & MS Teams",
    bannerUrl: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=1200&auto=format&fit=crop",
    attendeesCount: 142,
    isRegistered: true,
    images: [
      {
        id: "img-s1",
        url: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=800&auto=format&fit=crop",
        fileName: "sarah_react19_slide.jpg",
        uploaderName: "Alex Mercer",
        uploadedAt: "2026-05-10T15:30:00Z"
      },
      {
        id: "img-s2",
        url: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?q=80&w=800&auto=format&fit=crop",
        fileName: "workshop_qa.jpg",
        uploaderName: "Elena Rostova",
        uploadedAt: "2026-05-10T16:45:00Z"
      }
    ],
    feedback: [
      {
        id: "fb-01_1",
        eventId: "evt-01",
        attendeeName: "David Chen",
        rating1: 5,
        rating2: 4,
        rating3: 5,
        rating4: 3,
        rating5: 5,
        rating6: 4,
        comments: "The breakdown of React Compiler was magnificent. The labs were fantastic too but we honestly needed way more time to fully grasp the custom compiler configuration. It felt rushed towards the end, but super helpful!",
        sentiment: "positive",
        aiReply: "Thank you, David, for your exceptional review! We are pleased that you loved the compiler deep dive and our practical labs. We hear you on the pacing—a 3-hour session is packed. For our upcoming React sessions, we will extend the time allocation for setup exercises to address configuration pacing. We appreciate your helpful insights!",
        createdAt: "2026-05-10T17:15:00Z"
      },
      {
        id: "fb-01_2",
        eventId: "evt-01",
        attendeeName: "Marcus Vance",
        rating1: 3,
        rating2: 2,
        rating3: 4,
        rating4: 2,
        rating5: 3,
        rating6: 3,
        comments: "The content was a bit too theoretical and the speaker rushed through code slides too quickly. The audio quality in MS Teams was also laggy with background noise.",
        sentiment: "negative",
        aiReply: "Hi Marcus, we apologize that the session felt overly theoretical and rushed, and that you experienced audio latency during the event. To resolve this, the committee will prioritize high-fidelity microphone hardware in future and distribute slide decks 2 days prior to help attendees follow along on code patterns more comfortably. Thank you for helping us improve our organization standards!",
        createdAt: "2026-05-10T18:00:00Z"
      }
    ]
  },
  {
    id: "evt-02",
    title: "Generative AI Hackathon: Enterprise Agents",
    description: "The quarterly organizational hackathon focused on building enterprise-grade autonomous agents using Gemini 2.5 and standard development orchestration toolkits. Collaboration and rapid prototyping.",
    category: "AI & Data Science",
    date: "2026-05-23", // Today!
    time: "09:00 - 18:00",
    status: "present",
    speaker: "Dr. Miles Dyson",
    speakerTitle: "Director of AI Systems",
    location: "Tech Innovation Hub (Floor 3)",
    bannerUrl: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?q=80&w=1200&auto=format&fit=crop",
    attendeesCount: 88,
    isRegistered: true,
    images: [],
    feedback: []
  },
  {
    id: "evt-03",
    title: "Kubernetes Operator Patterns & Service Mesh",
    description: "Unlock advanced orchestrating workflows using Istio Service Mesh, Custom Resource Definitions (CRDs), and Kubernetes Operators to automate application state and horizontal scaling inside internal clusters.",
    category: "Cloud & DevOps",
    date: "2026-06-05", // Future Event
    time: "10:00 - 12:30",
    status: "upcoming",
    speaker: "Linus Torvalds",
    speakerTitle: "Lead Infrastructure Architect",
    location: "Main Auditorium B",
    bannerUrl: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?q=80&w=1200&auto=format&fit=crop",
    attendeesCount: 210,
    isRegistered: false,
    images: [],
    feedback: []
  },
  {
    id: "evt-04",
    title: "Modern Design Systems with Tailwind v4",
    description: "Learn how the newly constructed Tailwind v4 native compiler architecture speeds up builds, improves variable declaration with standard CSS themes, and simplifies responsive layouts in corporate component libraries.",
    category: "Fullstack Development",
    date: "2026-06-12", // Future Event
    time: "15:00 - 16:30",
    status: "upcoming",
    speaker: "Kevin Powell",
    speakerTitle: "CSS Ambassador & Designer",
    location: "Collaborative Theater & Teams",
    bannerUrl: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?q=80&w=1200&auto=format&fit=crop",
    attendeesCount: 175,
    isRegistered: false,
    images: [],
    feedback: []
  },
  {
    id: "evt-05",
    title: "Secure Coding & OWASP Top 10 Safeguards",
    description: "A defensive coding workshop analyzing real-world security vulnerabilities like SSRF, JWT bypass, injection points, and dependency manipulation, and checking how to protect cloud endpoints.",
    category: "Security",
    date: "2026-04-18",
    time: "13:00 - 16:00",
    status: "past",
    speaker: "Alice Smith",
    speakerTitle: "Head of Org CyberSecurity",
    location: "Auditorium A",
    bannerUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=1200&auto=format&fit=crop",
    attendeesCount: 115,
    isRegistered: true,
    images: [
      {
        id: "img-s3",
        url: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=800&auto=format&fit=crop",
        fileName: "hacking_demo_stage.jpg",
        uploaderName: "Sarah Lopez",
        uploadedAt: "2026-04-18T14:40:00Z"
      }
    ],
    feedback: [
      {
        id: "fb-05_1",
        eventId: "evt-05",
        attendeeName: "Jonathan Miller",
        rating1: 5,
        rating2: 5,
        rating3: 4,
        rating4: 5,
        rating5: 4,
        rating6: 5,
        comments: "Incredibly useful presentation. The live hacking demonstrations really drove home the risks of poor validation patterns. The venue was a bit cold but the drinks and speakers were awesome.",
        sentiment: "positive",
        aiReply: "Hi Jonathan, we are thrilled that the live exploits demonstrations demonstrated the OWASP risks effectively! We apologize for the low temperature in the auditorium; we will work with tech administration to adjust climate controls for future events. We look forward to seeing you at our upcoming security drills!",
        createdAt: "2026-04-18T16:10:00Z"
      }
    ]
  }
];

// Helper to determine sentiment and generate reply / suggestions via Gemini 2.5 flash
async function runSentimentAndReply(feedbackData: {
  eventName: string;
  speakerName: string;
  ratingsList: Array<{ name: string; score: number }>;
  comments: string;
}): Promise<{ sentiment: "positive" | "neutral" | "negative"; aiReply: string }> {
  // --- Defer to the Python Companion Microservice Sidecar on port 5000 ---
  try {
    console.log(`Sending feedback to Python ML microservice at http://127.0.0.1:5000/analyze...`);
    const pythonResponse = await fetch("http://127.0.0.1:5000/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        eventName: feedbackData.eventName,
        speakerName: feedbackData.speakerName,
        ratings: feedbackData.ratingsList,
        comments: feedbackData.comments,
      }),
    });

    if (pythonResponse.ok) {
      const parsedResult = await pythonResponse.json() as {
        sentiment: "positive" | "neutral" | "negative";
        aiReply: string;
        method?: string;
      };
      console.log(`[Python Sidecar Success]: Analyzed sentiment as "${parsedResult.sentiment}" using: ${parsedResult.method || "Python Local Engine"}`);
      return {
        sentiment: parsedResult.sentiment,
        aiReply: parsedResult.aiReply,
      };
    } else {
      console.warn("Python sentiment microservice returned non-200. Proceeding with Express native fallback engine.");
    }
  } catch (pythonError) {
    console.error("Failed to fetch sentiment analysis from Python sidecar server. Using Node fallback:", pythonError);
  }

  // --- Express & Node Local and Gemini Fallback Native Block ---
  const customAi = getGeminiClient();

  if (!customAi) {
    // Elegant fallback simulation if API key is not supplied
    console.log("Gemini API key not found. Using local heuristic fallback.");
    const text = feedbackData.comments.toLowerCase();

    let sentiment: "positive" | "neutral" | "negative" = "neutral";
    let positiveWords = ["good", "great", "excellent", "awesome", "amazing", "love", "perfect", "fantastic", "useful", "helpful", "valuable"];
    let negativeWords = ["bad", "slow", "boring", "poor", "difficult", "waste", "confusing", "rushed", "worst", "unclear", "laggy", "loud"];

    let posCount = 0;
    let negCount = 0;

    positiveWords.forEach(w => { if (text.includes(w)) posCount++; });
    negativeWords.forEach(w => { if (text.includes(w)) negCount++; });

    if (posCount > negCount) {
      sentiment = "positive";
    } else if (negCount > posCount) {
      sentiment = "negative";
    }

    // Determine low scoring modules to dynamic response
    const lowRatings = feedbackData.ratingsList.filter(r => r.score <= 3);
    const lowModulesText = lowRatings.length > 0 
      ? `We noticed scores were slightly lower in areas like ${lowRatings.map(r => r.name).join(", ")}. We intend to double down on adjusting these dynamics in future events.`
      : "We are thrilled that your ratings were solid across all metrics!";

    const fallbackReply = `[Local Fallback Agent] Thank you so much for your feedback on "${feedbackData.eventName}" with ${feedbackData.speakerName}! ${lowModulesText} Based on your comment: "${feedbackData.comments}", we will actively refine our planning structure to make the next organization event even better.`;

    return { sentiment, aiReply: fallbackReply };
  }

  try {
    const formattedRatings = feedbackData.ratingsList.map(r => `${r.name}: ${r.score}/5`).join("\n");
    const prompt = `You are a helpful, professional technical event coordinator inside an enterprise.
Analyze the following feedback submitted by an attendee for the tech event "${feedbackData.eventName}" hosted by "${feedbackData.speakerName}".

Ratings:
${formattedRatings}

Attendee's open comment:
"${feedbackData.comments}"

Tasks:
1. Conduct sentiment analysis on the attendee's comment (classify ONLY as 'positive', 'neutral', or 'negative').
2. Generate an actionable, polite, and technical reply ("aiReply") that addresses the attendee's comments. Thank them, acknowledge both high-scoring and any low-scoring aspects (rating 1 to 3), and list specific priority changes to implement in upcoming events. Keep the tone warm, professional, and clear.

Return the results matching the required JSON structure.`;

    const response = await customAi.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert AI event feedback processor. You analyze ratings and text feedback to output precise sentiment classification and actionable event improvement responses in clean JSON format.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sentiment: {
              type: Type.STRING,
              description: "Must be 'positive', 'neutral', or 'negative' based on structural tone.",
            },
            aiReply: {
              type: Type.STRING,
              description: "Polite response addressing the feedback, explaining what the team will prioritize based on it.",
            },
          },
          required: ["sentiment", "aiReply"],
        },
      },
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    const sentiment = parsed.sentiment === "positive" || parsed.sentiment === "neutral" || parsed.sentiment === "negative" 
      ? parsed.sentiment 
      : "neutral";
    const aiReply = parsed.aiReply || "Thank you for sharing your event feedback. We have saved these scores to optimize our upcoming session structures.";
    
    return { sentiment, aiReply };
  } catch (error) {
    console.error("Gemini invocation error:", error);
    // Secure fallback
    return {
      sentiment: "neutral",
      aiReply: `Thank you for your feedback. We encountered a temporary analysis issue, but your feedback has been fully cataloged to help organizers prioritize refinements in subsequent tech sessions.`
    };
  }
}

// REST API Endpoints

// 1. Get all events & aggregate feedback data
app.get("/api/events", (req, res) => {
  res.json(events);
});

// 2. Register / Track participation
app.post("/api/events/:id/register", (req, res) => {
  const { id } = req.params;
  const event = events.find(e => e.id === id);
  if (!event) {
    return res.status(404).json({ error: "Event not found" });
  }

  event.isRegistered = !event.isRegistered;
  if (event.isRegistered) {
    event.attendeesCount += 1;
  } else {
    event.attendeesCount = Math.max(0, event.attendeesCount - 1);
  }

  res.json({ success: true, isRegistered: event.isRegistered, attendeesCount: event.attendeesCount });
});

// 3. Post a feedback & analyze with Gemini
app.post("/api/events/:id/feedback", async (req, res) => {
  const { id } = req.params;
  const { attendeeName, rating1, rating2, rating3, rating4, rating5, rating6, comments } = req.body;

  const event = events.find(e => e.id === id);
  if (!event) {
    return res.status(404).json({ error: "Event not found" });
  }

  const ratingsList = [
    { name: "Content Quality", score: Number(rating1) },
    { name: "Speaker Effectiveness", score: Number(rating2) },
    { name: "Venue & Logistics Comfort", score: Number(rating3) },
    { name: "Pacing of Sessions", score: Number(rating4) },
    { name: "Practical / Hands-on usefulness", score: Number(rating5) },
    { name: "Engagement & Interaction", score: Number(rating6) }
  ];

  // Run sentiment classification & AI reply generation
  const { sentiment, aiReply } = await runSentimentAndReply({
    eventName: event.title,
    speakerName: event.speaker,
    ratingsList,
    comments: comments || ""
  });

  const newFeedback: Feedback = {
    id: `fb-${id}-${Date.now()}`,
    eventId: id,
    attendeeName: attendeeName || "Anonymous Attendee",
    rating1: Number(rating1) || 5,
    rating2: Number(rating2) || 5,
    rating3: Number(rating3) || 5,
    rating4: Number(rating4) || 5,
    rating5: Number(rating5) || 5,
    rating6: Number(rating6) || 5,
    comments: comments || "",
    sentiment,
    aiReply,
    createdAt: new Date().toISOString()
  };

  event.feedback.push(newFeedback);
  res.json({ success: true, feedback: newFeedback });
});

// 4. Upload photo captured in event
app.post("/api/events/:id/images", (req, res) => {
  const { id } = req.params;
  const { uploaderName, fileName, dataUrl } = req.body;

  const event = events.find(e => e.id === id);
  if (!event) {
    return res.status(404).json({ error: "Event not found" });
  }

  if (!dataUrl) {
    return res.status(400).json({ error: "Missing image data" });
  }

  const newImage: EventImage = {
    id: `img-${id}-${Date.now()}`,
    url: dataUrl, // we store base64 dataUrl directly for this in-memory mock applet.
    fileName: fileName || "captured_photo.jpg",
    uploaderName: uploaderName || "Anonymous Attendee",
    uploadedAt: new Date().toISOString()
  };

  event.images.push(newImage);
  res.json({ success: true, image: newImage });
});

// Serve static assets and Vite middleware
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FeedITBack platform listening on port ${PORT}`);
  });
}

setupVite();
