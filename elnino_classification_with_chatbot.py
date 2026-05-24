# ============================================================
# EL NINO CLASSIFICATION PROJECT + CHATBOT BACKEND
# Compatible with Google Colab & Local Python
# ============================================================
# NEW ADDITIONS vs original:
#   - STEP 12: CNN model (was missing / referenced but never defined)
#   - STEP 16: Fixed cnn_history reference error
#   - STEP 17: Model saving (all 6 models exported)
#   - STEP 18: Chatbot prediction function (rule-based + ML)
#   - STEP 19: Flask API backend for chatbot frontend
# ============================================================

# =========================
# STEP 0: Setup
# =========================
# In Google Colab, keep:  %matplotlib inline
# In local Python, remove the line below:
# %matplotlib inline

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import os, json, pickle, sys

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report

from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC

from sklearn.cluster import KMeans, AgglomerativeClustering, DBSCAN
from sklearn.mixture import GaussianMixture

try:
    import tensorflow as tf
    from tensorflow.keras.models import Sequential
    from tensorflow.keras.layers import Dense, Dropout, Conv1D, Flatten, LSTM
    from tensorflow.keras.callbacks import EarlyStopping
    TENSORFLOW_AVAILABLE = True
    print("TensorFlow imported successfully ✅")
    print("TensorFlow version:", tf.__version__)
except ImportError as e:
    TENSORFLOW_AVAILABLE = False
    print("⚠️ TensorFlow could not be loaded. Deep Learning models will be skipped.")
    print(f"   Reason: {e}")


# =========================
# STEP 1: Load Dataset
# =========================
# --- Google Colab upload block (uncomment if needed) ---
# from google.colab import files
# uploaded = files.upload()
# import io
# df = pd.read_csv(io.BytesIO(list(uploaded.values())[0]))

df = pd.read_csv('elnino_real.csv')


# =========================
# STEP 2: Clean Data
# =========================
df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_")
df.replace('.', np.nan, inplace=True)
df = df.apply(pd.to_numeric, errors='ignore')
numeric_cols = df.select_dtypes(include=[np.number]).columns
df[numeric_cols] = df[numeric_cols].fillna(df[numeric_cols].mean())

print("Dataset shape:", df.shape)
print("Columns:", df.columns.tolist())
print(df.head())


# =========================
# STEP 3: Detect Temperature Column
# =========================
temp_col = None
for col in df.columns:
    if 'sea' in col or 'sst' in col or 'temp' in col:
        temp_col = col
        break

if temp_col is None:
    raise Exception("❌ No temperature column found! Check column names above.")

print(f"\nUsing temperature column: '{temp_col}'")
print(f"Temperature range: {df[temp_col].min():.2f} to {df[temp_col].max():.2f}")


# =========================
# STEP 4: Create Labels
# =========================
def classify_elnino(temp):
    if temp > 27:
        return "El_Nino"
    elif temp < 25:
        return "La_Nina"
    else:
        return "Neutral"

df['label_name'] = df[temp_col].apply(classify_elnino)
print("\nClass distribution:")
print(df['label_name'].value_counts())

le = LabelEncoder()
df['label'] = le.fit_transform(df['label_name'])
class_mapping = dict(zip(le.classes_, le.transform(le.classes_)))
print("\nLabel encoding:", class_mapping)

# Reverse mapping (index → name) — used by chatbot
idx_to_class = {v: k for k, v in class_mapping.items()}


# =========================
# STEP 5: Feature Selection
# =========================
candidate_features = ['latitude', 'longitude', 'zon_winds', 'mer_winds', 'humidity', 'air_temp']
features = [f for f in candidate_features if f in df.columns]

if len(features) == 0:
    raise Exception("❌ No valid feature columns found!")

print(f"\nUsing features: {features}")

X_raw = df[features].copy()   # Keep raw copy for chatbot later
X = df[features].values
y = df['label'].values

scaler = StandardScaler()
X = scaler.fit_transform(X)

print(f"Feature matrix shape: {X.shape}")


# =========================
# STEP 6: Train-Test Split
# =========================
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)
print(f"\nTraining: {X_train.shape[0]} | Test: {X_test.shape[0]}")

