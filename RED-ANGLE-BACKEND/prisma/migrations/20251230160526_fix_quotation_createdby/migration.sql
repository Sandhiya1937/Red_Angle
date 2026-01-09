-- DropForeignKey
ALTER TABLE "quotation_packages" DROP CONSTRAINT "quotation_packages_created_by_fkey";

-- AlterTable
ALTER TABLE "quotation_packages" ALTER COLUMN "service_name" SET DATA TYPE TEXT,
ALTER COLUMN "service_provided" SET DATA TYPE TEXT;

-- AddForeignKey
ALTER TABLE "quotation_packages" ADD CONSTRAINT "quotation_packages_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;
