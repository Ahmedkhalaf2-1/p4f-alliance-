-- AlterTable
ALTER TABLE "SiteSettings" ADD COLUMN     "redeemUrl" TEXT,
ADD COLUMN     "redeemUrlVerified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "serverUtcOffsetMinutes" INTEGER;

