# ============================================================
# EL NINO CLASSIFICATION PROJECT
# Compatible with Google Colab
# ============================================================

# =========================
# STEP 0: Setup for Colab
# =========================
# %matplotlib inline


import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report

from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC

from sklearn.cluster import KMeans, AgglomerativeClustering, DBSCAN
from sklearn.mixture import GaussianMixture

import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense, Dropout, Conv1D, Flatten, LSTM

print("All libraries imported successfully ✅")
print("TensorFlow version:", tf.__version__)


# =========================
# STEP 1: Upload Dataset
# =========================
# Uncomment the block below if running in Google Colab to upload CSV manually:

# from google.colab import files
# uploaded = files.upload()
# import io
# df = pd.read_csv(io.BytesIO(list(uploaded.values())[0]))

# OR if file is already in Colab environment:
df = pd.read_csv('elnino_real.csv')


# =========================
# STEP 2: Clean Data
# =========================
# Standardize column names
df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_")

# Replace placeholder missing values ('.' used in some NOAA datasets)
df.replace('.', np.nan, inplace=True)

# Convert all columns to numeric where possible
df = df.apply(pd.to_numeric, errors='ignore')

# Fill missing numeric values with column mean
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

# Save class mapping for reference
class_mapping = dict(zip(le.classes_, le.transform(le.classes_)))
print("\nLabel encoding:", class_mapping)


# =========================
# STEP 5: Feature Selection
# =========================
candidate_features = ['latitude', 'longitude', 'zon_winds', 'mer_winds', 'humidity', 'air_temp']

# Keep only features that exist in the dataset
features = [f for f in candidate_features if f in df.columns]

if len(features) == 0:
    raise Exception("❌ No valid feature columns found! Check column names.")

print(f"\nUsing features: {features}")

X = df[features].values   # Use .values to get numpy array
y = df['label'].values     # Use .values to get numpy array

# Scale features
scaler = StandardScaler()
X = scaler.fit_transform(X)

print(f"Feature matrix shape: {X.shape}")
print(f"Labels shape: {y.shape}")


# =========================
# STEP 6: Train-Test Split
# =========================
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

print(f"\nTraining samples: {X_train.shape[0]}")
print(f"Test samples:     {X_test.shape[0]}")


# =========================
# STEP 7: Classical ML Models
# =========================
models = {
    "Logistic Regression": LogisticRegression(max_iter=500, random_state=42),
    "Random Forest":       RandomForestClassifier(n_estimators=100, random_state=42),
    "KNN":                 KNeighborsClassifier(n_neighbors=5),
    "SVM":                 SVC(kernel='rbf', random_state=42)
}

results = {}

print("\n--- Classical ML Results ---")
for name, model in models.items():
    model.fit(X_train, y_train)
    preds = model.predict(X_test)
    acc = accuracy_score(y_test, preds)
    results[name] = acc
    print(f"{name:25s} Accuracy: {acc:.4f}")


# =========================
# STEP 8: Confusion Matrix (Best Classical Model)
# =========================
best_model = RandomForestClassifier(n_estimators=100, random_state=42)
best_model.fit(X_train, y_train)
rf_preds = best_model.predict(X_test)

cm = confusion_matrix(y_test, rf_preds)

plt.figure(figsize=(7, 5))
sns.heatmap(cm, annot=True, fmt='d', cmap='Blues',
            xticklabels=le.classes_, yticklabels=le.classes_)
plt.title("Confusion Matrix - Random Forest")
plt.xlabel("Predicted")
plt.ylabel("Actual")
plt.tight_layout()
plt.show()

print("\nClassification Report (Random Forest):")
print(classification_report(y_test, rf_preds, target_names=le.classes_))


# =========================
# STEP 9: Clustering
# =========================
print("\n--- Clustering ---")

# K-Means
kmeans = KMeans(n_clusters=3, random_state=42, n_init=10)
df['kmeans'] = kmeans.fit_predict(X)

# Agglomerative Clustering
df['agg'] = AgglomerativeClustering(n_clusters=3).fit_predict(X)

# DBSCAN
df['dbscan'] = DBSCAN(eps=0.5, min_samples=5).fit_predict(X)

