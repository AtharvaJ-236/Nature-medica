from flask import Flask, jsonify, request, render_template
from flask_cors import CORS
import mysql.connector
from werkzeug.security import generate_password_hash, check_password_hash
from itsdangerous import URLSafeTimedSerializer
import os
from dotenv import load_dotenv
import re
import json
import requests
from groq import Groq

# ================= LOAD ENV =================
load_dotenv()
# ================= DATABASE FUNCTION =================
def get_db_connection():
    return mysql.connector.connect(
        host=os.getenv("DB_HOST"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME")
    )
# ================= APP SETUP =================
app = Flask(__name__)
CORS(app, origins=["http://localhost:3000"])

app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "supersecretkey")
serializer = URLSafeTimedSerializer(app.config["SECRET_KEY"])

# ================= API KEYS =================
PLANTNET_API_KEY = os.getenv("PLANTNET_API_KEY")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

print("PlantNet Key Loaded:", bool(PLANTNET_API_KEY))
print("Groq Key Loaded:", bool(GROQ_API_KEY))

# ================= PLANT SCANNER =================
@app.route("/api/scan-plant", methods=["POST"])
def scan_plant():
    try:
        if not PLANTNET_API_KEY:
            return jsonify({"error": "PlantNet API key not loaded"}), 500

        if "image" not in request.files:
            return jsonify({"error": "No image uploaded"}), 400

        image = request.files["image"]

        if image.filename == "":
            return jsonify({"error": "Empty file"}), 400

        # ✅ Correct endpoint (all plants)
        url = f"https://my-api.plantnet.org/v2/identify/all?api-key={PLANTNET_API_KEY}"

        files = {
            "images": (image.filename, image.stream, image.mimetype)
        }

        response = requests.post(url, files=files)

        print("PlantNet Status:", response.status_code)

        if response.status_code != 200:
            return jsonify({
                "error": "PlantNet API failed",
                "details": response.text
            }), 500

        result = response.json()

        if not result.get("results"):
            return jsonify({"error": "Plant not identified"}), 404

        matches = []

        for match in result["results"][:3]:
            species = match.get("species", {})
            score = round(match.get("score", 0) * 100, 2)

            common_names = species.get("commonNames", [])
            common_name = common_names[0] if common_names else "Unknown"

            botanical_name = species.get(
                "scientificNameWithoutAuthor",
                species.get("scientificName", "Unknown")
            )

            family = species.get("family", {}).get("scientificName", "Unknown")

            matches.append({
                "common_name": common_name,
                "botanical_name": botanical_name,
                "family": family,
                "confidence": score
            })

        return jsonify({
            "top_matches": matches,
            "remaining_requests": result.get("remainingIdentificationRequests", "Unknown")
        })

    except Exception as e:
        print("Scan Error:", str(e))
        return jsonify({"error": str(e)}), 500
    
# ================= PLANTS =================
@app.route("/plants", methods=["GET"])
def get_plants():
    db = None
    cursor = None
    try:
        db = get_db_connection()
        cursor = db.cursor(dictionary=True)

        cursor.execute("""
            SELECT id, common_name, botanical_name, description, benefits, image_path, model_path 
            FROM plants
        """)
        plants = cursor.fetchall()

        return jsonify(plants)

    except Exception as e:
        return jsonify({"error": str(e)}), 500

    finally:
        if cursor:
            cursor.close()
        if db and db.is_connected():
            db.close()

@app.route("/plant/<int:plant_id>", methods=["GET"])
def get_plant(plant_id):
    db = None
    cursor = None
    try:
        db = get_db_connection()
        cursor = db.cursor(dictionary=True)

        cursor.execute("SELECT * FROM plants WHERE id=%s", (plant_id,))
        plant = cursor.fetchone()

        if not plant:
            return jsonify({"error": "Plant not found"}), 404

        return jsonify(plant)

    except Exception as e:
        return jsonify({"error": str(e)}), 500

    finally:
        if cursor:
            cursor.close()
        if db and db.is_connected():
            db.close()


# ================= AUTH =================
def is_valid_email(email):
    return re.match(r"^[\w\.-]+@[\w\.-]+\.\w+$", email)


