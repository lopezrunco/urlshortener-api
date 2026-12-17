import { object, string } from 'yup'

export default object({
    body: object({
        destination: string().url('Must be a valid Url').required('Destination is required')
    })
})