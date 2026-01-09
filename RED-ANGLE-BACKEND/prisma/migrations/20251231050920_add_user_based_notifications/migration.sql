/*
  Warnings:

  - You are about to drop the column `recipient_id` on the `notifications` table. All the data in the column will be lost.
  - Made the column `created_at` on table `notifications` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT "notifications_recipient_id_fkey";

-- AlterTable
ALTER TABLE "notifications" DROP COLUMN "recipient_id",
ADD COLUMN     "employee_id" INTEGER,
ADD COLUMN     "user_id" INTEGER,
ALTER COLUMN "created_at" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees_detail"("employee_id") ON DELETE SET NULL ON UPDATE CASCADE;
