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
import path from "path";
import { fileURLToPath } from "url";
import session from "express-session";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));
const app = express();

// body parser middleware

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files

app.use(express.static('public'));

// Cookies and session

app.use(
  session({
    secret: "supersecret",
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 * 24 }
  })
);

app.use(cookieParser());

app.use(flash());
app.use((req, res, next) => {
  res.locals.error = req.flash("error");
  res.locals.success = req.flash("success");
  res.locals.user = req.user || null;
  next();
});

// Authentication middleware

app.use(checkForAuthenticationCookies("Token"));

// ---------- View Engine ----------

app.set('view engine', 'ejs');
app.set('views', './views');

// ---------- Routes ----------

app.use('/auth', userRoute);
app.use('/jobs', jobRoutes);
app.use('/applications', applicationRoutes);
app.use('/companies', companyRoutes);

// Home page public

app.get('/', async (req, res) => {
  try {
    const jobs = await Job.find()
    res.render('home', { jobs});
  } catch (error) {
    req.flash("error", "Failed to fetch jobs");
    res.redirect('/');
  }
});

app.listen(3000, () => console.log('Server running on port 3000'));

