-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "GiftCodeStatus" ADD VALUE 'DISPUTED';
ALTER TYPE "GiftCodeStatus" ADD VALUE 'THIRD_PARTY_ONLY';

-- AlterTable
ALTER TABLE "EventGuide" ADD COLUMN     "summaryAr" TEXT,
ADD COLUMN     "titleAr" TEXT;

-- AlterTable
ALTER TABLE "EventGuideSection" ADD COLUMN     "bodyAr" TEXT,
ADD COLUMN     "sourceNote" TEXT;

-- AlterTable
ALTER TABLE "GiftCode" ADD COLUMN     "reportedDiamonds" INTEGER;

-- AlterTable
ALTER TABLE "SiteSettings" ADD COLUMN     "codesNoticeAr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "codesNoticeEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "codesReviewedOn" TIMESTAMP(3),
ADD COLUMN     "redeemHelpAr" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "redeemHelpEn" TEXT NOT NULL DEFAULT '';

