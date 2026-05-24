# 🌊 ClimaSense: El Niño AI & Data Science Hub

[![Python Version](https://img.shields.io/badge/python-3.11%2B-blue?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![Next.js Version](https://img.shields.io/badge/next.js-16.2-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![Tensorflow](https://img.shields.io/badge/TensorFlow-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=white)](https://tensorflow.org/)
[![scikit-learn](https://img.shields.io/badge/scikit--learn-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white)](https://scikit-learn.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

ClimaSense is an advanced, hybrid AI-powered ocean vital monitoring platform that analyzes Pacific Ocean sensor datasets to predict and interpret **El Niño** and **La Niña** climate rhythms. Combining modern data science workflows in Python with an interactive, elegant Next.js visualization interface, ClimaSense integrates a Flask-based machine learning server and an intelligent Groq-powered chatbot backend to provide real-time predictive insights and advice.

---

## 🚀 Key Features

*   **🔬 Multi-Model Machine Learning Suite:** Trains and compares 7 distinct models including Classical ML (Random Forest, KNN, Logistic Regression) and Deep Learning Architectures (ANN, DNN, CNN, LSTM) using real NOAA ocean buoy data.
*   **🤖 Hybrid AI Chatbot:** Features a scientific climate chatbot using the **Llama-3.3-70b-versatile** model via Groq, providing rule-based Q&A, instant environmental prediction, and expert industry advice.
*   **🗺️ Interactive Visualization Frontend:** A sleek Next.js UI using React Leaflet maps and interactive Recharts graphs, rendering a "live pulse" of Pacific Ocean vitals.
*   **📡 Production-Ready API Backend:** Exposes comprehensive API endpoints for status checks, model accuracy summaries, direct sensor classifications, and professional advisory reports.
*   **🛠️ Robust Local Development Setup:** Built-in automatic `.env` loading and modular package dependencies to enable direct setup.

---

## 📂 Repository Contents

```tree
el-nino/
├── .github/workflows/          # Continuous Integration scripts
│   └── ci.yml                  # Automated checks for Python and Next.js
├── chatbot_models/             # Serialized model weights (pickle / Keras)
├── elnino-ui/                  # Next.js Frontend visual portal
│   ├── app/                    # React components and layouts
│   ├── public/                 # Static visual assets
│   ├── package.json            # Node.js dependencies & scripts
│   └── tsconfig.json           # TypeScript configuration
├── .env.example                # Template for environment configuration
├── .gitignore                  # Global repository exclusions
├── LICENSE                     # MIT License specification
├── README.md                   # Visual project documentation
├── el-nino.py                  # Core data analysis script
├── elnino_classification_colab.py # Google Colab-adapted execution script
├── elnino_classification_with_chatbot.py # Main Flask API and ML training server
├── elnino_real.csv             # Raw NOAA ocean vital dataset (~10MB)
└── requirements.txt            # Python dependencies specification
```

---

## ⚙️ Technical Architecture & ML Suite

ClimaSense evaluates Pacific sea surface temperatures (SST) and classifies conditions into three core states:
*   **🌊 El Niño:** Sea surface temperature $> 27^\circ\text{C}$ (warmer-than-normal Pacific).
*   **❄️ La Niña:** Sea surface temperature $< 25^\circ\text{C}$ (cooler-than-normal Pacific).
*   **🌡️ Neutral:** Sea surface temperature between $25^\circ\text{C}$ and $27^\circ\text{C}$.

### The Intelligence Suite

The project analyzes the following inputs ("Environmental DNA"):
*   `latitude` & `longitude` (Buoy location)
*   `zon_winds` & `mer_winds` (Zonal and Meridional wind vectors)
*   `humidity` (Relative humidity percentage)
*   `air_temp` (Air temperature in $^\circ\text{C}$)

| Intelligence Module | Model Type | Core Purpose |
| :--- | :--- | :--- |
| **Random Forest** | Classical ML | Leading classifier with maximum prediction reliability |
| **K-Nearest Neighbors** | Classical ML | Metric-based similarity check |
| **Logistic Regression** | Classical ML | Linear probability baseline |
| **Brain Core (ANN)** | Neural Network | Feedforward multi-layered representation |
| **Deep Insight (DNN)** | Deep Learning | Deep dropout-regularized network |
| **Pattern Recognizer (CNN)** | Deep Learning | Conv1D spatial feature detection on buoy streams |
| **Forecast Tide (LSTM)** | Deep Learning | Sequence modeling over historical observations |

---

## 📡 API Endpoints Reference

When starting the Python backend server with `python elnino_classification_with_chatbot.py --serve`, a local Flask server is active on `http://localhost:5000` with the following API endpoints:

### 1. `GET /health`
Verifies server health and checks which serialized models have been loaded.
*   **Response:**
    ```json
    {
      "status": "ok",
      "models_loaded": ["Logistic Regression", "Random Forest", "KNN", "ANN", "DNN", "CNN", "LSTM"]
    }
    ```

### 2. `GET /accuracy`
Returns a summary of the trained models and their respective accuracy scores.
*   **Response:**
    ```json
    {
      "Random Forest": 0.9852,
      "KNN": 0.9610,
      "ANN": 0.9781,
      "DNN": 0.9754,
      ...
    }
    ```

### 3. `POST /chat`
Sends a user query to the Llama-3.3 chatbot powered by Groq. Can handle standard chat, statistical comparisons, or predictions.
*   **Payload:**
    ```json
    {
      "message": "What features are used for the Live Pulse?"
    }
    ```
*   **Response:**
    ```json
    {
      "response": "🌊 Environmental DNA features used include Zonal Winds, Meridional Winds, Air Temperature, and Humidity...",
      "intent": "qa"
    }
    ```

### 4. `POST /predict`
Executes real-time machine learning predictions using classical and deep learning models based on sensor data.
*   **Payload:**
    ```json
    {
      "latitude": 5.2,
      "longitude": 180.0,
      "humidity": 80.0,
      "air_temp": 27.5,
      "zon_winds": 2.1,
      "mer_winds": -0.5
    }
    ```
*   **Response:**
    ```json
    {
      "response": "🔮 Prediction Results:\n  • Random Forest → El_Nino (98.0% confidence)\n  • DNN           → El_Nino (97.5% confidence)..."
    }
    ```

### 5. `POST /advice`
Generates scientific advisory reports tailored to specific sectors based on live buoy readings.
*   **Payload:**
    ```json
    {
      "lat": 5.2,
      "lon": 180.0,
      "temp": 28.5,
      "humidity": 82,
      "zon_winds": 2.5,
      "mer_winds": -0.8,
      "label": "El_Nino"
    }
    ```
*   **Response:**
    ```json
    {
      "advice": "Analysis: Pacific Ocean waters are exhibiting El Niño conditions with a significant 28.5°C thermal signature. Advice: Fishermen should alter routes to look for pelagic species migrating away from warm surface water. Safety: The general public should expect increased storm frequency and follow regional meteorology advisories."
    }
    ```

---

## 🛠️ Step-by-Step Installation & Local Execution

### Prerequisites

*   Python `3.11` or higher.
*   Node.js `18` / `20` or higher with `npm`.

### 1. Configure Environment Variables
Copy the environment variables template and configure your Groq key.
```bash
# Copy template env file
cp .env.example .env
```
Open `.env` in a text editor and provide your Groq API token:
```ini
GROQ_KEY=gsk_your_real_groq_api_token_here
```

### 2. Set Up Python Machine Learning Server
Create a virtual environment, install requirements, and launch the Flask server:
```bash
# Initialize virtual environment
python -m venv .venv

# Activate virtual environment (Windows PowerShell)
.\.venv\Scripts\Activate.ps1

# Activate virtual environment (macOS/Linux)
source .venv/bin/activate

# Install required dependencies
pip install -r requirements.txt
# (Optional Flask and CORS packages for serving the API)
pip install flask flask-cors python-dotenv

# Run the training first-time setup and start the API server
python elnino_classification_with_chatbot.py --serve
```
*Note: On first execution, the script will train the models, save their checkpoints to `./chatbot_models/`, and automatically transition to serving the active API on `http://localhost:5000`.*

### 3. Launch Next.js Frontend visualizer
Open a new terminal window:
```bash
# Navigate to UI directory
cd elnino-ui

# Install dependencies
npm install

# Run the local Next.js server
npm run dev
```
Open `http://localhost:3000` in your web browser to explore the dashboard.

---

## ⚙️ Automated Integration Checks (CI)

This project has built-in Continuous Integration powered by **GitHub Actions**. On every push and pull request, the `.github/workflows/ci.yml` runner automatically performs:
*   **Python check:** Validates syntax compile safety (`python -m py_compile`) and verifies dependencies install successfully.
*   **Next.js check:** Installs Node.js packages and executes Next.js build compilation (`npm run build`) to ensure TypeScript and static assets compile successfully.

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
