const prisma = require("../../lib/prisma");

const {
    broadcastBall,
    broadcastCommentary
} = require("../websocket/ws.server");

const {
    scorePredictions
} = require("./prediction.service");

const {
    generateCommentary
} = require("./commentary.service");

// Create a new ball delivery
const createBall = async (matchId, ballData) => {

    const newBall = await prisma.$transaction(async (tx) => {

        // Find match and increment sequence
        const match = await tx.match.update({
            where: {
                id: matchId
            },
            data: {
                lastSeq: {
                    increment: 1
                }
            }
        });

        // Create ball record
        const ball = await tx.ball.create({
            data: {
                matchId: matchId,
                seq: match.lastSeq,
                innings: ballData.innings,
                overNumber: ballData.overNumber,
                ballNumber: ballData.ballNumber,
                runs: ballData.runs,
                batsmanRuns: ballData.batsmanRuns,
                extras: ballData.extras,
                isWicket: ballData.isWicket,
                wicketType: ballData.wicketType,
                isLegalDelivery: ballData.isLegalDelivery
            }
        });

        return ball;
    });

    // Broadcast ball after successful database commit
    broadcastBall(newBall);

// Generate and broadcast AI commentary without blocking live feed
generateCommentary(newBall)
    .then((commentary) => {
        console.log(
            "AI Commentary:",
            commentary
        );

        broadcastCommentary(
            newBall.matchId,
            commentary,
            newBall.seq
        );
    })
    .catch((error) => {
        console.error(
            "AI Commentary error:",
            error.message
        );
    });

    // Check whether the over is completed
    if (
        newBall.isLegalDelivery &&
        newBall.ballNumber === 6
    ) {
        try {
            const result = await scorePredictions(
                newBall.matchId,
                newBall.innings,
                newBall.overNumber
            );

            console.log(
                "Prediction Scoring Completed:",
                result
            );

        } catch (error) {
            console.error(
                "Prediction scoring error:",
                error.message
            );
        }
    }

    return newBall;
};

module.exports = {
    createBall
};