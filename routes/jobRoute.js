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
        if (!job) return res.status(404).send('Job not found');

        res.render('editJob', { job });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

router.get("/:id", async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "Invalid Job ID" });
    }

    try {
        const job = await Job.findById(id);
        if (!job) return res.status(404).json({ error: "Job not found" });
        res.render('jobs/jobDetails', { job });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/add', (req, res) => {
    const user = req.session.user;
    console.log("Logged-in user:", user);
    if (req.user.role !== 'admin') {
        return res.status(403).flash("error", "Only admin can add jobs");
    }
    res.render('addJob');
});

router.post('/add', async (req, res) => {
    console.log("Logged-in user:", user);
    if (!user || (user.role !== 'admin' && user.role !== 'company')) {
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

        // ✅ Use companyDoc._id for companyId
        const job = new Job({
            title,
            company,  // keep plain text for display if you want
            description,
            location,
            salary,
            workModel,
            tenure,
            createdBy: user._id,
            companyId: companyDoc._id  // 👈 required ObjectId reference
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


// Admin can delete job

router.post("/:id/delete", async (req, res) => {
    const user = req.session.user;

    if (!user || user.role !== 'admin') {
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
