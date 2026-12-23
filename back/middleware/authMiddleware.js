import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "79bd338fe093490897e5f7be1f7";

export const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "Token manquant" });
  }

  const token = authHeader.split(" ")[1]; // "Bearer TOKEN"

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // ✅ IMPORTANT
    next();
  } catch (err) {
    return res.status(403).json({ message: "Token invalide" });
  }
};
