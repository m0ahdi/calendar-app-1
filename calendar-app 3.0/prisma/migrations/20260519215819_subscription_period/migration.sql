/*
  Warnings:

  - You are about to drop the column `month` on the `Subscription` table. All the data in the column will be lost.
  - You are about to drop the column `year` on the `Subscription` table. All the data in the column will be lost.
  - You are about to drop the column `month` on the `SubscriptionCode` table. All the data in the column will be lost.
  - You are about to drop the column `year` on the `SubscriptionCode` table. All the data in the column will be lost.
  - Added the required column `endDate` to the `Subscription` table without a default value. This is not possible if the table is not empty.
  - Added the required column `startDate` to the `Subscription` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Subscription" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "startDate" DATETIME NOT NULL,
    "endDate" DATETIME NOT NULL,
    "maxVideos" INTEGER NOT NULL DEFAULT 25,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Subscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Subscription" ("createdAt", "id", "isActive", "userId") SELECT "createdAt", "id", "isActive", "userId" FROM "Subscription";
DROP TABLE "Subscription";
ALTER TABLE "new_Subscription" RENAME TO "Subscription";
CREATE TABLE "new_SubscriptionCode" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "code" TEXT NOT NULL,
    "maxVideos" INTEGER NOT NULL DEFAULT 25,
    "durationDays" INTEGER NOT NULL DEFAULT 40,
    "isUsed" BOOLEAN NOT NULL DEFAULT false,
    "usedByUserId" INTEGER,
    "usedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SubscriptionCode_usedByUserId_fkey" FOREIGN KEY ("usedByUserId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_SubscriptionCode" ("code", "createdAt", "id", "isUsed", "usedAt", "usedByUserId") SELECT "code", "createdAt", "id", "isUsed", "usedAt", "usedByUserId" FROM "SubscriptionCode";
DROP TABLE "SubscriptionCode";
ALTER TABLE "new_SubscriptionCode" RENAME TO "SubscriptionCode";
CREATE UNIQUE INDEX "SubscriptionCode_code_key" ON "SubscriptionCode"("code");
CREATE UNIQUE INDEX "SubscriptionCode_usedByUserId_key" ON "SubscriptionCode"("usedByUserId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
