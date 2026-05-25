const jwt = require('jsonwebtoken');

require('dotenv').config();

const verifyToken =  (req, res, next) => {

    const authHeader = req.headers.authorization;

    if(!authHeader){
        return res.status(401).json({error: 'No token provided'})
    }

    // create bearer token in this format ("Bearer TOKEN")
    const token = authHeader.split(' ')[1];

    if(!token){
       return res.status(401).json({error: 'Invalid Token format'})
    }
    
    try {
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY)

        req.userId = decoded.userId;
        req.username = decoded.username;

        next()
        
    } catch (error) {
        console.error(error)
    }

}

module.exports = {verifyToken}; 