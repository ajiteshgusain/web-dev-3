import fs from 'fs'

function getData() {
    let data = fs.readFileSync('./database/data.json', 'utf-8')
    data = JSON.parse(data)
    return data
}

const getUser = (req, res) => {
    try {
        let user = getData()

        res.status(200).json({
            message: 'data fetched successfully...',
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

const createUser = (req, res) => {
    try {
        let { name, age, id } = req.body

        if (!name || !age || !id) {
            return res.status(400).json({
                message: 'data not provided',
                success: false
            })
        }

        let data = getData()
        data.push({ name, age, id })
        fs.writeFileSync('./database/data.json', JSON.stringify(data, null, 3))

        res.status(200).json({
            message: 'data created successfully...',
            data,
            success: true
        })
    } catch (error) {
        res.status(500).json({
            message: 'something went wrong internal server error....',
            error: error.message,
            success: false
        })
    }
}

const updateUser = (req, res) => {
    try {
        let { name, age } = req.body
        let id = req.params.id

        if (!name && !age) {
            return res.status(400).json({
                message: 'data not provided',
                success: false
            })
        }

        let data = getData()
        let user = data.find(e => e.id === Number(id))

        if (!user) {
            return res.status(404).json({
                message: 'user not found',
                success: false
            })
        }

        if (name) {
            user.name = name
        }

        if (age) {
            user.age = age
        }

        fs.writeFileSync('./database/data.json', JSON.stringify(data, null, 3))

        res.status(200).json({
            message: 'data updated successfully...',
            success: true,
            user,
            data
        })
    } catch (error) {
        res.status(500).json({
            message: 'something went wrong internal server error....',
            error: error.message,
            success: false
        })
    }
}

const deleteUser = (req, res) => {
    try {
        let id = req.params.id
        let data = getData()
        let index = data.findIndex(e => e.id === Number(id))

        if (index === -1) {
            return res.status(404).json({
                message: 'user not found',
                success: false
            })
        }

        data.splice(index, 1)
        fs.writeFileSync('./database/data.json', JSON.stringify(data, null, 3))

        res.status(200).json({
            message: 'user deleted successfully....',
            success: true,
            data
        })
    } catch (error) {
        res.status(500).json({
            message: 'something went wrong internal server error....',
            error: error.message,
            success: false
        })
    }
}

const getUserById = (req, res) => {
    try {
        const { id } = req.params
        let data = getData()
        let user = data.find(e => e.id === Number(id))

        if (!user) {
            return res.status(404).json({
                message: "data did not found...",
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