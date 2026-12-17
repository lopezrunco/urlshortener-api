import express, { Express } from 'express'
import bodyParser from 'body-parser'
import cors from 'cors'

import { routes } from './routes'

const app: Express = express()

app.use(cors())
app.use(bodyParser.json())

routes(app)

export default app