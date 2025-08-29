import { Router } from "express";
import { prisma } from "../lib/db.js"
import bcrypt from "bcryptjs";
import jwt  from "jsonwebtoken";
import { registerSchema, loginSchema } from "../lib/schemas.js";
import { z } from "zod";
import { Prisma } from "../../generated/prisma/index.js";

const authRouter = Router()

// Register endpoint
authRouter.post('/register', async (request, response) => {
    try {
        // verify fields with register schema
        const result = registerSchema.parse(request.body)
        const { name, email, password } = result
        // Hash the password using bcrypt with 10 salt round 
        const hashendPassword = await bcrypt.hash(password, 10)

        // create the user
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashendPassword
            }
        })

        await prisma.cart.create({ data: { userId: user.id } })

        response.status(201).json({ message: "User created succesfully." })
    } catch (error) {
        console.log(error)
        if (error instanceof z.ZodError) {
            return response.status(400).json({ 
                code: 'VALIDATION_ERROR', 
                message: error._zod.def[0]?.message
            })
        } else if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === 'P2002') {
                return response.status(400).json({ code: 'P2002', message: "A user already has that email" })
            }
        }
        response.status(500).json({ message: "Internal server error!." })
    }   
})

// login endpoint
authRouter.post('/login', async (request, response) => {
    try {
        // verify fields with login schema
        const result = loginSchema.parse(request.body)
        const { email, password } = result
        // search user with your email
        const user = await prisma.user.findUnique({ where: { email } })
        
        // if user dont exist, server return error 401
        if (!user) {
            return response.status(401).json({ message: "Invalid credentials or user dont's exist." })
        }
        
        // compare the password storage with password request
        const isPasswordValid = await bcrypt.compare(password, user.password)
        // if password dont equal return error
        if (!isPasswordValid) {
            return response.status(401).json({ message: "Password invalid." })
        }

        // prepare payload token JWT with id and rol the user
        const tokenPayload = { userId: user.id, role: user.role }
        // Sign and generate a JWT token using the secret key and an expiration date.
        const token = jwt.sign(tokenPayload, process.env.JWT_SECRET!, { expiresIn: '1d' })
        
        // delete password after the send in response
        const { password: _, ...userWithoutPassword } = user;

        // return token and user
        response.cookie('access_token', token, {
            httpOnly: true,
            sameSite: 'strict',
            maxAge: 1000 * 60 * 60
        })
        .status(200)
        .json({ data: {token, user: userWithoutPassword} })
    } catch (error) {
        console.log(error)
        if (error instanceof z.ZodError) {
            return response.status(400).json({ 
                code: 'VALIDATION_ERROR', 
                message: error._zod.def[0]?.message
            })
        }
        response.status(500).json({ message: "Internal server error." })
    }
})

export default authRouter