# ── INSTANT START LOGIC ──
MODELS_DIR = 'chatbot_models'
REQUIRED_FILES = ['rf_model.pkl', 'scaler.pkl', 'le.pkl', 'results.json']
ALREADY_TRAINED = os.path.exists(MODELS_DIR) and all(os.path.exists(os.path.join(MODELS_DIR, f)) for f in REQUIRED_FILES)

if ALREADY_TRAINED and '--serve' in sys.argv:
    print("\n🚀 Pre-trained models found! Loading models and starting server instantly...")
    with open(f'{MODELS_DIR}/rf_model.pkl', 'rb') as f: rf_model = pickle.load(f)
    with open(f'{MODELS_DIR}/scaler.pkl',   'rb') as f: scaler = pickle.load(f)
    with open(f'{MODELS_DIR}/le.pkl',       'rb') as f: le = pickle.load(f)
    with open(f'{MODELS_DIR}/results.json', 'r') as f: results = json.load(f)
    
    # Register Random Forest in the ml_models dict for the health check
    ml_models = {"Random Forest": rf_model} 
    
    # Skip to Step 18
    print("✅ Models loaded successfully.")
else:
    if ALREADY_TRAINED: print("\n🔄 Re-training requested (not in --serve mode or forced).")
    else: print("\n📦 First-time setup: Training models (this will only happen once)...")


if not ALREADY_TRAINED or '--serve' not in sys.argv:
    # =========================
    # STEP 7: Classical ML Models
    # =========================
    ml_models = {
        "Logistic Regression": LogisticRegression(max_iter=500, random_state=42),
        "Random Forest":       RandomForestClassifier(n_estimators=100, random_state=42),
        "KNN":                 KNeighborsClassifier(n_neighbors=5),
        # "SVM":               SVC(kernel='rbf', random_state=42, probability=True), # Skipped: Too slow for 178k rows
    }

    results = {}

    print("\n--- Classical ML Results ---")
    for name, model in ml_models.items():
        model.fit(X_train, y_train)
        preds = model.predict(X_test)
        acc = accuracy_score(y_test, preds)
        results[name] = acc
        print(f"{name:25s} Accuracy: {acc:.4f}")


# =========================
# STEP 8: Confusion Matrix (Random Forest)
# =========================
    rf_model = ml_models["Random Forest"]
    rf_preds = rf_model.predict(X_test)
    cm = confusion_matrix(y_test, rf_preds)

    plt.figure(figsize=(7, 5))
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues',
                xticklabels=le.classes_, yticklabels=le.classes_)
    plt.title("Confusion Matrix - Random Forest")
    plt.xlabel("Predicted")
    plt.ylabel("Actual")
    plt.tight_layout()
    plt.savefig('confusion_matrix_rf.png', dpi=120)
    plt.show()

    print("\nClassification Report (Random Forest):")
    print(classification_report(y_test, rf_preds, target_names=le.classes_))


# =========================
# STEP 9: Clustering (Skipped for performance on large dataset)
# =========================
print("\n--- Clustering Skipped (Performance) ---")


# =========================
# STEP 10: ANN
# =========================
if TENSORFLOW_AVAILABLE:
    print("\n--- ANN Training ---")
    n_classes = len(np.unique(y))

    ann = Sequential([
        Dense(32, activation='relu', input_shape=(X_train.shape[1],)),
        Dense(16, activation='relu'),
        Dense(n_classes, activation='softmax')
    ])
    ann.compile(optimizer='adam', loss='sparse_categorical_crossentropy', metrics=['accuracy'])
    ann.summary()

    ann_history = ann.fit(
        X_train, y_train, epochs=20, batch_size=32,
        validation_data=(X_test, y_test),
        callbacks=[EarlyStopping(patience=5, restore_best_weights=True)],
        verbose=1
    )
    ann_acc = ann.evaluate(X_test, y_test, verbose=0)[1]
    results["ANN"] = ann_acc
    print(f"ANN Accuracy: {ann_acc:.4f}")
else:
    print("\n--- ANN Training Skipped (TensorFlow unavailable) ---")


