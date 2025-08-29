import { prisma } from "../lib/db.js";
import { Router } from "express";
import { authMiddleware } from "../lib/auth.js";
import { Prisma } from "../../generated/prisma/index.js";
import { cartItemSchema } from "../lib/schemas.js";
import { z } from "zod";

const cartRouter = Router()

cartRouter.get('/', authMiddleware, async (request, response) => {
    const userId = request.user?.userId

    if (!userId) {
        return response.status(401).json({ message: "User ID missing." })
    }
    try {
        const cartUser = await prisma.cart.findMany({
            where: {
                userId
            },
            include: {
                items: true
            }
        })
        response.status(200).json(cartUser)    
    } catch (error) {
        console.log(error)
        response.status(500).json({ message: "Internal server error." })
    }
    
})

cartRouter.post('/items', authMiddleware, async (request, response) => {
    try {
        const result = cartItemSchema.parse(request.body)
        const { quantity, productId } = result
        const userId = request.user?.userId!
        const cartUser = await prisma.cart.findFirst({
            where: {
                userId
            }
        })
        const productVerifiy = await prisma.product.findUnique({
            where: {
                id: productId
            }
        })

        if (!productVerifiy) {
            return response.status(404).json({ ok: false, message: "Product does not exist." })
        }
        
        const cartItem = await prisma.cartItem.create({
            data: {
                quantity,
                cart: {
                    connect: { id: cartUser!.id }
                },
                product: {
                    connect: { id: productId }
                }
            }
        })
        response.status(200).json({ ok: true, data: cartItem })
    } catch (error) {
        console.log(error)
        if (error instanceof z.ZodError) {
            return response.status(400).json({ 
                code: 'VALIDATION_ERROR', 
                message: error._zod.def[0]?.message
            })
        }
        response.status(500).json({ message: "Internal server error" })
    }
})

cartRouter.put('/items/:id', authMiddleware, async (request, response) => {
    const { quantity } = request.body
    const itemId = request.params.id!

    try {
        const itemUpdate = await prisma.cartItem.update({
            where: {
                id: itemId
            },
            data: {
                quantity
            }
        })
        response.status(200).json({ ok: true, data: itemUpdate })
    } catch (error) {
        console.log(error)
        response.status(500).json({ message: "Internal server error." })
    }
})

cartRouter.delete('/items/:id', authMiddleware, async (request, response) => {
    const itemId = request.params.id!
    try {
        const itemDel = await prisma.cartItem.delete({
            where: {
                id: itemId
            }
        })
        response.status(204).json({ ok: true, message: 'Item removed from your cart.' })
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === 'P2025') {
                return response.status(404).json({ message: 'Item not found.' })
            }
        }
        response.status(500).json({ ok: false, message: 'Internal server error.' })
    }
})

export default cartRouter