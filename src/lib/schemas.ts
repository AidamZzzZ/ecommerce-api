import { z } from "zod";

export const registerSchema = z.object({
    name: z.string().min(4, "The name must be longer than 4 characters."),
    email: z.string().email("Invalid email format."),
    password: z.string().min(8, "The password must be longer than 8 characters.")
})

export const loginSchema = z.object({
    email: z.string().email("Invalid email format."),
    password: z.string().min(8, "The password must be longer than 8 characters.")
})

export const productSchema = z.object({
    name: z.string().min(3),
    description: z.string().max(500),
    price: z.number(),
    stock: z.number().max(10000),
    categoryId: z.string()
})

export const commentSchema = z.object({
    content: z.string(),
    rating: z.number().min(1).max(5)
})

export const cartItemSchema = z.object({
    quantity: z.number().min(1).max(10000),
    productId: z.string()
})