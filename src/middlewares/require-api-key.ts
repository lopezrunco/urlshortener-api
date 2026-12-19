import { Request, Response, NextFunction } from "express"

const requireApiKey = (req: Request, res: Response, next: NextFunction) => {
    const serverKey = process.env.API_KEY
    
    if (!serverKey) { return res.status(503).json({ message: 'API key not configured.' }) }

    const clientKey = req.header('x-api-key')

    if (clientKey !== serverKey) { return res.status(401).json({ message: 'Unauthorized.' }) }

    next()
}

export default requireApiKey