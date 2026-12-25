import os
import time
import json
from flask import Flask, request, jsonify, g
from flask_cors import CORS
from dotenv import load_dotenv
from google import genai

load_dotenv()

app = Flask(__name__)

CORS(app, resources={
    r"/api/*": {
        "origins": [
            "http://localhost:5173",
            "https://memora-ai-frontend-4b5t.onrender.com"
        ]
    }
})


# -----------------------------------------
# REQUEST TIMING LOGGER
# -----------------------------------------

@app.before_request
def start_request_timer():

    if request.method == "POST" and request.path.startswith("/api/"):
        g.request_start_time = time.perf_counter()


@app.after_request
def log_request_time(response):

    start_time = getattr(g, "request_start_time", None)

    if start_time is not None:

        total_time = time.perf_counter() - start_time

        print(
            f"\n[REQUEST TIMING] {request.path} | "
            f"Status: {response.status_code} | "
            f"Total time: {total_time:.2f} seconds\n"
        )

    return response


# -----------------------------------------
# GEMINI AI GENERATION WITH RETRY + TIMING
# -----------------------------------------

def generate_with_retry(client, prompt, max_retries=3):

    total_start = time.perf_counter()

    print("\n========== GEMINI GENERATION STARTED ==========")

    for attempt in range(max_retries):

        attempt_start = time.perf_counter()

        print(f"[GEMINI] Attempt {attempt + 1}/{max_retries} started")

        try:

            response = client.models.generate_content(
                model="gemini-3.5-flash-lite",
                contents=prompt
            )

            attempt_time = time.perf_counter() - attempt_start
            total_time = time.perf_counter() - total_start

            print(
                f"[GEMINI] Attempt {attempt + 1} SUCCESS | "
                f"Time: {attempt_time:.2f} seconds"
            )

            print(
                f"[GEMINI] Total generation time: "
                f"{total_time:.2f} seconds"
            )

            print("========== GEMINI GENERATION COMPLETED ==========\n")

            return response

        except Exception as error:

            attempt_time = time.perf_counter() - attempt_start

            print(
                f"[GEMINI] Attempt {attempt + 1} FAILED | "
                f"Time: {attempt_time:.2f} seconds"
            )

            print(
                "Gemini API error:",
                type(error).__name__,
                str(error)
            )

            if attempt == max_retries - 1:

                total_time = time.perf_counter() - total_start

                print(
                    f"[GEMINI] All attempts failed. "
                    f"Total time: {total_time:.2f} seconds"
                )

                raise

            wait_time = 2 ** (attempt + 1)

            print(f"[GEMINI] Retrying after {wait_time} seconds...")

            time.sleep(wait_time)

    raise RuntimeError("Gemini generation failed.")


# -----------------------------------------
# CLEAN GEMINI JSON RESPONSE
# -----------------------------------------

def clean_json_response(raw_text):

    raw_text = raw_text.strip()

    if raw_text.startswith("```"):
        raw_text = raw_text.replace("```json", "", 1)
        raw_text = raw_text.replace("```", "").strip()

    return json.loads(raw_text)


# -----------------------------------------
# GEMINI API KEY CHECK
# -----------------------------------------

def get_gemini_client():

    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key or api_key == "YOUR_API_KEY_HERE":
        raise ValueError("Gemini API key is not configured.")

    return genai.Client(api_key=api_key)


# -----------------------------------------
# HOME ROUTE
# -----------------------------------------

@app.route("/")
def home():

    return jsonify({
        "message": "MEMORA AI Backend is Running!"
    })


# -----------------------------------------
# HEALTH CHECK
# -----------------------------------------

@app.route("/health")
def health():

    return jsonify({
        "status": "success",
        "project": "MEMORA AI"
    })


# -----------------------------------------
# SMART CONCEPT TEACHER
# -----------------------------------------

