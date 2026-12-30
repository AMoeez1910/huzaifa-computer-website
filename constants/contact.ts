export const ORDER_TEXT = {
  available: {
    button: "Order on WhatsApp",
    stock: "In stock. Message or call to confirm before you visit.",
    opening: "Hi, I would like to order this. Is it available?",
  },
  unpriced: {
    button: "Ask for the price",
    stock: "In stock.",
    opening: "Hi, what is the price of this? Is it available?",
  },
  soldOut: {
    button: "Ask on WhatsApp",
    stock: "Sold out. Ask us about similar models.",
    opening:
      "Hi, this is sold out on your website. Will it be back, or do you have something similar?",
  },
} as const;

export const REPAIR_MESSAGE =
  "Hi, my printer needs a repair.\n\nPrinter model:\nWhat is wrong:";

export const BULK_MESSAGE =
  "Hi, I want to buy in bulk.\n\nWhat I need:\nHow many:";
