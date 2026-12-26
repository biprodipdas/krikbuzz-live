
const prisma = require("../../lib/prisma");
const { createBall } = require("../services/ball.service");

let simulatorInterval = null;
let isGenerating = false;

// Generate one demo delivery
const generateDemoBall = async () => {
    if (isGenerating) {
    throw new Error("A ball is already being generated");
}

    isGenerating = true;

    try {
        const match = await prisma.match.findUnique({
            where: {
                id: "demo"
            }
        });

        if (!match) {
            throw new Error("Demo match not found");
        }

        // Count legal deliveries in innings 1
        const legalBalls = await prisma.ball.count({
            where: {
                matchId: "demo",
                innings: 1,
                isLegalDelivery: true
            }
        });

        const runsOptions = [0, 1, 2, 3, 4, 6];

        const isWicket = Math.random() < 0.05;

        const batsmanRuns = isWicket
            ? 0
            : runsOptions[
                Math.floor(Math.random() * runsOptions.length)
            ];

        // Save delivery in PostgreSQL
        await createBall("demo", {
            innings: 1,
            overNumber: Math.floor(legalBalls / 6),
            ballNumber: (legalBalls % 6) + 1,
            runs: batsmanRuns,
            batsmanRuns: batsmanRuns,
            extras: 0,
            isWicket: isWicket,
            wicketType: isWicket ? "BOWLED" : null,
            isLegalDelivery: true
        });

        console.log(
            `Demo Ball Generated | Over: ${Math.floor(legalBalls / 6)}.${(legalBalls % 6) + 1} | Runs: ${batsmanRuns} | Wicket: ${isWicket}`
        );

    } catch (error) {
        console.error("Ball simulator error:", error.message);

    } finally {
        isGenerating = false;
    }
};

// Start simulator
const startBallSimulator = () => {
    if (simulatorInterval) {
        console.log("Ball simulator is already running");
        return;
    }

    console.log("Krikbuzz Live Ball Simulator Started");

    // Generate first ball immediately
    generateDemoBall();

    // Generate another ball every 2.5 seconds
    simulatorInterval = setInterval(() => {
        generateDemoBall();
    }, 2500);
};

module.exports = {
    startBallSimulator,
    generateDemoBall
};
