import mongoose from "mongoose";
import express from 'express';

const companySchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String },
    location: { type: String },
    createdBy: {   // The admin user for this company
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, { timestamps: true });

const Company = mongoose.model("Company", companySchema);

export default Company;
