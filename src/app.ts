import express, { Express } from 'express'
import bodyParser from 'body-parser'
import cors from 'cors'
import mongoose, { ConnectOptions } from 'mongoose'

import { getDbConnectionString } from './utils/get-db-connection-string'
import { routes } from './routes'

require('dotenv').config()

const app: Express = express()

app.use(cors())
app.use(bodyParser.json())

const mongooseOptions: ConnectOptions = {
    useNewUrlParser: true,
    useUnifiedTopology: true
} as mongoose.ConnectOptions

mongoose.connect(getDbConnectionString(), mongooseOptions)
    .then(() => {
        app.listen(process.env.PORT)
        console.log(`Application listening at http://localhost:${process.env.PORT}`);
        console.log('Connected to database.')
    }).catch(error => {
        console.error('Could not connect to the database => ', error)
    })

routes(app)