import request from "supertest"
import app from "./app"
import analytics from "./models/analytics.model"

jest.mock('./models/analytics.model')

describe('GET /api/analytics', () => {
    it('Returns 401 when visiting /api/analytics', async () => {
        (analytics.find as jest.Mock).mockReturnValue({
            lean: () => Promise.resolve([])
        })
        
        const response = await request(app).get('/api/analytics')
        expect(response.status).toBe(401)
    })
})
