import express from "express";
import Job from "../model/job.js";
import { Application } from "../model/application.js";
import Company from "../model/Company.js";
const router = express.Router();

// Add a new company (admin only)

router.get('/', async (req, res) => {
  if (req.user.role !== "admin") {
    req.flash("error", "Only admins can add companies");
    return res.redirect("/companies");
  }
  try {
    const company = await Company.findById(req.user.companyId);
    if (!company) return res.status(404).send('Company not found');

    res.render('edit-company', { company });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});


router.get("/add", (req, res) => {

  console.log("Logged-in user at add job:", req.user);
  if (!req.user) {
    req.flash("error", "You must be logged in to add a company");
    return res.redirect("/auth/signin");
  }
  if (req.user.role !== "admin") {
    req.flash("error", "Only admins can add companies");
    return res.redirect("/");
  }
  res.render("./company/add");
});

router.post("/add", async (req, res) => {
  try {
    if (!req.user || req.user.role !== "admin") {
      req.flash("error", "Only admins can add companies");
      return res.redirect("/companies");
    }

    const { name, description, location, website } = req.body;

    const company = new Company({
      name,
      description,
      location,
      website,
      createdBy: req.user._id
    });

    await company.save();

    await User.findByIdAndUpdate(req.user._id, { companyId: company._id });

    req.flash("success", "Company added successfully");
    res.redirect("/");
  } catch (err) {
    console.error(err);
    req.flash("error", "Failed to add company");
    res.redirect("/companies");
  }
});

// Accept application

router.post("/:appId/accept", async (req, res) => {
  try {
    const application = await Application.findById(req.params.appId).populate("jobId");

    if (!application) return res.status(404).send("Application not found");

    // Check if logged-in user is an admin of the same company
    if (
      req.user.role !== "admin" ||
      String(application.jobId.company) !== String(req.user.company)
    ) {
      return res.status(403).send("Not authorized to accept this application");
    }

    application.status = "accepted";
    await application.save();
    req.flash("success", "Application accepted");
    res.redirect(`/applications/comp/${req.user.companyId}`);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// Reject application

router.post("/:appId/reject", async (req, res) => {
  try {
    const application = await Application.findById(req.params.appId);

    if (!application) return res.status(404).send("Application not found");

    if (req.user.role !== "admin") {
      return res.status(403).send("Not authorized");
    }

    application.status = "rejected";
    await application.save();

    req.flash("success", "Application rejected");
    res.redirect(`/applications/comp/${req.user.companyId}`);
  } catch (err) {
    res.status(500).send("Server error");
  }
});


export default router;
