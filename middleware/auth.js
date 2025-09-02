import jwt from 'jsonwebtoken';
import User from '../model/user.js';

function checkForAuthenticationCookies(cookieName) {
  return async (req, res, next) => {
    const tokenCookieValue = req.cookies[cookieName];

    if (!tokenCookieValue) {
      if ('/'.includes(req.path)) {
        res.locals.user = null;
        return next();
      }
      req.flash("error", "No token, please login");
      return res.redirect('/auth/signin');
    }

    try {
      const decoded = jwt.verify(tokenCookieValue, process.env.JWT_SECRET);

const user = await User.findById(decoded.id).select('name role');
      if (!user) {
        req.flash("error", "User not found");
        return res.redirect('/auth/signin');
      }

      req.user = user;
      res.locals.user = user;
      
      next();
    } catch (error) {
      return res.status(401).json({ message: "Unauthorized" });
    }
  };
}


export default checkForAuthenticationCookies;
