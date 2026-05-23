import os
import sys
import json
import urllib.request
import urllib.error
from http.server import HTTPServer, BaseHTTPRequestHandler

from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer


def local_nlp_analyzer(comments, ratings_list, event_name, speaker_name):
    """
    Lightweight sentiment computation using VADER.
    Falls back to ratings if comment is empty or not informative.
    """
    analyzer = SentimentIntensityAnalyzer()
    text = (comments or "").strip()

    # If no comment text, rely on ratings
    if not text:
        scores = [r.get("score", 5) for r in ratings_list]
        avg_rating = sum(scores) / len(scores) if scores else 5.0
        if avg_rating >= 4.0:
            sentiment_class = "positive"
        elif avg_rating <= 2.5:
            sentiment_class = "negative"
        else:
            sentiment_class = "neutral"
    else:
        vs = analyzer.polarity_scores(text)
        compound = vs.get("compound", 0.0)

        # Thresholds adapted from VADER recommendations
        if compound >= 0.05:
            sentiment_class = "positive"
        elif compound <= -0.05:
            sentiment_class = "negative"
        else:
            sentiment_class = "neutral"

    # Identify any metrics rated <= 3 to highlight in improvements response
    low_ratings = [r["name"] for r in ratings_list if r.get("score", 5) <= 3]

    if sentiment_class == "positive":
        reply = (
            f"[Python ML Native Engine] Thank you immensely for such supportive feedback! "
            f"We are delighted by your high ratings. We noted your thoughts: '{comments}' "
            f"and will utilize them in preparing future installments of '{event_name}' with {speaker_name}."
        )
        if low_ratings:
            reply += f" We will also look closely at {', '.join(low_ratings)} based on the ratings."
    elif sentiment_class == "negative":
        reply = (
            f"[Python ML Native Engine] We appreciate your candor and sincerely apologize that your experience fell short. "
            f"We take concerns regarding '{comments}' seriously. "
        )
        if low_ratings:
            reply += f"Our event group will prioritize upgrading {', '.join(low_ratings)} specifically."
        else:
            reply += f"Our event group will implement improvements immediately based on your review parameters."
    else:
        reply = (
            f"[Python ML Native Engine] Thank you for your neutral rating. We are actively refining our sessions. "
            f"Your feedback helps us raise standard guidelines for '{event_name}' with {speaker_name}."
        )
        if low_ratings:
            reply += f" We'll work on fixing {', '.join(low_ratings)} next."

    return {
        "sentiment": sentiment_class,
        "aiReply": reply,
        "method": "Python ML Engine (VADER)"
    }


