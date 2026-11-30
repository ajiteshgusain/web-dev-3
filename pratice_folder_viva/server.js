import express from 'express'
import router from './routes/userRoutes.js'

const app = express()
const port = 3000

app.use(express.json())
app.use(router)

function invalidRoute(req, res, next) {
    res.status(404).json({
        message: 'route not found',
        success: false
    })
}

app.use(invalidRoute)

app.listen(port, () => {
    console.log('server has started at port', port)
})