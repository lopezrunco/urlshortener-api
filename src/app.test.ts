import request from "supertest"
import app from "./app"

describe('GET /check', () => {
    it('returns the message: App is healthy', async () => {
        const response = await request(app).get('/check')
        expect(response.status).toBe(200)
        expect(response.text).toBe('App is healthy')
    })
})

describe('GET /', () => {
    it('returns the message: Hello, I am a TypeScript API.', async () => {
        const response = await request(app).get('/')
        expect(response.status).toBe(200)
        expect(response.text).toBe('Hello, I am a TypeScript API.')
    })
})