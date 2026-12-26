
const prisma = require("../../lib/prisma");

const {
    calculateScore
} = require("../services/cricket.service");

const {
    generateMatchAnswer
} = require("../services/ask.service");

// Ask a question about the match
const askMatch = async (req, res) => {
    try {
        const { id: matchId } = req.params;
        const { question } = req.body;

        // Validate question
        if (
            !question ||
            typeof question !== "string" ||
            !question.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Question is required"
            });
        }

        // Check question length
        if (question.trim().length > 500) {
            return res.status(400).json({
                success: false,
                message: "Question cannot exceed 500 characters"
            });
        }

        // Find match
        const match = await prisma.match.findUnique({
            where: {
                id: matchId
            }
        });

        if (!match) {
            return res.status(404).json({
                success: false,
                message: "Match not found"
            });
        }

        // Fetch stored ball data
        const balls = await prisma.ball.findMany({
            where: {
                matchId
            },
            orderBy: {
                seq: "asc"
            }
        });

        // Calculate match score
        const score = calculateScore(balls);

        // Prepare verified match information
        const matchData = {
            matchId: match.id,
            title: match.title,
            teamA: match.teamA,
            teamB: match.teamB,
            status: match.status,
            totalRuns: score.totalRuns,
            totalWickets: score.totalWickets,
            overs: score.overs,
            runRate: score.runRate,
            totalBalls: balls.length
        };

        // Generate AI answer using stored match data
        const answer = await generateMatchAnswer(
            question.trim(),
            matchData
        );

        return res.status(200).json({
            success: true,
            question: question.trim(),
            answer
        });

    } catch (error) {
        console.error(
            "Ask Match error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Failed to process match question"
        });
    }
};

module.exports = {
    askMatch
};
