-- CreateTable
CREATE TABLE `bookings` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `room` VARCHAR(20) NOT NULL,
    `bookedBy` VARCHAR(100) NOT NULL,
    `date` VARCHAR(10) NOT NULL,
    `startHour` INTEGER NOT NULL,
    `hours` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
