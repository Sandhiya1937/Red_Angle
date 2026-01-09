/*
  Warnings:

  - A unique constraint covering the columns `[token]` on the table `invoices` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[token]` on the table `quotation_lead` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "invoices" ADD COLUMN     "token" VARCHAR(255);

-- AlterTable
ALTER TABLE "quotation_lead" ADD COLUMN     "token" VARCHAR(255);

-- CreateIndex
CREATE UNIQUE INDEX "invoices_token_key" ON "invoices"("token");

-- CreateIndex
CREATE UNIQUE INDEX "quotation_lead_token_key" ON "quotation_lead"("token");
