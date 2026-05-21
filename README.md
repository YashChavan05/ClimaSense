# El Niño Project

A small El Niño research and visualization project combining Python data analysis with a Next.js UI.

## Repository Contents

- `el-nino.py` - Python script for El Niño data processing and analysis.
- `elnino_classification_with_chatbot.py` - Classification model workflow with a chatbot integration.
- `elnino_classification_colab (1).py` - Colab notebook-style Python script.
- `elnino_real.csv` - El Niño dataset.
- `chatbot_models/` - Model metadata and results used by the chatbot.
- `elnino-ui/` - Next.js frontend application for visualization and interaction.

## Getting Started

### Frontend

```bash
cd elnino-ui
npm install
npm run dev
```

Then open `http://localhost:3000` in your browser.

### Python

Use Python 3.11+ or a compatible environment.

```bash
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python el-nino.py
```

### Environment variables

If you want to run the chatbot backend, create a `.env` file in the repository root with your Groq key:

```bash
GROQ_KEY=your_groq_api_key_here
```

Copy the sample with:

```bash
copy .env.example .env
```

## License

This project is licensed under the MIT License. See `LICENSE` for details.
