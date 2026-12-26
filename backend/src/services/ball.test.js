
require("dotenv").config();

const prisma = require("../../lib/prisma");
const { createBall } = require("./ball.service");

async function testCreateBall() {
    try {
        const ball = await createBall("demo", {
            innings: 1,
            overNumber: 0,
            ballNumber: 1,
            runs: 1,
            batsmanRuns: 1,
            extras: 0,
            isWicket: false,
            wicketType: null,
            isLegalDelivery: true
        });

        console.log("Ball created successfully!");
        console.log(ball);

    } catch (error) {
        console.error("Ball creation failed:", error.message);

    } finally {
        await prisma.$disconnect();
    }
}

testCreateBall();
