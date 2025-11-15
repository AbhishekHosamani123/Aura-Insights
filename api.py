from flask import Flask, request, jsonify, send_file, render_template
from flask_cors import CORS
import re
from io import BytesIO
import os

# nltk.download('stopwords')
from nltk.corpus import stopwords
from nltk.stem.porter import PorterStemmer
import matplotlib.pyplot as plt
import pandas as pd
import pickle
import base64

STOPWORDS = set(stopwords.words("english"))

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Get the directory where this script is located
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, "Models")


@app.route("/test", methods=["GET"])
def test():
    return "Test request received successfully. Service is running."


@app.route("/", methods=["GET", "POST"])
def home():
    return render_template("index.html")


@app.route("/index", methods=["GET", "POST"])
def index():
    return render_template("index.html")


@app.route("/dashboard", methods=["GET", "POST"])
def dashboard():
    return render_template("dashboard.html")


@app.route("/dashboard/stats", methods=["GET"])
def dashboard_stats():
    """Get dashboard statistics from processed data"""
    try:
        # Try to read the latest predictions file
        predictions_path = os.path.join(BASE_DIR, "Data", "Predictions.csv")
        
        if not os.path.exists(predictions_path):
            return jsonify({
                "total_reviews": 0,
                "positive_count": 0,
                "negative_count": 0,
                "positive_percent": 0,
                "negative_percent": 0,
                "neutral_percent": 0,
                "message": "No data available. Please upload and process a file first."
            })
        
        # Read predictions CSV
        df = pd.read_csv(predictions_path)
        
        # Calculate statistics
        total_reviews = len(df)
        
        if "Predicted sentiment" in df.columns:
            sentiment_counts = df["Predicted sentiment"].value_counts()
            positive_count = sentiment_counts.get("Positive", 0)
            negative_count = sentiment_counts.get("Negative", 0)
        else:
            positive_count = 0
            negative_count = 0
        
        positive_percent = (positive_count / total_reviews * 100) if total_reviews > 0 else 0
        negative_percent = (negative_count / total_reviews * 100) if total_reviews > 0 else 0
        neutral_percent = 0  # Model only predicts Positive/Negative
        
        # Get recent reviews (last 5)
        recent_reviews = []
        if "Sentence" in df.columns and "Predicted sentiment" in df.columns:
            for idx, row in df.tail(5).iterrows():
                recent_reviews.append({
                    "text": str(row["Sentence"])[:100] + "..." if len(str(row["Sentence"])) > 100 else str(row["Sentence"]),
                    "sentiment": row["Predicted sentiment"],
                    "id": int(idx)
                })
        
        return jsonify({
            "total_reviews": int(total_reviews),
            "positive_count": int(positive_count),
            "negative_count": int(negative_count),
            "positive_percent": round(positive_percent, 1),
            "negative_percent": round(negative_percent, 1),
            "neutral_percent": round(neutral_percent, 1),
            "recent_reviews": recent_reviews
        })
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/predict", methods=["POST"])
def predict():
    # Select the predictor to be loaded from Models folder
    predictor_path = os.path.join(MODELS_DIR, "model_xgb.pkl")
    scaler_path = os.path.join(MODELS_DIR, "scaler.pkl")
    cv_path = os.path.join(MODELS_DIR, "countVectorizer.pkl")
    
    predictor = pickle.load(open(predictor_path, "rb"))
    scaler = pickle.load(open(scaler_path, "rb"))
    cv = pickle.load(open(cv_path, "rb"))
    try:
        # Check if the request contains a file (for bulk prediction) or text input
        if "file" in request.files:
            # Bulk prediction from CSV file
            file = request.files["file"]
            data = pd.read_csv(file)

            predictions, graph = bulk_prediction(predictor, scaler, cv, data)

            response = send_file(
                predictions,
                mimetype="text/csv",
                as_attachment=True,
                download_name="Predictions.csv",
            )

            response.headers["X-Graph-Exists"] = "true"

            response.headers["X-Graph-Data"] = base64.b64encode(
                graph.getbuffer()
            ).decode("ascii")

            return response

        elif request.json and "text" in request.json:
            # Single string prediction
            text_input = request.json["text"]
            predicted_sentiment, confidence = single_prediction_with_confidence(predictor, scaler, cv, text_input)

            return jsonify({"prediction": predicted_sentiment, "confidence": confidence})
        else:
            return jsonify({"error": "Invalid request. Please provide either a file or text in JSON format."})

    except Exception as e:
        return jsonify({"error": str(e)})