# Gaussian Mixture Model (EM)
gmm = GaussianMixture(n_components=3, random_state=42)
df['gmm'] = gmm.fit_predict(X)

print("KMeans   unique clusters:", sorted(df['kmeans'].unique()))
print("AGG      unique clusters:", sorted(df['agg'].unique()))
print("DBSCAN   unique clusters:", sorted(df['dbscan'].unique()))
print("GMM      unique clusters:", sorted(df['gmm'].unique()))

# Plot GMM Clustering
if 'longitude' in df.columns and 'latitude' in df.columns:
    plt.figure(figsize=(8, 5))
    scatter = plt.scatter(df['longitude'], df['latitude'], c=df['gmm'],
                          cmap='viridis', alpha=0.6, s=10)
    plt.colorbar(scatter, label='GMM Cluster')
    plt.title("GMM Clustering (Longitude vs Latitude)")
    plt.xlabel("Longitude")
    plt.ylabel("Latitude")
    plt.tight_layout()
    plt.show()


# =========================
# STEP 10: ANN (Artificial Neural Network)
# =========================
print("\n--- ANN Training ---")

n_classes = len(np.unique(y))

ann = Sequential([
    Dense(32, activation='relu', input_shape=(X_train.shape[1],)),
    Dense(16, activation='relu'),
    Dense(n_classes, activation='softmax')
])

ann.compile(optimizer='adam',
            loss='sparse_categorical_crossentropy',
            metrics=['accuracy'])

ann.summary()

ann_history = ann.fit(
    X_train, y_train,
    epochs=20,
    batch_size=32,
    validation_data=(X_test, y_test),
    verbose=1
)

ann_acc = ann.evaluate(X_test, y_test, verbose=0)[1]
results["ANN"] = ann_acc
print(f"ANN Accuracy: {ann_acc:.4f}")


# =========================
# STEP 11: DNN (Deep Neural Network)
# =========================
print("\n--- DNN Training ---")

dnn = Sequential([
    Dense(64, activation='relu', input_shape=(X_train.shape[1],)),  # FIX: input_shape added
    Dropout(0.3),
    Dense(32, activation='relu'),
    Dropout(0.3),
    Dense(16, activation='relu'),
    Dense(n_classes, activation='softmax')
])

dnn.compile(optimizer='adam',
            loss='sparse_categorical_crossentropy',
            metrics=['accuracy'])

dnn.summary()

dnn_history = dnn.fit(
    X_train, y_train,
    epochs=25,
    batch_size=32,
    validation_data=(X_test, y_test),
    verbose=1
)

dnn_acc = dnn.evaluate(X_test, y_test, verbose=0)[1]
results["DNN"] = dnn_acc
print(f"DNN Accuracy: {dnn_acc:.4f}")


# =========================
# STEP 12: CNN (Convolutional Neural Network)
# =========================
print("\n--- CNN Training ---")

# Reshape for CNN: (samples, timesteps, features)
X_train_cnn = X_train.reshape(X_train.shape[0], X_train.shape[1], 1)
X_test_cnn  = X_test.reshape(X_test.shape[0],  X_test.shape[1],  1)

cnn = Sequential([
    Conv1D(32, kernel_size=2, activation='relu',
           input_shape=(X_train.shape[1], 1)),
    Flatten(),
    Dense(32, activation='relu'),
    Dense(n_classes, activation='softmax')
])

cnn.compile(optimizer='adam',
            loss='sparse_categorical_crossentropy',
            metrics=['accuracy'])

cnn.summary()

cnn_history = cnn.fit(
    X_train_cnn, y_train,
    epochs=15,
    batch_size=32,
    validation_data=(X_test_cnn, y_test),
    verbose=1
)

cnn_acc = cnn.evaluate(X_test_cnn, y_test, verbose=0)[1]
results["CNN"] = cnn_acc
print(f"CNN Accuracy: {cnn_acc:.4f}")


# =========================
# STEP 13: LSTM
# =========================
print("\n--- LSTM Training ---")

