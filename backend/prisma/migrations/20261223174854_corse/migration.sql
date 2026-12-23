-- CreateTable
CREATE TABLE "Run" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL,
    "type" TEXT NOT NULL,
    "surface" TEXT NOT NULL,
    "distanceM" INTEGER NOT NULL,
    "durationS" INTEGER NOT NULL,
    "elevationGainM" INTEGER,
    "avgHr" INTEGER,
    "maxHr" INTEGER,
    "cadenceSpm" INTEGER,
    "rpe" INTEGER,
    "temperatureC" INTEGER,
    "weather" TEXT,
    "raceName" TEXT,
    "raceDistanceM" INTEGER,
    "notes" TEXT,
    "source" TEXT NOT NULL DEFAULT 'manuale',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "syncedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Run_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Run_userId_startedAt_idx" ON "Run"("userId", "startedAt");

-- CreateIndex
CREATE INDEX "Run_userId_syncedAt_idx" ON "Run"("userId", "syncedAt");

-- AddForeignKey
ALTER TABLE "Run" ADD CONSTRAINT "Run_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
