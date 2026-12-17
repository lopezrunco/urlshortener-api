import { Request, Response } from 'express'

import * as controller from './short-url.controller'
import shortUrl from '../models/short-url.model'

jest.mock('../models/short-url.model') // mocking shortUrl model to isolate the test

describe('createShortUrl', () => {
    it('should create a short URL and return it', async () => {
        const req = { body: { destination: 'https://www.google.com/' } } as Request // mocking the req object with required properties
        const res = { send: jest.fn() } as unknown as Response // mocking the req object with the required properties ('as unknown' tells TS we're not sure of the object type) ('as Response' tells TS this is a Express Response type) 
        const newUrl = { _id: 'abc123', destination: 'https://www.google.com/' }; // mocking the new url object to be returned

        (shortUrl.create as jest.Mock).mockResolvedValueOnce(newUrl) // mocking the shortUrl.create function to resolve with the newUrl object ('as jest.Mock' tells TS this is a jest.Mock type)
        await controller.createShortUrl(req, res) // call the create controller with the mocked request and response object

        expect(shortUrl.create).toHaveBeenCalledWith({ destination: 'https://www.google.com/' }) // Asserting that shortUrl.create was called with the expected destination
        expect(res.send).toHaveBeenCalledWith(newUrl) // Asserting that the response.end function was called with the newUrl object
    })
})

// TO DO: handleRedirect test for success and 404

// TO DO: getAnalytics test

// TO DO: getShortUrl test for success and 404