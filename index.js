const express = require('express');
const db = require('./db/db')
const {signup, login} = require('./auth')
const { verifyToken } = require('./middleware')

const {
    createPost,
    getAllPosts,
    getPostById,
    updatePosts,
    deletePosts
} = require('./posts')


const app = express()

app.use(express.json())


app.post('/api/signup', signup)

app.post('/api/login', login)

app.get('/api/posts', getAllPosts)

app.get('/api/posts/:id', getPostById)

app.post('/api/posts',verifyToken, createPost)

app.put('/api/posts/:id', verifyToken, updatePosts)

app.delete('/api/posts/:id', verifyToken, deletePosts)


app.listen(3500, () => {
    console.log('Server running on Port 3500')
})