@app.route("/api/learn", methods=["POST"])
def learn():

    data = request.get_json(silent=True) or {}

    topic = data.get("topic", "")
    language = data.get("language", "both")

    if not isinstance(topic, str):
        topic = ""

    if not isinstance(language, str):
        language = "both"

    topic = topic.strip()
    language = language.lower()

    if not topic:
        return jsonify({"error": "Please enter a topic."}), 400

    if len(topic) > 500:
        return jsonify({"error": "Topic is too long."}), 400

    try:

        client = get_gemini_client()

        prompt = f"""
You are MEMORA AI, a friendly educational teacher.

Teach the student about: {topic}

Language preference: {language}

Explain using:

1. Simple English explanation
2. Simple Telugu explanation
3. Real-life examples
4. Important points
5. Applications

Use simple, student-friendly language.
Make the concept easy to understand.
"""

        response = generate_with_retry(client, prompt)

        if not response.text:
            raise ValueError("Gemini returned an empty response.")

        return jsonify({
            "status": "success",
            "topic": topic,
            "content": response.text
        })

    except Exception as error:

        print("Lesson generation failed:", type(error).__name__, str(error))

        return jsonify({
            "error": "Unable to generate the lesson. Please try again."
        }), 502


# -----------------------------------------
# VISUAL LEARNING STUDIO
# -----------------------------------------

@app.route("/api/visual-learn", methods=["POST"])
def visual_learn():

    data = request.get_json(silent=True) or {}

    topic = data.get("topic", "")

    if not isinstance(topic, str):
        topic = ""

    topic = topic.strip()

    if not topic:
        return jsonify({"error": "Please enter a topic."}), 400

    if len(topic) > 500:
        return jsonify({"error": "Topic is too long."}), 400

    try:

        client = get_gemini_client()

        prompt = f"""
You are MEMORA AI's expert educational diagram designer.

TOPIC: {topic}

Create ONE scientifically accurate educational diagram.

Understand the actual concept first.
Do not use a fixed diagram.

Return ONLY valid JSON:

{{
    "title": "Topic title",
    "title_te": "Telugu topic title",
    "layout": "circular",
    "nodes": [
        {{
            "id": "1",
            "label_en": "Short English label",
            "label_te": "Telugu label",
            "description": "Short explanation",
            "icon": "💧"
        }}
    ],
    "connections": [
        {{
            "from": "1",
            "to": "2",
            "label": "Process label"
        }}
    ]
}}

DIAGRAM RULES:

1. Create 4 to 8 important nodes.
2. Every node must have a unique ID.
3. Use meaningful emojis.
4. Use short English and Telugu labels.
5. Create scientifically correct connections.
6. A node can have multiple incoming or outgoing connections.
7. Never duplicate nodes for multiple connections.
8. Choose the best layout:
   circular, flowchart, branching, or network.
9. Every connection must use valid node IDs.
10. Return valid JSON only.
11. Do not include Markdown code fences.
12. Do not add explanations outside JSON.
"""

        response = generate_with_retry(client, prompt)

        if not response.text:
            raise ValueError("Gemini returned an empty response.")

        visual_data = clean_json_response(response.text)

        nodes = visual_data.get("nodes", [])
        connections = visual_data.get("connections", [])

        if not isinstance(nodes, list) or not nodes:
            raise ValueError("Invalid diagram nodes.")

        if not isinstance(connections, list):
            raise ValueError("Invalid diagram connections.")

        if len(nodes) > 8:
            raise ValueError("Too many diagram nodes.")

        node_ids = [
            str(node.get("id"))
            for node in nodes
            if isinstance(node, dict)
        ]

        if len(node_ids) != len(nodes):
            raise ValueError("Invalid node format.")

        if len(node_ids) != len(set(node_ids)):
            raise ValueError("Duplicate node IDs.")

        valid_ids = set(node_ids)
        valid_connections = []

        for connection in connections:

            if not isinstance(connection, dict):
                continue

            source = str(connection.get("from", ""))
            target = str(connection.get("to", ""))

            if source in valid_ids and target in valid_ids:
                valid_connections.append(connection)

        visual_data["connections"] = valid_connections

        return jsonify({
            "status": "success",
            "topic": topic,
            "visual_data": visual_data
        })

    except Exception as error:

        print("Visual generation failed:", type(error).__name__, str(error))

        return jsonify({
            "error": "Unable to generate the visual diagram. Please try again."
        }), 502


