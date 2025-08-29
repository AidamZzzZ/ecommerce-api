import { expect, test, describe, it } from 'vitest'
import request from 'supertest'
import app from '../src/server.js'
import { prisma } from '../src/lib/db.js'

describe('Auth API test', () => {
    it('Verify correctly user register', async () => {
        const userData = { 
            name: 'user-testin4', 
            email: 'user_testing_444@gmail.com', 
            password: 'usertesting24032006' 
        }

        const response = await request(app)
            .post('/api/auth/register')
            .send(userData)
            .expect(201)
        
        expect(response.body.message).toBe('User created succesfully.')
        const user = await prisma.user.findUnique({
            where: { email: userData.email }
        })

        if (user) {
            await prisma.user.delete({
                where: { id: user.id }
            })
        }
    })
    it('user authentication at login', async () => {
        const userData = {
            email: "admin@gmail.com",
            password: "admin24032006"
        }
        const response = await request(app)
            .post('/api/auth/login')
            .send(userData)
            .expect(200)
        expect(response.body.data).toHaveProperty('token')
        expect(response.body.data.user.name).toBe('admin')
    })
    it('User wants to register with an email already used', async () => {
        const userData = { 
            name: 'admin', 
            email: 'admin@gmail.com', 
            password: 'admin24032006' 
        }
        const response = await request(app)
            .post('/api/auth/register')
            .send(userData)
            .expect(400)
        console.log(response.body.message)
        expect(response.body.message).toBe('A user already has that email')
        expect(response.body).toHaveProperty('code')
    })
})

