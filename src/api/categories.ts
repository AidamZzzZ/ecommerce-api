import { ok } from "assert";
import { prisma } from "../lib/db.js";
import { Router } from "express";
import { authMiddleware, adminMiddleware } from "../lib/auth.js";

const categoryRouter = Router()
categoryRouter.get('/', async (request, response) => {
    try {
        const categorys = await prisma.category.findMany({})
        response.status(200).json(categorys)
    } catch (error) {
        console.log(error)
        response.status(500).json({ message: 'Internal server error.' })
    }
})

categoryRouter.post('/', authMiddleware, adminMiddleware,  async (request, response) => {
    const { name } = request.body
    try {
        const category = await prisma.category.create({
            data: {
                name
            }
        })
        response.status(201).json(category
        )
    } catch (error) {
        console.log(error)
        response.status(500).json({ message: 'Internal server error.' })
    }
})

categoryRouter.delete('/:id', async (request, response) => {
    const id = request.params.id
    try {
        const deleteCategory = await prisma.category.delete({
            where: {
                id: id
            }
        })
        response.status(204).json({ ok: true, data: { message: 'Success delete category.' } })
    } catch (error) {
        console.log(error)
        response.status(500).json({ message: 'Internal server error.' })
    }
})

export default categoryRouter