# -----------------------------------------
# VOICE LEARNING ASSISTANT
# -----------------------------------------

@app.route("/api/voice-ask", methods=["POST"])
def voice_ask():

    data = request.get_json(silent=True) or {}

    question = data.get("question", "")
    language = data.get("language", "both")
    topic = data.get("topic", "")

    if not isinstance(question, str):
        question = ""

    if not isinstance(language, str):
        language = "both"

    if not isinstance(topic, str):
        topic = ""

    question = question.strip()
    topic = topic.strip()
    language = language.lower()

    if not question:
        return jsonify({"error": "Please ask a question."}), 400

    if len(question) > 1000:
        return jsonify({
            "error": "Question is too long. Please ask a shorter question."
        }), 400

    if language not in ["english", "telugu", "both"]:
        language = "both"

    try:

        client = get_gemini_client()

        if language == "english":

            language_instruction = """
Answer only in simple English.
Use short, clear sentences.
"""

        elif language == "telugu":

            language_instruction = """
Answer in simple Telugu.
Use natural Telugu language.
"""

        else:

            language_instruction = """
Explain first in simple English.
Then explain the same answer in simple Telugu.
"""

        prompt = f"""
You are MEMORA AI Voice Learning Assistant.

STUDENT'S CURRENT TOPIC:
{topic if topic else "Not specified"}

STUDENT'S QUESTION:
{question}

LANGUAGE INSTRUCTIONS:
{language_instruction}

ANSWER RULES:

1. Understand the student's question carefully.
2. Give a correct educational answer.
3. Use simple student-friendly language.
4. Explain difficult words easily.
5. Give one simple example when useful.
6. Keep the answer clear and suitable for speaking aloud.
7. Avoid unnecessary introductions.
8. Do not use complex Markdown tables.
9. Connect to the current topic when relevant.
10. Politely ask for clarification if needed.
"""

        response = generate_with_retry(client, prompt)

        if not response.text:
            raise ValueError("Gemini returned an empty response.")

        return jsonify({
            "status": "success",
            "question": question,
            "language": language,
            "answer": response.text.strip()
        })

    except Exception as error:

        print("Voice assistant failed:", type(error).__name__, str(error))

        return jsonify({
            "error": "Unable to answer your question. Please try again."
        }), 502


# -----------------------------------------
# CHALLENGE ARENA - DYNAMIC GENERATION
# -----------------------------------------