def single_prediction(predictor, scaler, cv, text_input):
    corpus = []
    stemmer = PorterStemmer()
    review = re.sub("[^a-zA-Z]", " ", text_input)
    review = review.lower().split()
    review = [stemmer.stem(word) for word in review if not word in STOPWORDS]
    review = " ".join(review)
    corpus.append(review)
    X_prediction = cv.transform(corpus).toarray()
    X_prediction_scl = scaler.transform(X_prediction)
    y_predictions = predictor.predict_proba(X_prediction_scl)
    y_predictions = y_predictions.argmax(axis=1)[0]

    return "Positive" if y_predictions == 1 else "Negative"


def single_prediction_with_confidence(predictor, scaler, cv, text_input):
    corpus = []
    stemmer = PorterStemmer()
    review = re.sub("[^a-zA-Z]", " ", text_input)
    review = review.lower().split()
    review = [stemmer.stem(word) for word in review if not word in STOPWORDS]
    review = " ".join(review)
    corpus.append(review)
    X_prediction = cv.transform(corpus).toarray()
    X_prediction_scl = scaler.transform(X_prediction)
    y_proba = predictor.predict_proba(X_prediction_scl)[0]
    y_predictions = y_proba.argmax()
    confidence = float(y_proba[y_predictions])
    sentiment = "Positive" if y_predictions == 1 else "Negative"
    
    return sentiment, confidence


def bulk_prediction(predictor, scaler, cv, data):
    corpus = []
    stemmer = PorterStemmer()
    for i in range(0, data.shape[0]):
        review = re.sub("[^a-zA-Z]", " ", data.iloc[i]["Sentence"])
        review = review.lower().split()
        review = [stemmer.stem(word) for word in review if not word in STOPWORDS]
        review = " ".join(review)
        corpus.append(review)

    X_prediction = cv.transform(corpus).toarray()
    X_prediction_scl = scaler.transform(X_prediction)
    y_predictions = predictor.predict_proba(X_prediction_scl)
    y_predictions = y_predictions.argmax(axis=1)
    y_predictions = list(map(sentiment_mapping, y_predictions))

    data["Predicted sentiment"] = y_predictions
    predictions_csv = BytesIO()

    data.to_csv(predictions_csv, index=False)
    predictions_csv.seek(0)
    
    # Also save to Data folder for dashboard stats
    predictions_file_path = os.path.join(BASE_DIR, "Data", "Predictions.csv")
    data.to_csv(predictions_file_path, index=False)

    graph = get_distribution_graph(data)

    return predictions_csv, graph


def get_distribution_graph(data):
    fig = plt.figure(figsize=(5, 5))
    colors = ("green", "red")
    wp = {"linewidth": 1, "edgecolor": "black"}
    tags = data["Predicted sentiment"].value_counts()
    explode = (0.01, 0.01)

    tags.plot(
        kind="pie",
        autopct="%1.1f%%",
        shadow=True,
        colors=colors,
        startangle=90,
        wedgeprops=wp,
        explode=explode,
        title="Sentiment Distribution",
        xlabel="",
        ylabel="",
    )

    graph = BytesIO()
    plt.savefig(graph, format="png")
    plt.close()

    return graph


def sentiment_mapping(x):
    if x == 1:
        return "Positive"
    else:
        return "Negative"


if __name__ == "__main__":
    app.run(port=5000, debug=True)