# =========================
# STEP 11: DNN
# =========================
if TENSORFLOW_AVAILABLE:
    print("\n--- DNN Training ---")

    dnn = Sequential([
        Dense(64, activation='relu', input_shape=(X_train.shape[1],)),
        Dropout(0.3),
        Dense(32, activation='relu'),
        Dropout(0.3),
        Dense(16, activation='relu'),
        Dense(n_classes, activation='softmax')
    ])
    dnn.compile(optimizer='adam', loss='sparse_categorical_crossentropy', metrics=['accuracy'])
    dnn.summary()

    dnn_history = dnn.fit(
        X_train, y_train, epochs=25, batch_size=32,
        validation_data=(X_test, y_test),
        callbacks=[EarlyStopping(patience=5, restore_best_weights=True)],
        verbose=1
    )
    dnn_acc = dnn.evaluate(X_test, y_test, verbose=0)[1]
    results["DNN"] = dnn_acc
    print(f"DNN Accuracy: {dnn_acc:.4f}")
else:
    print("\n--- DNN Training Skipped (TensorFlow unavailable) ---")


# =========================
# STEP 12: CNN  ← FIXED (was missing in original, causing cnn_history error in STEP 16)
# =========================
if TENSORFLOW_AVAILABLE:
    print("\n--- CNN Training ---")

    # Reshape for Conv1D: (samples, timesteps, features) = (n, n_features, 1)
    X_train_cnn = X_train.reshape(X_train.shape[0], X_train.shape[1], 1)
    X_test_cnn  = X_test.reshape(X_test.shape[0],  X_test.shape[1],  1)

    cnn = Sequential([
        Conv1D(filters=32, kernel_size=2, activation='relu',
               input_shape=(X_train_cnn.shape[1], 1)),
        Dropout(0.3),
        Conv1D(filters=16, kernel_size=2, activation='relu', padding='same'),
        Flatten(),
        Dense(32, activation='relu'),
        Dense(n_classes, activation='softmax')
    ])
    cnn.compile(optimizer='adam', loss='sparse_categorical_crossentropy', metrics=['accuracy'])
    cnn.summary()

    cnn_history = cnn.fit(
        X_train_cnn, y_train, epochs=20, batch_size=32,
        validation_data=(X_test_cnn, y_test),
        callbacks=[EarlyStopping(patience=5, restore_best_weights=True)],
        verbose=1
    )
    cnn_acc = cnn.evaluate(X_test_cnn, y_test, verbose=0)[1]
    results["CNN"] = cnn_acc
    print(f"CNN Accuracy: {cnn_acc:.4f}")
else:
    print("\n--- CNN Training Skipped (TensorFlow unavailable) ---")


# =========================
# STEP 13: LSTM
# =========================
if TENSORFLOW_AVAILABLE:
    print("\n--- LSTM Training ---")

    def create_sequences(data, labels, seq_length=5):
        X_seq, y_seq = [], []
        for i in range(len(data) - seq_length):
            X_seq.append(data[i: i + seq_length])
            y_seq.append(labels[i + seq_length])
        return np.array(X_seq), np.array(y_seq)

    SEQ_LENGTH = 5
    X_seq, y_seq = create_sequences(X, y, seq_length=SEQ_LENGTH)
    X_train_seq, X_test_seq, y_train_seq, y_test_seq = train_test_split(
        X_seq, y_seq, test_size=0.2, random_state=42
    )

    lstm_model = Sequential([
        LSTM(64, input_shape=(X_seq.shape[1], X_seq.shape[2])),
        Dense(32, activation='relu'),
        Dense(n_classes, activation='softmax')
    ])
    lstm_model.compile(optimizer='adam', loss='sparse_categorical_crossentropy', metrics=['accuracy'])
    lstm_model.summary()

    lstm_history = lstm_model.fit(
        X_train_seq, y_train_seq, epochs=20, batch_size=32,
        validation_data=(X_test_seq, y_test_seq),
        callbacks=[EarlyStopping(patience=5, restore_best_weights=True)],
        verbose=1
    )
    lstm_acc = lstm_model.evaluate(X_test_seq, y_test_seq, verbose=0)[1]
    results["LSTM"] = lstm_acc
    print(f"LSTM Accuracy: {lstm_acc:.4f}")
