
// express
const express = require('express')
const app = express()
require('express-async-errors')

// dotenv
const dotenv = require('dotenv').config()

// rest of the packages
const morgan = require('morgan')
const cookieParser = require('cookie-parser')

// db connection
const connectDB = require('./db/connect')
const dns = require('node:dns')
dns.setServers(['8.8.8.8',])



// middleware
const userRouter = require('./routes/userRoutes')
const authRouter = require('./routes/authRoutes')
const productRouter = require('./routes/productRoutes')
const reviewRouter = require('./routes/reviewRoutes')
const orderRouter = require('./routes/orderRoutes')
const notFound = require('./middleware/not-found')
const errorHandlerMiddleware = require('./middleware/error-handler')
const fileUpload = require('express-fileupload')
const rateLimiter = require('express-rate-limit')
const helmet = require('helmet')
const xss = require('xss-clean')
const cors = require('cors')
const mongoSanitize = require('express-mongo-sanitize')


app.set('trust proxy', 1)
app.use(rateLimiter({
  windowsMs:15 * 60 * 1000,
  max: 60
}))
app.use(helmet())
app.use(cors())
app.use(xss())
app.use(mongoSanitize())
app.use(morgan('tiny'))
app.use(express.json())
app.use(cookieParser(process.env.JWT_SECRET))
app.use(express.static('./public'))
app.use(fileUpload())



// homepage
app.get('/', (req, res) => {
  res.send('e-commerce API!')
})
app.get('/api/v1', (req, res) => {
  console.log(req.signedCookies)
  res.send('e-commerce API!')
})

// routers
app.use('/api/v1/auth', authRouter)
app.use('/api/v1/users', userRouter)
app.use('/api/v1/products', productRouter)
app.use('/api/v1/reviews', reviewRouter)
app.use('/api/v1/orders', orderRouter)

app.use(errorHandlerMiddleware)
app.use(notFound)



const PORT = process.env.PORT || 5000
const start = async () => {
  try {
    await connectDB(process.env.MONGO_URI)
    app.listen(PORT, 
      console.log('\x1b[35m%s\x1b[0m', `Server is listening on port ${PORT}...`)  //cyan
    )
  
  } catch (error) {
    console.error(error)
  }
}

start()