# ================= REGISTER API =================
@app.route("/api/register", methods=["POST"])
def register():
    db = None
    cursor = None

    try:
        # -------- GET JSON DATA --------
        data = request.get_json()

        print("==== REGISTER DEBUG ====")
        print("Received Data:", data)
        print("========================")

        # -------- CHECK IF JSON EXISTS --------
        if not data:
            return jsonify({"message": "No JSON data received"}), 400

        # -------- EXTRACT FIELDS SAFELY --------
        name = data.get("name", "").strip()
        email = data.get("email", "").strip()
        password = data.get("password", "").strip()

        # -------- VALIDATIONS --------
        if not name:
            return jsonify({"message": "Name is required"}), 400

        if not re.match(r"^[A-Za-z\s]+$", name):
            return jsonify({"message": "Name must contain only letters"}), 400

        if not email:
            return jsonify({"message": "Email is required"}), 400

        if not is_valid_email(email):
            return jsonify({"message": "Invalid email format"}), 400

        if not password:
            return jsonify({"message": "Password is required"}), 400

        if len(password) < 6 or len(password) > 12:
            return jsonify({"message": "Password must be 6-12 characters"}), 400

        # -------- CONNECT DATABASE --------
        db = get_db_connection()
        cursor = db.cursor(dictionary=True)

        # -------- CHECK IF EMAIL EXISTS --------
        cursor.execute("SELECT id FROM users WHERE email=%s", (email,))
        existing_user = cursor.fetchone()

        if existing_user:
            return jsonify({"message": "Email already exists"}), 409

        # -------- HASH PASSWORD --------
        hashed_password = generate_password_hash(password)

        # -------- INSERT USER --------
        cursor.execute(
            "INSERT INTO users (name, email, password) VALUES (%s, %s, %s)",
            (name, email, hashed_password)
        )
        db.commit()

        print("User registered successfully:", email)

        return jsonify({
            "message": "User registered successfully"
        }), 201

    except Exception as e:
        print("REGISTER ERROR:", str(e))
        return jsonify({"error": str(e)}), 500

    finally:
        if cursor:
            cursor.close()
        if db and db.is_connected():
            db.close()

@app.route("/api/login", methods=["POST"])
def login():
    db = None
    cursor = None
    try:
        data = request.json

        if not data.get("email") or not data.get("password"):
            return jsonify({"message": "Email and password required"}), 400

        db = get_db_connection()
        cursor = db.cursor(dictionary=True)

        cursor.execute("SELECT * FROM users WHERE email=%s", (data["email"],))
        user = cursor.fetchone()

        if not user or not check_password_hash(user["password"], data["password"]):
            return jsonify({"message": "Invalid credentials"}), 401

        return jsonify({
            "message": "Login successful",
            "user": {
                "name": user["name"],
                "email": user["email"]
            }
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

    finally:
        if cursor:
            cursor.close()
        if db and db.is_connected():
            db.close()

# ================= ARTICLES =================
@app.route("/articles", methods=["GET"])
def get_articles():
    with open("articles.json", "r", encoding="utf-8") as f:
        return jsonify(json.load(f))


# ================= CHATBOT =================
groq_client = Groq(api_key=GROQ_API_KEY)

@app.route("/naturemedica-bot", methods=["POST"])
def naturemedica_bot():
    user_message = request.json.get("message")

    if not user_message:
        return jsonify({"error": "No message provided"}), 400

    system_prompt = """
You are an expert assistant in natural remedies, herbal medicine, and plant-based wellness.

Rules:
- Only answer about herbs, plants, wellness, natural remedies.
- If unrelated, say:
"Sorry, I can only provide guidance on natural remedies and herbal medicine."
- Use Markdown.
"""

    try:
        response = groq_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_message}
            ]
        )

        reply = response.choices[0].message.content

        return jsonify({"reply": reply})

    except Exception as e:
        print("Groq Error:", str(e))
        return jsonify({"error": str(e)}), 500
        
# ================= PLANT OF THE DAY =================
@app.route("/api/plant-of-the-day", methods=["GET"])
def plant_of_the_day():
    try:
        db = get_db_connection()
        cursor = db.cursor(dictionary=True)

        cursor.execute("SELECT COUNT(*) as total FROM plants")
        total = cursor.fetchone()["total"]

        if total == 0:
            return jsonify({"error": "No plants found"}), 404

        import datetime
        index = datetime.datetime.now().day % total

        cursor.execute("SELECT * FROM plants LIMIT 1 OFFSET %s", (index,))
        plant = cursor.fetchone()

        return jsonify(plant)

    except Exception as e:
        return jsonify({"error": str(e)}), 500

    finally:
        if db.is_connected():
            cursor.close()
            db.close()

# ================= DOSHA QUESTIONS =================

