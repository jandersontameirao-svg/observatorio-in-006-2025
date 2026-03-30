ALTER TABLE `contributions` MODIFY COLUMN `contributorName` varchar(255);--> statement-breakpoint
ALTER TABLE `contributions` MODIFY COLUMN `contributorEmail` varchar(320);--> statement-breakpoint
ALTER TABLE `contributions` ADD `contributionMode` enum('anonymous','identified') DEFAULT 'anonymous' NOT NULL;