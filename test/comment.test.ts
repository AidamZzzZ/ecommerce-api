import TestAgent from "supertest/lib/agent.js";
import request  from 'supertest';
import app from "../src/server.js";

describe('Comment stream', () => {
    let agent: TestAgent;
    beforeAll(async () => {
        agent = request.agent(app)
        const data = {
            email: "user_test@gmail.com",
            password: "user-test24032006"
        }
        await agent
            .post('/api/auth/login')
            .send(data)
            .expect(200)
    })
    it('Make a comment without being logged in', async () => {
        const data = {
            content: "This is a example. :v",
            rating: 5
        }
        const response = await request(app)
            .post('/api/products/cmesxz9sr0001tdq4dg5n2pgh/comments')
            .send(data)
        expect(response.statusCode).toBe(401)
        expect(response.body.message).toBe('No token provided.')
    })
    it('Deleting a comment that is not yours', async () => {
        const response = await agent
            .delete('/api/products/comments/cmeuaab3n0000td8k8iohzsvt')
        expect(response.statusCode).toBe(401)
        expect(response.body.message).toBe('The user is not the owner.')
    })
})
