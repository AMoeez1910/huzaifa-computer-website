import { z } from "zod";

const optionalText = z
  .string()
  .trim()
  .transform((value) => value || null);

const baseProduct = z.object({
  name: z.string().trim().min(1, "Enter a product name").max(120),
  brand: optionalText,
  category: z.string().min(1, "Choose LaserJet, Inkjet or Scanner"),
  price: z.number("Enter a price").positive("Enter a price above 0"),
  discount: z
    .number()
    .int("Use a whole number")
    .min(0, "Discount cannot be negative")
    .max(90, "Discount cannot be more than 90%"),
  description: z.string(),
  photos: z.array(z.string()).min(1, "Add a photo").max(6),
  isActive: z.boolean(),
  soldOut: z.boolean(),
});

export const productSchemas = {
  printers: baseProduct.extend({
    brand: z.string().min(1, "Choose a brand"),
    type: optionalText,
    function: optionalText,
    usage: z.array(z.string()),
    isFeatured: z.boolean(),
    isNew: z.boolean(),
  }),
  accessories: baseProduct.extend({
    price: baseProduct.shape.price.nullable(),
    photos: z.array(z.string()).max(6),
  }),
};

const IN_LIST = { price: true, isActive: true, soldOut: true } as const;
export const productPatchSchemas = {
  printers: productSchemas.printers.pick(IN_LIST).partial(),
  accessories: productSchemas.accessories.pick(IN_LIST).partial(),
};
export type ProductValues = z.infer<
  (typeof productSchemas)[keyof typeof productSchemas]
>;
export type ProductPatch = z.infer<typeof productPatchSchemas.accessories>;
