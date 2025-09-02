import express from 'express';
import multer from 'multer';
import { Application } from '../model/application.js';
import Job from "../model/job.js";
import flash from "connect-flash";
import path from 'path';

const router = express.Router();
const upload = multer({ dest: 'public/uploads' });

// Apply for a job

router.get('/:jobId', async (req, res) => {
    if (!req.user) {
        req.flash("error", "You must be logged in to apply for a job");
        return res.redirect('/signin');
    }
    const { jobId } = req.params;
    try {
        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).flash("error", "Job not found");
        }
        res.render('application/applyJob', { job });
    } catch (error) {
        req.flash("error", "Server error");
        res.status(500).redirect('/jobs');
    }
});

router.post('/:jobId', upload.single('resume'), async (req, res) => {
    const { name, email, phone, skills } = req.body;
    const { jobId } = req.params;
    const job = await Job.findById(jobId);

    const application = new Application({
        name,
        email,
        phone,
        skills: skills.split(',').map(s => s.trim()),
        resumeFilePath: req.file.path,
        jobId,
        companyId: job.companyId,   
        user: req.user._id        

    });

    await application.save();
    req.flash("success", "Application submitted successfully");
    res.status(201).redirect(`/`);
});

// View applications for a job

router.get("/company/:companyId", async (req, res) => {
    try {
        // Check if logged in user is admin of this company
        if (req.user.role !== "admin" || req.user.companyId.toString() !== req.params.companyId) {
            return res.status(403).send("Unauthorized");
        }

        // Find all jobs of this company
        const jobs = await Job.find({ companyId: req.params.companyId });
        const jobIds = jobs.map(job => job._id);

        // Fetch applications for these jobs
        const applications = await Application.find({ jobId: { $in: jobIds } })
            .populate("jobId", "title company")  // show job info
            .populate("user", "name email");    // show applicant info

        res.render("company/companyApplications", { applications });
    } catch (err) {
        console.error(err);
        res.status(500).send("Server error");
    }
});

// Accept application

router.post("/:appId/accept", async (req, res) => {
    try {
        const application = await Application.findById(req.params.appId).populate("job");

        if (!application) return res.status(404).send("Application not found");

        // Check if logged-in user is an admin of the same company
        if (
            req.user.role !== "admin" ||
            String(application.job.company) !== String(req.user.company)
        ) {
            return res.status(403).send("Not authorized to accept this application");
        }

        application.status = "accepted";
        await application.save();

        res.redirect(`/applications/${req.params.appId}`);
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

        res.redirect(`/applications/${req.params.appId}`);
    } catch (err) {
        res.status(500).send("Server error");
    }
});

export default router;
