const bcrypt = require('bcrypt');
const db = require('./db/db');
const jwt = require('jsonwebtoken');

require('dotenv').config();

const signup = async (req, res) => {

    const { username, email, password } = req.body;
    
        if(!username || !email || !password){
            return res.status(400).json({error: 'Fields are required'})
        }
   
    try {

        const [rows] = await db.query(
            'SELECT * FROM users WHERE username = ? OR email = ?',
            [username, email]
        )

        if(rows.length > 0){
            return res.json({error: 'Username or email already exists'})
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const [insertUser] = await db.query(
            'INSERT INTO users(username, email, password) VALUES(?, ?, ?)',
            [username, email, hashedPassword]
        )


        res.status(201).json({
            message: 'User created successfully',
            userId: insertUser.insertId
        })

    
        
    } catch (error) {
        console.log(error)
    }
}

const login = async (req, res) => {
    const { email, password } = req.body;

    if(!email || !password){
        return res.status(400).json({error: 'All fields are required'})
    }

    try {

        const [rows] = await db.query(
            'SELECT * FROM users WHERE email = ?',
            [email]
        )

        if(rows.length === 0){
            return res.status(400).json({error: 'Invalid Credentials'})
        }

        const user = rows[0];

        const isMatch = await bcrypt.compare(password, user.password)

        if(!isMatch){
            return res.status(400).json({error: 'Wrong Email or Password'})
        }

        const token = jwt.sign(
            { userId: user.id, username: user.username},
            process.env.JWT_SECRET_KEY,
            { expiresIn: '7d'}
        )


        res.status(200).json({
            message: 'Login Sucessfully',
            token: token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email
            }
        })

        
    } catch (error) {
        console.log(error)
    }
}


module.exports = { signup, login }