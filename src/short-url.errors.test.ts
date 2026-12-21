import request from "supertest"
import app from "./app"
import shortUrl from "./models/short-url.model"
import analytics from "./models/analytics.model"

jest.mock('./models/short-url.model')
jest.mock('./models/analytics.model')

describe('GET /api/url/:shortId', () => {
    it('Returns 500 when the database fails', async () => {
        (shortUrl.findOne as jest.Mock).mockReturnValue({
            lean: () => Promise.reject(new Error('Database down'))
        })

        const response = await request(app).get('/api/url/abc123')
        expect(response.status).toBe(500)
    })
})

describe('GET /:shortId', () => {
    it('Redirects even if saving the click fails', async () => {
        (shortUrl.findOne as jest.Mock).mockReturnValue({
            lean: () => Promise.resolve({ _id: 'abc', destination: 'https://example.com' })
        });
        (analytics.create as jest.Mock).mockRejectedValue(new Error('Analytics down'))

        const response = await request(app).get('/abc123')
        expect(response.status).toBe(302)
        expect(response.headers.location).toBe('https://example.com')
    })
})