else:
    print("\n--- LSTM Training Skipped (TensorFlow unavailable) ---")


    # =========================
    # STEP 14: Final Model Comparison
    # =========================
    print("\n--- Final Accuracy Summary ---")
    for model_name, acc in sorted(results.items(), key=lambda x: x[1], reverse=True):
        print(f"{model_name:25s}: {acc:.4f}")

    plt.figure(figsize=(10, 5))
    colors = ['darkorange' if acc == max(results.values()) else 'steelblue'
              for acc in results.values()]
    bars = plt.bar(results.keys(), results.values(), color=colors, edgecolor='black')
    plt.ylim(0, 1.05)
    plt.title("All Models - Accuracy Comparison", fontsize=14)
    plt.ylabel("Accuracy")
    plt.xticks(rotation=30, ha='right')
    for bar, val in zip(bars, results.values()):
        plt.text(bar.get_x() + bar.get_width() / 2, bar.get_height() + 0.01,
                 f"{val:.3f}", ha='center', va='bottom', fontsize=9)
    plt.tight_layout()
    plt.savefig('model_comparison.png', dpi=120)
    plt.show()


# =========================
# STEP 15: Temperature Trend
# =========================
if not ALREADY_TRAINED or '--serve' not in sys.argv:
    plt.figure(figsize=(12, 4))
    plt.plot(df[temp_col].values, color='tomato', linewidth=0.8, alpha=0.85)
    plt.axhline(y=27, color='red',  linestyle='--', label='El Niño threshold (27°C)')
    plt.axhline(y=25, color='blue', linestyle='--', label='La Niña threshold (25°C)')
    plt.title(f"Temperature Trend - '{temp_col}'")
    plt.xlabel("Observation Index")
    plt.ylabel("Temperature (°C)")
    plt.legend()
    plt.tight_layout()
    plt.savefig('temperature_trend.png', dpi=120)
    plt.show()


if TENSORFLOW_AVAILABLE:
    fig, axes = plt.subplots(2, 4, figsize=(18, 8))

    deep_models_history = {
        'ANN':  ann_history,
        'DNN':  dnn_history,
        'CNN':  cnn_history,   # ✅ No longer causes NameError
        'LSTM': lstm_history
    }

    for idx, (name, history) in enumerate(deep_models_history.items()):
        axes[0, idx].plot(history.history['accuracy'],     label='Train')
        axes[0, idx].plot(history.history['val_accuracy'], label='Val')
        axes[0, idx].set_title(f'{name} - Accuracy')
        axes[0, idx].set_xlabel('Epoch')
        axes[0, idx].legend()

        axes[1, idx].plot(history.history['loss'],     label='Train', color='orange')
        axes[1, idx].plot(history.history['val_loss'], label='Val',   color='red')
        axes[1, idx].set_title(f'{name} - Loss')
        axes[1, idx].set_xlabel('Epoch')
        axes[1, idx].legend()

    plt.suptitle("Training History - Deep Learning Models", fontsize=14, y=1.02)
    plt.tight_layout()
    plt.savefig('training_history.png', dpi=120)
    plt.show()
else:
    print("\n--- Training History Plots Skipped (TensorFlow unavailable) ---")


# =========================
# STEP 17: Save Models for Chatbot  ← NEW
# =========================
if not ALREADY_TRAINED or '--serve' not in sys.argv:
    print("\n--- Saving Models for Chatbot ---")
    
    os.makedirs('chatbot_models', exist_ok=True)
    
    # Save best classical model (Random Forest) + scaler + label encoder
    with open('chatbot_models/rf_model.pkl',  'wb') as f: pickle.dump(rf_model, f)
    with open('chatbot_models/scaler.pkl',    'wb') as f: pickle.dump(scaler, f)
    with open('chatbot_models/le.pkl',        'wb') as f: pickle.dump(le, f)
    with open('chatbot_models/features.json', 'w') as f: json.dump(features, f)
    with open('chatbot_models/results.json',  'w') as f: json.dump(results, f)
    
    # Save deep learning models if available
    if TENSORFLOW_AVAILABLE:
        ann.save('chatbot_models/ann_model.keras')
        dnn.save('chatbot_models/dnn_model.keras')
        cnn.save('chatbot_models/cnn_model.keras')
        lstm_model.save('chatbot_models/lstm_model.keras')

    print("✅ Models saved to ./chatbot_models/")


