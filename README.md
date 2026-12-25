# Kairo AI – Personal AI Assistant

**Your intelligence, your space.**

Kairo AI is a personal AI chatbot powered by Google's **Gemma 3 1B** model and **Ollama**. Built with HTML, CSS, JavaScript, Node.js, and Express, it provides a clean chat interface with locally hosted AI inference.

Unlike cloud-dependent AI applications, Kairo AI runs directly on your computer. Clone the repository, install the required dependencies, download the AI model, and start chatting with your own locally running AI assistant.

No external AI API key or paid AI subscription is required.

---

## ✨ Features

- **Local AI Inference:** Run Google's Gemma 3 1B model using Ollama.
- **Privacy-Focused:** Conversations are processed through your local Ollama instance.
- **No API Key Required:** No external AI API subscription is needed.
- **Conversation History:** Supports passing recent conversation context to the model.
- **Clean Chat Interface:** Simple and user-friendly chatbot experience.
- **Self-Hosted:** Run the complete application on your own computer.
- **Offline Support:** Use Kairo AI offline after downloading the model and installing all required dependencies.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and layout |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | Backend API |
| Ollama | Local AI model runtime |
| Gemma 3 1B | Language model |

## 📁 Project Structure

```text
gemma-chatbot/
│
├── index.html
├── style.css
├── script.js
│
├── server.js
├── package.json
├── package-lock.json
│
└── README.md
```

## 🚀 Getting Started

Follow these steps to run Kairo AI on your computer.

### 1. Clone the Repository

```bash
git clone https://github.com/vidhan-tr/Kairo-AI-Personal-AI-Assistant.git
```

### 2. Navigate to the Project Directory

```bash
cd Kairo-AI-Personal-AI-Assistant
```

### 3. Install Dependencies

Make sure Node.js is installed, then run:

```bash
npm install
```

### 4. Install Ollama

Download and install Ollama from its official website:

https://ollama.com/download

### 5. Download Gemma 3 1B

Open your terminal and execute:

```bash
ollama pull gemma3:1b
```

This downloads the model to your computer. You only need to download it once.

### 6. Start Kairo AI

Run the Express server:

```bash
node server.js
```

You should see:

```text
Server running at http://localhost:3000
```

### 7. Open the Application

Open your browser and visit:

```text
http://localhost:3000
```

Start chatting with Kairo AI!

---

## 🧠 How It Works

Kairo AI uses a local architecture where the frontend communicates with an Express backend, which forwards messages to Ollama.

```text
User
  |
  v
Frontend (HTML, CSS, JavaScript)
  |
  v
Node.js + Express Backend
  |
  v
Ollama API
  |
  v
Gemma 3 1B Model
  |
  v
AI Response
```

The AI model runs locally on your computer, and the backend communicates with Ollama through its local API.

## 💻 System Requirements

- Windows, macOS, or Linux
- Node.js 18 or later
- Ollama installed
- Sufficient RAM and processing capacity for Gemma 3 1B
- Internet connection for initial installation and model download

## 🔒 Privacy

Kairo AI processes conversations through your locally running Express server and Ollama instance.

- No external AI API key is required.
- Your prompts are sent to your local AI runtime.
- Your conversations are not automatically sent to a cloud AI provider.

The application can operate offline after the model, dependencies, and required assets have been downloaded. External services, if added in future versions, may require an internet connection.

## 🌐 Deployment

The GitHub repository contains the source code for Kairo AI.

- **GitHub Pages:** Can host the static frontend, but cannot execute the Express backend or Ollama.
- **Local Deployment:** Recommended way to run the complete application.
- **Cloud Deployment:** Requires a separately hosted backend and a server capable of running Ollama and Gemma.

For the simplest experience, clone the repository and run Kairo AI locally.

## 🔮 Future Improvements

- Streaming AI responses
- Improved conversation management
- Markdown response rendering
- Chat export functionality
- Support for additional local AI models
- Improved user interface and experience

## 👨‍💻 Author

**Vidhan Tripathi**

GitHub: [@vidhan-tr](https://github.com/vidhan-tr)

---

**Kairo AI – Your intelligence, your space.**