dosha_questions = [
    {
        "id": 1,
        "question": "How is your body frame?",
        "options": {
            "A": {"text": "Thin, difficulty gaining weight", "dosha": "Vata"},
            "B": {"text": "Medium, muscular", "dosha": "Pitta"},
            "C": {"text": "Large, solid, gain weight easily", "dosha": "Kapha"}
        }
    },
    {
        "id": 2,
        "question": "How is your skin?",
        "options": {
            "A": {"text": "Dry and rough", "dosha": "Vata"},
            "B": {"text": "Warm, oily, sensitive", "dosha": "Pitta"},
            "C": {"text": "Soft, smooth, thick", "dosha": "Kapha"}
        }
    },
    {
        "id": 3,
        "question": "How is your appetite?",
        "options": {
            "A": {"text": "Irregular", "dosha": "Vata"},
            "B": {"text": "Strong hunger", "dosha": "Pitta"},
            "C": {"text": "Slow but steady", "dosha": "Kapha"}
        }
    },
    {
        "id": 4,
        "question": "How is your sleep?",
        "options": {
            "A": {"text": "Light, disturbed", "dosha": "Vata"},
            "B": {"text": "Moderate", "dosha": "Pitta"},
            "C": {"text": "Deep and long", "dosha": "Kapha"}
        }
    },
    {
        "id": 5,
        "question": "How do you react to stress?",
        "options": {
            "A": {"text": "Anxious", "dosha": "Vata"},
            "B": {"text": "Angry", "dosha": "Pitta"},
            "C": {"text": "Calm but withdrawn", "dosha": "Kapha"}
        }
    },
    {
        "id": 6,
        "question": "Your energy level?",
        "options": {
            "A": {"text": "Comes in bursts", "dosha": "Vata"},
            "B": {"text": "Strong and intense", "dosha": "Pitta"},
            "C": {"text": "Slow but steady", "dosha": "Kapha"}
        }
    },
    {
        "id": 7,
        "question": "Your digestion?",
        "options": {
            "A": {"text": "Gas, bloating", "dosha": "Vata"},
            "B": {"text": "Acidity", "dosha": "Pitta"},
            "C": {"text": "Slow digestion", "dosha": "Kapha"}
        }
    },
    {
        "id": 8,
        "question": "How do you talk?",
        "options": {
            "A": {"text": "Fast and enthusiastic", "dosha": "Vata"},
            "B": {"text": "Sharp and precise", "dosha": "Pitta"},
            "C": {"text": "Slow and calm", "dosha": "Kapha"}
        }
    },
    {
        "id": 9,
        "question": "Weather preference?",
        "options": {
            "A": {"text": "Warm weather", "dosha": "Vata"},
            "B": {"text": "Cool weather", "dosha": "Pitta"},
            "C": {"text": "Dry weather", "dosha": "Kapha"}
        }
    },
    {
        "id": 10,
        "question": "Memory type?",
        "options": {
            "A": {"text": "Quick learn, quick forget", "dosha": "Vata"},
            "B": {"text": "Sharp memory", "dosha": "Pitta"},
            "C": {"text": "Slow learn, long memory", "dosha": "Kapha"}
        }
    }
]

# ================= DOSHA DESCRIPTIONS =================

