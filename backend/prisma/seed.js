
require("dotenv").config();

const prisma = require("../lib/prisma");

// Create Demo Match
async function createDemoMatch() {
    try {
        const match = await prisma.match.upsert({
            where: {
                id: "demo"
            },

            update: {},

            create: {
                id: "demo",
                title: "Krikbuzz Live Demo Match",
                teamA: "India",
                teamB: "Australia",
                status: "LIVE",
                venue: "Wankhede Stadium, Mumbai",
            }
        });

        console.log("Demo match created successfully!");
        console.log("Match ID:", match.id);

    } catch (error) {
        console.error("Demo match creation failed:", error.message);

    } finally {
        await prisma.$disconnect();
    }
}

createDemoMatch();
