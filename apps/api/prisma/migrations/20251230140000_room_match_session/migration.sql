-- AlterTable
ALTER TABLE "Room" ADD COLUMN "matchSessionId" UUID;

-- CreateIndex
CREATE UNIQUE INDEX "Room_matchSessionId_key" ON "Room"("matchSessionId");

-- AddForeignKey
ALTER TABLE "Room" ADD CONSTRAINT "Room_matchSessionId_fkey" FOREIGN KEY ("matchSessionId") REFERENCES "MatchSession"("id") ON DELETE SET NULL ON UPDATE CASCADE;