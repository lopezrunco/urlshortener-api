import request from "supertest"
import app from "./app"
import shortUrl from "./models/short-url.model"

jest.mock('./models/short-url.model')

describe('POST /api/url', () => {
    it('Retries when the generated short ID already exists', async () => {
        (shortUrl.create as jest.Mock)
            .mockRejectedValueOnce({ code: 11000 })
            .mockResolvedValueOnce({ shortId: 'abc123', destination: 'https://example.com' })

        const response = await request(app)
            .post('/api/url')
            .send({ destination: 'https://example.com' })

        expect(response.status).toBe(200)
        expect(shortUrl.create).toHaveBeenCalledTimes(2)
    })
})