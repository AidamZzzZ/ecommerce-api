import request from 'supertest'
import app from '../src/server.js'
import { prisma } from '../src/lib/db.js'
import TestAgent from 'supertest/lib/agent.js'

describe('Products test', () => {
    let agent: TestAgent
    beforeAll(async () => {
        agent = request.agent(app)
        const userData = {
            "email": "admin@gmail.com",
            "password": "admin24032006"
        }
        await agent
            .post('/api/auth/login')
            .send(userData)
            .expect(200)
    })
    it('Create a product without being an administrator', async () => {
        const productData = {
            name: "iPhone 14 pro max",
            description: "This is only example :)",
            price: 1600.0,
            stock: 50,
            categoryId: "cmeskmgdd0000tdu0ahluw17m"
        }
        const response = await agent
            .post('/api/products')
            .send(productData)
        expect(response.statusCode).toBe(403)
    })
    it('try to create a product without being logged in', async () => {
        const productData = {
            name: "iPhone 12 mini",
            description: "This is only example :)",
            price: 600.0,
            stock: 20,
            categoryId: "cmeskmgdd0000tdu0ahluw17m"
        }

        const response = await request(app)
            .post('/api/products')
            .send(productData)
        expect(response.statusCode).toBe(401)
    })
    it('Request a product that does not exist', async () => {
        const response = await agent
            .get('/api/products/producto.que@no-existe')
        expect(response.statusCode).toBe(404)
        expect(response.body.message).toBe("Product not exist.")
    })
})