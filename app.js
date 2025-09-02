import dotenv from "dotenv";
dotenv.config();
import express from 'express';
import cookieParser from "cookie-parser";
import mongoose from 'mongoose';
import userRoute from './routes/userRoute.js';
import jobRoutes from './routes/jobRoute.js';
import applicationRoutes from './routes/applicationRoutes.js';
import companyRoutes from './routes/companyRoutes.js';
import checkForAuthenticationCookies from './middleware/auth.js';
import Job from './model/job.js';
import flash from "connect-flash";
import session from "express-session";

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

dotenv.config();
const app = express();

app.use(
  session({
    secret: "supersecret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24 // 1 day
    }
  })
);

app.use(flash());

app.use((req, res, next) => {
  res.locals.error = req.flash("error");
  res.locals.success = req.flash("success");
  next();
});
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

app.use(cookieParser());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.set('view engine', 'ejs');
app.set('views', './views');

app.get('/', async (req, res) => {
  try {
    const jobs = await Job.find();
    res.render('home', { jobs });
  } catch (error) {
    req.flash("error", "Failed to fetch jobs");
    res.redirect('/');
  }
});

app.use('/auth', userRoute);
app.use(checkForAuthenticationCookies("Token")); // Apply auth middleware globally

app.use('/jobs', jobRoutes);
app.use('/applications', applicationRoutes);
app.use('/companies', companyRoutes);

app.listen(3000, () => console.log('Server running on port 3000'));