@app.route("/api/challenge", methods=["POST"])
def generate_challenge():

    data = request.get_json(silent=True) or {}

    topic = data.get("topic", "")

    if not isinstance(topic, str):
        topic = ""

    topic = topic.strip()

    if not topic:
        return jsonify({"error": "Please enter a topic."}), 400

    if len(topic) > 500:
        return jsonify({"error": "Topic is too long."}), 400

    try:

        client = get_gemini_client()

        prompt = f"""
You are MEMORA AI, an expert educational quiz and game creator.

Create interactive learning challenges for:

TOPIC: {topic}

Return ONLY valid JSON.
Do not use Markdown code fences.

REQUIRED JSON STRUCTURE:

{{
    "topic": "{topic}",
    "quiz": {{
        "easy": [
            {{
                "question": "Question text",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "answer": "Correct option",
                "explanation": "Simple explanation"
            }}
        ],
        "medium": [
            {{
                "question": "Question text",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "answer": "Correct option",
                "explanation": "Simple explanation"
            }}
        ],
        "hard": [
            {{
                "question": "Question text",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "answer": "Correct option",
                "explanation": "Simple explanation"
            }}
        ]
    }},
    "matching_pairs": [
        {{
            "term": "Concept",
            "match": "Correct meaning"
        }}
    ],
    "fill_blanks": [
        {{
            "sentence": "Complete this sentence: _____",
            "answer": "Correct answer",
            "explanation": "Simple explanation"
        }}
    ],
    "ordering": {{
        "instruction": "Arrange the steps in the correct order.",
        "steps": ["First step", "Second step", "Third step", "Fourth step"]
    }}
}}

STRICT RULES:

1. Generate exactly 5 easy questions.
2. Generate exactly 5 medium questions.
3. Generate exactly 5 hard questions.
4. Every quiz question must have exactly 4 unique options.
5. The answer must exactly match one option.
6. Include accurate explanations.
7. Generate exactly 5 unique matching pairs.
8. Generate exactly 4 fill-in-the-blank questions.
9. Generate 4 to 6 ordering steps.
10. Avoid duplicate questions.
11. Use simple student-friendly English.
12. Keep all questions relevant to the topic.
13. Return valid JSON only.
"""

        response = generate_with_retry(client, prompt)

        if not response.text:
            raise ValueError("Gemini returned an empty response.")

        challenge_data = clean_json_response(response.text)

        quiz = challenge_data.get("quiz")

        if not isinstance(quiz, dict):
            raise ValueError("Invalid quiz structure.")

        for level in ["easy", "medium", "hard"]:

            questions = quiz.get(level)

            if not isinstance(questions, list) or len(questions) != 5:
                raise ValueError(f"Invalid {level} quiz questions.")

            for question in questions:

                if not isinstance(question, dict):
                    raise ValueError("Invalid question format.")

                question_text = question.get("question")
                options = question.get("options")
                answer = question.get("answer")
                explanation = question.get("explanation")

                if not isinstance(question_text, str) or not question_text.strip():
                    raise ValueError("Missing question text.")

                if not isinstance(options, list) or len(options) != 4:
                    raise ValueError("Each question needs four options.")

                if not all(
                    isinstance(option, str) and option.strip()
                    for option in options
                ):
                    raise ValueError("Invalid quiz options.")

                if len(set(options)) != 4:
                    raise ValueError("Quiz options must be unique.")

                if answer not in options:
                    raise ValueError("Correct answer is not in options.")

                if not isinstance(explanation, str) or not explanation.strip():
                    raise ValueError("Missing question explanation.")

        matching_pairs = challenge_data.get("matching_pairs")

        if not isinstance(matching_pairs, list) or len(matching_pairs) != 5:
            raise ValueError("Invalid matching pairs.")

        for pair in matching_pairs:

            if not isinstance(pair, dict):
                raise ValueError("Invalid matching pair.")

            if not isinstance(pair.get("term"), str) or not pair["term"].strip():
                raise ValueError("Invalid matching term.")

            if not isinstance(pair.get("match"), str) or not pair["match"].strip():
                raise ValueError("Invalid matching meaning.")

        if len({
            pair["term"].strip().lower()
            for pair in matching_pairs
        }) != 5:
            raise ValueError("Matching terms must be unique.")

        if len({
            pair["match"].strip().lower()
            for pair in matching_pairs
        }) != 5:
            raise ValueError("Matching meanings must be unique.")

        fill_blanks = challenge_data.get("fill_blanks")

        if not isinstance(fill_blanks, list) or len(fill_blanks) != 4:
            raise ValueError("Invalid fill-in-the-blanks questions.")

        for item in fill_blanks:

            if not isinstance(item, dict):
                raise ValueError("Invalid fill-in-the-blanks format.")

            for field in ["sentence", "answer", "explanation"]:

                if not isinstance(item.get(field), str) or not item[field].strip():
                    raise ValueError(f"Missing blank field: {field}")

        ordering = challenge_data.get("ordering")

        if not isinstance(ordering, dict):
            raise ValueError("Invalid ordering structure.")

        steps = ordering.get("steps")

        if not isinstance(steps, list) or not 4 <= len(steps) <= 6:
            raise ValueError("Ordering requires 4 to 6 steps.")

        if not all(
            isinstance(step, str) and step.strip()
            for step in steps
        ):
            raise ValueError("Invalid ordering steps.")

        if len(set(steps)) != len(steps):
            raise ValueError("Ordering steps must be unique.")

        if not isinstance(ordering.get("instruction"), str):
            raise ValueError("Missing ordering instruction.")

        return jsonify({
            "status": "success",
            "topic": topic,
            "challenge_data": challenge_data
        })

    except Exception as error:

        print("Challenge generation failed:", type(error).__name__, str(error))

        return jsonify({
            "error": "Unable to generate challenges. Please try again."
        }), 502


