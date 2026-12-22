import { Request, Response } from 'express'

import shortUrl from '../models/short-url.model'
import analytics from '../models/analytics.model'

const MAX_ATTEMPTS = 3

export async function createShortUrl(req: Request, res: Response) {
    const { destination } = req.body

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
        try {
            const newUrl = await shortUrl.create({ destination })
            return res.send(newUrl)
        } catch (error: any) {
            const isDuplicate = error?.code === 11000
            if (!isDuplicate || attempt === MAX_ATTEMPTS) {
                return res.status(500).json({ message: 'Server error' })
            }
        }
    }
    return res.status(500).json({ message: 'Server error' })
}

export async function handleRedirect(req: Request, res: Response) {
    try {
        const { shortId } = req.params
        const short = await shortUrl.findOne({ shortId }).lean()
    
        if (!short) return res.sendStatus(404)
    
        analytics
            .create({ shortUrl: short._id })
            .catch((error) => { 
                console.error('Could not create the analytics record: ', error)
            })
        
        return res.redirect(short.destination)
    } catch (error) {
        return res.status(500).json({ message: 'Server error' })
    }
}

export async function getAnalytics(req: Request, res: Response) {
    try {
        const data = await analytics.find({}).lean()
        return res.send(data)
    } catch (error) {
        return res.status(500).json({ message: 'Server error' })
    }
}

export async function getShortUrl(req: Request, res: Response) {
    try {
        const { shortId } = req.params
        const short = await shortUrl.findOne({ shortId }).lean()
    
        if (!short) return res.sendStatus(404)
    
        return res.json(short)
    } catch (error) {
        return res.status(500).json({ message: 'Server error' })
    }
}