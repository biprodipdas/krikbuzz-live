
const {
    GoogleGenerativeAI
} = require("@google/generative-ai");

// Initialize Gemini
const genAI = new GoogleGenerativeAI(
    process.env.GEMINI_API_KEY
);

// Check whether a chat message is appropriate
const moderateMessage = async (message) => {

    const model = genAI.getGenerativeModel({
        model:  "gemini-3.5-flash-lite"
    });

    const prompt = `
You are a chat moderation system for a live cricket application.

Analyze the following user message.

Block messages containing:
- Abusive or insulting language
- Hate speech or discrimination
- Threats or harassment
- Explicit sexual content
- Dangerous or seriously harmful content
- Spam or repeated promotional content

Normal cricket discussions, disagreements,
and friendly jokes should be allowed.

Return ONLY valid JSON in this exact format:

{
  "allowed": true
}

If the message violates the rules, return:

{
  "allowed": false
}

User message:
${JSON.stringify(message)}
`;

    const result = await model.generateContent(prompt);

    const response = result.response.text().trim();

    // Extract JSON response
    const jsonText = response
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/, "");

    const moderationResult = JSON.parse(jsonText);

    if (typeof moderationResult.allowed !== "boolean") {
        throw new Error("Invalid moderation response");
    }

    return moderationResult.allowed;
};

module.exports = {
    moderateMessage
};