# -----------------------------------------
# PERSONAL LEARNING PATH
# -----------------------------------------

@app.route("/api/learning-path", methods=["POST"])
def generate_learning_path():

    data = request.get_json(silent=True) or {}

    topic = data.get("topic", "")
    language = data.get("language", "both")

    if not isinstance(topic, str):
        topic = ""

    if not isinstance(language, str):
        language = "both"

    topic = topic.strip()
    language = language.lower()

    if not topic:
        return jsonify({"error": "Please enter a topic."}), 400

    if len(topic) > 300:
        return jsonify({"error": "Topic is too long."}), 400

    if language not in ["english", "telugu", "both"]:
        language = "both"

    try:

        client = get_gemini_client()

        prompt = f"""
You are MEMORA AI, an expert personal learning path designer.

Create a structured learning roadmap for:

TOPIC: {topic}

LANGUAGE: {language}

Return ONLY valid JSON.
Do not use Markdown code fences.
Do not include explanations outside JSON.

REQUIRED JSON STRUCTURE:

{{
    "topic": "{topic}",
    "daily_goal": "A short daily learning goal",
    "stages": [
        {{
            "id": "beginner",
            "name": "Beginner",
            "name_te": "ప్రారంభ స్థాయి",
            "description": "Basic concepts introduction",
            "topics": [
                {{
                    "id": "beginner-1",
                    "title": "Topic title",
                    "title_te": "Telugu topic title",
                    "description": "Simple explanation",
                    "description_te": "Simple Telugu explanation",
                    "duration": "20 minutes"
                }}
            ]
        }},
        {{
            "id": "intermediate",
            "name": "Intermediate",
            "name_te": "మధ్యస్థ స్థాయి",
            "description": "Build deeper understanding",
            "topics": [
                {{
                    "id": "intermediate-1",
                    "title": "Topic title",
                    "title_te": "Telugu topic title",
                    "description": "Simple explanation",
                    "description_te": "Simple Telugu explanation",
                    "duration": "25 minutes"
                }}
            ]
        }},
        {{
            "id": "advanced",
            "name": "Advanced",
            "name_te": "ఉన్నత స్థాయి",
            "description": "Advanced concepts and applications",
            "topics": [
                {{
                    "id": "advanced-1",
                    "title": "Topic title",
                    "title_te": "Telugu topic title",
                    "description": "Simple explanation",
                    "description_te": "Simple Telugu explanation",
                    "duration": "30 minutes"
                }}
            ]
        }}
    ]
}}

STRICT RULES:

1. Generate exactly 3 stages in this order:
   Beginner, Intermediate, Advanced.
2. Generate exactly 3 topics in each stage.
3. Every topic must have a unique ID.
4. Arrange topics in a logical learning order.
5. Beginner topics require no prior knowledge.
6. Intermediate topics build on beginner concepts.
7. Advanced topics build on previous stages.
8. Keep explanations short and student-friendly.
9. Provide both English and Telugu explanations.
10. Provide realistic learning durations.
11. Make the roadmap specific to the requested topic.
12. Do not repeat topics.
13. Never invent facts.
14. Return valid JSON only.
"""

        response = generate_with_retry(client, prompt)

        if not response.text:
            raise ValueError("Gemini returned an empty response.")

        path_data = clean_json_response(response.text)

        stages = path_data.get("stages")

        if not isinstance(stages, list) or len(stages) != 3:
            raise ValueError("Invalid learning path stages.")

        expected_stages = ["beginner", "intermediate", "advanced"]
        all_topic_ids = []

        for index, stage in enumerate(stages):

            if not isinstance(stage, dict):
                raise ValueError("Invalid stage format.")

            if stage.get("id") != expected_stages[index]:
                raise ValueError("Learning stages are not in the correct order.")

            topics = stage.get("topics")

            if not isinstance(topics, list) or len(topics) != 3:
                raise ValueError("Each stage must contain 3 topics.")

            for item in topics:

                if not isinstance(item, dict):
                    raise ValueError("Invalid topic format.")

                required_fields = [
                    "id",
                    "title",
                    "title_te",
                    "description",
                    "description_te",
                    "duration"
                ]

                for field in required_fields:

                    value = item.get(field)

                    if not isinstance(value, str) or not value.strip():
                        raise ValueError(
                            f"Missing or invalid topic field: {field}"
                        )

                all_topic_ids.append(item["id"])

        if len(all_topic_ids) != len(set(all_topic_ids)):
            raise ValueError("Duplicate topic IDs.")

        return jsonify({
            "status": "success",
            "topic": topic,
            "learning_path": path_data
        })

    except Exception as error:

        print(
            "Learning path generation failed:",
            type(error).__name__,
            str(error)
        )

        return jsonify({
            "error": "Unable to generate your learning path. Please try again."
        }), 502


