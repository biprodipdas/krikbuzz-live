
const {
    GoogleGenerativeAI
} = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(
    process.env.GEMINI_API_KEY
);

// Minimum 5 seconds between Gemini requests
const MIN_REQUEST_INTERVAL = 5000;

// Store last Gemini request time
let lastRequestTime = 0;

// Cooldown after quota error
let cooldownUntil = 0;

// Generate fallback commentary using ball data only
const generateFallbackCommentary = (ball) => {

    if (ball.isWicket) {
        return "A wicket falls on this delivery.";
    }

    if (ball.runs > 0) {
        return `${ball.runs} run${ball.runs === 1 ? "" : "s"} added on this delivery.`;
    }

    return "No runs were scored on this delivery.";
};

// Generate AI commentary for one ball
const generateCommentary = async (ball) => {

    // Use fallback during Gemini cooldown
    if (Date.now() < cooldownUntil) {
        return generateFallbackCommentary(ball);
    }

    // Prevent excessive Gemini API requests
    if (
        Date.now() - lastRequestTime <
        MIN_REQUEST_INTERVAL
    ) {
        return generateFallbackCommentary(ball);
    }

    // Record request time
    lastRequestTime = Date.now();

    try {

        const model = genAI.getGenerativeModel({
            model: "gemini-3.5-flash-lite"
        });

        const ballData = {
            innings: ball.innings,
            overNumber: ball.overNumber,
            ballNumber: ball.ballNumber,
            runs: ball.runs,
            batsmanRuns: ball.batsmanRuns,
            extras: ball.extras,
            isWicket: ball.isWicket,
            wicketType: ball.wicketType
        };

        const prompt = `
You are a cricket live commentary assistant.

Generate exactly one short commentary line
using ONLY the ball data provided below.

Rules:
1. Never invent player names or match statistics.
2. Do not assume anything not present in the data.
3. Mention a wicket only when isWicket is true.
4. Keep the commentary simple and natural.
5. Return only the commentary sentence.

Ball Data:
${JSON.stringify(ballData)}
`;

        const result = await model.generateContent(prompt);

        return result.response.text().trim();

    } catch (error) {

        console.error(
            "AI Commentary error:",
            error.message
        );

        // Apply cooldown when Gemini quota is exceeded
        if (
            error.message.includes("429") ||
            error.message.includes("Too Many Requests")
        ) {
            cooldownUntil = Date.now() + 60000;

            console.log(
                "Gemini quota cooldown: 60 seconds"
            );
        }

        // Return fallback instead of stopping commentary
        return generateFallbackCommentary(ball);
    }
};

module.exports = {
    generateCommentary
};
