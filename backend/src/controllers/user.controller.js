
const prisma = require("../../lib/prisma");

// Get total registered users
const getUserCount = async (req, res) => {
    try {
        const totalUsers = await prisma.user.count();

        res.status(200).json({
            success: true,
            totalUsers: totalUsers
        });

    } catch (error) {
        console.error("User count error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch user count"
        });
    }
};

module.exports = {
    getUserCount
};
