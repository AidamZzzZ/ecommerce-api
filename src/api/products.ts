import { prisma } from "../lib/db.js";
import { Router } from "express";
import { authMiddleware, adminMiddleware } from "../lib/auth.js";
import { Prisma } from "../../generated/prisma/index.js";
import { productSchema, commentSchema } from "../lib/schemas.js";
import { z } from "zod";

const productRouter = Router()

// PRODUCTS

// Obtain all products
productRouter.get('/', async (request, response) => {
    const products = await prisma.product.findMany({
        include: {
            category: true
        }
    })
    response.status(200).json(products)
})

// Get a one product by id
productRouter.get('/:id', async (request, response) => {
    const id = request.params.id
    try {
        const product = await prisma.product.findUnique({
            where: {
                id: id
            },
            include: {
                category: true,
                comments: true
            }
        })
        if (!product) {
            return response.status(404).json({ ok: false, message: "Product not exist." })
        }
        response.status(200).json(product)
    } catch (error) {
        console.log(error)
        response.status(500).json({ message: "Internal server error." })
    }
})

productRouter.post('/', authMiddleware, adminMiddleware, async (request, response) => {
    try {
        const result = productSchema.parse(request.body)
        const { name, description, price, stock, categoryId } = result
        const product = await prisma.product.create({
            data: {    
                name,
                description,
                price,
                stock,
                categoryId
            }
        })
        response.status(201).json({ ok: true, data: product })
    } catch (error) {
        if (error instanceof z.ZodError) {
            return response.status(400).json({ 
                code: 'VALIDATION_ERROR', 
                message: error._zod.def[0]?.message
            })
        }
        response.status(500).json({ ok: false, error: { message: "Internal server error." } })
    }
})

// update one product by id
productRouter.put('/:id', authMiddleware, adminMiddleware, async (request, response) => {
    try {
        const result = productSchema.parse(request.body)
        const { name, description, price, stock, categoryId } = result
        const id = request.params.id

        if (!id) {
            return response.status(400).json({ message: "Id not request" })
        }
        const updateProduct = await prisma.product.update({
            where: {
                id: id
            },
            data: {
                name,
                description,
                price,
                stock,
                categoryId
            }
        })
        response.status(204).json(updateProduct)
    } catch (error) {
        console.log(error)
        if (error instanceof z.ZodError) {
            return response.status(400).json({ 
                code: 'VALIDATION_ERROR', 
                message: error._zod.def[0]?.message
            })
        }
        response.status(500).json({ ok: false, message: "Internal server error." })
    }
})

// delete one product by id
productRouter.delete('/:id', authMiddleware, adminMiddleware, async (request, response) => {
    const id = request.params.id!
    try {
        const productDelete = await prisma.product.delete({ where: { id: id  }})
        response.status(201).json({ ok: true, message: "Product deleted success!" })
    } catch (error) {
        console.log(error)
        // if product deleted or not exist verify the code and search status/message 
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === 'P2025') {
                return response.status(401).json({ ok: false, message: "Product not exist." })
            }
        } throw response.status(500).json({ ok: false, message: "Internal server error." })
    }
})

// COMMENTS
productRouter.get('/:id/comments/', async (request, response) => {
    const productId = request.params.id
    try {
        const comments = await prisma.comment.findMany({
            where: {
                productId
            }
        })
        response.status(200).json(comments)
    } catch (error) {
        console.log(error)
        response.status(500).json({ message: "Internal server error." })
    }
})

productRouter.post('/:id/comments/', authMiddleware, async (request, response) => {
    try {
        const result = commentSchema.parse(request.body)
        const { content, rating } = result
        const userId = request.user?.userId!
        const productId = request.params.id!
        const comment = await prisma.comment.create({
            data: {
                content,
                rating,
                user: { 
                    connect: { 
                        id: userId
                    },
                },
                product: {
                    connect: {
                        id: productId
                    }
                }
            }
        })
        response.status(201).json({ ok: true, data: comment })
    } catch (error) {
        console.log(error)
        if (error instanceof z.ZodError) {
            return response.status(400).json({ 
                code: 'VALIDATION_ERROR', 
                message: error._zod.def[0]?.message
            })
        }
        response.status(500).json({ ok: false, message: "Internal server error." })
    }
})

productRouter.delete('/comments/:id', authMiddleware, async (request, response) => {
    const commentId = request.params.id!
    const userId = request.user?.userId
    try {
        const verifyUser = await prisma.comment.findUnique({
            where: {
                id: commentId
            }
        })
        if (verifyUser?.userId !== userId) {
            return response.status(401).json({ ok: false, message: "The user is not the owner." })
        }
        const comment = await prisma.comment.delete({
            where: {
                id: commentId
            }
        })
        response.status(204).json({ message: "comment deleted." })
    } catch (error) {
        console.log(error)
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === 'P2025') {
                return response.status(404).json({ ok: false, message: "Comment not exist." })
            }
        }
        response.status(500).json({ ok: false, message: "Internal server error." })
    }
})

export default productRouter