# -----------------------------------------
# VIDEO LEARNING STUDIO
# -----------------------------------------

@app.route("/api/video-lesson", methods=["POST"])
def generate_video_lesson():

    data = request.get_json(silent=True) or {}

    topic = data.get("topic", "")
    language = data.get("language", "both")

    if not isinstance(topic, str):
        topic = ""
    if not isinstance(language, str):
        language = "both"

    topic = topic.strip()
    language = language.lower()

    if not topic:
        return jsonify({"error": "Please enter a topic."}), 400

    if len(topic) > 300:
        return jsonify({"error": "Topic is too long."}), 400

    if language not in ["english", "telugu", "both"]:
        language = "both"

    try:
        client = get_gemini_client()

        prompt = f"""
You are MEMORA AI's Video Lesson Script Designer.

Create a structured 5-scene educational video lesson for:
TOPIC: {topic}
LANGUAGE: {language}

Return ONLY valid JSON. Do not use Markdown code fences.

{{
    "title": "Video title",
    "title_te": "Telugu video title",
    "duration": "3 min",
    "scenes": [
        {{
            "id": 1,
            "heading": "Scene heading",
            "heading_te": "Telugu heading",
            "visual_emoji": "🎬",
            "narration_en": "Clear 2-3 sentence English voiceover script",
            "narration_te": "Clear 2-3 sentence Telugu voiceover script",
            "key_point": "One short takeaway"
        }}
    ],
    "quick_quiz": {{
        "question": "One quick check question",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "answer": "Option A",
        "explanation": "Short explanation"
    }}
}}

RULES:
1. Create exactly 5 scenes: Intro, Core Concept, How It Works, Real-life Example, Summary.
2. Keep narration natural and suitable for speaking aloud.
3. Provide both English and Telugu headings and narrations.
4. Ensure quick_quiz.answer matches one of the 4 options.
5. Return valid JSON only.
"""

        response = generate_with_retry(client, prompt)

        if not response.text:
            raise ValueError("Gemini returned an empty response.")

        video_data = clean_json_response(response.text)

        if not isinstance(video_data, dict):
            raise ValueError("Invalid video lesson JSON.")

        scenes = video_data.get("scenes")

        if not isinstance(scenes, list) or len(scenes) < 3:
            raise ValueError("Invalid video scenes.")

        return jsonify({
            "status": "success",
            "topic": topic,
            "video_lesson": video_data
        })

    except Exception as error:
        print("Video lesson generation failed:", type(error).__name__, str(error))
        return jsonify({
            "error": "Unable to generate video lesson. Please try again."
        }), 502


# -----------------------------------------
# RUN SERVER
# -----------------------------------------

if __name__ == "__main__":

    app.run(
        debug=True,
        port=5000
    )