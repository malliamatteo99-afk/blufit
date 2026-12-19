-- CreateTable
CREATE TABLE "CoachSettings" (
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT 'Blu',
    "avatar" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CoachSettings_pkey" PRIMARY KEY ("userId")
);

-- AddForeignKey
ALTER TABLE "CoachSettings" ADD CONSTRAINT "CoachSettings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
