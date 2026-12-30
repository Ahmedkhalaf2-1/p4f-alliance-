-- CreateEnum
CREATE TYPE "EventRecurrence" AS ENUM ('ONCE', 'WEEKLY', 'CYCLE');

-- CreateEnum
CREATE TYPE "InfoConfidence" AS ENUM ('OFFICIAL', 'REPORTED', 'COMMUNITY', 'ALLIANCE');

-- CreateEnum
CREATE TYPE "GuideSectionKind" AS ENUM ('DESCRIPTION', 'OBJECTIVE', 'PARTICIPATION', 'PREPARATION', 'STRATEGY', 'HEROES', 'FORMATIONS', 'RALLY_LEADER', 'RALLY_JOINER', 'MISTAKES', 'REWARDS', 'ALLIANCE');

-- CreateEnum
CREATE TYPE "GiftCodeStatus" AS ENUM ('VERIFIED_ACTIVE', 'REPORTED_ACTIVE', 'UNVERIFIED', 'EXPIRED');

-- DropIndex
DROP INDEX "Event_published_startsAt_idx";

-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "anchorDate" TEXT,
ADD COLUMN     "durationMinutes" INTEGER,
ADD COLUMN     "intervalDays" INTEGER,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "recurrence" "EventRecurrence" NOT NULL DEFAULT 'ONCE',
ADD COLUMN     "startTime" TEXT,
ADD COLUMN     "weekdays" INTEGER[],
ALTER COLUMN "startsAt" DROP NOT NULL;

-- AlterTable
ALTER TABLE "EventGuide" DROP COLUMN "content",
DROP COLUMN "coverUrl",
ADD COLUMN     "aliases" TEXT,
ADD COLUMN     "artwork" TEXT,
ADD COLUMN     "bannerUrl" TEXT,
ADD COLUMN     "featured" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "nameNote" TEXT,
ADD COLUMN     "seasons" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "sources" TEXT[];

-- AlterTable
ALTER TABLE "GiftCode" DROP COLUMN "active",
ADD COLUMN     "lastVerifiedAt" TIMESTAMP(3),
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "releasedAt" TIMESTAMP(3),
ADD COLUMN     "sourceUrls" TEXT[],
ADD COLUMN     "status" "GiftCodeStatus" NOT NULL DEFAULT 'UNVERIFIED';

-- CreateTable
CREATE TABLE "EventGuideSection" (
    "id" TEXT NOT NULL,
    "guideId" TEXT NOT NULL,
    "kind" "GuideSectionKind" NOT NULL,
    "confidence" "InfoConfidence" NOT NULL DEFAULT 'COMMUNITY',
    "body" TEXT NOT NULL,
    "sourceUrls" TEXT[],
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EventGuideSection_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "EventGuideSection_guideId_kind_idx" ON "EventGuideSection"("guideId", "kind");

-- CreateIndex
CREATE INDEX "Event_published_idx" ON "Event"("published");

-- AddForeignKey
ALTER TABLE "EventGuideSection" ADD CONSTRAINT "EventGuideSection_guideId_fkey" FOREIGN KEY ("guideId") REFERENCES "EventGuide"("id") ON DELETE CASCADE ON UPDATE CASCADE;

