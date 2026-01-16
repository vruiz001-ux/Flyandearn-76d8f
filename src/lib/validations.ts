import { z } from 'zod'

// Auth validations
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  role: z.enum(['TRAVELLER', 'BUYER'], {
    errorMap: () => ({ message: 'Please select a role' }),
  }),
  phone: z.string().optional(),
})

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

// Trip validations
export const createTripSchema = z.object({
  originCity: z.string().min(2, 'Origin city is required'),
  destinationCity: z.string().min(2, 'Destination city is required'),
  departDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Invalid departure date',
  }),
  returnDate: z.string().optional().refine((date) => !date || !isNaN(Date.parse(date)), {
    message: 'Invalid return date',
  }),
  capacityKg: z.number().min(0).max(100).optional(),
  acceptedCategories: z.array(z.string()).optional(),
  notes: z.string().max(1000).optional(),
})

export const updateTripSchema = createTripSchema.partial()

// Product request validations
export const createProductRequestSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  productUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
  storeCountry: z.string().min(2, 'Store country is required'),
  quantity: z.number().int().min(1, 'Quantity must be at least 1'),
  budget: z.number().min(0, 'Budget must be positive'),
  currency: z.string().default('EUR'),
  deliveryCity: z.string().min(2, 'Delivery city is required'),
  deadlineDate: z.string().optional().refine((date) => !date || !isNaN(Date.parse(date)), {
    message: 'Invalid deadline date',
  }),
  notes: z.string().max(1000).optional(),
})

export const updateProductRequestSchema = createProductRequestSchema.partial()

// Match validations
export const createMatchSchema = z.object({
  tripId: z.string().cuid('Invalid trip ID'),
  productRequestId: z.string().cuid('Invalid request ID'),
})

export const updateMatchStatusSchema = z.object({
  status: z.enum(['ACCEPTED', 'DECLINED', 'CANCELLED']),
})

// Message validations
export const sendMessageSchema = z.object({
  matchId: z.string().cuid('Invalid match ID'),
  body: z.string().min(1, 'Message cannot be empty').max(2000, 'Message too long'),
})

// Type exports
export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type CreateTripInput = z.infer<typeof createTripSchema>
export type UpdateTripInput = z.infer<typeof updateTripSchema>
export type CreateProductRequestInput = z.infer<typeof createProductRequestSchema>
export type UpdateProductRequestInput = z.infer<typeof updateProductRequestSchema>
export type CreateMatchInput = z.infer<typeof createMatchSchema>
export type UpdateMatchStatusInput = z.infer<typeof updateMatchStatusSchema>
export type SendMessageInput = z.infer<typeof sendMessageSchema>
