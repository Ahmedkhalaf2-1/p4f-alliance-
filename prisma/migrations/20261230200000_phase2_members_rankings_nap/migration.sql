-- CreateEnum
CREATE TYPE "NapRuleCategory" AS ENUM ('GENERAL', 'EXCEPTIONS', 'KILL_EVENT', 'GATHERING', 'TERRITORY', 'DISPUTES');

-- DropIndex
DROP INDEX "AllianceRanking_position_idx";

-- AlterTable
ALTER TABLE "AllianceRanking" DROP COLUMN "isOwn",
DROP COLUMN "position",
DROP COLUMN "recordedAt",
ADD COLUMN     "dataUpdatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "leader" TEXT,
ADD COLUMN     "logoUrl" TEXT,
ADD COLUMN     "memberCount" INTEGER,
ADD COLUMN     "officialPosition" INTEGER;

-- AlterTable
ALTER TABLE "Member" DROP COLUMN "joinedAt",
DROP COLUMN "kills",
DROP COLUMN "name",
DROP COLUMN "title",
ADD COLUMN     "country" TEXT,
ADD COLUMN     "dataUpdatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "hqLevel" INTEGER,
ADD COLUMN     "needsReview" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "nickname" TEXT NOT NULL,
ADD COLUMN     "nicknameKey" TEXT NOT NULL,
ADD COLUMN     "playerId" TEXT,
ADD COLUMN     "powerApprox" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "responsibility" TEXT,
ADD COLUMN     "reviewNote" TEXT;

-- AlterTable
ALTER TABLE "NapAlliance" ADD COLUMN     "logoUrl" TEXT;

-- AlterTable
ALTER TABLE "SiteSettings" DROP COLUMN "napTerms",
ADD COLUMN     "allianceLevel" INTEGER,
ADD COLUMN     "language" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "levelIsMax" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "memberCapacity" INTEGER,
ADD COLUMN     "rankingsComplete" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "NapRule" (
    "id" TEXT NOT NULL,
    "category" "NapRuleCategory" NOT NULL,
    "body" TEXT NOT NULL DEFAULT '',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NapRule_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "NapRule_category_key" ON "NapRule"("category");

-- CreateIndex
CREATE UNIQUE INDEX "AllianceRanking_tag_key" ON "AllianceRanking"("tag");

-- CreateIndex
CREATE UNIQUE INDEX "Member_playerId_key" ON "Member"("playerId");

-- CreateIndex
CREATE INDEX "Member_nicknameKey_idx" ON "Member"("nicknameKey");

-- CreateIndex
CREATE UNIQUE INDEX "NapAlliance_tag_key" ON "NapAlliance"("tag");