dosha_info = {
    "Vata": {
        "title": "Vata (Air + Space Element)",
        "overview": "Vata is the energy of movement and communication. It governs breathing, circulation, nerve impulses, and creativity. When balanced, Vata brings enthusiasm and flexibility. When imbalanced, it can cause anxiety, dryness, and restlessness.",

        "physical_traits": [
            "Thin body frame",
            "Dry skin and hair",
            "Cold hands and feet",
            "Irregular appetite and digestion"
        ],

        "emotional_traits": [
            "Creative and imaginative",
            "Quick thinker",
            "Enthusiastic but easily overwhelmed",
            "Prone to worry and anxiety"
        ],

        "imbalances": [
            "Insomnia",
            "Constipation",
            "Joint pain",
            "Anxiety and fear"
        ],

        "diet": {
            "recommended": [
                "Warm cooked foods",
                "Healthy oils (ghee, sesame oil)",
                "Sweet, sour, and salty tastes",
                "Regular meal timings"
            ],
            "avoid": [
                "Cold drinks",
                "Raw foods in excess",
                "Dry snacks",
                "Skipping meals"
            ]
        },

        "lifestyle": [
            "Maintain daily routine",
            "Practice meditation",
            "Gentle yoga",
            "Adequate rest"
        ],

        "herbs": [
            "Ashwagandha",
            "Ginger",
            "Licorice",
            "Bala"
        ]
    },

    "Pitta": {
        "title": "Pitta (Fire + Water Element)",
        "overview": "Pitta represents transformation and metabolism. It controls digestion, body temperature, and intelligence. Balanced Pitta gives leadership and sharp intellect. Imbalance may lead to anger, acidity, and inflammation.",

        "physical_traits": [
            "Medium body build",
            "Warm body temperature",
            "Sensitive or oily skin",
            "Strong digestion and appetite"
        ],

        "emotional_traits": [
            "Ambitious and confident",
            "Natural leader",
            "Focused and sharp-minded",
            "Prone to irritability"
        ],

        "imbalances": [
            "Acidity",
            "Skin rashes",
            "Excessive anger",
            "Burning sensations"
        ],

        "diet": {
            "recommended": [
                "Cooling foods",
                "Sweet, bitter, and astringent tastes",
                "Fresh fruits",
                "Coconut water"
            ],
            "avoid": [
                "Very spicy foods",
                "Excess salt",
                "Alcohol",
                "Fried food"
            ]
        },

        "lifestyle": [
            "Avoid excessive heat",
            "Practice calming activities",
            "Spend time in nature",
            "Maintain work-life balance"
        ],

        "herbs": [
            "Aloe Vera",
            "Brahmi",
            "Neem",
            "Shatavari"
        ]
    },

    "Kapha": {
        "title": "Kapha (Earth + Water Element)",
        "overview": "Kapha provides structure and stability. It governs immunity, strength, and lubrication in the body. Balanced Kapha gives calmness and endurance. Imbalance may cause weight gain, sluggishness, and congestion.",

        "physical_traits": [
            "Strong, sturdy body",
            "Smooth and oily skin",
            "Slow digestion",
            "Tendency to gain weight easily"
        ],

        "emotional_traits": [
            "Calm and patient",
            "Loyal and compassionate",
            "Emotionally stable",
            "Can become attached or resistant to change"
        ],

        "imbalances": [
            "Weight gain",
            "Water retention",
            "Sinus congestion",
            "Lethargy"
        ],

        "diet": {
            "recommended": [
                "Light and warm foods",
                "Spicy and pungent tastes",
                "Green vegetables",
                "Herbal teas"
            ],
            "avoid": [
                "Heavy dairy products",
                "Cold foods",
                "Sugary foods",
                "Overeating"
            ]
        },

        "lifestyle": [
            "Regular exercise",
            "Active lifestyle",
            "Early waking",
            "Avoid long daytime naps"
        ],

        "herbs": [
            "Turmeric",
            "Trikatu",
            "Tulsi",
            "Black Pepper"
        ]
    }
}

# ================= ROUTES =================

@app.route("/dosha-questions", methods=["GET"])
def get_questions():
    return jsonify(dosha_questions)


@app.route("/predict-dosha", methods=["POST"])
def predict_dosha():
    data = request.json
    answers = data.get("answers")

    scores = {"Vata": 0, "Pitta": 0, "Kapha": 0}

    for answer in answers:
        scores[answer] += 1

    total = sum(scores.values())

    probabilities = {
        dosha: round((score / total) * 100, 2)
        for dosha, score in scores.items()
    }

    dominant_dosha = max(probabilities, key=probabilities.get)

    return jsonify({
        "dominant_dosha": dominant_dosha,
        "probabilities": probabilities,
        "details": dosha_info[dominant_dosha]
    })

# ================= ADMIN LOGIN =================
@app.route("/api/admin/login", methods=["POST"])
def admin_login():
    data = request.get_json()

    email = data.get("email", "").strip()
    password = data.get("password", "").strip()

    admin_email = os.getenv("ADMIN_EMAIL")
    admin_password = os.getenv("ADMIN_PASSWORD")

    if email == admin_email and password == admin_password:
        return jsonify({
            "message": "Admin login successful",
            "role": "admin"
        }), 200

    return jsonify({"message": "Invalid admin credentials"}), 401

def is_admin_request(req):
    return req.headers.get("Admin-Auth") == os.getenv("ADMIN_PASSWORD")

