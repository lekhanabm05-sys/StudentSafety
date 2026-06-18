const jwt = require("jsonwebtoken");

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  console.log("🛡️ Auth Header:", authHeader);
  console.log("🧪 Extracted Token:", token);

  if (!token) {
    console.error("❌ No token provided");
    return res.status(401).json({ message: "No token provided" });
  }

  jwt.verify(
    token,
    process.env.JWT_SECRET || "ecoders_jwt_secret",
    (err, user) => {
      if (err) {
        console.error("❌ Token verification failed", err.message);
        return res.status(403).json({ message: "Token is invalid" });
      }

      console.log("✅ Token verified:", user);
      req.user = user;
      next();
    }
  );
};

module.exports = authenticateToken;
