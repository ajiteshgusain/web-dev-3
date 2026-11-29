import User from '../model/userModel.js'

const getUser = async (req, res) => {
    try {
        // Optional filter example from Day 9: User.find({ age: { $gt: 20 } })
        const users = await User.find()

        res.status(200).json({
            message: 'data fetched successfully...',
            success: true,
            users
        })
    } catch (error) {
        res.status(500).json({
            message: 'something went wrong internal server error....',
            error: error.message,
            success: false
        })
    }
}

const createUser = async (req, res) => {
    try {
        const { name, age, gender } = req.body

        if (!name || !age || !gender) {
            return res.status(400).json({
                message: 'data not provided',
                success: false
            })
        }

        const user = await User.create({ name, age, gender })

        res.status(201).json({
            message: 'data created successfully...',
            success: true,
            user
        })
    } catch (error) {
        res.status(500).json({
            message: 'something went wrong internal server error....',
            error: error.message,
            success: false
        })
    }
}

const updateUser = async (req, res) => {
    try {
        const { name, age, gender } = req.body
        const { id } = req.params

        if (!name && !age && !gender) {
            return res.status(400).json({
                message: 'data not provided',
                success: false
            })
        }

        const updateFields = {}
        if (name) updateFields.name = name
        if (age) updateFields.age = age
        if (gender) updateFields.gender = gender

        const user = await User.findByIdAndUpdate(
            id,
            { $set: updateFields },
            { new: true }
        )

        if (!user) {
            return res.status(404).json({
                message: 'user not found',
                success: false
            })
        }

        res.status(200).json({
            message: 'data updated successfully...',
            success: true,
            user
        })
    } catch (error) {
        res.status(500).json({
            message: 'something went wrong internal server error....',
            error: error.message,
            success: false
        })
    }
}

const deleteUser = async (req, res) => {
    try {
        const { id } = req.params

        const user = await User.findByIdAndDelete(id)

        if (!user) {
            return res.status(404).json({
                message: 'user not found',
                success: false
            })
        }

        res.status(200).json({
            message: 'user deleted successfully....',
            success: true,
            user
        })
    } catch (error) {
        res.status(500).json({
            message: 'something went wrong internal server error....',
            error: error.message,
            success: false
        })
    }
}

const getUserById = async (req, res) => {
    try {
        const { id } = req.params

        const user = await User.findById(id)

        if (!user) {
            return res.status(404).json({
                message: 'data did not found...',
                success: false
            })
        }

        res.status(200).json({
            message: 'user found successfully...',
            success: true,
            user
        })
    } catch (error) {
        res.status(500).json({
            message: 'something went wrong internal server error....',
            error: error.message,
            success: false
        })
    }
}

// Day 5 helper controller: logs incoming request details and responds with 201
const inspectRequest = (req, res) => {
    try {
        console.log('URL:', req.url)
        console.log('Method:', req.method)
        console.log('Body:', req.body)
        console.log('Params:', req.params)
        console.log('Query:', req.query)
        console.log('Headers:', req.headers)

        res.status(201).json({
            message: 'this main logic',
            success: true,
            url: req.url,
            method: req.method,
            params: req.params,
            query: req.query,
            body: req.body
        })
    } catch (error) {
        res.status(500).json({
            message: 'something went wrong internal server error....',
            error: error.message,
            success: false
        })
    }
}

export { getUser, createUser, updateUser, deleteUser, getUserById, inspectRequest }