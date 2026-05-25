const db = require('./db/db')


const createPost = async (req, res) => {

    const { title, content } = req.body;

    const userId = req.userId;

    if(!title || !content){
        return res.json({error: 'Fields are required'})
    }

    try {

        const [result] = await db.query(
            'INSERT INTO posts(user_id, title, content) VALUES(?, ?, ?)',
            [userId, title, content]
        );

        const [rows] = await db.query(
            'SELECT * FROM posts WHERE id = ?',
            result.insertId
        )

        return res.status(201).json({
            message: 'Post created successfully',
            data: rows[0]
        })
        
    } catch (error) {
        console.error(error)
    }
}


// This should be public so everyone sees it so no need for checking userId 
const getAllPosts = async (req, res) => {

    try {

        let page = parseInt(req.query.page) || 1;

        let limit = parseInt(req.query.limit) || 10;
        
        const offset = (page - 1) * limit;

        let search = req.query.search;

        let searchCondition = '';

        let searchParam = []; // store the search in this array 

       if(search){
            searchCondition = 'WHERE p.title LIKE ? OR p.content LIKE ?'

            const searchTerm = `%${search}%`;

            searchParam = [searchTerm, searchTerm]
       }

       
                // get total
        const [countResult] = await db.query(
            `SELECT COUNT(*) as total FROM posts p ${searchCondition}`,
            searchParam
        )

        const total = countResult[0].total;


            // now get actual posts
        const [posts] = await db.query(
           ` 
           SELECT p.*, u.username FROM posts p JOIN users u ON p.user_id = u.id ${searchCondition}
           ORDER BY p.created_at DESC LIMIT ? OFFSET ?
           `, [...searchParam, limit, offset]
        )

        return res.status(200).json({
            data: posts,
            page: page,
            limit: limit,
            totalPages: Math.ceil(total / limit)
        }) 
    } catch (error) {
        console.error
    }
}

  // get posts by id. This also should be public

 const getPostById = async (req, res) => {

            try {

                const id = parseInt(req.params.id)

                const [rows] = await db.query(
                    'SELECT p.*, u.username FROM posts p JOIN users u ON p.user_id = u.id WHERE p.id = ?',
                    [id]
                )

                if(rows.length === 0){
                    return res.status(404).json({error: 'Post not found'})
                }

                return res.status(200).json({
                    data: rows[0]
                })
                
            } catch (error) {
                console.error(error)
            }
        }


// update posts - This should require a userId coz a user can only update it own posts

const updatePosts = async (req, res) => {

    try {

        const id = parseInt(req.params.id);

        const { title, content } = req.body;

        const userId = req.userId;

        // so now check if the post exist and does it belong to the user(userId)
        const [existingPost] = await db.query(
            'SELECT * FROM posts WHERE id = ? AND user_id = ?',
            [id, userId]
        )

        if(existingPost.length === 0){
            return res.status(404).json({error: 'Post not found or doesn\'t belong to you'})
        }

        
        // now I have to to take the new Value if updated or keep the old value if nothing is updated
        const newTitle = title !== undefined ? title : existingPost[0].title;

        const newContent = content !== undefined ? content : existingPost[0].content;


        //now update
        const [update] = await db.query(
            'UPDATE posts SET title = ?, content = ? WHERE id = ? AND user_id = ?',
            [newTitle, newContent, id, userId]
        )

        // now get the updated fields and show it to the user
        const [updatedPost] = await db.query(
            'SELECT * FROM posts WHERE id = ?',
            [id]
        )

        res.status(200).json({
            message: 'Post updated Successfully',
            data: updatedPost[0]
        })
        
    } catch (error) {
        console.error(error)
    }
}


// delete posts- This, userId is needed so that a user csn only delete it own posts
const deletePosts = async (req, res) => {
    try {

        const id = parseInt(req.params.id);

        const userId = req.userId;

        const [existing] = await db.query(
            'SELECT * FROM posts WHERE id = ? AND user_id = ?',
            [id, userId]
        )

        if(existing.length === 0){
            return res.status(404).json({error: 'Post not found or Post doesn\'t belong to you'})
        }


        const [deleteRow] = await db.query(
            'DELETE FROM posts WHERE id = ? AND user_id = ?',
            [id, userId]
        )

        res.status(200).json({
            message: 'Post deleted successfully'
        })
        
    } catch (error) {
        console.error(error)
    }
}


module.exports = {
    createPost,
    getAllPosts,
    getPostById,
    updatePosts,
    deletePosts
}