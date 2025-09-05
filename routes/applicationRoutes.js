import express from 'express';
import multer from 'multer';
import { Application } from '../model/application.js';
import Job from "../model/job.js";
import flash from "connect-flash";
import path from 'path';
import { upload } from "../middleware/upload.js";
const router = express.Router();

// Apply for a job

router.get('/app/:jobId', async (req, res) => {
    const user = req.user;
    if (!user) {
        req.flash("error", "You must be logged in to apply for a job");
        return res.redirect('/signin');

    }
    const { jobId } = req.params;
    try {
        const job = await Job.findById(jobId).populate("companyId");
        if (!job) {
            return res.status(404).flash("error", "Job not found");
        }
        res.render('application/applyJob', { job });
    } catch (error) {
        req.flash("error", "Server error");
        res.status(500).redirect('/jobs');
    }
});

router.post('/app/:jobId', upload.single('resume'), async (req, res) => {
    const { name, email, phone, skills } = req.body;
    const { jobId } = req.params;
    const job = await Job.findById(jobId);

    const application = new Application({
        name,
        email,
        phone,
        skills: skills.split(',').map(s => s.trim()),
        resumeFilePath: `/resume/${req.file.filename}`,
        jobId,
        companyId: job.companyId,
        user: req.user._id

    });
    console.log("File saved at:", req.file.path);
    await application.save();
    req.flash("success", "Application submitted successfully");
    res.status(201).redirect(`/`);
});

// View applications for a company (admin only)

router.get("/comp/:companyId", async (req, res) => {

    console.log("hit /applications/:companyId");

    if (!req.user) {
        req.flash("error", "You must be logged in");
        return res.redirect("/auth/signin");
    }

    // Check admin + company match
    if (req.user.role !== "admin" || req.user.companyId.toString() !== req.params.companyId) {
        req.flash("error", "Access denied");
        return res.redirect("/"); // or 403 page
    }

    try {
        const applications = await Application.find({ companyId: req.params.companyId });
        res.render("company/companyApplications", { applications });
    } catch (err) {
        console.error(err);
        req.flash("error", "Failed to fetch applications");
        res.redirect("/");
    }
});

export default router;