def fetch_gemini_sentiment(comments, ratings_list, event_name, speaker_name, api_key):
    """
    Submits a REST POST call to Google's official Gemini API endpoint using urllib.
    Supports English, Tagalog/Filipino, and bilingual code-switched (Taglish) comments.
    """
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}"

    formatted_ratings = "\n".join([f"- {r['name']}: {r['score']}/5" for r in ratings_list])

    prompt = (
        f"You are a helpful, professional technical event coordinator inside an enterprise.\n"
        f"Analyze the following feedback submitted by an attendee for the tech event \"{event_name}\" hosted by \"{speaker_name}\".\n"
        f"The comment may be submitted in English, Tagalog/Filipino, or modern bilingual code-switched Taglish.\n\n"
        f"Ratings:\n{formatted_ratings}\n\n"
        f"Attendee's open comment:\n\"{comments}\"\n\n"
        f"Tasks:\n"
        f"1. Conduct sentiment analysis on the comment (classify ONLY as 'positive', 'neutral', or 'negative' based on semantic tone).\n"
        f"2. Generate an actionable, polite, and technical reply (\"aiReply\") addressing their specific comments. "
        f"If they wrote in Tagalog/Filipino or Taglish, your response should be a friendly, professional bilingual response matching their tone, "
        f"or deep-empathy English. "
        f"Start with '[Python ML Engine (Gemini Grounded)]' prefix to indicate active python pipeline processing. "
        f"Thank them, acknowledge high-scoring parameters, offer solutions for low-scores (ratings <= 3), and outline priority changes. "
        f"Keep it strictly professional.\n\n"
        f"Return the exact requested JSON schema content."
    )

    system_instruction = (
        "You are an expert AI event coordinator and sentiment analyst working in multi-lingual workspaces. "
        "Analyze text comment structures (English, Tagalog, and Taglish) and ratings to return a JSON object with "
        "'sentiment' (one of: positive, neutral, negative) and 'aiReply' (polite response matching the user's input language context)."
    )

    request_payload = {
        "contents": [{
            "parts": [{"text": prompt}]
        }],
        "systemInstruction": {
            "parts": [{"text": system_instruction}]
        },
        "generationConfig": {
            "responseMimeType": "application/json",
            "responseSchema": {
                "type": "OBJECT",
                "properties": {
                    "sentiment": {
                        "type": "STRING",
                        "description": "Must be 'positive', 'neutral', or 'negative'."
                    },
                    "aiReply": {
                        "type": "STRING",
                        "description": "Professional polite response starting with '[Python ML Engine (Gemini Grounded)]'."
                    }
                },
                "required": ["sentiment", "aiReply"]
            }
        }
    }

    req_body = json.dumps(request_payload).encode('utf-8')
    req = urllib.request.Request(
        url,
        data=req_body,
        headers={"Content-Type": "application/json"}
    )

    try:
        with urllib.request.urlopen(req, timeout=12) as response:
            res_body = response.read().decode('utf-8')
            res_json = json.loads(res_body)
            # Parse response from format candidates[0].content.parts[0].text
            text_response = res_json['candidates'][0]['content']['parts'][0]['text']
            parsed_inner = json.loads(text_response.strip())

            return {
                "sentiment": parsed_inner.get("sentiment", "neutral").lower(),
                "aiReply": parsed_inner.get("aiReply", "Thank you for the review. We will incorporate your responses."),
                "method": "Python ML Engine (Gemini Grounded)"
            }
    except Exception as e:
        print(f"Python standard Gemini API call exception: {e}", file=sys.stderr)
        # Fallback to local analyzer if API limits or errors hit
        return None


def analyze_sentiment(payload):
    comments = payload.get("comments", "")
    ratings_list = payload.get("ratings", [])
    event_name = payload.get("eventName", "Tech Event")
    speaker_name = payload.get("speakerName", "Coordinator")

    # Retrieve GEMINI_API_KEY from environment
    api_key = os.environ.get("GEMINI_API_KEY")

    # If API key has placeholder value, treat as empty
    if api_key and ("your" in api_key.lower() or "my_gemini" in api_key.lower()):
        api_key = None

    if api_key:
        print(f"Attempting Python REST Gemini-2.5 API invocation for feedback...", flush=True)
        result = fetch_gemini_sentiment(comments, ratings_list, event_name, speaker_name, api_key)
        if result:
            return result

    print("Running Python local ML sentiment (VADER)...", flush=True)
    return local_nlp_analyzer(comments, ratings_list, event_name, speaker_name)


class SentimentRequestHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        # Graceful silent logger or routed to stdout for inspection
        print(f"[Python Microservice LOG]: {format % args}", flush=True)

    def do_POST(self):
        if self.path == '/analyze':
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)

            try:
                payload = json.loads(post_data.decode('utf-8'))
                result_obj = analyze_sentiment(payload)

                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(json.dumps(result_obj).encode('utf-8'))
                print(f"Sent successful analysis: {result_obj['sentiment']}", flush=True)
            except Exception as e:
                print(f"Error handling request: {e}", file=sys.stderr)
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": str(e)}).encode('utf-8'))
        else:
            self.send_response(404)
            self.end_headers()

    def do_OPTIONS(self):
        # Enable CORS for security checks
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, GET, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()


def run_server(port=5000):
    server_address = ('127.0.0.1', port)
    httpd = HTTPServer(server_address, SentimentRequestHandler)
    print(f"--- Python Sentiment ML Companion Service started on network: http://127.0.0.1:{port} ---", flush=True)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nWorker shutting down gracefully.", flush=True)


if __name__ == "__main__":
    port_to_run = 5000
    if len(sys.argv) > 1:
        try:
            port_to_run = int(sys.argv[1])
        except ValueError:
            pass
    run_server(port_to_run)