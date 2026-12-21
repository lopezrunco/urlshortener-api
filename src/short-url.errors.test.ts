import request from "supertest"
import app from "./app"
import shortUrl from "./models/short-url.model"

jest.mock('./models/short-url.model')

describe('GET /api/url/:shortId', () => {
    it('Returns 500 when the database fails', async () => {
        (shortUrl.findOne as jest.Mock).mockReturnValue({
            lean: () => Promise.reject(new Error('Database down'))
        })

        const response = await request(app).get('/api/url/abc123')
        expect(response.status).toBe(500)
    })
})