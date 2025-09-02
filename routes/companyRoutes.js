import express from "express";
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
  if (req.user.role !== "admin") {
    req.flash("error", "Only admins can add companies");
    return res.redirect("/companies/add");
  }
  res.render("company/add");
});

router.post("/add", async (req, res) => {
  try {
    if (req.user.role !== "admin") {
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
    req.flash("success", "Company added successfully");
    res.redirect("/");
  } catch (err) {
    console.error(err);
    req.flash("error", "Failed to add company");
    res.redirect("/companies");
  }
});

export default router;
