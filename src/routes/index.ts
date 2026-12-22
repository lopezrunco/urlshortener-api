import { Express, Request, Response } from 'express'

import { createShortUrl, handleRedirect, getShortUrl, getAnalytics } from '../controllers/short-url.controller'
import validateResource from '../middlewares/validate-resource'
import requireApiKey from '../middlewares/require-api-key'
import { createUrlLimiter, redirectLimiter } from '../middlewares/rate-limiters'
import shortUrlSchema from '../schemas/create-short-url.schema'

type RequestType = Request
type ResponseType = Response

export const routes = (app: Express) => {
    app.get('/', (req: RequestType, res: ResponseType) => {
        res.send('Hello, I am a TypeScript API.')
    })
    app.get('/check', (req: RequestType, res: ResponseType) => {
        return res.send("App is healthy")
    })
    app.post('/api/url', createUrlLimiter, validateResource(shortUrlSchema), createShortUrl)
    app.get('/:shortId', redirectLimiter, handleRedirect)
    app.get('/api/url/:shortId', getShortUrl)
    app.get('/api/analytics', requireApiKey, getAnalytics)
}