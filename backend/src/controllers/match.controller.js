
const prisma = require("../../lib/prisma");

const {
    calculateScore
} = require("../services/cricket.service");

// Get all cricket matches
const getAllMatches = async (req, res) => {
    try {
        const matches = await prisma.match.findMany({
            orderBy: {
                createdAt: "desc"
            }
        });

        return res.status(200).json({
            success: true,
            totalMatches: matches.length,
            matches: matches
        });

    } catch (error) {
        console.error("Get matches error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch matches"
        });
    }
};


const getMatchBalls = async (req, res) => {
    try {
        const { id } = req.params;

        // Read sequence number from query
        const since = Number(req.query.since ?? 0);

        // Validate sequence number
        if (!Number.isSafeInteger(since) || since < 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid sequence number"
            });
        }

        // Check whether match exists
        const match = await prisma.match.findUnique({
            where: {
                id: id
            }
        });

        if (!match) {
            return res.status(404).json({
                success: false,
                message: "Match not found"
            });
        }

        // Fetch deliveries after the given sequence
        const balls = await prisma.ball.findMany({
            where: {
                matchId: id,
                seq: {
                    gt: since
                }
            },
            orderBy: {
                seq: "asc"
            }
        });

        return res.status(200).json({
            balls: balls
        });

    } catch (error) {
        console.error("Get match balls error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch match balls"
        });
    }
};

// Get live score of a match
const getMatchScore = async (req, res) => {
    try {
        const { id } = req.params;

        // Check whether match exists
        const match = await prisma.match.findUnique({
            where: {
                id: id
            }
        });

        if (!match) {
            return res.status(404).json({
                success: false,
                message: "Match not found"
            });
        }

        // Fetch all match deliveries
        const balls = await prisma.ball.findMany({
            where: {
                matchId: id
            },
            orderBy: {
                seq: "asc"
            }
        });

        // Calculate match score
        const score = calculateScore(balls);

        return res.status(200).json({
            success: true,
            match: {
                id: match.id,
                title: match.title,
                teamA: match.teamA,
                teamB: match.teamB,
                status: match.status
            },
            score: score
        });

    } catch (error) {
        console.error(
            "Get match score error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Failed to fetch match score"
        });
    }
};


module.exports = {
    getAllMatches,
    getMatchBalls,
    getMatchScore
};
