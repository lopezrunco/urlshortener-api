import request from "supertest"
import app from "./app"
import shortUrl from "./models/short-url.model"

jest.mock('./models/short-url.model')

describe('rate limiting', () => {
    it('blocks the request that goes over the limit on POST /api/url', async () => {
        (shortUrl.create as jest.Mock).mockResolvedValue({ shortId: 'abc123', destination: 'https://example.com' })

        for (let i = 0; i < 10; i++) {
            const res = await request(app).post('/api/url').send({ destination: 'https://example.com' })
            expect(res.status).toBe(200)
        }

        const blocked = await request(app).post('/api/url').send({ destination: 'https://example.com' })
        expect(blocked.status).toBe(429)
    })
})