const jwt = require("jsonwebtoken");

const authMiddleware = (roles = []) => {
  return (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      console.log("Access Denied: No token provided");
      return res
        .status(401)
        .json({ message: "Access Denied: No token provided" });
    }

    const token = authHeader.split(" ")[1];
    console.log("Received Token:", token);

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Attach user information to the request object
      req.user = decoded;

      // Check if the user has the appropriate role (if roles are provided)
      if (roles.length && !roles.includes(req.user.role)) {
        console.log("Forbidden: Insufficient permissions");
        return res
          .status(403)
          .json({ message: "Forbidden: Insufficient permissions" });
      }

      next();
    } catch (error) {
      console.error("JWT Error:", error.message);

      // Handle token expiry or invalid token
      if (error.name === "TokenExpiredError") {
        return res
          .status(401)
          .json({ message: "Session expired, please login again" });
      }

      return res
        .status(401)
        .json({ message: "Invalid token", error: error.message });
    }
  };
};

module.exports = authMiddleware;
