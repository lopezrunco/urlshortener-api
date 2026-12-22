import request from "supertest"
import app from "./app"
import shortUrl from "./models/short-url.model"

jest.mock('./models/short-url.model')

describe('POST /api/url', () => {
    beforeEach(() => { jest.clearAllMocks() })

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

    it('Gives up with a 500 after the maximum number of attempts', async () => {
        (shortUrl.create as jest.Mock).mockRejectedValue({ code: 11000 })

        const response = await request(app)
            .post('/api/url')
            .send({ destination: 'https://example.com' })

        expect(response.status).toBe(500)
        expect(shortUrl.create).toHaveBeenCalledTimes(3)
    })
})