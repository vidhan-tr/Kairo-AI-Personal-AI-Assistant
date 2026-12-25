
const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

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
            "http://localhost:11434/api/chat",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: "gemma3:1b",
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

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
