CREATE TABLE `products` (
	`id` text PRIMARY KEY,
	`kind` text NOT NULL,
	`name` text NOT NULL,
	`brand` text,
	`category` text NOT NULL,
	`price` integer,
	`discount` integer DEFAULT 0 NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`photos` text DEFAULT '[]' NOT NULL,
	`isActive` integer DEFAULT false NOT NULL,
	`soldOut` integer DEFAULT false NOT NULL,
	`type` text,
	`function` text,
	`usage` text DEFAULT '[]' NOT NULL,
	`isNew` integer DEFAULT false NOT NULL,
	`isFeatured` integer DEFAULT false NOT NULL,
	`createdAt` text NOT NULL,
	`updatedAt` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`tokenHash` text PRIMARY KEY,
	`passwordHash` text NOT NULL,
	`expiresAt` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`key` text PRIMARY KEY,
	`value` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `sign_in_tries` (
	`address` text NOT NULL,
	`expiresAt` integer NOT NULL
);
