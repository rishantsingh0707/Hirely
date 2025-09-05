import jwt from "jsonwebtoken";
import User from "../model/user.js";

function checkForAuthenticationCookies(cookieName) {
  return async (req, res, next) => {
    const token = req.cookies[cookieName];

    if (!token) {
      res.locals.user = null;
      return next();
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findById(decoded._id)
        .select("name role companyId profileImageURL");

      if (!user) {
        res.locals.user = null;
        return next();
      }

      req.user = user;
      res.locals.user = {
        ...user.toObject(),
        companyId: user.companyId ? user.companyId.toString() : null
      };

      next();
    } catch (error) {
      console.error("JWT verification error:", error.message);
      res.locals.user = null;
      next();
    }
  };
}

export default checkForAuthenticationCookies;
