import jwt from "jsonwebtoken";

export const authMiddleware = (req, res, next) => {
  try {
    const rutasPublicas = [
      "/api/ciudadano/login",
      "/api/ciudadano/register",
      "/"
    ];

    if (rutasPublicas.includes(req.path)) return next();

    const authHeader = req.headers["authorization"];
    if (!authHeader) return res.status(401).json({ message: "No hi ha token" });

    const token = authHeader.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Token no vàlid" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = decoded;
    next();
  } catch (err) {
    console.error("Error middleware auth:", err);
    res.status(401).json({ message: "Token no vàlid o expirat" });
  }
};
