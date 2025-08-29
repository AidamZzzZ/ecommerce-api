import express from "express";
import authRouter from "./api/auth.js";
import categoryRouter from "./api/categories.js";
import cookieParser from 'cookie-parser';
import productRouter from "./api/products.js";
import cartRouter from "./api/cart.js";

const app = express()

app.use(express.json())
app.use(cookieParser())

// AUTH
app.use('/api/auth/', authRouter)
app.use('/api/products', productRouter)
app.use('/api/categories', categoryRouter)
app.use('/api/cart', cartRouter)

const PORT = 3000
app.listen(PORT, () => {
    console.log("Server running in port:", PORT)
})

export default app