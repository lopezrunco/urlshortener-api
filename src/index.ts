import mongoose from 'mongoose'
import { getDbConnectionString } from './utils/get-db-connection-string'

require('dotenv').config()
import app from './app'

mongoose.connect(getDbConnectionString())
    .then(() => {
        app.listen(process.env.PORT)
        console.log(`Application listening at http://localhost:${process.env.PORT}`);
        console.log('Connected to database.')
    }).catch(error => {
        console.error('Could not connect to the database => ', error)
    })