import mongoose from "mongoose";
import express from 'express';

const companySchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String },
    website: { type: String },
    description: { type: String },
    location: { type: String },
    createdBy: { 
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, { timestamps: true });

const Company = mongoose.model("Company", companySchema);

export default Company;
