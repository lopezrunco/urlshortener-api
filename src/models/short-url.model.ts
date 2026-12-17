import mongoose, { Document } from 'mongoose'
const { v4: uuidv4 } = require('uuid')

const generateShortId = () => {
    return uuidv4().substring(0, 6)
}

export interface ShortURL extends Document {
    shortId: string
    destination: string
}

const schema = new mongoose.Schema({
    shortId: {
        type: String,
        unique: true,
        required: true,
        default: generateShortId
    },
    destination: {
        type: String,
        required: true
    }
})

const shortUrl = mongoose.model<ShortURL>('shortUrl', schema)

export default shortUrl