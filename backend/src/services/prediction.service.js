
const prisma = require("../../lib/prisma");

// Prediction bucket order
const buckets = ["0-5", "6-10", "11+"];

// Score predictions after an over is completed
const scorePredictions = async (
    matchId,
    innings,
    overNumber
) => {

    // Get all deliveries of the over
    const balls = await prisma.ball.findMany({
        where: {
            matchId,
            innings,
            overNumber
        }
    });

    // Check whether over is completed
    const legalBalls = balls.filter(
        ball => ball.isLegalDelivery
    ).length;

    if (legalBalls < 6) {
        throw new Error("Over is not completed yet");
    }

    // Calculate total runs in the over
    const totalRuns = balls.reduce(
        (total, ball) => total + ball.runs,
        0
    );

    // Determine actual bucket
    let actualBucket;

    if (totalRuns <= 5) {
        actualBucket = "0-5";
    } else if (totalRuns <= 10) {
        actualBucket = "6-10";
    } else {
        actualBucket = "11+";
    }

    // Find unscored predictions
    const predictions = await prisma.prediction.findMany({
        where: {
            matchId,
            innings,
            overNumber,
            isScored: false
        }
    });

    // Calculate points
    for (const prediction of predictions) {

        const predictedIndex = buckets.indexOf(
            prediction.bucket
        );

        const actualIndex = buckets.indexOf(
            actualBucket
        );

        let points = 0;

        if (predictedIndex === actualIndex) {
            points = 10;
        } else if (
            Math.abs(predictedIndex - actualIndex) === 1
        ) {
            points = 3;
        }

        await prisma.prediction.update({
            where: {
                id: prediction.id
            },
            data: {
                points,
                isScored: true
            }
        });
    }

    return {
        totalRuns,
        actualBucket,
        scoredPredictions: predictions.length
    };
};

module.exports = {
    scorePredictions
};
