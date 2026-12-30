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
  category: z.string().min(1, "Choose LaserJet, Inkjet or Scanner"),
  price: z.number("Enter a price").positive("Enter a price above 0"),
  discount,
  description: z.string(),
  main_image: z.string().min(1, "Add a photo"),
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
  // Toner, ink and paper can go online before their price or photo is known.
  accessories: baseProduct.extend({
    price: baseProduct.shape.price.nullable(),
    main_image: z.string(),
  }),
};

/** The fields that can be changed straight from the product list. */
const IN_LIST = { price: true, is_active: true, sold_out: true } as const;
export const productPatchSchemas = {
  printers: productSchemas.printers.pick(IN_LIST).partial(),
  accessories: productSchemas.accessories.pick(IN_LIST).partial(),
};
export type ProductPatch = z.infer<typeof productPatchSchemas.accessories>;