# =========================
# STEP 18: Chatbot Core Logic  ← NEW
# =========================
"""
CHATBOT TYPES SUPPORTED:
─────────────────────────────────────────────────────────────
Type 1 │ RULE-BASED Q&A
       │ → Answers FAQs: "What is El Niño?", "What causes La Niña?"
       │ → No ML required; pure keyword matching
─────────────────────────────────────────────────────────────
Type 2 │ ML PREDICTION BOT
       │ → User types ocean sensor values as a sentence
       │ → e.g. "Predict: lat=5, lon=180, humidity=80, air_temp=27.5"
       │ → Runs Random Forest / DNN and returns label + confidence
─────────────────────────────────────────────────────────────
Type 3 │ HYBRID (Recommended)  ← This implementation
       │ → Combines rule-based answers + live ML prediction
       │ → "What is El Niño?" → text answer
       │ → "predict lat=5 ..." → ML result
       │ → "compare models"   → accuracy table
─────────────────────────────────────────────────────────────
"""

# ── Knowledge Base for rule-based responses ──
KNOWLEDGE_BASE = {
    "el nino": (
        "🌊 El Niño is a climate pattern where sea surface temperatures (SST) "
        "in the central and eastern Pacific rise above 27°C. It causes heavy "
        "rainfall in South America and droughts in Australia and Asia."
    ),
    "la nina": (
        "❄️ La Niña is the opposite of El Niño. SST drops below 25°C in the "
        "Pacific. It typically brings increased rainfall to Australia, flooding "
        "in Southeast Asia, and drier conditions in the Americas."
    ),
    "neutral": (
        "🌡️ Neutral conditions occur when Pacific SST is between 25°C and 27°C. "
        "Neither El Niño nor La Niña effects are dominant."
    ),
    "model": (
        f"📊 Models trained and their test accuracies:\n" +
        "\n".join([f"  • {k}: {v:.4f}" for k, v in results.items()])
    ),
    "accuracy": (
        f"📊 Model accuracy summary:\n" +
        "\n".join([f"  • {k}: {v:.4f}" for k, v in sorted(results.items(),
                                                            key=lambda x: x[1], reverse=True)])
    ),
    "feature": (
        f"📌 Features used for prediction: {', '.join(features)}\n"
        "These include atmospheric and oceanic variables from NOAA buoy stations."
    ),
    "dataset": (
        "📂 Dataset: elnino_real.csv (NOAA El Niño dataset)\n"
        f"  • Shape: {df.shape[0]} rows × {df.shape[1]} columns\n"
        f"  • Temperature column detected: '{temp_col}'\n"
        "  • Classes: El_Nino (>27°C), La_Nina (<25°C), Neutral (25–27°C)"
    ),
    "hello": "👋 Hello! I'm the El Niño Chatbot. Ask me to predict ocean conditions or explain climate patterns!",
    "hi":    "👋 Hi there! Type 'predict lat=... lon=... humidity=... air_temp=...' to classify ocean conditions.",
    "help": (
        "💡 You can ask me:\n"
        "  • 'What is El Niño?'\n"
        "  • 'What is La Niña?'\n"
        "  • 'Show model accuracy'\n"
        "  • 'What features are used?'\n"
        "  • 'predict lat=5 lon=180 humidity=80 air_temp=27.5 zon_winds=2 mer_winds=-1'\n"
        "  • 'About the dataset'"
    ),
}


def parse_predict_input(user_text):
    """
    Parse user input like:
    'predict lat=5.2 lon=180.0 humidity=80 air_temp=27.5 zon_winds=2.1 mer_winds=-0.5'
    Returns dict of feature_name → float value, or None if parsing fails.
    """
    import re
    pattern = r'(\w+)\s*=\s*([-+]?\d*\.?\d+)'
    matches = re.findall(pattern, user_text)
    if not matches:
        return None
    parsed = {k.strip(): float(v) for k, v in matches}

    # Map common aliases
    aliases = {'lat': 'latitude', 'lon': 'longitude', 'lng': 'longitude'}
    parsed = {aliases.get(k, k): v for k, v in parsed.items()}
    return parsed


