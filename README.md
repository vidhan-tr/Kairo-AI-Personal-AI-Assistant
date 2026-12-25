# Kairo AI – Personal AI Assistant

Kairo AI is a personal AI chatbot powered by **Google Gemma 3 1B** and **Ollama**. Built with HTML, CSS, JavaScript, Node.js, and Express, it provides a clean and modern conversational interface with locally hosted AI inference.

The goal is to create a private, lightweight, and offline-first AI assistant that runs directly on your local machine without depending on cloud-based AI APIs.

## Features

- **Local AI Inference:** Run Google Gemma 3 1B locally using Ollama.
- **Privacy-Focused:** Process conversations on your own machine.
- **Offline Capable:** Chat without an internet connection after installation and model download.
- **Modern Interface:** Minimal and professional chatbot UI.
- **Real-Time Interaction:** Send prompts and receive AI-generated responses.
- **Custom Backend:** Node.js and Express handle communication between the frontend and Ollama.

## Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | UI styling and design |
| JavaScript | Frontend interactions |
| Node.js | Backend runtime |
| Express.js | Backend API |
| Ollama | Local LLM runtime |
| Gemma 3 1B | AI language model |

## Project Structure

```text
gemma-chatbot/
├── index.html
├── style.css
├── script.js
├── favicon.png
├── server.js
├── package.json
├── package-lock.json
└── README.md
```

The frontend is kept at the repository root so GitHub Pages can serve `index.html`
directly. Express continues to serve the same frontend files from the project
root when the local application is run with Node.js.

## Separately Hosted Backend Configuration

GitHub Pages must not be used as the backend host. Deploy `server.js` and its
`package.json` dependencies to a Node.js host such as Render or Railway.
Configure the public backend URL in `index.html`:

```html
<meta name="kairo-api-base-url" content="https://your-backend.example.com">
```

Do not include `/chat` in the configured base URL. The frontend adds `/chat`
automatically.

For a temporary browser-local override without editing files, open the deployed
site console and run:

```js
localStorage.setItem("kairo-api-base-url", "https://your-backend.example.com");
location.reload();
```

The backend supports these environment variables:

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | Express listening port |
| `OLLAMA_URL` | `http://localhost:11434` | Ollama server URL |
| `OLLAMA_MODEL` | `gemma3:1b` | Ollama model |
| `CORS_ORIGIN` | `*` | Allowed frontend origin; set to the exact GitHub Pages origin in production |

## GitHub Pages Deployment

The static frontend can be deployed with GitHub Pages by selecting the repository
or project branch and `/ (root)` as the Pages source.

GitHub Pages only hosts static files. It cannot run `server.js`, Node.js,
Express, or Ollama, and it cannot process requests to `/chat`. For the full
chat experience, run the Node.js server locally as described below and keep
Ollama running with the Gemma 3 1B model installed.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/)
- [Ollama](https://ollama.com/)
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd gemma-chatbot
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Download the Gemma Model

```bash
ollama pull gemma3:1b
```

### 4. Start Ollama

Make sure Ollama is running on your machine.

You can test the model using:

```bash
ollama run gemma3:1b
```

### 5. Start the Application

Open another terminal in your project directory:

```bash
node server.js
```

### 6. Open the Chatbot

Visit:

```text
http://localhost:3000
```

Your personal AI assistant is now ready!

## How It Works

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
Ollama Local API
  |
  v
Google Gemma 3 1B
  |
  v
AI Generated Response
```

The frontend sends user messages to the Express backend. The backend communicates with Ollama's local API, which executes Gemma and generates a response. The response is then returned to the frontend and displayed in the chat interface.

## Privacy & Offline Usage

Kairo AI is designed for local execution.

- Conversations are processed by the locally running model.
- No external AI API key is required.
- Internet access is required initially to download Ollama, dependencies, and the Gemma model.
- Once installed, basic chatbot functionality can work offline.

Note: Third-party online assets or integrations, if added, may still require internet access.

## Future Improvements

- [ ] Conversation memory
- [ ] Chat history and local storage
- [ ] Streaming AI responses
- [ ] Markdown rendering
- [ ] Code syntax highlighting
- [ ] Copy AI responses
- [ ] Light and dark themes
- [ ] Document upload and AI-powered PDF analysis
- [ ] Voice input and output
- [ ] Responsive mobile interface

## Contributing

Contributions, suggestions, and improvements are welcome. Feel free to fork this repository and submit a pull request.

## License

This project is currently developed for learning and experimentation. A formal open-source license can be added separately.

---

**Kairo AI — Your intelligence, your space.**

*Powered by Google Gemma 3 1B + Ollama.*
