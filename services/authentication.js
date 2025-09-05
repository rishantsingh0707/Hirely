const { name } = require("ejs");
const JWT = require("jsonwebtoken");
const secret = process.env.TOKEN_SECRET;

    function createTokenForUser(user){
        const payload = {
            _id : user._id,
            email : user.email,
            role : user.role
        };
        const token = JWT.sign(payload,secret);
        
        return token
    }

    function validateToken(token){
        const payload = JWT.verify(token,secret);
        return payload;
        
    }

module.exports ={createTokenForUser,validateToken}