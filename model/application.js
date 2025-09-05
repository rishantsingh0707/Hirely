import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
    user: { 
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    name: { 
        type: String,
        required: true
    },
    email: { 
        type: String,
        required: true 
    },
    phone: { 
        type: String,
        required: true 
    },
    skills: { 
        type: [String],
    },
    resumeFilePath: { 
        type: String,
        required: true 
    },
    jobId: { 
        type: mongoose.Schema.Types.ObjectId,
        ref: "Job",
        required: true 
    },
    companyId: {   
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: true
    },
    status: {
        type: String,
        enum: ["Pending", "Accepted", "Rejected", "Under Review","accepted","rejected","under review"],
        default: "Pending"
    }
},{timestamps: true});

export const Application = mongoose.model('Application', applicationSchema);