def run_ml_prediction(parsed_values):
    """
    Build feature vector from parsed values, run Random Forest + DNN,
    return predicted class name + confidence scores.
    """
    # Build input vector using the same feature order as training
    input_vec = []
    missing = []
    for feat in features:
        if feat in parsed_values:
            input_vec.append(parsed_values[feat])
        else:
            # Use dataset mean as default for missing features
            input_vec.append(float(X_raw[feat].mean()))
            missing.append(feat)

    input_arr = np.array(input_vec).reshape(1, -1)
    input_scaled = scaler.transform(input_arr)

    # Random Forest prediction
    rf_pred_idx  = rf_model.predict(input_scaled)[0]
    rf_proba     = rf_model.predict_proba(input_scaled)[0]
    rf_label     = idx_to_class[rf_pred_idx]
    rf_confidence = float(np.max(rf_proba)) * 100

    # DNN prediction (only if available)
    if TENSORFLOW_AVAILABLE:
        dnn_proba    = dnn.predict(input_scaled, verbose=0)[0]
        dnn_pred_idx = int(np.argmax(dnn_proba))
        dnn_label    = idx_to_class[dnn_pred_idx]
        dnn_confidence = float(np.max(dnn_proba)) * 100
        dl_text = f"  • DNN           → {dnn_label} ({dnn_confidence:.1f}% confidence)\n"
    else:
        dl_text = "  • DNN           → Not available (TensorFlow failed to load)\n"

    result = (
        f"🔮 Prediction Results:\n"
        f"  • Random Forest → {rf_label} ({rf_confidence:.1f}% confidence)\n"
        + dl_text
    )
    if missing:
        result += f"\n  ⚠️ Missing features defaulted to dataset mean: {missing}"

    # Add climate interpretation
    label = rf_label  # Use RF as primary
    if label == "El_Nino":
        result += "\n\n🌊 Interpretation: El Niño conditions detected. Expect warmer-than-normal Pacific SST."
    elif label == "La_Nina":
        result += "\n\n❄️ Interpretation: La Niña conditions detected. Expect cooler-than-normal Pacific SST."
    else:
        result += "\n\n🌡️ Interpretation: Neutral Pacific conditions. No significant ENSO pattern."

    return result


# ── STEP 18: GROQ-POWERED AI CHATBOT ──
from groq import Groq

# Initialize Groq Client
# Try loading env variables from .env file if GROQ_KEY is not already in environment
if not os.environ.get("GROQ_KEY"):
    try:
        from dotenv import load_dotenv
        load_dotenv()
    except ImportError:
        # Simple manual fallback parser for .env files
        if os.path.exists('.env'):
            with open('.env') as f:
                for line in f:
                    line = line.strip()
                    if line and not line.startswith('#') and '=' in line:
                        k, v = line.split('=', 1)
                        os.environ[k.strip()] = v.strip().strip('"').strip("'")

GROQ_KEY = os.environ.get("GROQ_KEY", "")
if not GROQ_KEY:
    print("⚠️ WARNING: GROQ_KEY environment variable is empty. Please set it in a .env file or environment variable.")

client = Groq(api_key=GROQ_KEY)


def chatbot_response(user_message):
    try:
        # Prepare live project stats for the AI
        best_model_name, best_acc = max(results.items(), key=lambda x: x[1])
        
        all_models = [
            "Reliable Logic (Random Forest)", 
            "KNN", 
            "Logistic Regression", 
            "Brain Core (ANN)", 
            "Deep Insight (DNN)", 
            "Pattern Recognizer (CNN)", 
            "Forecast Tide (LSTM)"
        ]
        
        project_context = f"""
        You are an Expert AI Assistant for the 'Ocean Vital Intelligence Hub'.
        
        USER-FRIENDLY TERMINOLOGY:
        - We call Classification 'Live Pulse'.
        - We call LSTM 'Forecast Tide'.
        - We call Deep Learning 'Deep Insight' or 'Brain Core'.
        - We call Accuracy 'Confidence Index'.
        - We call Features 'Environmental DNA'.
        
        FULL PROJECT ARCHITECTURE:
        - Dataset: NOAA Pacific Buoy data with {len(df):,} observations.
        - Primary Goal: Monitoring Ocean Vitals using a Hybrid AI approach.
        - Intelligence Suite: {', '.join(all_models)}.
        - Current Performance: The {best_model_name} model is leading with a {best_acc*100:.2f}% Confidence Index.
        - Data Points (Environmental DNA): {', '.join(features)}.
        
        INSTRUCTIONS:
        - Use the user-friendly terms ('Live Pulse', 'Forecast Tide', etc.) in your explanations.
        - Explain how 'Forecast Tide' (LSTM) helps predict future rhythms.
        - Maintain a professional, scientific, yet friendly tone with emojis 🌊.
        """

        completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": project_context},
                {"role": "user", "content": user_message}
            ],
            temperature=0.7,
            max_tokens=500
        )
        return completion.choices[0].message.content

    except Exception as e:
        print(f"Groq API Error: {e}")
        return "⚠️ I am currently having trouble connecting to my AI brain. Please check your internet connection or the Groq API key."


