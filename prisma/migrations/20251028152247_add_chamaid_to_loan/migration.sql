/*
  Warnings:

  - You are about to drop the column `amount` on the `Loan` table. All the data in the column will be lost.
  - Added the required column `chamaId` to the `Loan` table without a default value. This is not possible if the table is not empty.
  - Added the required column `principalAmount` to the `Loan` table without a default value. This is not possible if the table is not empty.
  - Added the required column `remainingBalance` to the `Loan` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'treasurer';

-- AlterTable
ALTER TABLE "Loan" DROP COLUMN "amount",
ADD COLUMN     "amountRepaid" DECIMAL(14,2) NOT NULL DEFAULT 0,
ADD COLUMN     "chamaId" TEXT NOT NULL,
ADD COLUMN     "principalAmount" DECIMAL(14,2) NOT NULL,
ADD COLUMN     "remainingBalance" DECIMAL(14,2) NOT NULL;

-- CreateTable
CREATE TABLE "Contribution" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "chamaId" TEXT NOT NULL,
    "expectedAmount" DECIMAL(14,2) NOT NULL,
    "amountPaid" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "month" TEXT NOT NULL,
    "paymentDate" TIMESTAMP(3),
    "paymentMethod" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "receiptUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Contribution_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Contribution_memberId_idx" ON "Contribution"("memberId");

-- CreateIndex
CREATE INDEX "Contribution_chamaId_idx" ON "Contribution"("chamaId");

-- CreateIndex
CREATE INDEX "Contribution_month_idx" ON "Contribution"("month");

-- CreateIndex
CREATE UNIQUE INDEX "Contribution_memberId_chamaId_month_key" ON "Contribution"("memberId", "chamaId", "month");

-- CreateIndex
CREATE INDEX "Loan_chamaId_idx" ON "Loan"("chamaId");

-- AddForeignKey
ALTER TABLE "Loan" ADD CONSTRAINT "Loan_chamaId_fkey" FOREIGN KEY ("chamaId") REFERENCES "Chama"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contribution" ADD CONSTRAINT "Contribution_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contribution" ADD CONSTRAINT "Contribution_chamaId_fkey" FOREIGN KEY ("chamaId") REFERENCES "Chama"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
