import { z } from "zod";

const optionalText = z
  .string()
  .trim()
  .transform((value) => value || null);

const discount = z
  .number()
  .int("Use a whole number")
  .min(0, "Discount cannot be negative")
  .max(90, "Discount cannot be more than 90%");

const baseProduct = z.object({
  name: z.string().trim().min(1, "Enter a product name").max(120),
  brand: optionalText,
  category: z.string().min(1, "Choose a category"),
  price: z.number("Enter a price").positive("Enter a price above 0"),
  discount,
  description: z.string(),
  main_image: z.string().min(1, "Add a main photo"),
  images: z.array(z.string()).max(5),
  is_active: z.boolean(),
  sold_out: z.boolean(),
});

export const productSchemas = {
  printers: baseProduct.extend({
    brand: z.string().min(1, "Choose a brand"),
    type: optionalText,
    function: optionalText,
    usage: z.array(z.string()),
    is_featured: z.boolean(),
    is_new: z.boolean(),
  }),
  accessories: baseProduct.extend({ price: z.number().positive().nullable() }),
};

/** The fields that can be changed straight from the product list. */
export const productPatchSchema = z
  .object({
    price: z.number().positive("Enter a price above 0").nullable(),
    discount,
    is_active: z.boolean(),
    sold_out: z.boolean(),
    is_featured: z.boolean(),
  })
  .partial();
export type ProductPatch = z.infer<typeof productPatchSchema>;
