const {
    generateDemoBall
} = require("../simulator/ball.simulator");

// Manually generate a demo ball (Admin only)
const simulateMatch = async (req, res) => {
    try {
        const { id: matchId } = req.params;

        // Currently simulator supports only demo match
        if (matchId !== "demo") {
            return res.status(400).json({
                success: false,
                message: "Simulator currently supports only demo match"
            });
        }

        // Generate one ball
        await generateDemoBall();

        return res.status(200).json({
            success: true,
            message: "Demo ball simulation triggered successfully"
        });

    } catch (error) {
        console.error(
            "Simulation error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Failed to simulate match"
        });
    }
};

module.exports = {
    simulateMatch
};