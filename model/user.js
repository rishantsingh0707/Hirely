import mongoose from "mongoose";
import { type } from "os";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },

    profileImageURL: {
        type: String,
        default: "/images/Default_Profile_Image.png"
    },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company" },
    role: {
        type: String,
        enum: ["user", "company","admin"],
        default: "user"
    },
},{timestamps: true});


const User = mongoose.model("User", userSchema);
export default User;