import TestAgent from 'supertest/lib/agent.js'
import request from 'supertest'
import app from '../src/server.js'

describe('Handling the cart', () => {
    let agent: TestAgent;
    beforeAll(async () => {
        const userData = {
            email: "adrian@gmail.com",
            password: "adrian24032006"
        }
        agent = request.agent(app)
        await agent
            .post('/api/auth/login')
            .send(userData)
    })
    it('request to save product without being logged in', async () => {
        const data = {
            quantity: 6,
            productId: "cmetaohpi0001tdgk81sccoig"
        }
        const response = await request(app)
            .post('/api/cart/items')
            .send(data)
        expect(response.statusCode).toBe(401)
    })
    it("Save product that does not exist", async () => {
        const data = {
            quantity: 10,
            productId: "this-product,literally-does@not.exist"
        }
        const response = await agent
            .post('/api/cart/items')
            .send(data)
        expect(response.statusCode).toBe(404)
    })
})