def create_sequences(data, labels, seq_length=5):
    """Create sliding window sequences for LSTM input."""
    X_seq, y_seq = [], []
    for i in range(len(data) - seq_length):
        X_seq.append(data[i : i + seq_length])
        y_seq.append(labels[i + seq_length])
    return np.array(X_seq), np.array(y_seq)

SEQ_LENGTH = 5
X_seq, y_seq = create_sequences(X, y, seq_length=SEQ_LENGTH)

print(f"Sequence shape: {X_seq.shape}")  # (samples, seq_length, features)

X_train_seq, X_test_seq, y_train_seq, y_test_seq = train_test_split(
    X_seq, y_seq, test_size=0.2, random_state=42
)

lstm_model = Sequential([
    LSTM(64, input_shape=(X_seq.shape[1], X_seq.shape[2])),
    Dense(32, activation='relu'),
    Dense(n_classes, activation='softmax')
])

lstm_model.compile(optimizer='adam',
                   loss='sparse_categorical_crossentropy',
                   metrics=['accuracy'])

lstm_model.summary()

lstm_history = lstm_model.fit(
    X_train_seq, y_train_seq,
    epochs=20,
    batch_size=32,
    validation_data=(X_test_seq, y_test_seq),
    verbose=1
)

lstm_acc = lstm_model.evaluate(X_test_seq, y_test_seq, verbose=0)[1]
results["LSTM"] = lstm_acc
print(f"LSTM Accuracy: {lstm_acc:.4f}")


# =========================
# STEP 14: Final Model Comparison
# =========================
print("\n--- Final Accuracy Summary ---")
for model_name, acc in sorted(results.items(), key=lambda x: x[1], reverse=True):
    print(f"{model_name:25s}: {acc:.4f}")

plt.figure(figsize=(10, 5))
colors = ['steelblue' if acc < max(results.values()) else 'darkorange'
          for acc in results.values()]
bars = plt.bar(results.keys(), results.values(), color=colors, edgecolor='black')
plt.ylim(0, 1.05)
plt.title("All Models - Accuracy Comparison", fontsize=14)
plt.ylabel("Accuracy")
plt.xticks(rotation=30, ha='right')

# Add value labels on bars
for bar, val in zip(bars, results.values()):
    plt.text(bar.get_x() + bar.get_width() / 2,
             bar.get_height() + 0.01,
             f"{val:.3f}", ha='center', va='bottom', fontsize=9)

plt.tight_layout()
plt.show()


# =========================
# STEP 15: Temperature Trend
# =========================
plt.figure(figsize=(12, 4))
plt.plot(df[temp_col].values, color='tomato', linewidth=0.8, alpha=0.85)
plt.axhline(y=27, color='red',   linestyle='--', label='El Niño threshold (27°C)')
plt.axhline(y=25, color='blue',  linestyle='--', label='La Niña threshold (25°C)')
plt.title(f"Temperature Trend - '{temp_col}'")
plt.xlabel("Observation Index")
plt.ylabel("Temperature (°C)")
plt.legend()
plt.tight_layout()
plt.show()


# =========================
# STEP 16: Training History Plots (Deep Models)
# =========================
fig, axes = plt.subplots(2, 4, figsize=(18, 8))

deep_models = {
    'ANN': ann_history,
    'DNN': dnn_history,
    'CNN': cnn_history,
    'LSTM': lstm_history
}

for idx, (name, history) in enumerate(deep_models.items()):
    # Accuracy
    axes[0, idx].plot(history.history['accuracy'],     label='Train')
    axes[0, idx].plot(history.history['val_accuracy'], label='Val')
    axes[0, idx].set_title(f'{name} - Accuracy')
    axes[0, idx].set_xlabel('Epoch')
    axes[0, idx].legend()

    # Loss
    axes[1, idx].plot(history.history['loss'],     label='Train', color='orange')
    axes[1, idx].plot(history.history['val_loss'], label='Val',   color='red')
    axes[1, idx].set_title(f'{name} - Loss')
    axes[1, idx].set_xlabel('Epoch')
    axes[1, idx].legend()

plt.suptitle("Training History - Deep Learning Models", fontsize=14, y=1.02)
plt.tight_layout()
plt.show()

print("\n✅ Project Completed Successfully!")
