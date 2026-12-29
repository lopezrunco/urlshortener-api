import express, { Express } from 'express'
import bodyParser from 'body-parser'
import cors from 'cors'

import { routes } from './routes'

const app: Express = express()

app.disable('x-powered-by')

const trustProxy = Number(process.env.TRUST_PROXY)

if (Number.isInteger(trustProxy) && trustProxy > 0) {
    app.set('trust proxy', trustProxy)
}

app.use(cors())
app.use(bodyParser.json())

routes(app)

export default app