@app.route("/api/admin/add-plant", methods=["POST"])
def add_plant():
    if not is_admin_request(request):
        return jsonify({"error": "Unauthorized"}), 403

    data = request.get_json()

    db = get_db_connection()
    cursor = db.cursor()

    cursor.execute("""
        INSERT INTO plants (common_name, botanical_name, description, benefits, image_path, model_path)
        VALUES (%s,%s,%s,%s,%s,%s)
    """, (
        data["common_name"],
        data["botanical_name"],
        data["description"],
        data["benefits"],
        data.get("image_path"),
        data.get("model_path")
    ))

    db.commit()
    cursor.close()
    db.close()

    return jsonify({"message": "Plant added successfully"})

@app.route("/api/admin/edit-plant/<int:id>", methods=["PUT"])
def edit_plant(id):
    if not is_admin_request(request):
        return jsonify({"error": "Unauthorized"}), 403

    data = request.get_json()

    db = get_db_connection()
    cursor = db.cursor()

    cursor.execute("""
        UPDATE plants
        SET common_name=%s, botanical_name=%s, description=%s, benefits=%s
        WHERE id=%s
    """, (
        data["common_name"],
        data["botanical_name"],
        data["description"],
        data["benefits"],
        id
    ))

    db.commit()
    cursor.close()
    db.close()

    return jsonify({"message": "Plant updated successfully"})

@app.route("/api/admin/dashboard", methods=["GET"])
def admin_dashboard():
    try:
        if not is_admin_request(request):
            return jsonify({"error": "Unauthorized"}), 403

        db = get_db_connection()
        cursor = db.cursor(dictionary=True)

        # Total users
        cursor.execute("SELECT COUNT(*) as total_users FROM users")
        total_users = cursor.fetchone()["total_users"]

        # Currently logged-in users
        cursor.execute("SELECT COUNT(*) as currently_logged_in FROM users WHERE is_logged_in=1")
        currently_logged_in = cursor.fetchone()["currently_logged_in"]

        # Users who visited plant profiles
        cursor.execute("SELECT COUNT(DISTINCT user_id) as visited_profiles FROM user_plant_visits")
        visited_profiles = cursor.fetchone()["visited_profiles"]

        cursor.close()
        db.close()

        return jsonify({
            "total_users": total_users,
            "currently_logged_in": currently_logged_in,
            "visited_profiles": visited_profiles
        })
    except Exception as e:
        print("ERROR in /api/admin/dashboard:", e)
        return jsonify({"error": str(e)}), 500

@app.route("/api/admin/plants", methods=["GET"])
def admin_get_plants():
    if not is_admin_request(request):
        return jsonify({"error": "Unauthorized"}), 403

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute("SELECT * FROM plants")
    plants = cursor.fetchall()

    cursor.close()
    db.close()

    return jsonify(plants)

# Add Plant
@app.route("/api/admin/plants", methods=["POST"])
def admin_add_plant():
    if not is_admin_request(request):
        return jsonify({"error": "Unauthorized"}), 403

    data = request.get_json()
    db = get_db_connection()
    cursor = db.cursor()

    cursor.execute("""
        INSERT INTO plants (common_name, botanical_name, description, benefits, image_path, model_path)
        VALUES (%s,%s,%s,%s,%s,%s)
    """, (
        data["common_name"],
        data["botanical_name"],
        data["description"],
        data["benefits"],
        data.get("image_path"),
        data.get("model_path")
    ))

    db.commit()
    cursor.close()
    db.close()
    return jsonify({"message": "Plant added successfully"})

# Edit Plant
@app.route("/api/admin/plants/<int:id>", methods=["PUT"])
def admin_edit_plant(id):
    if not is_admin_request(request):
        return jsonify({"error": "Unauthorized"}), 403

    data = request.get_json()
    db = get_db_connection()
    cursor = db.cursor()

    cursor.execute("""
        UPDATE plants
        SET common_name=%s, botanical_name=%s, description=%s, benefits=%s, image_path=%s
        WHERE id=%s
    """, (
        data["common_name"],
        data["botanical_name"],
        data["description"],
        data["benefits"],
        data.get("image_path"),
        id
    ))

    db.commit()
    cursor.close()
    db.close()
    return jsonify({"message": "Plant updated successfully"})

# ================= ADMIN ANALYTICS =================
@app.route("/api/admin/analytics", methods=["GET"])
def admin_analytics():
    if not is_admin_request(request):
        return jsonify({"error": "Unauthorized"}), 403

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute("SELECT COUNT(*) AS total_users FROM users")
    total_users = cursor.fetchone()["total_users"]

    cursor.close()
    db.close()

    return jsonify({
        "registered_users": total_users
    }), 200

# ================= RUN =================
if __name__ == "__main__":
    app.run(debug=True, port=5000)