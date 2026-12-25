
const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;
const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "gemma3:1b";
const CORS_ORIGIN = process.env.CORS_ORIGIN || "*";

// Middleware
app.use(express.json());

app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", CORS_ORIGIN);
    res.header("Access-Control-Allow-Headers", "Content-Type");
    res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }
    next();
});

app.use(express.static(__dirname));

app.get("/health", (req, res) => {
    res.json({ ok: true });
});

// Chat API
app.post("/chat", async (req, res) => {
    try {
        const { message, history } = req.body;

        if (!message || !message.trim()) {
            return res.status(400).json({
                error: "Please enter a message."
            });
        }

        const recentHistory = Array.isArray(history)
            ? history
                .filter((item) =>
                    item &&
                    typeof item.content === "string" &&
                    (item.role === "user" || item.role === "assistant")
                )
                .slice(-20)
                .map((item) => ({
                    role: item.role,
                    content: item.content.trim()
                }))
                .filter((item) => item.content)
            : [];

        const response = await fetch(
            `${OLLAMA_URL.replace(/\/+$/, "")}/api/chat`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: OLLAMA_MODEL,
                    messages: [
                        ...recentHistory,
                        {
                            role: "user",
                            content: message.trim()
                        }
                    ],
                    stream: false
                })
            }
        );

        if (!response.ok) {
            throw new Error(`Ollama error: ${response.status}`);
        }

        const data = await response.json();
        if (
            !data ||
            !data.message ||
            typeof data.message.content !== "string" ||
            !data.message.content.trim()
        ) {
            throw new Error("Ollama returned an invalid chat response.");
        }

        res.json({
            reply: data.message.content
        });

    } catch (error) {
        console.error("Chat error:", error.message);

        res.status(500).json({
            error: "Unable to connect to Gemma. Check whether Ollama is running."
        });
    }
});

app.use((req, res) => {
    res.status(404).json({
        error: "API route not found."
    });
});

app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
        return res.status(400).json({
            error: "The request body must be valid JSON."
        });
    }
    next(error);
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