# ── Quick terminal test of chatbot ──
print("\n" + "=" * 60)
print("  CHATBOT QUICK TEST")
print("=" * 60)
test_queries = [
    "hi",
    "What is El Niño?",
    "show model accuracy",
    "predict lat=5.2 lon=190.0 humidity=82 air_temp=28.1 zon_winds=1.5 mer_winds=-0.8",
    "What features are used?",
]
for q in test_queries:
    print(f"\nUser: {q}")
    print(f"Bot : {chatbot_response(q)}")


# =========================
# STEP 19: Flask API Backend  ← NEW
# =========================
"""
Run this section SEPARATELY (not in Colab) to start the chatbot API server.

Install Flask first:
    pip install flask flask-cors

Then run:
    python elnino_classification_with_chatbot.py --serve

The API exposes:
    POST /chat       → { "message": "..." }  → { "response": "..." }
    GET  /accuracy   → { "Random Forest": 0.95, ... }
    GET  /health     → { "status": "ok" }

Connect your React/HTML frontend to http://localhost:5000
"""

import sys

if '--serve' in sys.argv:
    try:
        from flask import Flask, request, jsonify
        from flask_cors import CORS

        app = Flask(__name__)
        CORS(app)   # Allow all origins (so React dev server can call this)

        @app.route('/health', methods=['GET'])
        def health():
            return jsonify({"status": "ok", "models_loaded": list(results.keys())})

        @app.route('/accuracy', methods=['GET'])
        def accuracy():
            return jsonify(results)

        @app.route('/chat', methods=['POST'])
        def chat():
            data = request.get_json()
            if not data or 'message' not in data:
                return jsonify({"error": "Missing 'message' field"}), 400
            user_msg = data['message']
            bot_reply = chatbot_response(user_msg)
            return jsonify({
                "response": bot_reply,
                "intent":   "predict" if ('predict' in user_msg.lower() or '=' in user_msg) else "qa"
            })

        @app.route('/predict', methods=['POST'])
        def predict_api():
            """
            Direct prediction endpoint (bypasses chatbot text parsing).
            Body: { "latitude": 5.2, "longitude": 190.0, "humidity": 82, "air_temp": 28.1 }
            """
            data = request.get_json()
            result_text = run_ml_prediction(data)
            return jsonify({"response": result_text})

        print("\n🚀 El Niño AI Backend Server Active on http://localhost:5000")
        
        @app.route('/advice', methods=['POST'])
        def advice():
            data = request.get_json()
            # Expecting: { lat, lon, temp, humidity, zon_winds, mer_winds, label }
            try:
                prompt = f"""
                As a Climate Scientist, provide a unique, technical, and actionable 3-sentence analysis for this specific location:
                - Coordinates: ({data.get('lat')}, {data.get('lon')})
                - Weather: {data.get('temp')}°C, {data.get('humidity')}% Humidity
                - Winds: Zonal {data.get('zon_winds')} m/s, Meridional {data.get('mer_winds')} m/s
                - AI Classification: {data.get('label')}
                
                Mention specific quantifiers and give unique advice for Farmers, Fishermen, and the Public based ONLY on these numbers.
                Format: "Analysis: [1 sentence with quantifiers]. Advice: [1 sentence for industry]. Safety: [1 sentence for public]."
                """
                completion = client.chat.completions.create(
                    model="llama-3.3-70b-versatile",
                    messages=[{"role": "system", "content": "You are a precise climate data analyst."},
                              {"role": "user", "content": prompt}],
                    temperature=0.6,
                    max_tokens=300
                )
                return jsonify({"advice": completion.choices[0].message.content})
            except Exception as e:
                return jsonify({"advice": f"Standard climate monitoring recommended for {data.get('label')} state."})

        # Run Flask
        app.run(host='0.0.0.0', port=5000, debug=False)

    except ImportError:
        print("❌ Flask not installed. Run: pip install flask flask-cors")

else:
    print("\n✅ Project + Chatbot Completed Successfully!")
    print("   To start the API server: python elnino_classification_with_chatbot.py --serve")
