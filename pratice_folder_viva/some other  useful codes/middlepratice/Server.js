import express from "express"
import morgan from "morgan"
import cors from "cors"

const app = express()
const port = 3000

// 1. Global third-party & built-in middlewares (run on every request)
app.use(cors()) // Allows requests from other origins (like a separate frontend port)
app.use(morgan("dev")) // Logs incoming requests cleanly in the terminal
app.use(express.static("public")) // Serves files inside the "public" folder (like index.html)
app.use(express.json()) // Reads JSON sent in req.body (e.g., from Postman)
app.use(express.urlencoded({ extended: true })) // Reads HTML <form> data sent in req.body

// 2. Custom middlewares (always call next() so the request moves forward)
function logger(req, res, next) {
    console.log(`[Logger] ${req.method} ${req.url} | initial status: ${res.statusCode}`)
    next()
}

function middleware1(req, res, next) {
    console.log("[Middleware 1] Checking request before route handler...")
    next()
}

// 3. Routes (run in the exact order middlewares/handlers are listed)
app.get("/user", logger, middleware1, (req, res) => {
    console.log("[Route GET /user] Running main logic")
    res.send("<h1>this is logic function....</h1>")
})

app.get("/about", logger, (req, res) => {
    console.log("[Route GET /about] Running about logic")
    res.send("This is about logic")
})

// Matches the <form action="/user" method="POST"> in public/index.html
app.post("/user", logger, middleware1, (req, res) => {
    console.log("[Route POST /user] Received body:", req.body)
    res.status(201).json({
        message: "User form data received!",
        success: true,
        data: req.body
    })
})

// 4. Start the server
app.listen(port, () => {
    console.log(`Server has started at port : ${port}`)
})