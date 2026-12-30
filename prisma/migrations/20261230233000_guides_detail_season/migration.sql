-- Detailed event guides: extra section kinds and the server's current season.
ALTER TYPE "GuideSectionKind" ADD VALUE 'SCORING';
ALTER TYPE "GuideSectionKind" ADD VALUE 'ADVANCED';
ALTER TYPE "GuideSectionKind" ADD VALUE 'COORDINATION';
ALTER TYPE "GuideSectionKind" ADD VALUE 'SOURCES';

ALTER TABLE "SiteSettings" ADD COLUMN "currentSeason" INTEGER;
