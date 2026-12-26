
const prisma = require("../../lib/prisma");

// Submit a prediction
const createPrediction = async (req, res) => {
    try {
        const { id: matchId } = req.params;

        const {
            innings,
            over,
            bucket
        } = req.body;

        const userId = req.user.userId;

        // Validate required fields
        if (
            innings === undefined ||
            over === undefined ||
            !bucket
        ) {
            return res.status(400).json({
                success: false,
                message: "Innings, over and bucket are required"
            });
        }

        // Validate innings and over
        if (
            !Number.isInteger(innings) ||
            innings < 1 ||
            !Number.isInteger(over) ||
            over < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid innings or over number"
            });
        }

        // Validate prediction bucket
        const allowedBuckets = ["0-5", "6-10", "11+"];

        if (!allowedBuckets.includes(bucket)) {
            return res.status(400).json({
                success: false,
                message: "Invalid prediction bucket"
            });
        }

        // Check whether match exists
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

        // Check whether the over has already started
        const overStarted = await prisma.ball.findFirst({
            where: {
                matchId,
                innings,
                overNumber: over
            }
        });

        if (overStarted) {
            return res.status(400).json({
                success: false,
                message: "Prediction is locked. This over has already started."
            });
        }

        // Check whether user already predicted
        const existingPrediction = await prisma.prediction.findUnique({
            where: {
                userId_matchId_innings_overNumber: {
                    userId,
                    matchId,
                    innings,
                    overNumber: over
                }
            }
        });

        if (existingPrediction) {
            return res.status(409).json({
                success: false,
                message: "Prediction already submitted for this over"
            });
        }

        // Create prediction
        const prediction = await prisma.prediction.create({
            data: {
                userId,
                matchId,
                innings,
                overNumber: over,
                bucket
            }
        });

        return res.status(201).json({
            success: true,
            message: "Prediction submitted successfully",
            prediction
        });

    } catch (error) {
        console.error(
            "Create prediction error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Failed to submit prediction"
        });
    }
};


// Get prediction leaderboard
const getLeaderboard = async (req, res) => {
    try {
        const { id: matchId } = req.params;

        // Check whether match exists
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

        // Get scored predictions grouped by user
        const leaderboardData = await prisma.prediction.groupBy({
            by: ["userId"],
            where: {
                matchId,
                isScored: true
            },
            _sum: {
                points: true
            },
            _count: {
                _all: true
            },
            orderBy: {
                _sum: {
                    points: "desc"
                }
            }
        });

        // Get user IDs
        const userIds = leaderboardData.map(
            item => item.userId
        );

        // Fetch user names
        const users = await prisma.user.findMany({
            where: {
                id: {
                    in: userIds
                }
            },
            select: {
                id: true,
                name: true
            }
        });

        // Create user lookup
        const userMap = new Map(
            users.map(user => [user.id, user])
        );

        // Prepare leaderboard
        const leaderboard = leaderboardData.map(
            (item, index) => ({
                rank: index + 1,
                userId: item.userId,
                name: userMap.get(item.userId)?.name || "Unknown",
                points: item._sum.points || 0,
                scoredPredictions: item._count._all
            })
        );

        return res.status(200).json({
            success: true,
            totalUsers: leaderboard.length,
            leaderboard
        });

    } catch (error) {
        console.error(
            "Leaderboard error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Failed to fetch leaderboard"
        });
    }
};


module.exports = {
    createPrediction,
    getLeaderboard
};
