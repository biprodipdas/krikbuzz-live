const authorizeAdmin = (req, res, next) => {

    // Check user role
    if (!req.user || req.user.role !== "ADMIN") {
        return res.status(403).json({
            success: false,
            message: "Access denied. Admin permission required."
        });
    }

    // Allow admin request
    next();
};

module.exports = {
    authorizeAdmin
};
