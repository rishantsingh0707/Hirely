import express from 'express';
import Job from '../model/job.js';
import Company from '../model/Company.js';
import mongoose from 'mongoose';
const router = express.Router();

// Show job details

router.get('/', async (req, res) => {
    if (req.user.role !== "admin") {
        req.flash("error", "Only admins can add Jobs");
        return res.redirect("/companies");
    }
    try {
        const job = await Job.findById(req.user.jobId);
        if (!job) return res.status(404).send('Job not found at job route');

        res.render('editJob', { job });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});


router.get('/add', (req, res) => {

  if (!req.user) {
    req.flash("error", "You must be logged in to add a job");
    return res.redirect("/auth/signin");
  }

  if (req.user.role !== "admin") {
    req.flash("error", "Only admins can add jobs");
    return res.redirect("/");
  }

  res.render("./jobs/addJob");

});

router.post('/add', async (req, res) => {

    console.log("Logged-in user at /add job :", req.user);
    if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'company')) {
        req.flash("error", "Only admin or company can add jobs");
        return res.redirect("/jobs/add");
    }
    try {
        const { title, company, description, location, salary, workModel, tenure } = req.body;

        const companyDoc = await Company.findOne({ name: company });
        if (!companyDoc) {
            req.flash("error", "Company not found in database");
            return res.redirect("/jobs/add");
        }

        const job = new Job({
            title,
            description,
            location,
            salary,
            workModel,
            tenure,
            createdBy: req.user._id,  
            companyId: companyDoc._id
        });

        await job.save();
        req.flash("success", "Job added successfully");
        res.redirect('/jobs');
    } catch (err) {
        console.error(err);
        req.flash("error", "Failed to add job");
        res.redirect("/jobs/add");
    }

});

router.get("/:id", async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "Invalid Job ID" });
    }

    try {
        console.log("User from session at Jobs Route/:", req.session.user);
        const job = await Job.findById(id).populate("companyId");
        if (!job) return res.status(404).json({ error: "Job not found" });
        res.render('jobs/jobDetails', { job });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Admin can delete job

router.post("/:id/delete", async (req, res) => {

    if (!req.user || req.user.role !== 'admin') {
        req.flash("error", "Only admin can delete jobs");
        return res.redirect("/jobs");
    }

    try {
        const { id } = req.params;
        await Job.findByIdAndDelete(id);

        req.flash("success", "Job deleted successfully");
        res.redirect('/jobs');
    } catch (err) {
        console.error(err);
        req.flash("error", "Failed to delete job");
        res.redirect("/jobs");
    }
});

// admin can edit job

router.patch("/:jobId", async (req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).flash("error", "Only admin can update jobs");
        }
        const { jobId } = req.params;
        const updates = req.body;

        const updatedjobs = await Job.findByIdAndUpdate(jobId, updates, { new: true });

        if (!updatedjobs) {
            return res.status(404).flash("error", "Job not found");
        }
        req.flash("success", "Job updated successfully");
        res.status(200).redirect('/jobs');

    } catch (error) {
        console.error(error);
        req.flash("error", "Server error");
        res.status(500).redirect('/jobs');
    }
})


export default router;
