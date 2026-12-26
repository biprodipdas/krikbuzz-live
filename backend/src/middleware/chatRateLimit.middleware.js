const messageRequests = new Map();

const chatRateLimit = (req, res, next) => {
    const userId = req.user.userId;
    const currentTime = Date.now();
    const timeWindow = 10 * 1000;

    const previousRequests =
        messageRequests.get(userId) || [];

    const recentRequests = previousRequests.filter(
        (timestamp) => currentTime - timestamp < timeWindow
    );

    if (recentRequests.length >= 5) {
        return res.status(429).json({
            success: false,
            message: "You can send only 5 messages every 10 seconds"
        });
    }

    recentRequests.push(currentTime);

    messageRequests.set(userId, recentRequests);

    next();
};

module.exports = {
    chatRateLimit
};