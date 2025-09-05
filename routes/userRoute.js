import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../model/user.js';
import Job from '../model/job.js';
const router = express.Router();

// Register
router.get('/signup', async (req, res) => {
  const users = await User.find();
  res.render('signup', { users });
});

router.post('/signup', async (req, res) => {
  const { name, email, password, role, profileImageURL } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashedPassword, role, profileImageURL });
    await user.save();

    // Store user in session so navbar & home can access it
    req.session.user = user;

    req.flash("success", "Signup successful! Welcome 🎉");
    res.redirect("/");

  } catch (err) {
    req.flash("error", err.message);
    console.log(err);
    return res.redirect("/auth/signup");  // better UX, send back to signup not signin
  }

});

// Login

router.get('/signin', async (req, res) => {
  const users = await User.find();
  res.render('signin', { users });
});

router.post('/signin', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      req.flash("error", "User not found");
      return res.redirect("/auth/signin");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      req.flash("error", "Invalid credentials");
      return res.redirect("/auth/signin");
    }

    const token = jwt.sign(
      {
        _id: user._id,
        name: user.name,
        role: user.role,
        companyId: user.companyId,
        profileImageURL: user.profileImageURL
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );
    res.cookie("Token", token, {
      httpOnly: true,
      secure: false,
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.redirect("/");
  } catch (err) {
    req.flash("error", "Failed to sign in");
    res.redirect("/auth/signin");
  }
});


// Logout 

router.get("/logout", (req, res) => {
  req.session.destroy(err => {
    if (err) {
      console.error("Session destroy error:", err);
      req.flash("error", "Failed to log out");
      return res.redirect("/");
    }

    res.clearCookie("Token");

    res.redirect("/auth/signin");
  });
});

export default router;
