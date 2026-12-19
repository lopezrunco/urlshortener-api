import request from "supertest"
import app from "./app"
import analytics from "./models/analytics.model"

jest.mock('./models/analytics.model')

describe('GET /api/analytics', () => {
    beforeAll(() => {
        process.env.API_KEY = 'test-key'
    })

    beforeEach(() => {
        (analytics.find as jest.Mock).mockReturnValue({
            lean: () => Promise.resolve([])
        })
    })

    it('Returns 401 when visiting /api/analytics', async () => {
        const response = await request(app).get('/api/analytics')
        expect(response.status).toBe(401)
    })

    it('Returns 200 when the keys match', async () => {
        const response = await request(app).get('/api/analytics').set('x-api-key', 'test-key')
        expect(response.status).toBe(200)
    })
})
